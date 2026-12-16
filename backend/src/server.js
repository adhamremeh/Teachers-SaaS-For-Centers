const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { env } = require("./config/env");
const { pool } = require("./config/db");
const { logger } = require("./utils/logger");
const { errorHandler } = require("./middleware/errorHandler");
const { setupSwagger } = require("./swagger");
const apiRouter = require("./routes");

function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: env.NODE_ENV === "production" ? undefined : false,
    }),
  );
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    }),
  );
  app.use(express.json({ limit: "10mb" }));
  app.use(cookieParser());

  // Swagger API Docs (/api-docs & /api-docs.json)
  setupSwagger(app);

  // Mount all API routes under /api
  app.use("/api", apiRouter);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      code: "ROUTE_NOT_FOUND",
      message: `Cannot ${req.method} ${req.originalUrl}`,
      details: null,
    });
  });

  // Global error handler
  app.use(errorHandler);

  return app;
}

if (require.main === module) {
  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT, env: env.NODE_ENV },
      "Teachers-SaaS Backend listening",
    );
    logger.info(`Swagger API Docs: http://localhost:${env.PORT}/api-docs`);
  });

  const shutdown = (signal) => {
    logger.info({ signal }, "Graceful shutdown initiated");
    server.close(async () => {
      await pool.end();
      logger.info("PostgreSQL pool closed cleanly");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

module.exports = { createApp };
