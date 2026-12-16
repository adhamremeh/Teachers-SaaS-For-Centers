const { eq, and, isNull, asc } = require("drizzle-orm");
const { db } = require("../../config/db");
const { users, auditLogs } = require("../../models");
const { AppError } = require("../../errors/AppError");
const { sanitizeUser } = require("../../utils/authHelpers");
const { logger } = require("../../utils/logger");

const activeTeachers = () =>
  db
    .select()
    .from(users)
    .where(and(eq(users.role, "teacher"), isNull(users.deletedAt)))
    .orderBy(asc(users.createdAt));

/** Lists teacher/assistant accounts; the oldest one is the owner. */
async function listStaff() {
  const rows = await activeTeachers();
  return rows.map((u, i) => ({ ...sanitizeUser(u), isOwner: i === 0 }));
}

/** Soft-deletes a teacher/assistant. Only the owner may do it, and never to themselves. */
async function deleteStaff(staffId, actorUser) {
  const rows = await activeTeachers();
  const owner = rows[0];
  if (!owner || owner.id !== actorUser.id) {
    throw new AppError("INSUFFICIENT_PERMISSIONS", "Only the main teacher account can remove teachers or assistants.", 403);
  }
  if (staffId === actorUser.id) {
    throw new AppError("CANNOT_DELETE_SELF", "You cannot remove your own account.", 400);
  }
  const target = rows.find((u) => u.id === staffId);
  if (!target) throw new AppError("USER_NOT_FOUND", "Teacher or assistant not found.", 404);

  await db.transaction(async (tx) => {
    await tx.update(users).set({ deletedAt: new Date(), updatedAt: new Date() }).where(eq(users.id, staffId));
    await tx.insert(auditLogs).values({
      entityName: "users",
      entityId: staffId,
      action: "DELETE_STAFF",
      actorId: actorUser.id,
      beforeData: sanitizeUser(target),
      notes: "Teacher/assistant soft-deleted by owner",
    });
  });
  logger.info({ staffId, deletedBy: actorUser.id }, "Staff soft-deleted");
  return { id: staffId };
}

module.exports = { listStaff, deleteStaff };
