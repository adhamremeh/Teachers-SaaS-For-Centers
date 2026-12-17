const { eq, and, isNull, asc, inArray, ne, count, sql } = require("drizzle-orm");
const { db } = require("../../config/db");
const { users, auditLogs, teacherAssistants, teacherStudents, courses } = require("../../models");
const { AppError } = require("../../errors/AppError");
const { sanitizeUser } = require("../../utils/authHelpers");
const { logger } = require("../../utils/logger");

const STAFF = ["teacher", "assistant"];

async function findStaffOrThrow(id) {
  const [row] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, id), inArray(users.role, STAFF), isNull(users.deletedAt)))
    .limit(1);
  if (!row) throw new AppError("USER_NOT_FOUND", "Teacher or assistant not found.", 404);
  return row;
}

/**
 * Center view of all teachers and assistants.
 * Teachers carry assistantIds + student/course counts; assistants carry teacherIds.
 */
async function listStaff() {
  const rows = await db
    .select()
    .from(users)
    .where(and(inArray(users.role, STAFF), isNull(users.deletedAt)))
    .orderBy(asc(users.createdAt));

  const [links, studentCounts, courseCounts] = await Promise.all([
    db.select().from(teacherAssistants),
    db
      .select({ teacherId: teacherStudents.teacherId, n: count() })
      .from(teacherStudents)
      .innerJoin(users, and(eq(users.id, teacherStudents.studentId), isNull(users.deletedAt)))
      .groupBy(teacherStudents.teacherId),
    db
      .select({ teacherId: courses.teacherId, n: count() })
      .from(courses)
      .where(isNull(courses.deletedAt))
      .groupBy(courses.teacherId),
  ]);
  const students = new Map(studentCounts.map((r) => [r.teacherId, Number(r.n)]));
  const coursesBy = new Map(courseCounts.map((r) => [r.teacherId, Number(r.n)]));

  return rows.map((u) =>
    u.role === "teacher"
      ? {
          ...sanitizeUser(u),
          assistantIds: links.filter((l) => l.teacherId === u.id).map((l) => l.assistantId),
          studentsCount: students.get(u.id) || 0,
          coursesCount: coursesBy.get(u.id) || 0,
        }
      : { ...sanitizeUser(u), teacherIds: links.filter((l) => l.assistantId === u.id).map((l) => l.teacherId) }
  );
}

/** Center edits a teacher/assistant profile. */
async function updateStaff(id, data, actorUser) {
  const existing = await findStaffOrThrow(id);
  if (data.phone && data.phone !== existing.phone) {
    const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.phone, data.phone)).limit(1);
    if (taken) throw new AppError("PHONE_ALREADY_EXISTS", "Phone number is already in use.", 409);
  }
  if (data.email) {
    const [taken] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.email, data.email), ne(users.id, id)))
      .limit(1);
    if (taken) throw new AppError("EMAIL_ALREADY_EXISTS", "Email is already in use.", 409);
  }
  const [row] = await db.transaction(async (tx) => {
    const updated = await tx
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    await tx.insert(auditLogs).values({
      entityName: "users",
      entityId: id,
      action: "UPDATE_STAFF",
      actorId: actorUser.id,
      beforeData: sanitizeUser(existing),
      afterData: sanitizeUser(updated[0]),
      notes: "Teacher/assistant updated by center",
    });
    return updated;
  });
  return sanitizeUser(row);
}

/** Center blocks/unblocks a teacher or assistant. Blocking signs them out everywhere. */
async function setStaffBlocked(id, blocked, actorUser) {
  const existing = await findStaffOrThrow(id);
  if (blocked === !!existing.blockedAt) return sanitizeUser(existing);
  const [row] = await db.transaction(async (tx) => {
    const updated = await tx
      .update(users)
      .set({
        blockedAt: blocked ? new Date() : null,
        tokenVersion: blocked ? sql`${users.tokenVersion} + 1` : existing.tokenVersion,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    await tx.insert(auditLogs).values({
      entityName: "users",
      entityId: id,
      action: blocked ? "BLOCK_STAFF" : "UNBLOCK_STAFF",
      actorId: actorUser.id,
      notes: `${existing.role} ${blocked ? "blocked" : "unblocked"} by center`,
    });
    return updated;
  });
  logger.info({ staffId: id, blocked, by: actorUser.id }, "Staff block status changed");
  return sanitizeUser(row);
}

/**
 * Center soft-deletes a teacher/assistant. A teacher with active courses must be blocked
 * instead, so their courses and students keep their data.
 */
async function deleteStaff(id, actorUser) {
  const target = await findStaffOrThrow(id);
  if (target.role === "teacher") {
    const [{ n }] = await db
      .select({ n: count() })
      .from(courses)
      .where(and(eq(courses.teacherId, id), isNull(courses.deletedAt)));
    if (Number(n) > 0) {
      throw new AppError("TEACHER_HAS_COURSES", "This teacher still has courses. Block the account instead.", 409);
    }
  }

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ deletedAt: new Date(), updatedAt: new Date(), tokenVersion: sql`${users.tokenVersion} + 1` })
      .where(eq(users.id, id));
    const col = target.role === "teacher" ? teacherAssistants.teacherId : teacherAssistants.assistantId;
    await tx.delete(teacherAssistants).where(eq(col, id));
    await tx.insert(auditLogs).values({
      entityName: "users",
      entityId: id,
      action: "DELETE_STAFF",
      actorId: actorUser.id,
      beforeData: sanitizeUser(target),
      notes: `${target.role} soft-deleted by center`,
    });
  });
  logger.info({ staffId: id, deletedBy: actorUser.id }, "Staff soft-deleted");
  return { id };
}

/** Center replaces the teachers an assistant works for. */
async function setAssistantTeachers(assistantId, teacherIds, actorUser) {
  const assistant = await findStaffOrThrow(assistantId);
  if (assistant.role !== "assistant") throw new AppError("USER_NOT_FOUND", "Assistant not found.", 404);
  const wanted = [...new Set(teacherIds)];
  if (wanted.length) {
    const found = await db
      .select({ id: users.id })
      .from(users)
      .where(and(inArray(users.id, wanted), eq(users.role, "teacher"), isNull(users.deletedAt)));
    if (found.length !== wanted.length) throw new AppError("TEACHER_NOT_FOUND", "Some teachers do not exist.", 400);
  }
  await db.transaction(async (tx) => {
    await tx.delete(teacherAssistants).where(eq(teacherAssistants.assistantId, assistantId));
    if (wanted.length) {
      await tx.insert(teacherAssistants).values(wanted.map((teacherId) => ({ teacherId, assistantId })));
    }
    await tx.insert(auditLogs).values({
      entityName: "teacher_assistants",
      entityId: assistantId,
      action: "SET_ASSISTANT_TEACHERS",
      actorId: actorUser.id,
      afterData: wanted,
      notes: "Assistant teachers updated by center",
    });
  });
  return { ...sanitizeUser(assistant), teacherIds: wanted };
}

module.exports = { listStaff, updateStaff, setStaffBlocked, deleteStaff, setAssistantTeachers };
