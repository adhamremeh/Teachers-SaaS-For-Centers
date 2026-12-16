const jwt = require("jsonwebtoken");
const { eq, and, isNull } = require("drizzle-orm");
const { db } = require("../config/db");
const { env } = require("../config/env");
const { users } = require("../models");
const { AppError } = require("../errors/AppError");
const { readAuthCookie, sanitizeUser } = require("../utils/authHelpers");

/**
 * Extracts JWT from httpOnly cookie first, or falls back to Authorization: Bearer <token>
 * (allowing Swagger UI Authorize button and API clients to authenticate seamlessly).
 */
function extractToken(req) {
  const cookieToken = readAuthCookie(req);
  if (cookieToken) return cookieToken;
  const authHeader = req.headers?.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

async function resolveUserFromToken(token) {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, decoded.id), isNull(users.deletedAt)))
    .limit(1);
  if (!user) return null;
  // Token revoked by logout / password change (pre-tokenVersion tokens have no tv).
  if (decoded.tv !== user.tokenVersion) throw new Error("Token revoked");
  return sanitizeUser(user);
}

/**
 * Verifies JWT (from httpOnly cookie or Bearer header) and attaches the active user to req.user
 */
async function authenticate(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return next(new AppError("UNAUTHORIZED", "Authentication required. Please log in.", 401));
    }

    let user;
    try {
      user = await resolveUserFromToken(token);
    } catch {
      return next(new AppError("INVALID_TOKEN", "Session expired or invalid token.", 401));
    }

    if (!user) {
      return next(new AppError("USER_NOT_FOUND", "User account no longer exists.", 401));
    }

    if (user.role === "student" && user.blockedAt) {
      return next(new AppError("ACCOUNT_BLOCKED", "Your account is blocked. Please contact your teacher.", 403));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Attaches req.user if a valid token is present, otherwise continues with req.user = null
 */
async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    const user = await resolveUserFromToken(token);
    req.user = user && user.role === "student" && user.blockedAt ? null : user;
    return next();
  } catch {
    req.user = null;
    return next();
  }
}

/**
 * Restricts access strictly to users with role === 'teacher' (Admin role)
 */
function requireTeacher(req, _res, next) {
  if (!req.user) {
    return next(new AppError("UNAUTHORIZED", "Authentication required.", 401));
  }
  if (req.user.role !== "teacher") {
    return next(
      new AppError(
        "INSUFFICIENT_PERMISSIONS",
        "Teacher (Admin) privileges are required for this action.",
        403
      )
    );
  }
  return next();
}

/**
 * Restricts access strictly to users with role === 'student'
 */
function requireStudent(req, _res, next) {
  if (!req.user) {
    return next(new AppError("UNAUTHORIZED", "Authentication required.", 401));
  }
  if (req.user.role !== "student") {
    return next(new AppError("INSUFFICIENT_PERMISSIONS", "Student access only.", 403));
  }
  next();
}

module.exports = {
  authenticate,
  optionalAuth,
  requireTeacher,
  requireStudent,
};
