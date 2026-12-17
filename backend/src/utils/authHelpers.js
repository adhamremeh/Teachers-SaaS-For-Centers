const jwt = require("jsonwebtoken");
const { env } = require("../config/env");

// Separate cookies per role: both apps share the "localhost" cookie jar (ports don't isolate cookies).
// Center, teacher and assistant all use the dashboard app, so they share its cookie.
const COOKIE_BY_ROLE = { teacher: "teacher_token", assistant: "teacher_token", center: "teacher_token", student: "student_token" };
const APP_HEADER = "x-app";

/**
 * Strips spaces, dashes, and parentheses, and normalizes Egyptian numbers (+201... -> 01...).
 */
function normalizePhone(phone) {
  let cleaned = String(phone).trim().replace(/[\s\-()]/g, "");
  if (/^(\+2|002|2)01\d{9}$/.test(cleaned)) {
    cleaned = cleaned.replace(/^(\+2|002|2)/, "");
  }
  return cleaned;
}

/**
 * Strip sensitive fields before returning user data in responses
 */
function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
    level: user.level,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    blockedAt: user.blockedAt ?? null,
  };
}

/**
 * Sign a JWT token for the authenticated user.
 * tv = users.token_version; bumping it in the DB revokes every token issued before.
 */
function signAuthToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, tv: user.tokenVersion ?? 0 },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

function setAuthCookie(res, token, role) {
  // Cookie lives exactly as long as the token (JWT_EXPIRES_IN is the single source of truth).
  const { exp } = jwt.decode(token);
  res.cookie(COOKIE_BY_ROLE[role] || COOKIE_BY_ROLE.student, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    maxAge: exp * 1000 - Date.now(),
    path: "/",
  });
}

/** Cookie names of the app named in the X-App header, or all of them when absent. */
function appCookieNames(req) {
  const app = req.headers[APP_HEADER];
  return COOKIE_BY_ROLE[app] ? [COOKIE_BY_ROLE[app]] : [...new Set(Object.values(COOKIE_BY_ROLE))];
}

/** Tokens that a logout from this request would clear. */
function readAppAuthCookies(req) {
  return appCookieNames(req).map((name) => req.cookies?.[name]).filter(Boolean);
}

/** Clears the cookie of the app named in the X-App header, or both when absent. */
function clearAuthCookie(req, res) {
  for (const name of appCookieNames(req)) {
    res.clearCookie(name, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.NODE_ENV === "production",
      path: "/",
    });
  }
}

/** Picks the token for the calling app (X-App header), else any role cookie. */
function readAuthCookie(req) {
  const app = req.headers[APP_HEADER];
  if (COOKIE_BY_ROLE[app]) return req.cookies?.[COOKIE_BY_ROLE[app]] || null;
  return req.cookies?.[COOKIE_BY_ROLE.teacher] || req.cookies?.[COOKIE_BY_ROLE.student] || null;
}

module.exports = {
  readAuthCookie,
  readAppAuthCookies,
  normalizePhone,
  sanitizeUser,
  signAuthToken,
  setAuthCookie,
  clearAuthCookie,
};
