const { eq, and, isNull, isNotNull, ilike, or, desc, count, sql, inArray } = require("drizzle-orm");
const { db } = require("../../config/db");
const {
  users,
  courseStudents,
  courses,
  levels,
  auditLogs,
  appSettings,
  teacherStudents,
} = require("../../models");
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

const isLinked = (teacherId) =>
  sql`exists (select 1 from teacher_students ts where ts.student_id = ${users.id} and ts.teacher_id = ${teacherId})`;

/** Throws 404 unless the student is linked to this teacher. */
async function assertLinked(studentId, teacherId) {
  const [link] = await db
    .select({ id: teacherStudents.id })
    .from(teacherStudents)
    .where(and(eq(teacherStudents.studentId, studentId), eq(teacherStudents.teacherId, teacherId)))
    .limit(1);
  if (!link) throw new AppError("STUDENT_NOT_FOUND", "Student not found.", 404);
}

/** Staff may only touch students linked to their teacher; the center may touch any student. */
async function findStudentForUser(studentId, user) {
  const student = await findActiveStudentOrThrow(studentId);
  if (user.role !== "center") await assertLinked(studentId, user.teacherId);
  return student;
}

/** Lowercased English + Arabic names a free-text level may match. */
async function levelCandidates(exec, level) {
  const normalized = level.trim().toLowerCase();
  const candidates = new Set([normalized]);
  const [matched] = await exec
    .select()
    .from(levels)
    .where(sql`lower(trim(${levels.nameEn})) = ${normalized} OR lower(trim(${levels.nameAr})) = ${normalized}`)
    .limit(1);
  if (matched) {
    candidates.add(matched.nameEn.trim().toLowerCase());
    candidates.add(matched.nameAr.trim().toLowerCase());
  }
  return Array.from(candidates);
}

/**
 * Links a student to a teacher (idempotent) and enrolls them in that teacher's
 * courses matching the student's level. Returns the newly matched courses.
 */
async function linkStudentToTeacher(tx, student, teacherId) {
  await tx.insert(teacherStudents).values({ teacherId, studentId: student.id }).onConflictDoNothing();
  if (!student.level) return [];
  const matching = await tx
    .select({ id: courses.id, name: courses.name })
    .from(courses)
    .where(
      and(
        eq(courses.teacherId, teacherId),
        isNull(courses.deletedAt),
        inArray(sql`lower(trim(${courses.level}))`, await levelCandidates(tx, student.level))
      )
    );
  if (matching.length) {
    await tx
      .insert(courseStudents)
      .values(matching.map((c) => ({ courseId: c.id, studentId: student.id, completedLessons: [] })))
      .onConflictDoNothing();
  }
  return matching;
}

/** Removes the teacher link and the student's enrollments in that teacher's courses. */
async function unlinkStudentFromTeacher(tx, studentId, teacherId) {
  await tx
    .delete(teacherStudents)
    .where(and(eq(teacherStudents.studentId, studentId), eq(teacherStudents.teacherId, teacherId)));
  await tx
    .delete(courseStudents)
    .where(
      and(
        eq(courseStudents.studentId, studentId),
        inArray(courseStudents.courseId, tx.select({ id: courses.id }).from(courses).where(eq(courses.teacherId, teacherId)))
      )
    );
}

/** Map of studentId to the linked teachers ([{ id, name }]), for the center views. */
async function teachersByStudent(studentIds) {
  if (!studentIds.length) return new Map();
  const rows = await db
    .select({ studentId: teacherStudents.studentId, id: users.id, name: users.name })
    .from(teacherStudents)
    .innerJoin(users, eq(users.id, teacherStudents.teacherId))
    .where(and(inArray(teacherStudents.studentId, studentIds), isNull(users.deletedAt)));
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.studentId)) map.set(r.studentId, []);
    map.get(r.studentId).push({ id: r.id, name: r.name });
  }
  return map;
}

/**
 * Lists active students with pagination and filters.
 * Staff see only students linked to their teacher; the center sees all (optionally by teacherId).
 */
async function listStudents({ page = 1, limit = 20, search, level, levelId, courseId, status, teacherId }, user) {
  const filters = [eq(users.role, "student"), isNull(users.deletedAt)];
  const isCenter = user.role === "center";
  const ownerId = isCenter ? null : user.teacherId;
  if (ownerId) filters.push(isLinked(ownerId));
  if (isCenter && teacherId === "none") {
    filters.push(sql`not exists (select 1 from teacher_students ts where ts.student_id = ${users.id})`);
  } else if (isCenter && teacherId) {
    filters.push(isLinked(teacherId));
  }
  // Course filters only look at this teacher's courses (all courses for the center).
  const ownCourse = ownerId ? sql`and c.teacher_id = ${ownerId}` : sql``;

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
      where cs.student_id = ${users.id} and c.deleted_at is null ${ownCourse}
    )`);
  } else if (courseId) {
    filters.push(sql`exists (
      select 1 from course_students cs join courses c on c.id = cs.course_id
      where cs.student_id = ${users.id} and cs.course_id = ${courseId} ${ownCourse}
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

  const teachers = isCenter ? await teachersByStudent(rows.map((r) => r.id)) : null;
  return {
    students: rows.map((r) => (teachers ? { ...sanitizeUser(r), teachers: teachers.get(r.id) || [] } : sanitizeUser(r))),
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
 * Gets a single student profile along with their enrolled courses
 * (staff: only their teacher's courses; center: all courses plus linked teachers).
 */
async function getStudentById(studentId, user) {
  const student = await findStudentForUser(studentId, user);
  const isCenter = user.role === "center";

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
    .where(
      and(
        eq(courseStudents.studentId, studentId),
        isNull(courses.deletedAt),
        isCenter ? undefined : eq(courses.teacherId, user.teacherId)
      )
    );

  const result = { ...sanitizeUser(student), enrollments };
  if (isCenter) result.teachers = (await teachersByStudent([studentId])).get(studentId) || [];
  return result;
}

/**
 * Updates a student's name, phone and/or level.
 */
async function updateStudent(studentId, data, user) {
  const student = await findStudentForUser(studentId, user);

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
      notes: `Student soft-deleted by center (${actorUser.phone})`,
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
      notes: `Student ${blocked ? "blocked" : "unblocked"} by center`,
    });
    return row;
  });

  logger.info({ studentId, blocked, by: actorUser.id }, "Student block status changed");
  return sanitizeUser(updated);
}

/** Teacher/assistant: "remove from my list" — unlink and drop enrollments in this teacher's courses. */
async function removeStudentFromTeacher(studentId, user) {
  const student = await findStudentForUser(studentId, user);
  await db.transaction(async (tx) => {
    await unlinkStudentFromTeacher(tx, studentId, user.teacherId);
    await tx.insert(auditLogs).values({
      entityName: "teacher_students",
      entityId: studentId,
      action: "UNLINK_STUDENT",
      actorId: user.id,
      beforeData: { teacherId: user.teacherId, studentId },
      notes: `Student ${student.phone} removed from teacher ${user.teacherId}`,
    });
  });
  return { id: studentId };
}

/** Center: replaces the set of teachers a student is linked to. */
async function setStudentTeachers(studentId, teacherIds, actorUser) {
  const student = await findActiveStudentOrThrow(studentId);
  const wanted = [...new Set(teacherIds)];
  if (wanted.length) {
    const found = await db
      .select({ id: users.id })
      .from(users)
      .where(and(inArray(users.id, wanted), eq(users.role, "teacher"), isNull(users.deletedAt)));
    if (found.length !== wanted.length) throw new AppError("TEACHER_NOT_FOUND", "Some teachers do not exist.", 400);
  }

  await db.transaction(async (tx) => {
    const current = await tx
      .select({ teacherId: teacherStudents.teacherId })
      .from(teacherStudents)
      .where(eq(teacherStudents.studentId, studentId));
    const before = current.map((c) => c.teacherId);
    for (const id of before.filter((id) => !wanted.includes(id))) await unlinkStudentFromTeacher(tx, studentId, id);
    for (const id of wanted.filter((id) => !before.includes(id))) await linkStudentToTeacher(tx, student, id);
    await tx.insert(auditLogs).values({
      entityName: "teacher_students",
      entityId: studentId,
      action: "SET_STUDENT_TEACHERS",
      actorId: actorUser.id,
      beforeData: before,
      afterData: wanted,
      notes: `Student ${student.phone} teachers updated by center`,
    });
  });
  return getStudentById(studentId, actorUser);
}

module.exports = {
  teachersByStudent,
  levelCandidates,
  linkStudentToTeacher,
  removeStudentFromTeacher,
  setStudentTeachers,
  setStudentBlocked,
  findActiveStudentOrThrow,
  listStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
