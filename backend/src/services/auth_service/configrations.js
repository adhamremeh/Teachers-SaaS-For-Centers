const bcrypt = require("bcryptjs");
const { eq, and, ne, isNull, sql } = require("drizzle-orm");
const { db } = require("../../config/db");
const { users, auditLogs, teacherStudents } = require("../../models");
const { AppError } = require("../../errors/AppError");
const { logger } = require("../../utils/logger");
const { sanitizeUser } = require("../../utils/authHelpers");

async function updatePasswordWithAudit(targetUserId, newPassword, auditMeta) {
  const newPasswordHash = await bcrypt.hash(newPassword, 10);

  // Bumping tokenVersion signs the user out everywhere.
  return db.transaction(async (tx) => {
    const [updatedUser] = await tx
      .update(users)
      .set({ passwordHash: newPasswordHash, tokenVersion: sql`${users.tokenVersion} + 1`, updatedAt: new Date() })
      .where(eq(users.id, targetUserId))
      .returning();

    await tx.insert(auditLogs).values({
      entityName: "users",
      entityId: targetUserId,
      action: auditMeta.action,
      actorId: auditMeta.actorId,
      notes: auditMeta.notes,
    });
    return updatedUser;
  });
}

/**
 * Center resets any user's password; teachers/assistants only their linked students'.
 */
async function resetPasswordByTeacher({ userId, phone, email, newPassword }, actorUser) {
  const condition = userId
    ? eq(users.id, userId)
    : phone
      ? eq(users.phone, phone)
      : eq(users.email, email);

  const [targetUser] = await db
    .select()
    .from(users)
    .where(and(condition, isNull(users.deletedAt)))
    .limit(1);

  if (!targetUser) {
    throw new AppError("USER_NOT_FOUND", "Target user account not found.", 404);
  }

  // Staff may only reset passwords of students linked to their teacher.
  if (actorUser.role !== "center") {
    const [link] =
      targetUser.role === "student"
        ? await db
            .select({ id: teacherStudents.id })
            .from(teacherStudents)
            .where(and(eq(teacherStudents.studentId, targetUser.id), eq(teacherStudents.teacherId, actorUser.teacherId)))
            .limit(1)
        : [];
    if (!link) throw new AppError("USER_NOT_FOUND", "Target user account not found.", 404);
  }

  await updatePasswordWithAudit(targetUser.id, newPassword, {
    action: "ADMIN_RESET_PASSWORD",
    actorId: actorUser.id,
    notes: `Password reset by ${actorUser.role} (${actorUser.phone})`,
  });

  logger.info(
    { targetUserId: targetUser.id, resetBy: actorUser.id },
    "Teacher performed admin password reset"
  );

  return {
    message: "Password reset successfully",
    userId: targetUser.id,
  };
}

/**
 * Allows any authenticated user to change their personal password after verifying currentPassword.
 */
async function changeOwnPassword(userId, { currentPassword, newPassword }) {
  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, userId), isNull(users.deletedAt)))
    .limit(1);

  if (!user) {
    throw new AppError("USER_NOT_FOUND", "User account not found.", 404);
  }

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw new AppError("INVALID_CURRENT_PASSWORD", "Current password is incorrect.", 401);
  }

  const updatedUser = await updatePasswordWithAudit(user.id, newPassword, {
    action: "CHANGE_PASSWORD",
    actorId: user.id,
    notes: "User changed personal password",
  });

  logger.info({ userId: user.id }, "User changed personal password");

  // updatedUser lets the controller re-issue this session's cookie (the old token is now revoked).
  return { message: "Password changed successfully", user: updatedUser };
}

/**
 * Updates allowed profile fields for the authenticated user.
 */
async function updateUserProfile(userId, role, payload) {
  if (payload.phone !== undefined) {
    const [conflictPhone] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.phone, payload.phone), ne(users.id, userId)))
      .limit(1);

    if (conflictPhone) {
      throw new AppError("PHONE_ALREADY_EXISTS", "Phone number is already in use.", 409);
    }
  }

  if (payload.email) {
    const [conflictEmail] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.email, payload.email), ne(users.id, userId)))
      .limit(1);

    if (conflictEmail) {
      throw new AppError("EMAIL_ALREADY_EXISTS", "Email is already in use.", 409);
    }
  }

  const updates = { updatedAt: new Date() };
  if (payload.name !== undefined) updates.name = payload.name;
  if (payload.phone !== undefined) updates.phone = payload.phone;
  if (payload.email !== undefined) updates.email = payload.email;
  if (payload.level !== undefined && role === "student") {
    updates.level = payload.level;
  }

  const [updated] = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, userId))
    .returning();

  return sanitizeUser(updated);
}

module.exports = {
  resetPasswordByTeacher,
  changeOwnPassword,
  updateUserProfile,
};
