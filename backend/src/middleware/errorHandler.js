const { ZodError } = require("zod");
const { AppError } = require("../errors/AppError");
const { logger } = require("../utils/logger");
const { env } = require("../config/env");

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Validation failed",
      details: err.errors.map((e) => ({
        path: e.path.join("."),
        message: e.message,
      })),
    });
  }

  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error({ err, path: req.path, method: req.method }, "Operational 5xx error");
    }
    return res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      details: err.details || null,
    });
  }

  logger.error(
    { err: { message: err.message, stack: err.stack }, path: req.path, method: req.method },
    "Unhandled server error"
  );

  return res.status(500).json({
    success: false,
    code: "INTERNAL_SERVER_ERROR",
    message: env.NODE_ENV === "production" ? "An unexpected error occurred." : err.message,
    details: null,
  });
};

module.exports = { errorHandler };
