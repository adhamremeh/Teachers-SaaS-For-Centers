const { db, pool } = require("../config/db");
const { env } = require("../config/env");
const { logger } = require("../utils/logger");
const {
  quizAnswers,
  homeworkAnswers,
  quizStudents,
  homeworkStudents,
  quizQuestions,
  homeworkQuestions,
  quizzes,
  homeworks,
  lessons,
  courseStudents,
  courses,
  questions,
} = require("../models");

/**
 * Hard-deletes all course content (keeps users, levels, audit_logs).
 * Explicit order, so it works even without FK cascades.
 */
async function wipeContent(tx) {
  const counts = {};
  const steps = [
    ["quiz_answers", quizAnswers],
    ["homework_answers", homeworkAnswers],
    ["quiz_students", quizStudents],
    ["homework_students", homeworkStudents],
    ["quiz_questions", quizQuestions],
    ["homework_questions", homeworkQuestions],
    ["quizzes", quizzes],
    ["homeworks", homeworks],
    ["lessons", lessons],
    ["course_students", courseStudents],
    ["courses", courses],
    ["questions", questions],
  ];
  for (const [name, table] of steps) {
    const rows = await tx.delete(table).returning({ id: table.id });
    counts[name] = rows.length;
  }
  return counts;
}

if (require.main === module) {
  (async () => {
    if (!process.argv.includes("--yes") || env.NODE_ENV === "production") {
      logger.error("Refusing to wipe: pass --yes and do not run with NODE_ENV=production.");
      process.exitCode = 1;
      return;
    }
    try {
      const counts = await db.transaction((tx) => wipeContent(tx));
      logger.info({ counts }, "Content wiped");
    } catch (err) {
      logger.error({ err }, "Wipe failed");
      process.exitCode = 1;
    } finally {
      await pool.end();
    }
  })();
}

module.exports = { wipeContent };
