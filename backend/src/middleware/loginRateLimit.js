const { AppError } = require("../errors/AppError");

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS_PER_PHONE = 5;
const MAX_FAILS_PER_IP = 20;

// shortcut: in-memory, per process; move to Redis if the backend runs as more than one instance.
const failures = new Map(); // key -> { count, resetAt }

function isLocked(key, max) {
  const entry = failures.get(key);
  if (!entry) return false;
  if (entry.resetAt <= Date.now()) {
    failures.delete(key);
    return false;
  }
  return entry.count >= max;
}

function recordFailure(key) {
  const now = Date.now();
  const entry = failures.get(key);
  if (!entry || entry.resetAt <= now) failures.set(key, { count: 1, resetAt: now + WINDOW_MS });
  else entry.count += 1;
}

// Drop expired entries so the map can't grow forever.
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of failures) if (entry.resetAt <= now) failures.delete(key);
}, WINDOW_MS).unref();

/**
 * Brute-force guard for POST /auth/login. Counts only failed attempts (401), per phone and per IP.
 * Must run after validate() so req.body.phone is normalized.
 * Behind a reverse proxy, set app.set("trust proxy", 1) or every user shares one IP bucket.
 */
function loginRateLimit(req, res, next) {
  const phoneKey = `phone:${req.body.phone}`;
  const ipKey = `ip:${req.ip}`;

  if (isLocked(phoneKey, MAX_FAILS_PER_PHONE) || isLocked(ipKey, MAX_FAILS_PER_IP)) {
    return next(
      new AppError("TOO_MANY_ATTEMPTS", "Too many failed login attempts. Try again in 15 minutes.", 429)
    );
  }

  res.on("finish", () => {
    if (res.statusCode === 401) {
      recordFailure(phoneKey);
      recordFailure(ipKey);
    } else if (res.statusCode < 400) {
      failures.delete(phoneKey);
    }
  });
  return next();
}

module.exports = { loginRateLimit };
