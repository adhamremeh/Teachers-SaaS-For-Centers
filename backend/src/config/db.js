const { Pool } = require("pg");
const { drizzle } = require("drizzle-orm/node-postgres");
const { env } = require("./env");
const schema = require("../models");
const { logger } = require("../utils/logger");

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
});

pool.on("error", (err) => {
  logger.error({ err }, "Unexpected PostgreSQL idle client error");
});

const db = drizzle(pool, { schema });

module.exports = { pool, db };
