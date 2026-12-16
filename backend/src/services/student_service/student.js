const { eq, and, isNull, isNotNull, ilike, or, desc, count, sql } = require("drizzle-orm");
const { db } = require("../../config/db");
const { users, courseStudents, courses, levels, auditLogs, appSettings } = require("../../models");
const { AppError } = require("../../errors/AppError");
const { sanitizeUser } = require("../../utils/authHelpers");
const { logger } = require("../../utils/logger");

async function findActiveStudentOrThrow(studentId) {
  const [student] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, studentId), eq(users.role, "student"), isNull(users.deletedAt)))
    .limit(1);

  if (!student) {
    throw new AppError("STUDENT_NOT_FOUND", "Student not found.", 404);
  }
  return student;
}

/**
 * Lists all active students with pagination, optional search, and level filter.
 */
async function listStudents({ page = 1, limit = 20, search, level, levelId, courseId, status }) {
  const filters = [eq(users.role, "student"), isNull(users.deletedAt)];

  if (level) {
    filters.push(eq(users.level, level));
  }

  if (levelId) {
    const [lvl] = await db.select().from(levels).where(eq(levels.id, levelId)).limit(1);
    if (!lvl) throw new AppError("LEVEL_NOT_FOUND", "Level not found.", 404);
    // users.level is free text holding either the English or Arabic name
    const en = lvl.nameEn.trim().toLowerCase();
    const ar = lvl.nameAr.trim().toLowerCase();
    filters.push(sql`lower(trim(${users.level})) in (${en}, ${ar})`);
  }

  if (courseId === "none") {
    filters.push(sql`not exists (
      select 1 from course_students cs join courses c on c.id = cs.course_id
      where cs.student_id = ${users.id} and c.deleted_at is null
    )`);
  } else if (courseId) {
    filters.push(sql`exists (
      select 1 from course_students cs where cs.student_id = ${users.id} and cs.course_id = ${courseId}
    )`);
  }

  if (status === "active") filters.push(isNull(users.blockedAt));
  if (status === "blocked") filters.push(isNotNull(users.blockedAt));

  if (search) {
    const pattern = `%${search}%`;
    filters.push(
      or(
        ilike(users.name, pattern),
        ilike(users.email, pattern),
        ilike(users.phone, pattern)
      )
    );
  }

  const whereClause = and(...filters);
  const offset = (page - 1) * limit;

  const [rows, [{ value: total }], [{ value: studentsUsed }], [settings]] = await Promise.all([
    db
      .select()
      .from(users)
      .where(whereClause)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ value: count() }).from(users).where(whereClause),
    // Unfiltered count, same rule as the cap check in registerUser.
    db.select({ value: count() }).from(users).where(and(eq(users.role, "student"), isNull(users.deletedAt))),
    db.select({ max: appSettings.studentsMaxNumber }).from(appSettings).where(eq(appSettings.id, 1)),
  ]);

  return {
    students: rows.map(sanitizeUser),
    meta: {
      page,
      limit,
      total: Number(total),
      totalPages: Math.ceil(Number(total) / limit) || 1,
      studentsUsed: Number(studentsUsed),
      studentsMax: settings?.max ?? null, // null = unlimited
    },
  };
}

/**
 * Gets a single student profile along with their enrolled courses.
 */
async function getStudentById(studentId) {
  const student = await findActiveStudentOrThrow(studentId);

  const enrollments = await db
    .select({
      enrollmentId: courseStudents.id,
      courseId: courses.id,
      courseName: courses.name,
      courseLevel: courses.level,
      completedLessons: courseStudents.completedLessons,
      enrolledAt: courseStudents.enrolledAt,
    })
    .from(courseStudents)
    .innerJoin(courses, eq(courseStudents.courseId, courses.id))
    .where(and(eq(courseStudents.studentId, studentId), isNull(courses.deletedAt)));

  return {
    ...sanitizeUser(student),
    enrollments,
  };
}

/**
 * Updates a student's name, phone and/or level.
 */
async function updateStudent(studentId, data) {
  const student = await findActiveStudentOrThrow(studentId);

  if (data.phone && data.phone !== student.phone) {
    const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.phone, data.phone)).limit(1);
    if (taken) {
      throw new AppError("PHONE_TAKEN", "This phone number is already in use.", 409);
    }
  }

  const [updated] = await db
    .update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(users.id, studentId))
    .returning();

  return sanitizeUser(updated);
}

/**
 * Soft-deletes a student account and records an audit log entry.
 */
async function deleteStudent(studentId, actorUser) {
  const student = await findActiveStudentOrThrow(studentId);

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(eq(users.id, studentId));

    await tx.insert(auditLogs).values({
      entityName: "users",
      entityId: studentId,
      action: "DELETE_STUDENT",
      actorId: actorUser.id,
      beforeData: sanitizeUser(student),
      notes: `Student soft-deleted by teacher (${actorUser.email})`,
    });
  });

  logger.info({ studentId, deletedBy: actorUser.id }, "Student soft-deleted");

  return { message: "Student deleted successfully", id: studentId };
}

/**
 * Blocks (blocked = true) or unblocks a student. Idempotent; audit-logged.
 */
async function setStudentBlocked(studentId, blocked, actorUser) {
  const student = await findActiveStudentOrThrow(studentId);
  const alreadyDone = blocked ? !!student.blockedAt : !student.blockedAt;
  if (alreadyDone) return sanitizeUser(student);

  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(users)
      .set({ blockedAt: blocked ? new Date() : null, updatedAt: new Date() })
      .where(eq(users.id, studentId))
      .returning();

    await tx.insert(auditLogs).values({
      entityName: "users",
      entityId: studentId,
      action: blocked ? "BLOCK_STUDENT" : "UNBLOCK_STUDENT",
      actorId: actorUser.id,
      beforeData: sanitizeUser(student),
      afterData: sanitizeUser(row),
      notes: `Student ${blocked ? "blocked" : "unblocked"} by teacher`,
    });
    return row;
  });

  logger.info({ studentId, blocked, by: actorUser.id }, "Student block status changed");
  return sanitizeUser(updated);
}

module.exports = {
  setStudentBlocked,
  findActiveStudentOrThrow,
  listStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
