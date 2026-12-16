const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { eq, and, isNull, sql } = require("drizzle-orm");
const { db } = require("../../config/db");
const { env } = require("../../config/env");
const { users } = require("../../models");
const { AppError } = require("../../errors/AppError");
const { logger } = require("../../utils/logger");
const { sanitizeUser, signAuthToken } = require("../../utils/authHelpers");

/**
 * Verifies user credentials by phone number + password, updates lastLoginAt,
 * and returns sanitized user + JWT token.
 */
async function authenticateUser({ phone, password }) {
  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.phone, phone), isNull(users.deletedAt)))
    .limit(1);

  if (!user) {
    throw new AppError("INVALID_CREDENTIALS", "Invalid phone number or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError("INVALID_CREDENTIALS", "Invalid phone number or password", 401);
  }

  if (user.role === "student" && user.blockedAt) {
    throw new AppError("ACCOUNT_BLOCKED", "Your account is blocked. Please contact your teacher.", 403);
  }

  const [updatedUser] = await db
    .update(users)
    .set({ lastLoginAt: new Date(), updatedAt: new Date() })
    .where(eq(users.id, user.id))
    .returning();

  const token = signAuthToken(updatedUser);

  logger.info({ userId: updatedUser.id, role: updatedUser.role }, "User logged in");

  return {
    user: sanitizeUser(updatedUser),
    token,
  };
}

/**
 * Revokes every session of the users owning these tokens by bumping their tokenVersion.
 * Invalid/expired/already-revoked tokens are ignored.
 */
async function revokeTokens(tokens) {
  for (const token of tokens) {
    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
    } catch {
      continue;
    }
    if (typeof decoded.tv !== "number") continue;
    await db
      .update(users)
      .set({ tokenVersion: sql`${users.tokenVersion} + 1` })
      .where(and(eq(users.id, decoded.id), eq(users.tokenVersion, decoded.tv)));
  }
}

module.exports = { authenticateUser, revokeTokens };
