const { eq, and, asc, isNull, isNotNull, inArray, sql, count } = require("drizzle-orm");
const { db } = require("../../config/db");
const {
  quizzes,
  quizQuestions,
  quizStudents,
  quizAnswers,
  homeworks,
  homeworkQuestions,
  homeworkStudents,
  homeworkAnswers,
  questions,
  users,
  courses,
  auditLogs,
} = require("../../models");
const { AppError } = require("../../errors/AppError");
const { logger } = require("../../utils/logger");
const { findActiveCourseOrThrow } = require("../course_service/course");
const { verifyStudentCourseEnrollment } = require("../lesson_service/lesson");
const { normalizeAnswer } = require("../../utils/normalizeAnswer");

const KINDS = {
  quiz: { table: quizzes, pivot: quizQuestions, attempts: quizStudents, answers: quizAnswers, fk: "quizId", attemptFk: "quizStudentId", notFound: "QUIZ_NOT_FOUND", label: "Quiz" },
  homework: { table: homeworks, pivot: homeworkQuestions, attempts: homeworkStudents, answers: homeworkAnswers, fk: "homeworkId", attemptFk: "homeworkStudentId", notFound: "HOMEWORK_NOT_FOUND", label: "Homework" },
};

const ENTITY = { quiz: "quizzes", homework: "homeworks" };
const GRACE_MS = 30 * 1000;
const AUTO_TYPES = ["mcq", "trueFalse"];
const isAuto = (type) => AUTO_TYPES.includes(type);
const num = (v) => (v === null || v === undefined ? null : Number(v));
const round2 = (n) => Math.round(n * 100) / 100;
const blank = (s) => s === null || s === undefined || String(s).trim() === "";

// ---------------------------------------------------------------------------
// Loading helpers
// ---------------------------------------------------------------------------
async function findAssessmentOrThrow(kind, id) {
  const k = KINDS[kind];
  const [row] = await db.select().from(k.table).where(eq(k.table.id, id)).limit(1);
  if (!row) throw new AppError(k.notFound, `${k.label} not found.`, 404);
  return row;
}

/** Ordered questions (pivot + bank) of one assessment. */
async function loadQuestions(exec, kind, id) {
  const k = KINDS[kind];
  const rows = await exec
    .select({
      questionId: k.pivot.questionId,
      order: k.pivot.order,
      maxPoints: k.pivot.maxPoints,
      type: questions.type,
      name: questions.name,
      choices: questions.choices,
      correctAnswer: questions.correctAnswer,
      imageKey: questions.imageKey,
      choiceImages: questions.choiceImages,
    })
    .from(k.pivot)
    .innerJoin(questions, eq(questions.id, k.pivot.questionId))
    .where(eq(k.pivot[k.fk], id))
    .orderBy(asc(k.pivot.order), asc(questions.createdAt));
  return rows.map((r) => ({ ...r, maxPoints: Number(r.maxPoints) }));
}

/** Map assessmentId -> { questionCount, totalPoints } */
async function questionStats(kind, ids) {
  const k = KINDS[kind];
  const map = new Map(ids.map((id) => [id, { questionCount: 0, totalPoints: 0 }]));
  if (!ids.length) return map;
  const rows = await db
    .select({
      id: k.pivot[k.fk],
      n: count(),
      pts: sql`coalesce(sum(${k.pivot.maxPoints}), 0)`,
    })
    .from(k.pivot)
    .where(inArray(k.pivot[k.fk], ids))
    .groupBy(k.pivot[k.fk]);
  for (const r of rows) map.set(r.id, { questionCount: Number(r.n), totalPoints: Number(r.pts) });
  return map;
}

async function findAttempt(kind, assessmentId, studentId) {
  const k = KINDS[kind];
  const [row] = await db
    .select()
    .from(k.attempts)
    .where(and(eq(k.attempts[k.fk], assessmentId), eq(k.attempts.studentId, studentId)))
    .limit(1);
  return row || null;
}

async function loadAnswerRows(exec, kind, attemptId) {
  const k = KINDS[kind];
  return exec.select().from(k.answers).where(eq(k.answers[k.attemptFk], attemptId));
}

// ---------------------------------------------------------------------------
// Time rules
// ---------------------------------------------------------------------------
function deadlineOf(kind, a, attempt) {
  if (kind === "quiz") {
    const end = attempt.startedAt.getTime() + a.duration * 60000;
    return new Date(a.closeAt ? Math.min(end, a.closeAt.getTime()) : end);
  }
  return a.allowLateSubmission ? null : a.closeAt || null;
}

const isExpired = (kind, a, attempt, now = new Date()) => {
  const d = deadlineOf(kind, a, attempt);
  return !!d && now.getTime() > d.getTime() + GRACE_MS;
};

const isLate = (kind, a, attempt) =>
  kind === "homework" && !!a.closeAt && !!attempt.submittedAt && attempt.submittedAt > a.closeAt;

// ---------------------------------------------------------------------------
// Finalize & grade
// ---------------------------------------------------------------------------
/** Sets totalGrade = null while any answer is ungraded, else the sum. */
async function recomputeTotal(tx, kind, attemptId) {
  const k = KINDS[kind];
  const rows = await tx
    .select({ grade: k.answers.grade })
    .from(k.answers)
    .where(eq(k.answers[k.attemptFk], attemptId));
  const total = rows.some((r) => r.grade === null) ? null : round2(rows.reduce((s, r) => s + Number(r.grade), 0));
  await tx
    .update(k.attempts)
    .set({ totalGrade: total === null ? null : String(total) })
    .where(eq(k.attempts.id, attemptId));
  return total;
}

function answerValues(kind, attempt, entries) {
  const k = KINDS[kind];
  return entries.map((e) => ({
    [k.fk]: attempt[k.fk],
    studentId: attempt.studentId,
    [k.attemptFk]: attempt.id,
    questionId: e.questionId,
    answer: e.answer,
    ...(e.grade !== undefined ? { grade: e.grade } : {}),
  }));
}

async function upsertAnswers(tx, kind, attempt, entries, withGrade) {
  if (!entries.length) return;
  const k = KINDS[kind];
  const set = { answer: sql`excluded.answer`, updatedAt: new Date() };
  if (withGrade) set.grade = sql`excluded.grade`;
  await tx
    .insert(k.answers)
    .values(answerValues(kind, attempt, entries))
    .onConflictDoUpdate({ target: [k.answers[k.attemptFk], k.answers.questionId], set });
}

/** Keeps only answers for questions in the assessment. */
const pickAnswers = (qs, map) =>
  qs.filter((q) => map && Object.prototype.hasOwnProperty.call(map, q.questionId)).map((q) => ({
    questionId: q.questionId,
    answer: map[q.questionId] ?? null,
  }));

/**
 * Idempotent, race-safe submit. Returns the attempt row, or null if it was already submitted.
 */
async function finalizeAttempt(kind, attemptId, answersMap) {
  const k = KINDS[kind];
  return db.transaction(async (tx) => {
    const [attempt] = await tx
      .update(k.attempts)
      .set({ submittedAt: new Date() })
      .where(and(eq(k.attempts.id, attemptId), isNull(k.attempts.submittedAt)))
      .returning();
    if (!attempt) return null;

    const qs = await loadQuestions(tx, kind, attempt[k.fk]);
    if (answersMap) await upsertAnswers(tx, kind, attempt, pickAnswers(qs, answersMap), false);

    const existing = new Map((await loadAnswerRows(tx, kind, attempt.id)).map((r) => [r.questionId, r.answer]));
    const finalRows = qs.map((q) => {
      const answer = existing.has(q.questionId) ? existing.get(q.questionId) : null;
      let grade = null;
      if (isAuto(q.type)) {
        const ok = !blank(answer) && normalizeAnswer(answer) === normalizeAnswer(q.correctAnswer);
        grade = ok ? q.maxPoints : 0;
      } else if (blank(answer)) {
        grade = 0;
      } else if (q.type === "complete" && !blank(q.correctAnswer) && normalizeAnswer(answer) === normalizeAnswer(q.correctAnswer)) {
        grade = q.maxPoints; // exact match; a mismatch stays for the teacher, who may accept other forms
      }
      return { questionId: q.questionId, answer, grade: grade === null ? null : String(grade) };
    });
    await upsertAnswers(tx, kind, attempt, finalRows, true);
    await recomputeTotal(tx, kind, attempt.id);
    return attempt;
  });
}

/** Finalizes open attempts whose deadline + grace has passed (from saved drafts). */
async function finalizeExpired(kind, assessments, studentId) {
  if (!assessments.length) return;
  const k = KINDS[kind];
  const byId = new Map(assessments.map((a) => [a.id, a]));
  const filters = [inArray(k.attempts[k.fk], [...byId.keys()]), isNull(k.attempts.submittedAt)];
  if (studentId) filters.push(eq(k.attempts.studentId, studentId));
  const open = await db.select().from(k.attempts).where(and(...filters));
  const now = new Date();
  for (const att of open) {
    if (isExpired(kind, byId.get(att[k.fk]), att, now)) await finalizeAttempt(kind, att.id, null);
  }
}

// ---------------------------------------------------------------------------
// Status + shapes
// ---------------------------------------------------------------------------
function attemptStatus(attempt) {
  if (!attempt.submittedAt) return "in_progress";
  return attempt.totalGrade === null ? "pending_grading" : "graded";
}

function myStatus(kind, a, attempt, now) {
  if (attempt) {
    if (!attempt.submittedAt) return "in_progress";
    if (!a.showGrades) return "submitted";
    return attempt.totalGrade === null ? "awaiting_grading" : "graded";
  }
  if (kind === "quiz") {
    if (a.openAt && now < a.openAt) return "upcoming";
    if (a.closeAt && now > a.closeAt) return "closed";
    return "open";
  }
  return a.closeAt && now > a.closeAt && !a.allowLateSubmission ? "closed" : "open";
}

function studentItem(kind, a, stats, attempt) {
  return {
    id: a.id,
    courseId: a.courseId,
    name: a.name,
    openAt: kind === "quiz" ? a.openAt : null,
    closeAt: a.closeAt,
    duration: kind === "quiz" ? a.duration : null,
    requiresPassword: kind === "quiz" && !!a.password,
    allowLateSubmission: kind === "homework" ? a.allowLateSubmission : false,
    questionCount: stats.questionCount,
    totalPoints: stats.totalPoints,
    myStatus: myStatus(kind, a, attempt, new Date()),
    myAttempt: attempt ? { startedAt: attempt.startedAt, submittedAt: attempt.submittedAt } : null,
  };
}

async function loadStudentVisible(kind, id, user) {
  const a = await findAssessmentOrThrow(kind, id);
  await findActiveCourseOrThrow(a.courseId);
  if (!a.isVisible) throw new AppError(KINDS[kind].notFound, `${KINDS[kind].label} not found.`, 404);
  await verifyStudentCourseEnrollment(a.courseId, user.id);
  return a;
}

// ---------------------------------------------------------------------------
// Course-level list / create
// ---------------------------------------------------------------------------
async function listCourseAssessments(kind, courseId, user) {
  const k = KINDS[kind];
  await findActiveCourseOrThrow(courseId, user);

  if (user.role !== "student") {
    const rows = await db.select().from(k.table).where(eq(k.table.courseId, courseId)).orderBy(asc(k.table.createdAt));
    await finalizeExpired(kind, rows);
    const ids = rows.map((r) => r.id);
    const stats = await questionStats(kind, ids);
    const attemptRows = ids.length
      ? await db
          .select({ id: k.attempts[k.fk], submittedAt: k.attempts.submittedAt, totalGrade: k.attempts.totalGrade })
          .from(k.attempts)
          .where(and(inArray(k.attempts[k.fk], ids), isNotNull(k.attempts.submittedAt)))
      : [];
    const submitted = new Map();
    const pending = new Map();
    for (const r of attemptRows) {
      submitted.set(r.id, (submitted.get(r.id) || 0) + 1);
      if (r.totalGrade === null) pending.set(r.id, (pending.get(r.id) || 0) + 1);
    }
    return rows.map((r) => ({
      ...r,
      ...stats.get(r.id),
      submittedCount: submitted.get(r.id) || 0,
      pendingGradingCount: pending.get(r.id) || 0,
    }));
  }

  await verifyStudentCourseEnrollment(courseId, user.id);
  const rows = await db
    .select()
    .from(k.table)
    .where(and(eq(k.table.courseId, courseId), eq(k.table.isVisible, true)))
    .orderBy(asc(k.table.createdAt));
  await finalizeExpired(kind, rows, user.id);
  const ids = rows.map((r) => r.id);
  const stats = await questionStats(kind, ids);
  const attempts = ids.length
    ? await db
        .select()
        .from(k.attempts)
        .where(and(inArray(k.attempts[k.fk], ids), eq(k.attempts.studentId, user.id)))
    : [];
  const byId = new Map(attempts.map((a) => [a[k.fk], a]));
  return rows.map((r) => studentItem(kind, r, stats.get(r.id), byId.get(r.id) || null));
}

function toColumns(kind, data) {
  const cols = {};
  for (const f of ["name", "isVisible", "showGrades", "closeAt"]) if (data[f] !== undefined) cols[f] = data[f];
  if (kind === "quiz") {
    for (const f of ["openAt", "duration", "password"]) if (data[f] !== undefined) cols[f] = data[f];
  } else if (data.allowLateSubmission !== undefined) {
    cols.allowLateSubmission = data.allowLateSubmission;
  }
  return cols;
}

async function createAssessment(kind, courseId, data, teacherUser) {
  const k = KINDS[kind];
  const course = await findActiveCourseOrThrow(courseId, teacherUser);
  const created = await db.transaction(async (tx) => {
    const [row] = await tx.insert(k.table).values({ courseId, ...toColumns(kind, data) }).returning();
    await tx.insert(auditLogs).values({
      entityName: ENTITY[kind],
      entityId: row.id,
      action: `CREATE_${kind.toUpperCase()}`,
      actorId: teacherUser.id,
      afterData: row,
      notes: `${k.label} '${row.name}' added to course '${course.name}'`,
    });
    return row;
  });
  logger.info({ id: created.id, kind, courseId, createdBy: teacherUser.id }, `${k.label} created`);
  return created;
}

// ---------------------------------------------------------------------------
// Single assessment (teacher + student)
// ---------------------------------------------------------------------------
async function teacherDetail(kind, a) {
  const k = KINDS[kind];
  const [course] = await db.select({ name: courses.name }).from(courses).where(eq(courses.id, a.courseId)).limit(1);
  const qs = await loadQuestions(db, kind, a.id);
  const [{ n }] = await db.select({ n: count() }).from(k.attempts).where(eq(k.attempts[k.fk], a.id));
  return { ...a, courseName: course ? course.name : null, questions: qs, hasAttempts: Number(n) > 0 };
}

async function getAssessment(kind, id, user) {
  const a = await findAssessmentOrThrow(kind, id);
  await findActiveCourseOrThrow(a.courseId, user);
  if (user.role !== "student") return teacherDetail(kind, a);

  await loadStudentVisible(kind, id, user);
  await finalizeExpired(kind, [a], user.id);
  const stats = (await questionStats(kind, [id])).get(id);
  return studentItem(kind, a, stats, await findAttempt(kind, id, user.id));
}

async function updateAssessment(kind, id, data, teacherUser) {
  const k = KINDS[kind];
  const existing = await findAssessmentOrThrow(kind, id);
  await findActiveCourseOrThrow(existing.courseId, teacherUser);
  const cols = toColumns(kind, data);

  if (kind === "quiz") {
    const openAt = cols.openAt !== undefined ? cols.openAt : existing.openAt;
    const closeAt = cols.closeAt !== undefined ? cols.closeAt : existing.closeAt;
    if (openAt && closeAt && openAt >= closeAt) {
      throw new AppError("VALIDATION_ERROR", "Close time must be after open time.", 400);
    }
  }

  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(k.table)
      .set({ ...cols, updatedAt: new Date() })
      .where(eq(k.table.id, id))
      .returning();
    await tx.insert(auditLogs).values({
      entityName: ENTITY[kind],
      entityId: id,
      action: `UPDATE_${kind.toUpperCase()}`,
      actorId: teacherUser.id,
      beforeData: existing,
      afterData: row,
      notes: `${k.label} '${row.name}' updated`,
    });
    return row;
  });
  return teacherDetail(kind, updated);
}

async function deleteAssessment(kind, id, teacherUser) {
  const k = KINDS[kind];
  const existing = await findAssessmentOrThrow(kind, id);
  await findActiveCourseOrThrow(existing.courseId, teacherUser);
  await db.transaction(async (tx) => {
    await tx.delete(k.table).where(eq(k.table.id, id));
    await tx.insert(auditLogs).values({
      entityName: ENTITY[kind],
      entityId: id,
      action: `DELETE_${kind.toUpperCase()}`,
      actorId: teacherUser.id,
      beforeData: existing,
      notes: `${k.label} '${existing.name}' deleted`,
    });
  });
  logger.info({ id, kind, deletedBy: teacherUser.id }, `${k.label} deleted`);
  return { id };
}

async function setQuestions(kind, id, data, teacherUser) {
  const k = KINDS[kind];
  const a = await findAssessmentOrThrow(kind, id);
  const course = await findActiveCourseOrThrow(a.courseId, teacherUser);

  const ids = data.questions.map((q) => q.questionId);
  if (new Set(ids).size !== ids.length) {
    throw new AppError("DUPLICATE_QUESTIONS", "A question can only be added once.", 400);
  }
  if (ids.length) {
    // Only the course teacher's own bank questions may be used.
    const found = await db
      .select({ id: questions.id })
      .from(questions)
      .where(and(inArray(questions.id, ids), eq(questions.teacherId, course.teacherId)));
    if (found.length !== ids.length) throw new AppError("UNKNOWN_QUESTIONS", "Some questions do not exist.", 400);
  }

  await db.transaction(async (tx) => {
    // Lock the assessment row so a concurrent start can't slip an attempt in between check and replace.
    await tx.select({ id: k.table.id }).from(k.table).where(eq(k.table.id, id)).for("update");
    const [{ n }] = await tx.select({ n: count() }).from(k.attempts).where(eq(k.attempts[k.fk], id));
    if (Number(n) > 0) {
      throw new AppError("ASSESSMENT_HAS_ATTEMPTS", "Questions cannot change after students have started.", 409);
    }
    await tx.delete(k.pivot).where(eq(k.pivot[k.fk], id));
    if (data.questions.length) {
      await tx.insert(k.pivot).values(
        data.questions.map((q) => ({
          [k.fk]: id,
          questionId: q.questionId,
          order: q.order,
          maxPoints: String(q.maxPoints),
        }))
      );
    }
    await tx.insert(auditLogs).values({
      entityName: ENTITY[kind],
      entityId: id,
      action: `SET_${kind.toUpperCase()}_QUESTIONS`,
      actorId: teacherUser.id,
      afterData: data.questions,
      notes: `${k.label} '${a.name}' questions replaced (${data.questions.length})`,
    });
  });
  return teacherDetail(kind, a);
}

// ---------------------------------------------------------------------------
// Teacher: submissions & grading
// ---------------------------------------------------------------------------
async function listSubmissions(kind, id, user) {
  const k = KINDS[kind];
  const a = await findAssessmentOrThrow(kind, id);
  await findActiveCourseOrThrow(a.courseId, user);
  await finalizeExpired(kind, [a]);
  const maxTotal = (await questionStats(kind, [id])).get(id).totalPoints;
  const rows = await db
    .select({ attempt: k.attempts, studentName: users.name, studentPhone: users.phone })
    .from(k.attempts)
    .innerJoin(users, eq(users.id, k.attempts.studentId))
    .where(eq(k.attempts[k.fk], id))
    .orderBy(asc(k.attempts.startedAt));
  return rows.map(({ attempt, studentName, studentPhone }) => ({
    attemptId: attempt.id,
    studentId: attempt.studentId,
    studentName,
    studentPhone,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    totalGrade: num(attempt.totalGrade),
    maxTotal,
    status: attemptStatus(attempt),
    isLate: isLate(kind, a, attempt),
  }));
}

async function submissionDetail(kind, a, attemptId) {
  const k = KINDS[kind];
  const [row] = await db
    .select({ attempt: k.attempts, studentName: users.name, studentPhone: users.phone })
    .from(k.attempts)
    .innerJoin(users, eq(users.id, k.attempts.studentId))
    .where(and(eq(k.attempts.id, attemptId), eq(k.attempts[k.fk], a.id)))
    .limit(1);
  if (!row) throw new AppError("SUBMISSION_NOT_FOUND", "Submission not found.", 404);
  const { attempt } = row;

  const qs = await loadQuestions(db, kind, a.id);
  const answerRows = new Map((await loadAnswerRows(db, kind, attempt.id)).map((r) => [r.questionId, r]));
  return {
    attemptId: attempt.id,
    student: { id: attempt.studentId, name: row.studentName, phone: row.studentPhone },
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    totalGrade: num(attempt.totalGrade),
    maxTotal: round2(qs.reduce((s, q) => s + q.maxPoints, 0)),
    status: attemptStatus(attempt),
    isLate: isLate(kind, a, attempt),
    answers: qs.map((q) => {
      const r = answerRows.get(q.questionId);
      return {
        questionId: q.questionId,
        order: q.order,
        type: q.type,
        name: q.name,
        choices: q.choices,
        imageKey: q.imageKey,
        choiceImages: q.choiceImages,
        correctAnswer: q.correctAnswer,
        maxPoints: q.maxPoints,
        answer: r ? r.answer : null,
        grade: r ? num(r.grade) : null,
        feedback: r ? r.feedback : null,
        autoGraded: isAuto(q.type),
      };
    }),
  };
}

async function getSubmission(kind, id, attemptId, user) {
  const a = await findAssessmentOrThrow(kind, id);
  await findActiveCourseOrThrow(a.courseId, user);
  await finalizeExpired(kind, [a]);
  return submissionDetail(kind, a, attemptId);
}

async function saveGrades(kind, id, attemptId, data, teacherUser) {
  const k = KINDS[kind];
  const a = await findAssessmentOrThrow(kind, id);
  await findActiveCourseOrThrow(a.courseId, teacherUser);
  await finalizeExpired(kind, [a]);
  const before = await submissionDetail(kind, a, attemptId);
  if (!before.submittedAt) throw new AppError("NOT_SUBMITTED", "Attempt has not been submitted.", 409);

  const byQ = new Map(before.answers.map((x) => [x.questionId, x]));
  for (const g of data.grades) {
    const q = byQ.get(g.questionId);
    if (!q) throw new AppError("UNKNOWN_QUESTIONS", "Question is not part of this assessment.", 400);
    if (g.grade > q.maxPoints) {
      throw new AppError("GRADE_OUT_OF_RANGE", `Grade must be between 0 and ${q.maxPoints}.`, 400);
    }
  }

  await db.transaction(async (tx) => {
    for (const g of data.grades) {
      const set = { grade: String(g.grade), updatedAt: new Date() };
      if (g.feedback !== undefined) set.feedback = g.feedback && g.feedback.trim() ? g.feedback : null;
      await tx
        .update(k.answers)
        .set(set)
        .where(and(eq(k.answers[k.attemptFk], attemptId), eq(k.answers.questionId, g.questionId)));
    }
    await recomputeTotal(tx, kind, attemptId);
    await tx.insert(auditLogs).values({
      entityName: `${kind}_students`,
      entityId: attemptId,
      action: `GRADE_${kind.toUpperCase()}`,
      actorId: teacherUser.id,
      beforeData: before.answers.map((x) => ({ questionId: x.questionId, grade: x.grade, feedback: x.feedback })),
      afterData: data.grades,
      notes: `Graded ${before.student.name}'s ${kind} '${a.name}'`,
    });
  });
  return submissionDetail(kind, a, attemptId);
}

// ---------------------------------------------------------------------------
// Student: start / draft / submit / result
// ---------------------------------------------------------------------------
async function startAssessment(kind, id, body, user) {
  const k = KINDS[kind];
  const a = await loadStudentVisible(kind, id, user);
  const now = new Date();
  let attempt = await findAttempt(kind, id, user.id);

  if (attempt) {
    if (attempt.submittedAt) throw new AppError("ALREADY_SUBMITTED", "Already submitted.", 409);
    if (isExpired(kind, a, attempt, now)) {
      await finalizeAttempt(kind, attempt.id, null);
      throw new AppError("ALREADY_SUBMITTED", "Already submitted.", 409);
    }
  } else {
    if (kind === "quiz") {
      if (a.openAt && now < a.openAt) throw new AppError("NOT_OPEN_YET", "Quiz is not open yet.", 403);
      if (a.closeAt && now > a.closeAt) throw new AppError("CLOSED", "Quiz is closed.", 403);
      if (a.password && body.password !== a.password) {
        throw new AppError("INVALID_PASSWORD", "Incorrect password.", 403);
      }
    } else if (a.closeAt && now > a.closeAt && !a.allowLateSubmission) {
      throw new AppError("CLOSED", "Homework is closed.", 403);
    }
    const stats = (await questionStats(kind, [id])).get(id);
    if (stats.questionCount === 0) throw new AppError("NO_QUESTIONS", "No questions in this assessment.", 409);

    [attempt] = await db
      .insert(k.attempts)
      .values({ [k.fk]: id, studentId: user.id, startedAt: now })
      .onConflictDoNothing()
      .returning();
    if (!attempt) {
      attempt = await findAttempt(kind, id, user.id); // lost a start race
      if (attempt.submittedAt) throw new AppError("ALREADY_SUBMITTED", "Already submitted.", 409);
    }
  }

  const qs = await loadQuestions(db, kind, id);
  const drafts = await loadAnswerRows(db, kind, attempt.id);
  const deadline = deadlineOf(kind, a, attempt);
  return {
    attemptId: attempt.id,
    startedAt: attempt.startedAt,
    deadline,
    serverNow: new Date(),
    questions: qs.map(({ correctAnswer, ...q }) => q),
    answers: Object.fromEntries(drafts.filter((r) => r.answer !== null).map((r) => [r.questionId, r.answer])),
  };
}

/** Loads the student's open attempt or throws the right 404/409/403. */
async function requireOpenAttempt(kind, id, user) {
  const a = await loadStudentVisible(kind, id, user);
  const attempt = await findAttempt(kind, id, user.id);
  if (!attempt) throw new AppError("NO_ATTEMPT", "You have not started this yet.", 404);
  if (attempt.submittedAt) throw new AppError("ALREADY_SUBMITTED", "Already submitted.", 409);
  if (isExpired(kind, a, attempt)) {
    await finalizeAttempt(kind, attempt.id, null);
    throw kind === "homework"
      ? new AppError("CLOSED", "Homework is closed.", 403)
      : new AppError("TIME_EXPIRED", "Time is up.", 409);
  }
  return { a, attempt };
}

async function saveDraft(kind, id, data, user) {
  const { attempt } = await requireOpenAttempt(kind, id, user);
  const qs = await loadQuestions(db, kind, id);
  await upsertAnswers(db, kind, attempt, pickAnswers(qs, data.answers), false);
  return { saved: true };
}

async function submitAssessment(kind, id, data, user) {
  const { attempt } = await requireOpenAttempt(kind, id, user);
  await finalizeAttempt(kind, attempt.id, data.answers || null);
  return getResult(kind, id, user);
}

async function getResult(kind, id, user) {
  const a = await loadStudentVisible(kind, id, user);
  await finalizeExpired(kind, [a], user.id);
  const attempt = await findAttempt(kind, id, user.id);
  if (!attempt) throw new AppError("NO_ATTEMPT", "You have not started this yet.", 404);
  if (!attempt.submittedAt) return { status: "in_progress" };

  const base = { submittedAt: attempt.submittedAt };
  if (!a.showGrades) return { status: "submitted", ...base };
  if (attempt.totalGrade === null) return { status: "awaiting_grading", ...base };

  const qs = await loadQuestions(db, kind, id);
  const rows = new Map((await loadAnswerRows(db, kind, attempt.id)).map((r) => [r.questionId, r]));
  return {
    status: "graded",
    ...base,
    totalGrade: num(attempt.totalGrade),
    maxTotal: round2(qs.reduce((s, q) => s + q.maxPoints, 0)),
    answers: qs.map((q) => {
      const r = rows.get(q.questionId);
      return {
        questionId: q.questionId,
        order: q.order,
        type: q.type,
        name: q.name,
        choices: q.choices,
        imageKey: q.imageKey,
        choiceImages: q.choiceImages,
        maxPoints: q.maxPoints,
        answer: r ? r.answer : null,
        grade: r ? num(r.grade) : null,
        feedback: r ? r.feedback : null,
        correctAnswer: q.correctAnswer,
      };
    }),
  };
}

module.exports = {
  listCourseAssessments,
  createAssessment,
  getAssessment,
  updateAssessment,
  deleteAssessment,
  setQuestions,
  listSubmissions,
  getSubmission,
  saveGrades,
  startAssessment,
  saveDraft,
  submitAssessment,
  getResult,
};
