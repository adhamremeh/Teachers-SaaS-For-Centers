const { eq, and, isNull, ilike, or, desc, count } = require("drizzle-orm");
const { db } = require("../../config/db");
const { courses, courseStudents, users, auditLogs, quizzes, homeworks } = require("../../models");
const { AppError } = require("../../errors/AppError");
const { logger } = require("../../utils/logger");

const isStaff = (user) => user?.role === "teacher" || user?.role === "assistant";

/**
 * Loads an active course. When `user` is staff, the course must belong to their teacher
 * (another teacher's course reads as not found). Students are checked by enrollment elsewhere.
 */
async function findActiveCourseOrThrow(courseId, user) {
  const [course] = await db
    .select()
    .from(courses)
    .where(and(eq(courses.id, courseId), isNull(courses.deletedAt)))
    .limit(1);

  if (!course || (user && user.role !== "student" && course.teacherId !== user.teacherId)) {
    throw new AppError("COURSE_NOT_FOUND", "Course not found.", 404);
  }
  return course;
}

/**
 * Lists courses:
 * - For staff: returns the active courses of their teacher.
 * - For 'student': returns ONLY courses in which the student is enrolled.
 */
async function listCourses(user, { page = 1, limit = 20, search, level }) {
  const filters = [isNull(courses.deletedAt)];

  if (level) {
    filters.push(eq(courses.level, level));
  }

  if (search) {
    const pattern = `%${search}%`;
    filters.push(or(ilike(courses.name, pattern), ilike(courses.description, pattern)));
  }

  const offset = (page - 1) * limit;

  if (user.role === "student") {
    const studentWhere = and(...filters, eq(courseStudents.studentId, user.id));

    const [rows, [{ value: total }]] = await Promise.all([
      db
        .select({
          id: courses.id,
          name: courses.name,
          level: courses.level,
          description: courses.description,
          teacherId: courses.teacherId,
          createdAt: courses.createdAt,
          updatedAt: courses.updatedAt,
          completedLessons: courseStudents.completedLessons,
          enrolledAt: courseStudents.enrolledAt,
        })
        .from(courseStudents)
        .innerJoin(courses, eq(courseStudents.courseId, courses.id))
        .where(studentWhere)
        .orderBy(desc(courseStudents.enrolledAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ value: count() })
        .from(courseStudents)
        .innerJoin(courses, eq(courseStudents.courseId, courses.id))
        .where(studentWhere),
    ]);

    return {
      courses: rows,
      meta: {
        page,
        limit,
        total: Number(total),
        totalPages: Math.ceil(Number(total) / limit) || 1,
      },
    };
  }

  const whereClause = and(...filters, eq(courses.teacherId, user.teacherId));
  const [rows, [{ value: total }]] = await Promise.all([
    db
      .select({
        id: courses.id,
        name: courses.name,
        level: courses.level,
        description: courses.description,
        teacherId: courses.teacherId,
        teacherName: users.name,
        createdAt: courses.createdAt,
        updatedAt: courses.updatedAt,
      })
      .from(courses)
      .leftJoin(users, eq(courses.teacherId, users.id))
      .where(whereClause)
      .orderBy(desc(courses.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ value: count() }).from(courses).where(whereClause),
  ]);

  return {
    courses: rows,
    meta: {
      page,
      limit,
      total: Number(total),
      totalPages: Math.ceil(Number(total) / limit) || 1,
    },
  };
}

/**
 * Gets a single course by ID.
 * If requester is a student, verifies enrollment in course_students.
 */
async function getCourseById(courseId, user) {
  const [course] = await db
    .select({
      id: courses.id,
      name: courses.name,
      level: courses.level,
      description: courses.description,
      teacherId: courses.teacherId,
      teacherName: users.name,
      createdAt: courses.createdAt,
      updatedAt: courses.updatedAt,
    })
    .from(courses)
    .leftJoin(users, eq(courses.teacherId, users.id))
    .where(and(eq(courses.id, courseId), isNull(courses.deletedAt)))
    .limit(1);

  if (!course || (user.role !== "student" && course.teacherId !== user.teacherId)) {
    throw new AppError("COURSE_NOT_FOUND", "Course not found.", 404);
  }

  if (user.role === "student") {
    const [enrollment] = await db
      .select()
      .from(courseStudents)
      .where(
        and(eq(courseStudents.courseId, courseId), eq(courseStudents.studentId, user.id))
      )
      .limit(1);

    if (!enrollment) {
      throw new AppError("NOT_ENROLLED", "You are not enrolled in this course.", 403);
    }

    return {
      ...course,
      completedLessons: enrollment.completedLessons,
      enrolledAt: enrollment.enrolledAt,
    };
  }

  const [{ value: enrolledCount }] = await db
    .select({ value: count() })
    .from(courseStudents)
    .where(eq(courseStudents.courseId, courseId));

  return {
    ...course,
    enrolledStudentsCount: Number(enrolledCount),
  };
}

/**
 * Creates a new course (Teacher/Admin).
 */
async function createCourse(data, teacherUser) {
  const created = await db.transaction(async (tx) => {
    const [course] = await tx
      .insert(courses)
      .values({
        name: data.name,
        level: data.level,
        description: data.description,
        teacherId: teacherUser.teacherId,
      })
      .returning();

    await tx.insert(auditLogs).values({
      entityName: "courses",
      entityId: course.id,
      action: "CREATE_COURSE",
      actorId: teacherUser.id,
      afterData: course,
      notes: `Course '${course.name}' created`,
    });

    return course;
  });

  logger.info({ courseId: created.id, teacherId: teacherUser.teacherId, by: teacherUser.id }, "Course created");
  return created;
}

/**
 * Updates course details (Teacher/Admin).
 */
async function updateCourse(courseId, data, teacherUser) {
  const existing = await findActiveCourseOrThrow(courseId, teacherUser);

  const updates = { updatedAt: new Date() };
  if (data.name !== undefined) updates.name = data.name;
  if (data.level !== undefined) updates.level = data.level;
  if (data.description !== undefined) updates.description = data.description;

  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(courses)
      .set(updates)
      .where(eq(courses.id, courseId))
      .returning();

    await tx.insert(auditLogs).values({
      entityName: "courses",
      entityId: courseId,
      action: "UPDATE_COURSE",
      actorId: teacherUser.id,
      beforeData: existing,
      afterData: row,
      notes: `Course '${row.name}' updated`,
    });

    return row;
  });

  return updated;
}

/**
 * Soft-deletes a course (Teacher/Admin).
 */
async function deleteCourse(courseId, teacherUser) {
  const existing = await findActiveCourseOrThrow(courseId, teacherUser);

  await db.transaction(async (tx) => {
    // Hard-delete the course's assessments so they stop pinning bank questions (FK cascades do the rest).
    const removedQuizzes = await tx.delete(quizzes).where(eq(quizzes.courseId, courseId)).returning({ id: quizzes.id });
    const removedHomeworks = await tx
      .delete(homeworks)
      .where(eq(homeworks.courseId, courseId))
      .returning({ id: homeworks.id });

    await tx
      .update(courses)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(eq(courses.id, courseId));

    await tx.insert(auditLogs).values({
      entityName: "courses",
      entityId: courseId,
      action: "DELETE_COURSE",
      actorId: teacherUser.id,
      beforeData: existing,
      notes: `Course '${existing.name}' soft-deleted; removed ${removedQuizzes.length} quizzes and ${removedHomeworks.length} homeworks`,
    });
  });

  logger.info({ courseId, deletedBy: teacherUser.id }, "Course soft-deleted");
  return { message: "Course deleted successfully", id: courseId };
}

module.exports = {
  isStaff,
  findActiveCourseOrThrow,
  listCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};
