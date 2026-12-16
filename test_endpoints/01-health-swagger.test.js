const { assert } = require("./helpers/testClient");

async function runHealthAndSwaggerTests(runner) {
  console.log("\n\x1b[36m[Suite 1] Health, Swagger & 404 Handling\x1b[0m");

  await runner.test("GET /api/health returns 200 and healthy PostgreSQL status", async () => {
    const res = await runner.request("/api/health");
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.data.status, "healthy");
    assert.strictEqual(res.data.data.database, "healthy");
  });

  await runner.test("GET /api-docs/ serves Swagger UI HTML", async () => {
    const res = await runner.request("/api-docs/");
    assert.strictEqual(res.status, 200);
    assert(typeof res.data === "string" && res.data.includes("Teachers-SaaS API Docs"));
  });

  await runner.test("GET /api-docs.json exposes all documented OpenAPI 3.0 routes", async () => {
    const res = await runner.request("/api-docs.json");
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.openapi, "3.0.0");

    const requiredPaths = [
      "/health",
      "/auth/signup",
      "/auth/login",
      "/auth/logout",
      "/auth/me",
      "/auth/reset-password",
      "/auth/change-password",
      "/auth/profile",
      "/students",
      "/students/{id}",
      "/courses",
      "/courses/{id}",
      "/courses/{id}/students",
      "/courses/{id}/enroll",
      "/courses/{id}/enroll/{studentId}",
      "/courses/{courseId}/lessons",
      "/lessons/{id}",
      "/lessons/{id}/complete",
      "/files/upload-url",
      "/files/download-url",
    ];
    for (const p of requiredPaths) {
      assert(res.data.paths[p], `Missing Swagger path: ${p}`);
    }
  });

  await runner.test("GET /api/unknown-route returns 404 ROUTE_NOT_FOUND", async () => {
    const res = await runner.request("/api/unknown-route-xyz");
    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.data.success, false);
    assert.strictEqual(res.data.code, "ROUTE_NOT_FOUND");
  });
}

module.exports = { runHealthAndSwaggerTests };
