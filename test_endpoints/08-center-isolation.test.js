const { assert } = require("./helpers/testClient");

/**
 * Center / teacher / assistant isolation. Uses seed accounts:
 * center 01000000000, teacher A 01001234567 (has content), teacher B 01009876543,
 * assistant 01005556666 (works for A and B). Sara (01223456789) is linked to A and B.
 */
async function runCenterIsolationTests(runner, ctx) {
  console.log("\n\x1b[36m[Suite 8] Center, Teachers & Assistants Isolation\x1b[0m");

  const req = (p, o = {}) => runner.request(p, o);
  const login = async (phone) => {
    const r = await req("/api/auth/login", { method: "POST", body: { phone, password: "password123" } });
    assert.strictEqual(r.status, 200, `login ${phone}`);
    return { cookie: r.authCookie, user: r.data.data.user };
  };
  const A = ctx.teacherCookie;
  const C = ctx.centerCookie;
  let B, asst, teacherB;
  let courseA, lessonA, quizA, attemptA, questionA, onlyAStudent, sara;

  await runner.test("setup: teacher B + assistant log in; collect teacher A's ids", async () => {
    const b = await login("01009876543");
    B = b.cookie;
    teacherB = b.user;
    asst = (await login("01005556666")).cookie;

    const courses = await req("/api/courses?limit=100", { cookie: A });
    courseA = courses.data.data.find((c) => c.teacherId === ctx.teacherUser.id && !c.name.startsWith("Updated Suite"));
    assert.ok(courseA, "teacher A has a seeded course");
    const lessons = await req(`/api/courses/${courseA.id}/lessons`, { cookie: A });
    lessonA = lessons.data.data[0].id;
    // A quiz of teacher A that has a submission, so the grading routes get checked too.
    for (const c of courses.data.data.filter((x) => x.teacherId === ctx.teacherUser.id)) {
      const quizzes = await req(`/api/courses/${c.id}/quizzes`, { cookie: A });
      const withAttempts = quizzes.data.data.find((q) => q.submittedCount > 0);
      if (!withAttempts) continue;
      quizA = withAttempts.id;
      const subs = await req(`/api/quizzes/${quizA}/submissions`, { cookie: A });
      attemptA = subs.data.data.find((x) => x.submittedAt)?.attemptId;
      break;
    }
    assert.ok(attemptA, "seed has a submitted quiz attempt of teacher A");
    const qs = await req("/api/questions?limit=1", { cookie: A });
    questionA = qs.data.data[0].id;

    const students = await req("/api/students?limit=100", { cookie: A });
    sara = students.data.data.find((s) => s.phone === "01223456789");
    onlyAStudent = students.data.data.find((s) => s.phone === "01112345678");
    assert.ok(sara && onlyAStudent);
  });

  await runner.test("teacher B sees none of teacher A's courses, questions or unlinked students", async () => {
    const courses = await req("/api/courses?limit=100", { cookie: B });
    assert.strictEqual(courses.status, 200);
    assert.ok(courses.data.data.every((c) => c.teacherId === teacherB.id));
    const qs = await req("/api/questions?limit=100", { cookie: B });
    assert.ok(qs.data.data.every((q) => q.id !== questionA));
    const students = await req("/api/students?limit=100", { cookie: B });
    const ids = students.data.data.map((s) => s.id);
    assert.ok(ids.includes(sara.id), "shared student is visible");
    assert.ok(!ids.includes(onlyAStudent.id), "A-only student is hidden");
  });

  await runner.test("teacher B gets 404 on every by-id route of teacher A", async () => {
    const checks = [
      ["GET", `/api/courses/${courseA.id}`],
      ["PATCH", `/api/courses/${courseA.id}`, { name: "Hijack" }],
      ["DELETE", `/api/courses/${courseA.id}`],
      ["GET", `/api/courses/${courseA.id}/students`],
      ["GET", `/api/courses/${courseA.id}/lessons`],
      ["POST", `/api/courses/${courseA.id}/lessons`, { name: "Hijack lesson", order: 9, isVisible: false, sections: {} }],
      ["GET", `/api/courses/${courseA.id}/quizzes`],
      ["GET", `/api/lessons/${lessonA}`],
      ["PATCH", `/api/lessons/${lessonA}`, { name: "Hijack" }],
      ["DELETE", `/api/lessons/${lessonA}`],
      ["GET", `/api/quizzes/${quizA}`],
      ["PATCH", `/api/quizzes/${quizA}`, { name: "Hijack" }],
      ["DELETE", `/api/quizzes/${quizA}`],
      ["GET", `/api/quizzes/${quizA}/submissions`],
      ["PATCH", `/api/questions/${questionA}`, { name: "Hijack" }],
      ["DELETE", `/api/questions/${questionA}`],
      ["GET", `/api/students/${onlyAStudent.id}`],
      ["PATCH", `/api/students/${onlyAStudent.id}`, { name: "Hijack" }],
    ];
    if (attemptA) {
      const sub = await req(`/api/quizzes/${quizA}/submissions/${attemptA}`, { cookie: A });
      const questionId = sub.data.data.answers[0].questionId;
      checks.push(["GET", `/api/quizzes/${quizA}/submissions/${attemptA}`]);
      checks.push(["PATCH", `/api/quizzes/${quizA}/submissions/${attemptA}/grades`, { grades: [{ questionId, grade: 0 }] }]);
    }
    for (const [method, path, body] of checks) {
      const r = await req(path, { method, cookie: B, body });
      // Exactly 404: a 400 would mean validation ran first and the ownership check went untested.
      assert.strictEqual(r.status, 404, `${method} ${path} -> ${r.status} ${r.data?.code}`);
    }
  });

  await runner.test("teacher B cannot use A's questions, enroll A-only students, or reset their password", async () => {
    const course = await req("/api/courses", { method: "POST", cookie: B, body: { name: `B Course ${ctx.runId}`, level: "1st Prep" } });
    assert.strictEqual(course.status, 201);
    ctx.trackCourseIds.push(course.data.data.id);
    const quiz = await req(`/api/courses/${course.data.data.id}/quizzes`, { method: "POST", cookie: B, body: { name: "B quiz" } });
    assert.strictEqual(quiz.status, 201);
    const setQ = await req(`/api/quizzes/${quiz.data.data.id}/questions`, {
      method: "PUT",
      cookie: B,
      body: { questions: [{ questionId: questionA, order: 1, maxPoints: 1 }] },
    });
    assert.strictEqual(setQ.status, 400);
    assert.strictEqual(setQ.data.code, "UNKNOWN_QUESTIONS");

    const enroll = await req(`/api/courses/${course.data.data.id}/enroll`, { method: "POST", cookie: B, body: { studentId: onlyAStudent.id } });
    assert.strictEqual(enroll.status, 404);
    const enrollSara = await req(`/api/courses/${course.data.data.id}/enroll`, { method: "POST", cookie: B, body: { studentId: sara.id } });
    assert.strictEqual(enrollSara.status, 201);

    const reset = await req("/api/auth/reset-password", { method: "POST", cookie: B, body: { userId: onlyAStudent.id, newPassword: "hijack99" } });
    assert.strictEqual(reset.status, 404);
    const resetStaff = await req("/api/auth/reset-password", { method: "POST", cookie: B, body: { phone: "01000000000", newPassword: "hijack99" } });
    assert.strictEqual(resetStaff.status, 404);
  });

  await runner.test("assistant works in the teacher picked by X-Teacher-Id, and is refused unlinked teachers", async () => {
    const me = await req("/api/auth/me", { cookie: asst });
    assert.strictEqual(me.status, 200);
    assert.strictEqual(me.data.data.user.teachers.length, 2);

    const asA = await req(`/api/courses/${courseA.id}`, { cookie: asst, headers: { "X-Teacher-Id": ctx.teacherUser.id } });
    assert.strictEqual(asA.status, 200);
    const asB = await req(`/api/courses/${courseA.id}`, { cookie: asst, headers: { "X-Teacher-Id": teacherB.id } });
    assert.strictEqual(asB.status, 404);
    // An unlinked id falls back to the first linked teacher, never to the requested one.
    const bogus = await req("/api/courses?limit=100", { cookie: asst, headers: { "X-Teacher-Id": "00000000-0000-4000-8000-000000000000" } });
    assert.strictEqual(bogus.status, 200);
    assert.ok(bogus.data.data.every((c) => [ctx.teacherUser.id, teacherB.id].includes(c.teacherId)));

    const staff = await req("/api/auth/staff", { cookie: asst });
    assert.strictEqual(staff.status, 403);
  });

  await runner.test("center is refused teaching routes but manages staff, students and overview", async () => {
    for (const path of ["/api/courses", `/api/lessons/${lessonA}`, `/api/quizzes/${quizA}`, "/api/questions", "/api/statistics"]) {
      const r = await req(path, { cookie: C });
      assert.strictEqual(r.status, 403, path);
    }
    const staff = await req("/api/auth/staff", { cookie: C });
    assert.strictEqual(staff.status, 200);
    assert.ok(staff.data.data.some((u) => u.role === "teacher" && u.id === teacherB.id));

    const students = await req("/api/students?limit=100", { cookie: C });
    const s = students.data.data.find((x) => x.id === sara.id);
    assert.strictEqual(s.teachers.length, 2);

    const overview = await req("/api/statistics/center", { cookie: C });
    assert.strictEqual(overview.status, 200);
    assert.ok(overview.data.data.totals.teachers >= 2);
    assert.ok(overview.data.data.teachers.find((t) => t.id === teacherB.id));

    const o = overview.data.data;
    assert.strictEqual(typeof o.newStudents.thisMonth, "number");
    assert.strictEqual(typeof o.newStudents.lastMonth, "number");
    assert.strictEqual(o.atRisk.avgBelow, 50);
    assert.ok(o.atRisk.students.every((x) => x.missed >= o.atRisk.missedAtLeast || (x.average !== null && x.average < o.atRisk.avgBelow)));

    const none = await req("/api/students?teacherId=none&limit=100", { cookie: C });
    assert.strictEqual(none.status, 200);
    assert.ok(none.data.data.every((x) => x.teachers.length === 0));
    assert.ok(!none.data.data.some((x) => x.id === sara.id));
    assert.strictEqual(none.data.meta.total, o.totals.unassignedStudents);

    const asTeacher = await req("/api/statistics/center", { cookie: A });
    assert.strictEqual(asTeacher.status, 403);
  });

  await runner.test("center links/unlinks a student; unlink drops enrollments in that teacher's courses", async () => {
    const set = await req(`/api/students/${onlyAStudent.id}/teachers`, {
      method: "PUT",
      cookie: C,
      body: { teacherIds: [ctx.teacherUser.id, teacherB.id] },
    });
    assert.strictEqual(set.status, 200);
    const seen = await req(`/api/students/${onlyAStudent.id}`, { cookie: B });
    assert.strictEqual(seen.status, 200);
    assert.ok(seen.data.data.enrollments.every((e) => e.courseId !== courseA.id), "B sees only B's enrollments");

    const back = await req(`/api/students/${onlyAStudent.id}/teachers`, {
      method: "PUT",
      cookie: C,
      body: { teacherIds: [ctx.teacherUser.id] },
    });
    assert.strictEqual(back.status, 200);
    const hidden = await req(`/api/students/${onlyAStudent.id}`, { cookie: B });
    assert.strictEqual(hidden.status, 404);
  });

  await runner.test("teacher 'remove from my list' unlinks and drops only their own enrollments", async () => {
    const r = await req(`/api/students/${sara.id}/link`, { method: "DELETE", cookie: B });
    assert.strictEqual(r.status, 200);
    const gone = await req(`/api/students/${sara.id}`, { cookie: B });
    assert.strictEqual(gone.status, 404);
    const stillA = await req(`/api/students/${sara.id}`, { cookie: A });
    assert.strictEqual(stillA.status, 200);
    assert.ok(stillA.data.data.enrollments.length > 0);
    // Restore seed state.
    await req(`/api/students/${sara.id}/teachers`, { method: "PUT", cookie: C, body: { teacherIds: [ctx.teacherUser.id, teacherB.id] } });
  });

  await runner.test("blocked teacher cannot log in; teacher with courses cannot be deleted", async () => {
    const del = await req(`/api/auth/staff/${teacherB.id}`, { method: "DELETE", cookie: C });
    assert.strictEqual(del.status, 409);
    assert.strictEqual(del.data.code, "TEACHER_HAS_COURSES");

    const blk = await req(`/api/auth/staff/${teacherB.id}/block`, { method: "POST", cookie: C });
    assert.strictEqual(blk.status, 200);
    const lg = await req("/api/auth/login", { method: "POST", body: { phone: "01009876543", password: "password123" } });
    assert.strictEqual(lg.status, 403);
    assert.strictEqual(lg.data.code, "ACCOUNT_BLOCKED");
    const oldSession = await req("/api/courses", { cookie: B });
    assert.strictEqual(oldSession.status, 401);

    const ub = await req(`/api/auth/staff/${teacherB.id}/unblock`, { method: "POST", cookie: C });
    assert.strictEqual(ub.status, 200);
  });
}

module.exports = { runCenterIsolationTests };
