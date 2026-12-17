const { eq, and, asc } = require("drizzle-orm");
const { db } = require("../../config/db");
const { lessons, courseStudents, auditLogs } = require("../../models");
const { AppError } = require("../../errors/AppError");
const { logger } = require("../../utils/logger");
const { findActiveCourseOrThrow } = require("../course_service/course");

async function findLessonOrThrow(lessonId) {
  const [lesson] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (!lesson) {
    throw new AppError("LESSON_NOT_FOUND", "Lesson not found.", 404);
  }
  return lesson;
}

async function verifyStudentCourseEnrollment(courseId, studentId) {
  const [enrollment] = await db
    .select()
    .from(courseStudents)
    .where(and(eq(courseStudents.courseId, courseId), eq(courseStudents.studentId, studentId)))
    .limit(1);

  if (!enrollment) {
    throw new AppError("NOT_ENROLLED", "You are not enrolled in this course.", 403);
  }
  return enrollment;
}

/** Unique content.type values across a lesson's sections, in first-seen order. */
function contentTypesOf(sections) {
  const types = [];
  for (const section of Object.values(sections || {})) {
    const type = section?.content?.type;
    if (type && !types.includes(type)) types.push(type);
  }
  return types;
}

/**
 * Lists all lessons for a course:
 * - Teacher: returns all lessons ordered by 'order' with full sections.
 * - Student: verifies course enrollment, filters isVisible = true, omits 'sections',
 *   and includes { isCompleted } per lesson.
 */
async function listCourseLessons(courseId, user) {
  await findActiveCourseOrThrow(courseId, user);

  if (user.role !== "student") {
    return db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, courseId))
      .orderBy(asc(lessons.order), asc(lessons.createdAt));
  }

  const enrollment = await verifyStudentCourseEnrollment(courseId, user.id);

  const visibleLessons = await db
    .select({
      id: lessons.id,
      courseId: lessons.courseId,
      order: lessons.order,
      name: lessons.name,
      isVisible: lessons.isVisible,
      sections: lessons.sections,
      miniQuiz: lessons.miniQuiz,
      createdAt: lessons.createdAt,
      updatedAt: lessons.updatedAt,
    })
    .from(lessons)
    .where(and(eq(lessons.courseId, courseId), eq(lessons.isVisible, true)))
    .orderBy(asc(lessons.order), asc(lessons.createdAt));

  if (visibleLessons.length === 0) {
    return [];
  }

  const completedSet = new Set(
    Array.isArray(enrollment.completedLessons) ? enrollment.completedLessons : []
  );

  return visibleLessons.map(({ sections, miniQuiz, ...lesson }) => ({
    ...lesson,
    contentTypes: contentTypesOf(sections),
    hasMiniQuiz: Array.isArray(miniQuiz) && miniQuiz.length > 0,
    isCompleted: completedSet.has(lesson.id),
  }));
}

/**
 * Gets a single lesson with full sections.
 * Students must be enrolled in the course and the lesson must be visible.
 */
async function getLessonById(lessonId, user) {
  const lesson = await findLessonOrThrow(lessonId);
  await findActiveCourseOrThrow(lesson.courseId, user);

  if (user.role !== "student") {
    return lesson;
  }

  if (!lesson.isVisible) {
    throw new AppError("LESSON_NOT_FOUND", "Lesson not found.", 404);
  }

  const enrollment = await verifyStudentCourseEnrollment(lesson.courseId, user.id);

  const completedSet = new Set(
    Array.isArray(enrollment.completedLessons) ? enrollment.completedLessons : []
  );

  return {
    ...lesson,
    isCompleted: completedSet.has(lesson.id),
  };
}

/**
 * Creates a new lesson inside a course (Teacher/Admin).
 */
async function createLesson(courseId, data, teacherUser) {
  const course = await findActiveCourseOrThrow(courseId, teacherUser);

  const created = await db.transaction(async (tx) => {
    const [lesson] = await tx
      .insert(lessons)
      .values({
        courseId,
        name: data.name,
        order: data.order,
        isVisible: data.isVisible,
        sections: data.sections || {},
        miniQuiz: data.miniQuiz || [],
      })
      .returning();

    await tx.insert(auditLogs).values({
      entityName: "lessons",
      entityId: lesson.id,
      action: "CREATE_LESSON",
      actorId: teacherUser.id,
      afterData: lesson,
      notes: `Lesson '${lesson.name}' added to course '${course.name}'`,
    });

    return lesson;
  });

  logger.info({ lessonId: created.id, courseId, createdBy: teacherUser.id }, "Lesson created");
  return created;
}

/**
 * Updates lesson details or sections (Teacher/Admin).
 */
async function updateLesson(lessonId, data, teacherUser) {
  const existing = await findLessonOrThrow(lessonId);
  await findActiveCourseOrThrow(existing.courseId, teacherUser);

  const updates = { updatedAt: new Date() };
  if (data.name !== undefined) updates.name = data.name;
  if (data.order !== undefined) updates.order = data.order;
  if (data.isVisible !== undefined) updates.isVisible = data.isVisible;
  if (data.sections !== undefined) updates.sections = data.sections;
  if (data.miniQuiz !== undefined) updates.miniQuiz = data.miniQuiz;

  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(lessons)
      .set(updates)
      .where(eq(lessons.id, lessonId))
      .returning();

    await tx.insert(auditLogs).values({
      entityName: "lessons",
      entityId: lessonId,
      action: "UPDATE_LESSON",
      actorId: teacherUser.id,
      beforeData: existing,
      afterData: row,
      notes: `Lesson '${row.name}' updated`,
    });

    return row;
  });

  return updated;
}

/**
 * Deletes a lesson (Teacher/Admin).
 */
async function deleteLesson(lessonId, teacherUser) {
  const existing = await findLessonOrThrow(lessonId);
  await findActiveCourseOrThrow(existing.courseId, teacherUser);

  await db.transaction(async (tx) => {
    await tx.delete(lessons).where(eq(lessons.id, lessonId));

    await tx.insert(auditLogs).values({
      entityName: "lessons",
      entityId: lessonId,
      action: "DELETE_LESSON",
      actorId: teacherUser.id,
      beforeData: existing,
      notes: `Lesson '${existing.name}' deleted`,
    });
  });

  logger.info({ lessonId, deletedBy: teacherUser.id }, "Lesson deleted");
  return { message: "Lesson deleted successfully", id: lessonId };
}

/**
 * Marks a visible lesson as completed for an enrolled student.
 */
async function markLessonCompleted(lessonId, studentUser) {
  if (studentUser.role !== "student") {
    throw new AppError(
      "INSUFFICIENT_PERMISSIONS",
      "Only enrolled students can mark lessons as completed.",
      403
    );
  }

  const lesson = await findLessonOrThrow(lessonId);
  await findActiveCourseOrThrow(lesson.courseId);

  if (!lesson.isVisible) {
    throw new AppError("LESSON_NOT_FOUND", "Lesson not found.", 404);
  }

  const enrollment = await verifyStudentCourseEnrollment(lesson.courseId, studentUser.id);

  const currentCompleted = Array.isArray(enrollment.completedLessons)
    ? enrollment.completedLessons
    : [];

  if (currentCompleted.includes(lesson.id)) {
    return { lessonId: lesson.id, completedLessons: currentCompleted };
  }

  const updatedCompleted = [...currentCompleted, lesson.id];

  await db
    .update(courseStudents)
    .set({ completedLessons: updatedCompleted })
    .where(eq(courseStudents.id, enrollment.id));

  logger.info({ lessonId: lesson.id, studentId: studentUser.id }, "Lesson marked completed");

  return {
    lessonId: lesson.id,
    completedLessons: updatedCompleted,
  };
}

module.exports = {
  verifyStudentCourseEnrollment,
  listCourseLessons,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson,
  markLessonCompleted,
};
