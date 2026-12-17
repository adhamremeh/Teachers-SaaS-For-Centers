const { execSync } = require("node:child_process");
const path = require("node:path");
const {
  TestRunner,
  createApp,
  pool,
  cleanupTestArtifacts,
} = require("./helpers/testClient");

const { runHealthAndSwaggerTests } = require("./01-health-swagger.test");
const { runAuthTests } = require("./02-auth.test");
const {
  runStudentsAndCoursesTests,
  runCleanupMutationTests,
} = require("./03-students-courses.test");
const { runLessonsAndFilesTests } = require("./04-lessons-files.test");
const { runAssessmentsTests } = require("./05-assessments.test");
const { runBlockAndFilterTests } = require("./06-student-block-filters.test");
const { runStudentStatisticsTests } = require("./07-student-statistics.test");
const { runCenterIsolationTests } = require("./08-center-isolation.test");

const rootDir = path.resolve(__dirname, "..");

function ensureSeededBaseline() {
  // Ensures teacher@learnflow.edu exists in case DB was wiped before testing
  execSync("node src/scripts/seed.js", {
    cwd: path.join(rootDir, "backend"),
    stdio: "ignore",
  });
}

async function main() {
  console.log("\n🧪 ===============================================");
  console.log("   Teachers-SaaS Full Endpoints Test Suite");
  console.log("==================================================");

  ensureSeededBaseline();

  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const runner = new TestRunner(baseUrl);
  const ctx = {
    runId: Date.now(),
    trackPhones: [],
    trackCourseIds: [],
    trackFileKeys: [],
  };

  try {
    await runHealthAndSwaggerTests(runner);
    await runAuthTests(runner, ctx);
    await runStudentsAndCoursesTests(runner, ctx);
    await runLessonsAndFilesTests(runner, ctx);
    await runAssessmentsTests(runner, ctx);
    await runBlockAndFilterTests(runner, ctx);
    await runStudentStatisticsTests(runner, ctx);
    await runCenterIsolationTests(runner, ctx);
    await runCleanupMutationTests(runner, ctx);
  } finally {
    await cleanupTestArtifacts(ctx);
    server.close();
    await pool.end();
  }

  console.log("\n==================================================");
  console.log(
    `   Results: \x1b[32m${runner.passed} Passed\x1b[0m | \x1b[${runner.failed ? "31" : "32"}m${runner.failed} Failed\x1b[0m`
  );
  console.log("==================================================\n");

  if (runner.failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Fatal test runner error:", err);
  process.exit(1);
});
