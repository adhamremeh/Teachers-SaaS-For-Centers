const { assert } = require("./helpers/testClient");

async function runStudentsAndCoursesTests(runner, ctx) {
  console.log("\n\x1b[36m[Suite 3] Students Management & Courses / Enrollments\x1b[0m");

  const { teacherCookie, studentCookie, studentUser } = ctx;
  let courseId = null;

  await runner.test("GET /api/students blocks student (403) and supports search + pagination for teacher", async () => {
    const forbidden = await runner.request("/api/students", { cookie: studentCookie });
    assert.strictEqual(forbidden.status, 403);

    const res = await runner.request(`/api/students?search=${encodeURIComponent(studentUser.phone)}&page=1&limit=10`, {
      cookie: teacherCookie,
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.length, 1);
    assert.strictEqual(res.data.meta.total, 1);
  });

  await runner.test("GET /api/students/:id returns student details & validates UUID", async () => {
    const badUuid = await runner.request("/api/students/not-a-uuid", { cookie: teacherCookie });
    assert.strictEqual(badUuid.status, 400);

    const missing = await runner.request("/api/students/00000000-0000-4000-8000-000000000000", {
      cookie: teacherCookie,
    });
    assert.strictEqual(missing.status, 404);

    const ok = await runner.request(`/api/students/${studentUser.id}`, { cookie: teacherCookie });
    assert.strictEqual(ok.status, 200);
    assert.strictEqual(ok.data.data.id, studentUser.id);
    assert(Array.isArray(ok.data.data.enrollments));
  });

  await runner.test("POST /api/courses blocks student (403) and allows teacher to create course (201)", async () => {
    const forbidden = await runner.request("/api/courses", {
      method: "POST",
      cookie: studentCookie,
      body: { name: "Student Course", level: "Grade 12" },
    });
    assert.strictEqual(forbidden.status, 403);

    const ok = await runner.request("/api/courses", {
      method: "POST",
      cookie: teacherCookie,
      body: {
        name: `Suite Course ${ctx.runId}`,
        level: "Grade 12",
        description: "Temporary automated test course",
      },
    });
    assert.strictEqual(ok.status, 201);
    courseId = ok.data.data.id;
    ctx.trackCourseIds.push(courseId);
  });

  await runner.test("GET /api/courses & /api/courses/:id isolate unenrolled students (403 NOT_ENROLLED)", async () => {
    const studentListBefore = await runner.request("/api/courses", { cookie: studentCookie });
    assert.strictEqual(studentListBefore.status, 200);
    assert(!studentListBefore.data.data.some((c) => c.id === courseId));

    const forbidden = await runner.request(`/api/courses/${courseId}`, { cookie: studentCookie });
    assert.strictEqual(forbidden.status, 403);
    assert.strictEqual(forbidden.data.code, "NOT_ENROLLED");

    const teacherView = await runner.request(`/api/courses/${courseId}`, { cookie: teacherCookie });
    assert.strictEqual(teacherView.status, 200);
    assert.strictEqual(teacherView.data.data.enrolledStudentsCount, 0);
  });

  await runner.test("PATCH /api/courses/:id updates course details", async () => {
    const res = await runner.request(`/api/courses/${courseId}`, {
      method: "PATCH",
      cookie: teacherCookie,
      body: { name: `Updated Suite Course ${ctx.runId}`, description: "Updated desc" },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.name, `Updated Suite Course ${ctx.runId}`);
  });

  await runner.test("POST /api/courses/:id/enroll enrolls student (201) & prevents duplicates (409)", async () => {
    const ok = await runner.request(`/api/courses/${courseId}/enroll`, {
      method: "POST",
      cookie: teacherCookie,
      body: { studentId: studentUser.id },
    });
    assert.strictEqual(ok.status, 201);

    const dup = await runner.request(`/api/courses/${courseId}/enroll`, {
      method: "POST",
      cookie: teacherCookie,
      body: { studentId: studentUser.id },
    });
    assert.strictEqual(dup.status, 409);
    assert.strictEqual(dup.data.code, "ALREADY_ENROLLED");

    // Now student sees the course
    const studentView = await runner.request(`/api/courses/${courseId}`, { cookie: studentCookie });
    assert.strictEqual(studentView.status, 200);
  });

  await runner.test("GET /api/courses/:id/students lists enrolled students for teacher", async () => {
    const res = await runner.request(`/api/courses/${courseId}/students`, {
      cookie: teacherCookie,
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.length, 1);
    assert.strictEqual(res.data.data[0].studentId, studentUser.id);
  });

  ctx.testCourseId = courseId;
}

async function runCleanupMutationTests(runner, ctx) {
  console.log("\n\x1b[36m[Suite 5] Unenroll & Soft-Delete Cleanup Endpoints\x1b[0m");

  const { teacherCookie, studentUser, testCourseId } = ctx;

  await runner.test("DELETE /api/courses/:id/enroll/:studentId removes student enrollment", async () => {
    const res = await runner.request(`/api/courses/${testCourseId}/enroll/${studentUser.id}`, {
      method: "DELETE",
      cookie: teacherCookie,
    });
    assert.strictEqual(res.status, 200);
  });

  await runner.test("DELETE /api/courses/:id soft-deletes course & returns 404 afterwards", async () => {
    const del = await runner.request(`/api/courses/${testCourseId}`, {
      method: "DELETE",
      cookie: teacherCookie,
    });
    assert.strictEqual(del.status, 200);

    const after = await runner.request(`/api/courses/${testCourseId}`, { cookie: teacherCookie });
    assert.strictEqual(after.status, 404);
  });

  await runner.test("DELETE /api/students/:id is center-only; center soft-deletes student & prevents subsequent login", async () => {
    const asTeacher = await runner.request(`/api/students/${studentUser.id}`, {
      method: "DELETE",
      cookie: teacherCookie,
    });
    assert.strictEqual(asTeacher.status, 403);

    const del = await runner.request(`/api/students/${studentUser.id}`, {
      method: "DELETE",
      cookie: ctx.centerCookie,
    });
    assert.strictEqual(del.status, 200);

    const login = await runner.request("/api/auth/login", {
      method: "POST",
      body: { phone: studentUser.phone, password: "newPass123" },
    });
    assert.strictEqual(login.status, 401);
  });
}

module.exports = {
  runStudentsAndCoursesTests,
  runCleanupMutationTests,
};
