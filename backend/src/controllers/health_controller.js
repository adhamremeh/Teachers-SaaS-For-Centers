const { env } = require("../config/env");
const { pool } = require("../config/db");
const { sendSuccess } = require("../utils/response");

/**
 * GET /api/health
 */
async function getHealth(_req, res) {
  let dbStatus = "unknown";
  try {
    const client = await pool.connect();
    client.release();
    dbStatus = "healthy";
  } catch {
    dbStatus = "unreachable";
  }

  return sendSuccess(res, {
    status: "healthy",
    service: "teachers-saas-backend",
    database: dbStatus,
    port: env.PORT,
    timestamp: new Date().toISOString(),
  });
}

module.exports = { getHealth };
