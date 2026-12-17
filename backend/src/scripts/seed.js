/**
 * Seed. NOTE: destructive for content. Every run wipes all courses, lessons, quizzes,
 * homeworks, questions, attempts and enrollments (see wipeContent.js), then recreates them.
 * Users and levels are kept (upserted). Refuses to run in production.
 */
const bcrypt = require("bcryptjs");
const { eq, and } = require("drizzle-orm");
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
const { wipeContent } = require("./wipeContent");
const { makePdf, makeSvg, makeWav } = require("./seedAssets");
const { COURSES, QUIZZES, HOMEWORKS, ATTEMPTS } = require("./seedContent");

const { normalizePhone } = require("../utils/authHelpers");

async function upsertUser({ name, email, password, phone, role, level }) {
  const normalizedPhone = normalizePhone(phone);
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.phone, normalizedPhone))
    .limit(1);
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(password, 10);
  const [created] = await db
    .insert(users)
    .values({
      name,
      email,
      passwordHash,
      phone: normalizedPhone,
      role,
      level: role === "student" ? level : null,
    })
    .returning();
  return created;
}

const DAY = 24 * 60 * 60 * 1000;
const slugOf = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Uploads a generated asset under a deterministic key (re-seeding overwrites). */
async function putAsset(key, { body, contentType }) {
  await s3Client.send(
    new PutObjectCommand({ Bucket: env.MINIO_BUCKET, Key: key, Body: body, ContentType: contentType })
  );
  return key;
}

/** Sections in the shape LessonEditor's serializeSectionsList produces. */
function buildSections(lesson, keys) {
  const sections = {};
  lesson.types.forEach((type, i) => {
    const content = { type, title: "", url: "", text: "" };
    if (type === "summary") Object.assign(content, { title: "Lesson Summary", text: lesson.summary });
    else if (type === "richText") Object.assign(content, { title: "Lesson Notes", text: lesson.notes });
    else if (type === "video") Object.assign(content, { title: "Video Lecture", url: `https://www.youtube.com/watch?v=${lesson.video}`, text: "Watch the lecture, then try the practice problems." });
    else if (type === "file") Object.assign(content, { title: "Practice Problems (PDF)", url: keys.file, text: "Printable practice problems." });
    else if (type === "audio") Object.assign(content, { title: "Audio check", url: keys.audio, text: "Short sample audio clip." });
    else if (type === "image") Object.assign(content, { title: "Diagram", url: keys.image, text: "Illustration for this lesson." });
    else if (type === "link") Object.assign(content, { title: lesson.link[1], url: lesson.link[0], text: "Further reading." });
    sections[`section_${i + 1}`] = { title: content.title, content };
  });
  return sections;
}

async function uploadLessonAssets(courseSlug, order, lesson) {
  const base = `lessons/seed/${courseSlug}-l${order}`;
  const keys = {};
  if (lesson.types.includes("file")) {
    keys.file = await putAsset(`${base}-practice.pdf`, makePdf(lesson.name, ["Practice problems", "", ...lesson.problems.map((p, i) => `${i + 1}. ${p}`)]));
  }
  if (lesson.types.includes("image")) keys.image = await putAsset(`${base}-diagram.svg`, makeSvg(lesson.image));
  if (lesson.types.includes("audio")) keys.audio = await putAsset(`${base}-audio.wav`, makeWav());
  return keys;
}

function windowFor(timing, now) {
  if (timing === "closed") return { openAt: new Date(now - 10 * DAY), closeAt: new Date(now - 3 * DAY) };
  if (timing === "open") return { openAt: new Date(now - 1 * DAY), closeAt: new Date(now + 6 * DAY) };
  if (timing === "upcoming") return { openAt: new Date(now + 2 * DAY), closeAt: new Date(now + 5 * DAY) };
  return { openAt: null, closeAt: null };
}

/** Inserts one submitted attempt. Same total rule as assessment.js recomputeTotal. */
async function seedAttempt(tx, kind, assessment, pivotRows, bankRows, studentId, entries, submittedAt) {
  const isQuiz = kind === "quiz";
  const [attempt] = await tx
    .insert(isQuiz ? quizStudents : homeworkStudents)
    .values({
      [isQuiz ? "quizId" : "homeworkId"]: assessment.id,
      studentId,
      startedAt: new Date(submittedAt.getTime() - 15 * 60 * 1000),
      submittedAt,
    })
    .returning();

  let total = 0;
  let ungraded = false;
  const rows = pivotRows.map((p, i) => {
    const q = bankRows.get(p.questionId);
    const e = entries[i];
    const max = Number(p.maxPoints);
    let answer;
    let grade;
    let feedback = null;
    if (q.type === "mcq" || q.type === "trueFalse") {
      answer = e ? q.correctAnswer : q.choices.find((c) => c !== q.correctAnswer);
      grade = e ? max : 0;
    } else {
      answer = q.type === "complete" ? q.correctAnswer : q.sample;
      if (e.g === null) grade = null;
      else {
        grade = Math.round(max * e.g * 100) / 100;
        feedback = e.f || null;
      }
    }
    if (grade === null) ungraded = true;
    else total += grade;
    return {
      [isQuiz ? "quizStudentId" : "homeworkStudentId"]: attempt.id,
      [isQuiz ? "quizId" : "homeworkId"]: assessment.id,
      studentId,
      questionId: p.questionId,
      answer,
      grade: grade === null ? null : String(grade),
      feedback,
    };
  });
  await tx.insert(isQuiz ? quizAnswers : homeworkAnswers).values(rows);
  await tx
    .update(isQuiz ? quizStudents : homeworkStudents)
    .set({ totalGrade: ungraded ? null : String(Math.round(total * 100) / 100) })
    .where(eq((isQuiz ? quizStudents : homeworkStudents).id, attempt.id));
}

async function seedContent(teacher, people) {
  const byEmail = Object.fromEntries(Object.values(people).map((u) => [u.email, u]));
  const students = Object.values(people);

  // Upload assets first, so an unreachable MinIO fails before anything is wiped.
  try {
    await ensureBucketExists(env.MINIO_BUCKET);
  } catch (err) {
    throw new Error(
      `MinIO is not reachable at ${env.MINIO_ENDPOINT}. Start it with docker compose up -d minio, then re-run the seed. (${err.message})`
    );
  }
  const assetKeys = COURSES.map(() => []);
  for (const [ci, c] of COURSES.entries()) {
    for (const [li, lesson] of c.lessons.entries()) {
      assetKeys[ci][li] = await uploadLessonAssets(slugOf(c.level), li + 1, lesson);
    }
  }

  const now = Date.now();
  const summary = await db.transaction(async (tx) => {
    await wipeContent(tx);
    const out = [];
    const courseRows = [];

    for (const [ci, c] of COURSES.entries()) {
      const [course] = await tx
        .insert(courses)
        .values({ name: c.name, level: c.level, description: c.description, teacherId: teacher.id })
        .returning();
      courseRows.push(course);

      const lessonRows = [];
      for (const [li, lesson] of c.lessons.entries()) {
        const [row] = await tx
          .insert(lessons)
          .values({
            courseId: course.id,
            order: li + 1,
            name: lesson.name,
            isVisible: !lesson.hidden,
            sections: buildSections(lesson, assetKeys[ci][li]),
            miniQuiz: lesson.mini,
          })
          .returning();
        lessonRows.push(row);
      }

      // Enroll every student whose level matches the course level.
      const enrolled = students.filter((s) => s.level === c.level);
      const visibleIds = lessonRows.filter((l) => l.isVisible).map((l) => l.id);
      for (const s of enrolled) {
        const n = ATTEMPTS[s.email]?.course === ci ? ATTEMPTS[s.email].lessonsCompleted : 0;
        await tx.insert(courseStudents).values({ courseId: course.id, studentId: s.id, completedLessons: visibleIds.slice(0, n) });
      }

      const bankRows = new Map();
      const bankList = [];
      for (const q of c.bank) {
        const [row] = await tx
          .insert(questions)
          .values({ teacherId: teacher.id, type: q.type, name: q.name, choices: q.choices, correctAnswer: q.correctAnswer })
          .returning();
        bankRows.set(row.id, { ...row, sample: q.sample });
        bankList.push(row);
      }

      const quizRows = [];
      for (const [qi, qz] of QUIZZES.entries()) {
        const [quiz] = await tx
          .insert(quizzes)
          .values({
            courseId: course.id,
            name: qz.name,
            ...windowFor(qz.timing, now),
            duration: qz.duration,
            password: ci === 0 && qi === 2 ? "quiz123" : null,
            showGrades: qz.showGrades,
          })
          .returning();
        const pivots = await tx
          .insert(quizQuestions)
          .values(qz.questions.map(([bi, pts], o) => ({ quizId: quiz.id, questionId: bankList[bi].id, order: o + 1, maxPoints: String(pts) })))
          .returning();
        quizRows.push({ quiz, pivots: pivots.sort((a, b) => a.order - b.order) });
      }

      const hwRows = [];
      for (const hw of HOMEWORKS) {
        const [row] = await tx
          .insert(homeworks)
          .values({
            courseId: course.id,
            name: hw.name,
            closeAt: windowFor(hw.timing, now).closeAt,
            allowLateSubmission: !!hw.allowLate,
          })
          .returning();
        const pivots = await tx
          .insert(homeworkQuestions)
          .values(hw.questions.map(([bi, pts], o) => ({ homeworkId: row.id, questionId: bankList[bi].id, order: o + 1, maxPoints: String(pts) })))
          .returning();
        hwRows.push({ hw: row, pivots: pivots.sort((a, b) => a.order - b.order) });
      }

      // Seeded attempts (omar, youssef only).
      for (const [email, spec] of Object.entries(ATTEMPTS)) {
        if (spec.course !== ci) continue;
        const sid = byEmail[email].id;
        for (const [i, entries] of Object.entries(spec.quizzes)) {
          const { quiz, pivots } = quizRows[i];
          await seedAttempt(tx, "quiz", quiz, pivots, bankRows, sid, entries, new Date(now - (QUIZZES[i].timing === "closed" ? 4 : 1) * DAY));
        }
        for (const [i, entries] of Object.entries(spec.homeworks)) {
          const { hw, pivots } = hwRows[i];
          await seedAttempt(tx, "homework", hw, pivots, bankRows, sid, entries, new Date(now - (HOMEWORKS[i].timing === "closed" ? 4 : 1) * DAY));
        }
      }

      out.push({ course: course.name, level: c.level, lessons: lessonRows.length, quizzes: quizRows.length, homeworks: hwRows.length, students: enrolled.map((s) => s.email) });
    }
    return out;
  });

  logger.info({ teacher: teacher.email, courses: summary }, "Seed completed successfully");
}

async function upsertLevel({ nameEn, nameAr, order }) {
  const [existing] = await db.select().from(levels).where(eq(levels.nameEn, nameEn)).limit(1);
  if (existing) return existing;

  const [created] = await db.insert(levels).values({ nameEn, nameAr, order }).returning();
  return created;
}

async function seed() {
  if (env.NODE_ENV === "production") throw new Error("Refusing to seed: the seed wipes content and cannot run in production.");
  logger.info("Running database seed...");

  await db.insert(appSettings).values({ id: 1, studentsMaxNumber: 500 }).onConflictDoNothing(); // default cap; edit in the DB, reseeding keeps the existing value
  await upsertLevel({ nameEn: "1st Prep", nameAr: "أولى إعدادي", order: 1 });
  await upsertLevel({ nameEn: "2nd Prep", nameAr: "تانية إعدادي", order: 2 });
  await upsertLevel({ nameEn: "3rd Prep", nameAr: "تالتة إعدادي", order: 3 });
  await upsertLevel({ nameEn: "1st Secondary", nameAr: "أولى ثانوي", order: 4 });
  await upsertLevel({ nameEn: "2nd Secondary", nameAr: "تانية ثانوي", order: 5 });
  await upsertLevel({ nameEn: "3rd Secondary", nameAr: "تالتة ثانوي", order: 6 });

  await upsertUser({
    name: "LearnFlow Center",
    email: "center@learnflow.edu",
    password: "password123",
    phone: "01000000000",
    role: "center",
    level: null,
  });

  const teacher = await upsertUser({
    name: "Prof. Adham Remeh",
    email: "teacher@learnflow.edu",
    password: "password123",
    phone: "01001234567",
    role: "teacher",
    level: null,
  });

  const omar = await upsertUser({
    name: "Omar Khaled",
    email: "omar@student.edu",
    password: "password123",
    phone: "01112345678",
    role: "student",
    level: "3rd Secondary",
  });

  const sara = await upsertUser({
    name: "Sara Ahmed",
    email: "sara@student.edu",
    password: "password123",
    phone: "01223456789",
    role: "student",
    level: "3rd Secondary",
  });

  const youssef = await upsertUser({
    name: "Youssef Tarek",
    email: "youssef@student.edu",
    password: "password123",
    phone: "01011223344",
    role: "student",
    level: "1st Secondary",
  });

  const mariam = await upsertUser({
    name: "Mariam Adel",
    email: "mariam@student.edu",
    password: "password123",
    phone: "01122334455",
    role: "student",
    level: "1st Secondary",
  });

  const karim = await upsertUser({
    name: "Karim Hassan",
    email: "karim@student.edu",
    password: "password123",
    phone: "01233445566",
    role: "student",
    level: "2nd Secondary",
  });

  const nour = await upsertUser({
    name: "Nour Mohamed",
    email: "nour@student.edu",
    password: "password123",
    phone: "01544556677",
    role: "student",
    level: "2nd Secondary",
  });

  const ali = await upsertUser({
    name: "Ali Mahmoud",
    email: "ali@student.edu",
    password: "password123",
    phone: "01099887766",
    role: "student",
    level: "3rd Secondary",
  });

  // Second teacher (no content) and one assistant working for both teachers.
  const teacherB = await upsertUser({
    name: "Ms. Hana Fathy",
    email: "hana@learnflow.edu",
    password: "password123",
    phone: "01009876543",
    role: "teacher",
    level: null,
  });
  const assistant = await upsertUser({
    name: "Mostafa Assistant",
    email: "assistant@learnflow.edu",
    password: "password123",
    phone: "01005556666",
    role: "assistant",
    level: null,
  });
  await db
    .insert(teacherAssistants)
    .values([teacher, teacherB].map((t) => ({ teacherId: t.id, assistantId: assistant.id })))
    .onConflictDoNothing();

  const people = { omar, sara, youssef, mariam, karim, nour, ali };
  // Every student belongs to the main teacher; Sara also studies with the second teacher.
  await db
    .insert(teacherStudents)
    .values([
      ...Object.values(people).map((s) => ({ teacherId: teacher.id, studentId: s.id })),
      { teacherId: teacherB.id, studentId: sara.id },
    ])
    .onConflictDoNothing();

  await seedContent(teacher, people);
}

seed()
  .catch((err) => {
    logger.error({ err }, "Database seed failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
