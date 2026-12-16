const { eq, isNotNull, inArray } = require("drizzle-orm");
const { db, pool } = require("../config/db");
const { logger } = require("../utils/logger");
const { quizzes, homeworks, courses } = require("../models");

/**
 * One-time cleanup: hard-deletes quizzes and homeworks that belong to soft-deleted courses.
 * FK cascades remove their pivots, attempts and answers.
 */
async function purgeDeletedCourseAssessments(tx) {
  const deletedCourses = tx.select({ id: courses.id }).from(courses).where(isNotNull(courses.deletedAt));
  const q = await tx.delete(quizzes).where(inArray(quizzes.courseId, deletedCourses)).returning({ id: quizzes.id });
  const h = await tx
    .delete(homeworks)
    .where(inArray(homeworks.courseId, deletedCourses))
    .returning({ id: homeworks.id });
  return { quizzes: q.length, homeworks: h.length };
}

if (require.main === module) {
  (async () => {
    if (!process.argv.includes("--yes")) {
      logger.error("Refusing to purge: pass --yes.");
      process.exitCode = 1;
      return;
    }
    try {
      const counts = await db.transaction((tx) => purgeDeletedCourseAssessments(tx));
      logger.info({ counts }, "Deleted-course assessments purged");
    } catch (err) {
      logger.error({ err }, "Purge failed");
      process.exitCode = 1;
    } finally {
      await pool.end();
    }
  })();
}

module.exports = { purgeDeletedCourseAssessments };
