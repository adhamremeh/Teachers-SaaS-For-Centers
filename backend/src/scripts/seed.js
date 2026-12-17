/**
 * Seed. NOTE: destructive. Every run empties EVERY table in the public schema (users, levels,
 * settings, audit logs and all content), then builds one tutoring center from scratch:
 * see seedData/index.js. Lesson files go to MinIO first, so an unreachable MinIO fails
 * before anything is wiped. Wipe + inserts run in one transaction. Refuses to run in production.
 */
const bcrypt = require("bcryptjs");
const { sql } = require("drizzle-orm");
const { PutObjectCommand } = require("@aws-sdk/client-s3");
const { db, pool } = require("../config/db");
const { env } = require("../config/env");
const { s3Client, ensureBucketExists } = require("../config/s3");
const {
  users,
  courses,
  courseStudents,
  lessons,
  levels,
  appSettings,
  questions,
  quizzes,
  quizQuestions,
  quizStudents,
  quizAnswers,
  homeworks,
  homeworkQuestions,
  homeworkStudents,
  homeworkAnswers,
  teacherAssistants,
  teacherStudents,
} = require("../models");
const { logger } = require("../utils/logger");
const { normalizePhone } = require("../utils/authHelpers");
const { makePdf, makeSvg, makeWav } = require("./seedAssets");
const { PASSWORD, LEVELS, CENTER, TEACHERS, ASSISTANTS, STUDENTS, QUIZZES, HOMEWORKS, FEEDBACK } = require("./seedData");

const DAY = 24 * 60 * 60 * 1000;
const slugOf = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const round2 = (x) => Math.round(x * 100) / 100;

/** Seeded PRNG (mulberry32): the same center is generated on every run. */
function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(2026);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

/** Uploads a generated asset under a deterministic key (re-seeding overwrites). */
async function putAsset(key, { body, contentType }) {
  await s3Client.send(
    new PutObjectCommand({ Bucket: env.MINIO_BUCKET, Key: key, Body: body, ContentType: contentType })
  );
  return key;
}

const SECTION_TEXT = {
  en: {
    summary: "Lesson Summary", richText: "Lesson Notes", video: "Video Lecture", file: "Practice Problems (PDF)",
    audio: "Audio Clip", image: "Diagram", videoText: "Watch the lecture, then try the practice problems.",
    fileText: "Printable practice problems.", audioText: "Short sample audio clip.", imageText: "Illustration for this lesson.", linkText: "Further reading.",
  },
  ar: {
    summary: "ملخص الدرس", richText: "ملاحظات الدرس", video: "شرح الفيديو", file: "تدريبات (PDF)",
    audio: "مقطع صوتي", image: "رسم توضيحي", videoText: "شاهد الشرح ثم حل التدريبات.",
    fileText: "تدريبات للطباعة.", audioText: "مقطع صوتي قصير.", imageText: "رسم توضيحي للدرس.", linkText: "قراءة إضافية.",
  },
};

/** Sections in the shape LessonEditor's serializeSectionsList produces. */
function buildSections(lesson, keys, lang) {
  const t = SECTION_TEXT[lang];
  const sections = {};
  lesson.types.forEach((type, i) => {
    const content = { type, title: "", url: "", text: "" };
    if (type === "summary") Object.assign(content, { title: t.summary, text: lesson.summary });
    else if (type === "richText") Object.assign(content, { title: t.richText, text: lesson.notes });
    else if (type === "video") Object.assign(content, { title: t.video, url: `https://www.youtube.com/watch?v=${lesson.video}`, text: t.videoText });
    else if (type === "file") Object.assign(content, { title: t.file, url: keys.file, text: t.fileText });
    else if (type === "audio") Object.assign(content, { title: t.audio, url: keys.audio, text: t.audioText });
    else if (type === "image") Object.assign(content, { title: t.image, url: keys.image, text: t.imageText });
    else if (type === "link") Object.assign(content, { title: lesson.link[1], url: lesson.link[0], text: t.linkText });
    sections[`section_${i + 1}`] = { title: content.title, content };
  });
  return sections;
}

async function uploadLessonAssets(base, lesson) {
  const keys = {};
  if (lesson.types.includes("file")) {
    const lines = ["Practice problems", "", ...lesson.problems.map((p, i) => `${i + 1}. ${p}`)];
    // makePdf turns non-ASCII into "?": an Arabic PDF would be unreadable.
    if (/[^\x20-\x7e]/.test(lesson.name + lines.join(""))) throw new Error(`Lesson "${lesson.name}": PDF text must be ASCII`);
    keys.file = await putAsset(`${base}-practice.pdf`, makePdf(lesson.name, lines));
  }
  if (lesson.types.includes("image")) keys.image = await putAsset(`${base}-diagram.svg`, makeSvg(lesson.image || lesson.name));
  if (lesson.types.includes("audio")) keys.audio = await putAsset(`${base}-audio.wav`, makeWav());
  return keys;
}

function windowFor(timing, now) {
  if (timing === "closed") return { openAt: new Date(now - 10 * DAY), closeAt: new Date(now - 3 * DAY) };
  if (timing === "open") return { openAt: new Date(now - 1 * DAY), closeAt: new Date(now + 6 * DAY) };
  if (timing === "upcoming") return { openAt: new Date(now + 2 * DAY), closeAt: new Date(now + 5 * DAY) };
  return { openAt: null, closeAt: null };
}

/** When a seeded student submitted, inside the assessment's window. */
function submittedAtFor(timing, now) {
  if (timing === "closed") return new Date(now - (3.5 + rand() * 6) * DAY);
  if (timing === "open") return new Date(now - rand() * 0.9 * DAY);
  return new Date(now - rand() * 6 * DAY);
}

const SUBMIT_CHANCE = { closed: 0.85, open: 0.5, noDeadline: 0.35 };

/** One answer of a seeded student. Auto-graded types follow assessment.js finalizeAttempt. */
function answerFor(q, max, ability, timing, lang) {
  const right = rand() < ability;
  if (q.type === "mcq" || q.type === "trueFalse") {
    return { answer: right ? q.correctAnswer : pick(q.choices.filter((c) => c !== q.correctAnswer)), grade: right ? max : 0, feedback: null };
  }
  if (q.type === "complete" && right) return { answer: q.correctAnswer, grade: max, feedback: null };
  const answer = q.type === "complete" ? q.wrong : q.sample;
  // Closed assessments are fully graded; on open ones about half the manual answers wait for the teacher.
  if (timing !== "closed" && rand() < 0.5) return { answer, grade: null, feedback: null };
  if (q.type === "complete") return { answer, grade: 0, feedback: FEEDBACK[lang][0] };
  const frac = Math.max(0.25, Math.round(clamp01(ability + (rand() - 0.5) * 0.3) * 4) / 4);
  return { answer, grade: round2(max * frac), feedback: FEEDBACK[lang][frac * 4 - 1] };
}

/** Inserts one submitted attempt with its answers. Total is null while any answer is ungraded (recomputeTotal rule). */
async function seedAttempt(tx, kind, assessment, pivots, bankById, student, timing, lang, now) {
  const isQuiz = kind === "quiz";
  const submittedAt = submittedAtFor(timing, now);
  const [attempt] = await tx
    .insert(isQuiz ? quizStudents : homeworkStudents)
    .values({
      [isQuiz ? "quizId" : "homeworkId"]: assessment.id,
      studentId: student.id,
      startedAt: new Date(submittedAt.getTime() - (10 + rand() * 20) * 60 * 1000),
      submittedAt,
    })
    .returning();

  let total = 0;
  let ungraded = false;
  const rows = pivots.map((p) => {
    const a = answerFor(bankById.get(p.questionId), Number(p.maxPoints), student.ability, timing, lang);
    if (a.grade === null) ungraded = true;
    else total += a.grade;
    return {
      [isQuiz ? "quizStudentId" : "homeworkStudentId"]: attempt.id,
      [isQuiz ? "quizId" : "homeworkId"]: assessment.id,
      studentId: student.id,
      questionId: p.questionId,
      answer: a.answer,
      grade: a.grade === null ? null : String(a.grade),
      feedback: a.feedback,
    };
  });
  await tx.insert(isQuiz ? quizAnswers : homeworkAnswers).values(rows);
  await tx
    .update(isQuiz ? quizStudents : homeworkStudents)
    .set({ totalGrade: ungraded ? null : String(round2(total)) })
    .where(sql`${(isQuiz ? quizStudents : homeworkStudents).id} = ${attempt.id}`);
  return 1;
}

/** Empties every table in the public schema (drizzle's own __ tables excepted). */
async function wipeAll(tx) {
  const { rows } = await tx.execute(sql`select tablename from pg_tables where schemaname = 'public'`);
  const names = rows.map((r) => r.tablename).filter((n) => !n.startsWith("__"));
  if (names.length) await tx.execute(sql.raw(`TRUNCATE ${names.map((n) => `"${n}"`).join(", ")} RESTART IDENTITY CASCADE`));
  return names.length;
}

/** Random unique Egyptian mobile numbers for students without a fixed one. */
function assignPhones(students, taken) {
  const used = new Set(taken);
  for (const s of students) {
    while (!s.phone) {
      const phone = pick(["010", "011", "012", "015"]) + String(Math.floor(rand() * 1e8)).padStart(8, "0");
      if (!used.has(phone)) s.phone = phone;
    }
    used.add(s.phone);
  }
}

async function seedCenter(tx, passwordHash, assetKeys, now) {
  const tables = await wipeAll(tx);
  await tx.insert(appSettings).values({ id: 1, studentsMaxNumber: 500 });
  await tx.insert(levels).values(LEVELS);

  const insertUser = async (u, role, level = null) => {
    const [row] = await tx
      .insert(users)
      .values({ name: u.name, email: u.email || null, phone: normalizePhone(u.phone), passwordHash, role, level })
      .returning();
    return row;
  };

  await insertUser(CENTER, "center");
  const teacherRows = {};
  for (const t of TEACHERS) teacherRows[t.key] = await insertUser(t, "teacher");
  for (const a of ASSISTANTS) {
    const row = await insertUser(a, "assistant");
    await tx.insert(teacherAssistants).values(a.teachers.map((k) => ({ teacherId: teacherRows[k].id, assistantId: row.id })));
  }

  // Which teachers teach each level, then each student's subjects.
  const offered = {};
  for (const t of TEACHERS) for (const c of t.courses) (offered[c.level] ||= []).push(t.key);

  const students = STUDENTS.map((s) => ({ ...s }));
  assignPhones(students, [CENTER, ...TEACHERS, ...ASSISTANTS].map((u) => u.phone));
  for (const s of students) {
    s.ability = 0.45 + rand() * 0.5;
    if (s.unlinked) s.subjects = [];
    else if (!s.subjects) {
      const options = [...offered[s.level]].sort(() => rand() - 0.5);
      s.subjects = options.slice(0, 2 + Math.floor(rand() * (options.length - 1)));
    }
    Object.assign(s, await insertUser(s, "student", s.level), { ability: s.ability, subjects: s.subjects });
  }
  const links = students.flatMap((s) => s.subjects.map((k) => ({ teacherId: teacherRows[k].id, studentId: s.id })));
  await tx.insert(teacherStudents).values(links);

  const summary = [];
  let attempts = 0;
  for (const t of TEACHERS) {
    const teacher = teacherRows[t.key];
    for (const [ci, c] of t.courses.entries()) {
      const [course] = await tx
        .insert(courses)
        .values({ name: c.name, level: c.level, description: c.description, teacherId: teacher.id })
        .returning();

      const lessonRows = [];
      for (const [li, lesson] of c.lessons.entries()) {
        const [row] = await tx
          .insert(lessons)
          .values({
            courseId: course.id,
            order: li + 1,
            name: lesson.name,
            isVisible: !lesson.hidden,
            sections: buildSections(lesson, assetKeys[t.key][ci][li], t.lang),
            miniQuiz: lesson.mini,
          })
          .returning();
        lessonRows.push(row);
      }

      const enrolled = students.filter((s) => s.level === c.level && s.subjects.includes(t.key));
      const visibleIds = lessonRows.filter((l) => l.isVisible).map((l) => l.id);
      if (enrolled.length) {
        await tx.insert(courseStudents).values(
          enrolled.map((s) => ({
            courseId: course.id,
            studentId: s.id,
            completedLessons: visibleIds.slice(0, Math.round(visibleIds.length * clamp01(s.ability + (rand() - 0.5) * 0.5))),
          }))
        );
      }

      const bankRows = await tx
        .insert(questions)
        .values(c.bank.map((q) => ({ teacherId: teacher.id, type: q.type, name: q.name, choices: q.choices, correctAnswer: q.correctAnswer })))
        .returning();
      // Keep the seed-only fields (wrong / sample) next to each stored question.
      const bankById = new Map(bankRows.map((row, i) => [row.id, { ...row, ...c.bank[i] }]));

      const assessments = [];
      for (const [qi, qz] of QUIZZES.entries()) {
        const [quiz] = await tx
          .insert(quizzes)
          .values({
            courseId: course.id,
            name: qz[t.lang],
            ...windowFor(qz.timing, now),
            duration: qz.duration,
            password: t.key === "math" && ci === 0 && qi === 2 ? "quiz123" : null,
            showGrades: qz.showGrades,
          })
          .returning();
        const pivots = await tx
          .insert(quizQuestions)
          .values(qz.questions.map(([bi, pts], o) => ({ quizId: quiz.id, questionId: bankRows[bi].id, order: o + 1, maxPoints: String(pts) })))
          .returning();
        assessments.push({ kind: "quiz", row: quiz, timing: qz.timing, pivots: pivots.sort((a, b) => a.order - b.order) });
      }
      for (const hw of HOMEWORKS) {
        const [row] = await tx
          .insert(homeworks)
          .values({ courseId: course.id, name: hw[t.lang], closeAt: windowFor(hw.timing, now).closeAt, allowLateSubmission: !!hw.allowLate })
          .returning();
        const pivots = await tx
          .insert(homeworkQuestions)
          .values(hw.questions.map(([bi, pts], o) => ({ homeworkId: row.id, questionId: bankRows[bi].id, order: o + 1, maxPoints: String(pts) })))
          .returning();
        assessments.push({ kind: "homework", row, timing: hw.timing, pivots: pivots.sort((a, b) => a.order - b.order) });
      }

      for (const s of enrolled) {
        for (const a of assessments) {
          if (a.timing === "upcoming") continue;
          // Students with fixed subjects (the test fixtures) always submit closed work, so teacher A has submissions.
          const forced = STUDENTS.some((f) => f.subjects && f.phone === s.phone) && a.timing === "closed";
          if (!forced && rand() >= SUBMIT_CHANCE[a.timing]) continue;
          attempts += await seedAttempt(tx, a.kind, a.row, a.pivots, bankById, s, a.timing, t.lang, now);
        }
      }

      summary.push({ teacher: t.name, course: c.name, level: c.level, lessons: lessonRows.length, students: enrolled.length });
    }
  }
  return { tables, students: students.length, attempts, courses: summary };
}

async function seed() {
  if (env.NODE_ENV === "production") throw new Error("Refusing to seed: the seed wipes the whole database and cannot run in production.");
  logger.info("Running database seed...");

  // Upload assets first, so an unreachable MinIO fails before anything is wiped.
  try {
    await ensureBucketExists(env.MINIO_BUCKET);
  } catch (err) {
    throw new Error(
      `MinIO is not reachable at ${env.MINIO_ENDPOINT}. Start it with docker compose up -d minio, then re-run the seed. (${err.message})`
    );
  }
  const assetKeys = {};
  for (const t of TEACHERS) {
    assetKeys[t.key] = [];
    for (const [ci, c] of t.courses.entries()) {
      assetKeys[t.key][ci] = [];
      for (const [li, lesson] of c.lessons.entries()) {
        assetKeys[t.key][ci][li] = await uploadLessonAssets(`lessons/seed/${t.key}-${slugOf(c.level)}-l${li + 1}`, lesson);
      }
    }
  }

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const now = Date.now();
  const result = await db.transaction((tx) => seedCenter(tx, passwordHash, assetKeys, now));
  logger.info(result, "Seed completed successfully");
}

seed()
  .catch((err) => {
    logger.error({ err }, "Database seed failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
