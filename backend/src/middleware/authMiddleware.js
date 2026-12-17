const jwt = require("jsonwebtoken");
const { eq, and, isNull, asc } = require("drizzle-orm");
const { db } = require("../config/db");
const { env } = require("../config/env");
const { users, teacherAssistants } = require("../models");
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

/** Active (not deleted, not blocked) teachers an assistant works for, oldest link first. */
async function assistantTeachers(assistantId) {
  return db
    .select({ id: users.id, name: users.name })
    .from(teacherAssistants)
    .innerJoin(users, eq(users.id, teacherAssistants.teacherId))
    .where(and(eq(teacherAssistants.assistantId, assistantId), isNull(users.deletedAt), isNull(users.blockedAt)))
    .orderBy(asc(teacherAssistants.createdAt));
}

/**
 * The teacher whose data a staff request works on ("workspace").
 * Teacher: themself. Assistant: the X-Teacher-Id header when linked, else the first linked teacher.
 */
async function resolveWorkspace(req, user) {
  if (user.role === "teacher") return { teacherId: user.id };
  if (user.role !== "assistant") return {};
  const teachers = await assistantTeachers(user.id);
  const wanted = req.headers["x-teacher-id"];
  const picked = teachers.find((t) => t.id === wanted) || teachers[0];
  return { teacherId: picked ? picked.id : null, teachers };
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

    if (user.role !== "center" && user.blockedAt) {
      return next(new AppError("ACCOUNT_BLOCKED", "Your account is blocked. Please contact your center.", 403));
    }

    req.user = { ...user, ...(await resolveWorkspace(req, user)) };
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
    req.user = !user || (user.role !== "center" && user.blockedAt) ? null : { ...user, ...(await resolveWorkspace(req, user)) };
    return next();
  } catch {
    req.user = null;
    return next();
  }
}

/**
 * Teacher or assistant working inside a teacher's space (req.user.teacherId is set).
 */
function requireTeacher(req, _res, next) {
  if (!req.user) {
    return next(new AppError("UNAUTHORIZED", "Authentication required.", 401));
  }
  if (req.user.role !== "teacher" && req.user.role !== "assistant") {
    return next(new AppError("INSUFFICIENT_PERMISSIONS", "Teacher or assistant privileges are required.", 403));
  }
  if (!req.user.teacherId) {
    return next(new AppError("NO_TEACHER_ASSIGNED", "This assistant is not assigned to any active teacher.", 403));
  }
  return next();
}

/** Center admin only. */
function requireCenter(req, _res, next) {
  if (!req.user) {
    return next(new AppError("UNAUTHORIZED", "Authentication required.", 401));
  }
  if (req.user.role !== "center") {
    return next(new AppError("INSUFFICIENT_PERMISSIONS", "Center admin privileges are required.", 403));
  }
  return next();
}

/** Center admin, or teacher/assistant inside a teacher's space. */
function requireStaffOrCenter(req, res, next) {
  if (req.user?.role === "center") return next();
  return requireTeacher(req, res, next);
}

/**
 * Content routes (courses, lessons, assessments, files) are for students and staff only.
 * Blocks the center admin, and assistants with no active teacher.
 */
function denyCenter(req, _res, next) {
  if (req.user?.role === "center") {
    return next(new AppError("INSUFFICIENT_PERMISSIONS", "Not available for the center admin.", 403));
  }
  if (req.user?.role === "assistant" && !req.user.teacherId) {
    return next(new AppError("NO_TEACHER_ASSIGNED", "This assistant is not assigned to any active teacher.", 403));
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
  requireCenter,
  requireStaffOrCenter,
  denyCenter,
  requireStudent,
  assistantTeachers,
};
