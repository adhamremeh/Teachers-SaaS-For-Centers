// ============================================================================
// Drizzle Schema Barrel Export (All Models & Relations in JavaScript)
// ============================================================================

const users = require("./users");
const courses = require("./courses");
const lessons = require("./lessons");
const questions = require("./questions");
const quizzes = require("./quizzes");
const homeworks = require("./homeworks");
const levels = require("./levels");
const auditLogs = require("./audit_logs");
const appSettings = require("./app_settings");

module.exports = {
  ...users,
  ...courses,
  ...lessons,
  ...questions,
  ...quizzes,
  ...homeworks,
  ...levels,
  ...auditLogs,
  ...appSettings,
};
