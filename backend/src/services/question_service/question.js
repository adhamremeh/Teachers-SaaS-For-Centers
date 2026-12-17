const { eq, and, ilike, desc, count, sql } = require("drizzle-orm");
const { db } = require("../../config/db");
const {
  questions,
  quizQuestions,
  quizStudents,
  homeworkQuestions,
  homeworkStudents,
  auditLogs,
} = require("../../models");
const { AppError } = require("../../errors/AppError");
const { logger } = require("../../utils/logger");
const { createQuestionSchema } = require("../../validators/question_validator/question.schema");

/** Loads a question of this teacher's bank; another teacher's question reads as not found. */
async function findQuestionOrThrow(id, teacherId) {
  const [q] = await db
    .select()
    .from(questions)
    .where(and(eq(questions.id, id), eq(questions.teacherId, teacherId)))
    .limit(1);
  if (!q) throw new AppError("QUESTION_NOT_FOUND", "Question not found.", 404);
  return q;
}

/** Normalizes validated input to stored values (trueFalse choices forced, blanks -> null). */
function normalize(q) {
  const correctAnswer = q.correctAnswer ? q.correctAnswer : null;
  const imageKey = q.imageKey || null;
  if (q.type === "mcq") {
    const images = (q.choiceImages || []).map((k) => k || null);
    return {
      type: q.type,
      name: q.name,
      choices: q.choices.map((c) => c.trim()),
      correctAnswer,
      imageKey,
      choiceImages: images.some(Boolean) ? images : null,
    };
  }
  if (q.type === "trueFalse") {
    return { type: q.type, name: q.name, choices: ["True", "False"], correctAnswer, imageKey, choiceImages: null };
  }
  return {
    type: q.type,
    name: q.name,
    choices: null,
    correctAnswer: q.type === "essay" ? null : correctAnswer,
    imageKey,
    choiceImages: null,
  };
}

/** Usage info: how many assessments use the question, and whether any of them has attempts. */
async function getUsage(questionId) {
  const [qz] = await db.select({ n: count() }).from(quizQuestions).where(eq(quizQuestions.questionId, questionId));
  const [hw] = await db.select({ n: count() }).from(homeworkQuestions).where(eq(homeworkQuestions.questionId, questionId));
  const usageCount = Number(qz.n) + Number(hw.n);
  if (usageCount === 0) return { usageCount, hasAttempts: false };

  const [qa] = await db
    .select({ n: count() })
    .from(quizQuestions)
    .innerJoin(quizStudents, eq(quizStudents.quizId, quizQuestions.quizId))
    .where(eq(quizQuestions.questionId, questionId));
  const [ha] = await db
    .select({ n: count() })
    .from(homeworkQuestions)
    .innerJoin(homeworkStudents, eq(homeworkStudents.homeworkId, homeworkQuestions.homeworkId))
    .where(eq(homeworkQuestions.questionId, questionId));
  return { usageCount, hasAttempts: Number(qa.n) + Number(ha.n) > 0 };
}

async function listQuestions({ page = 1, limit = 20, search, type }, user) {
  const filters = [eq(questions.teacherId, user.teacherId)];
  if (type) filters.push(eq(questions.type, type));
  if (search) filters.push(ilike(questions.name, `%${search}%`));
  const where = and(...filters);

  const [{ total }] = await db.select({ total: count() }).from(questions).where(where);
  const rows = await db
    .select({
      id: questions.id,
      type: questions.type,
      name: questions.name,
      choices: questions.choices,
      correctAnswer: questions.correctAnswer,
      imageKey: questions.imageKey,
      choiceImages: questions.choiceImages,
      createdAt: questions.createdAt,
      updatedAt: questions.updatedAt,
      usageCount: sql`(
        (select count(*) from ${quizQuestions} qq where qq.question_id = "questions"."id") +
        (select count(*) from ${homeworkQuestions} hq where hq.question_id = "questions"."id")
      )::int`,
    })
    .from(questions)
    .where(where)
    .orderBy(desc(questions.createdAt))
    .limit(limit)
    .offset((page - 1) * limit);

  const totalNum = Number(total);
  return {
    questions: rows,
    meta: { total: totalNum, page, limit, totalPages: Math.ceil(totalNum / limit) },
  };
}

async function createQuestion(data, teacherUser) {
  const values = { ...normalize(data), teacherId: teacherUser.teacherId };
  const created = await db.transaction(async (tx) => {
    const [row] = await tx.insert(questions).values(values).returning();
    await tx.insert(auditLogs).values({
      entityName: "questions",
      entityId: row.id,
      action: "CREATE_QUESTION",
      actorId: teacherUser.id,
      afterData: row,
      notes: `Question (${row.type}) created`,
    });
    return row;
  });
  logger.info({ questionId: created.id, createdBy: teacherUser.id }, "Question created");
  return { ...created, usageCount: 0 };
}

async function updateQuestion(id, data, teacherUser) {
  const existing = await findQuestionOrThrow(id, teacherUser.teacherId);
  const usage = await getUsage(id);
  if (usage.hasAttempts) {
    throw new AppError("QUESTION_LOCKED", "Question is used by an assessment that already has attempts.", 409);
  }

  // Merge, then validate the full result. A type change drops stale fields unless re-sent.
  const type = data.type ?? existing.type;
  const typeChanged = type !== existing.type;
  const merged = {
    type,
    name: data.name ?? existing.name,
    choices: data.choices !== undefined ? data.choices : typeChanged ? null : existing.choices,
    correctAnswer:
      data.correctAnswer !== undefined ? data.correctAnswer : typeChanged ? null : existing.correctAnswer,
    imageKey: data.imageKey !== undefined ? data.imageKey : existing.imageKey,
    // Re-sent choices without images: the old array may no longer line up.
    choiceImages:
      data.choiceImages !== undefined
        ? data.choiceImages
        : typeChanged || data.choices !== undefined
          ? null
          : existing.choiceImages,
  };
  const parsed = createQuestionSchema.parse(merged);

  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(questions)
      .set({ ...normalize(parsed), updatedAt: new Date() })
      .where(eq(questions.id, id))
      .returning();
    await tx.insert(auditLogs).values({
      entityName: "questions",
      entityId: id,
      action: "UPDATE_QUESTION",
      actorId: teacherUser.id,
      beforeData: existing,
      afterData: row,
      notes: "Question updated",
    });
    return row;
  });
  return { ...updated, usageCount: usage.usageCount };
}

async function deleteQuestion(id, teacherUser) {
  const existing = await findQuestionOrThrow(id, teacherUser.teacherId);
  const usage = await getUsage(id);
  if (usage.usageCount > 0) {
    throw new AppError("QUESTION_IN_USE", "Question is used by a quiz or homework.", 409);
  }
  await db.transaction(async (tx) => {
    await tx.delete(questions).where(eq(questions.id, id));
    await tx.insert(auditLogs).values({
      entityName: "questions",
      entityId: id,
      action: "DELETE_QUESTION",
      actorId: teacherUser.id,
      beforeData: existing,
      notes: "Question deleted",
    });
  });
  return { message: "Question deleted successfully", id };
}

module.exports = { listQuestions, createQuestion, updateQuestion, deleteQuestion };
