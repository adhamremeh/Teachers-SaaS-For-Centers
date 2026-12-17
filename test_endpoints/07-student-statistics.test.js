const { assert } = require("./helpers/testClient");

async function runStudentStatisticsTests(runner, ctx) {
  console.log("\n\x1b[36m[Suite 7] Student Statistics (/statistics/me)\x1b[0m");

  const { teacherCookie: T, testCourseId } = ctx;
  const phone = `016${String(ctx.runId).slice(-8)}`; // own prefix: 019 clashed with suite 2's 0190-0192 phones
  ctx.trackPhones.push(phone);
  const req = (p, o = {}) => runner.request(p, o);
  const q = {};
  const made = []; // [path, id]
  let F; // fresh student cookie
  const stats = async () => {
    const r = await req("/api/statistics/me", { cookie: F.cookie });
    assert.strictEqual(r.status, 200);
    return r.data.data;
  };
  const makeQuiz = async (body, questions) => {
    const r = await req(`/api/courses/${testCourseId}/quizzes`, { method: "POST", cookie: T, body });
    assert.strictEqual(r.status, 201);
    const id = r.data.data.id;
    made.push(["quizzes", id]);
    const put = await req(`/api/quizzes/${id}/questions`, { method: "PUT", cookie: T, body: { questions } });
    assert.strictEqual(put.status, 200);
    return id;
  };
  const submitQuiz = async (id, answers) => {
    const s = await req(`/api/quizzes/${id}/start`, { method: "POST", cookie: F.cookie, body: {} });
    assert.strictEqual(s.status, 200);
    const r = await req(`/api/quizzes/${id}/submit`, { method: "POST", cookie: F.cookie, body: { answers } });
    assert.strictEqual(r.status, 200);
  };

  await runner.test("teacher gets 403; fresh enrolled student starts clean", async () => {
    const asTeacher = await req("/api/statistics/me", { cookie: T });
    assert.strictEqual(asTeacher.status, 403);

    const su = await req("/api/auth/signup", { method: "POST", cookie: T, body: { name: "Stats Student", phone, password: "password123", level: "1st Prep" } });
    assert.strictEqual(su.status, 201);
    const lg = await req("/api/auth/login", { method: "POST", body: { phone, password: "password123" } });
    F = { id: su.data.data.user.id, cookie: lg.authCookie };
    const en = await req(`/api/courses/${testCourseId}/enroll`, { method: "POST", cookie: T, body: { studentId: F.id } });
    assert.strictEqual(en.status, 201);

    const s = await stats();
    assert.strictEqual(s.homework.percent, null);
    assert.strictEqual(s.homework.gradedCount, 0);
    assert.strictEqual(s.quizzes.percent, null);
    assert.strictEqual(s.lessons.completed, 0);
    assert.deepStrictEqual(s.recentResults, []);
    assert.deepStrictEqual(s.upcoming, []);
  });

  await runner.test("auto-graded quiz counts; showGrades:false and awaiting-grading are excluded", async () => {
    const mk = async (key, body) => {
      const r = await req("/api/questions", { method: "POST", cookie: T, body });
      assert.strictEqual(r.status, 201);
      q[key] = r.data.data;
    };
    await mk("mcq", { type: "mcq", name: "Stats 2+2?", choices: ["3", "4"], correctAnswer: "4" });
    await mk("tf", { type: "trueFalse", name: "Stats sky is blue", correctAnswer: "True" });
    await mk("essay", { type: "essay", name: "Stats explain gravity" });

    const auto = await makeQuiz({ name: "Stats Quiz Auto", duration: 10 }, [
      { questionId: q.mcq.id, order: 1, maxPoints: 2 },
      { questionId: q.tf.id, order: 2, maxPoints: 1 },
    ]);
    const hidden = await makeQuiz({ name: "Stats Quiz Hidden Grades", duration: 10, showGrades: false }, [
      { questionId: q.mcq.id, order: 1, maxPoints: 2 },
    ]);
    const manual = await makeQuiz({ name: "Stats Quiz Manual", duration: 10 }, [
      { questionId: q.mcq.id, order: 1, maxPoints: 2 },
      { questionId: q.essay.id, order: 2, maxPoints: 4 },
    ]);

    await submitQuiz(auto, { [q.mcq.id]: "4", [q.tf.id]: "False" }); // 2 / 3
    await submitQuiz(hidden, { [q.mcq.id]: "4" }); // 2 / 2 but hidden
    await submitQuiz(manual, { [q.mcq.id]: "4", [q.essay.id]: "Mass attracts mass." }); // awaiting grading

    const s = await stats();
    assert.strictEqual(s.quizzes.gradedCount, 1);
    assert.strictEqual(s.quizzes.percent, 67);
    assert.strictEqual(s.recentResults.length, 1);
    assert.strictEqual(s.recentResults[0].name, "Stats Quiz Auto");
    assert.strictEqual(s.recentResults[0].percent, 67);
    assert.strictEqual(s.recentResults[0].totalGrade, 2);
    assert.strictEqual(s.recentResults[0].maxTotal, 3);
    assert.strictEqual(s.upcoming.length, 0); // all submitted
  });

  await runner.test("upcoming lists unsubmitted open/future items; closed ones stay out", async () => {
    const day = 24 * 3600 * 1000;
    const iso = (d) => new Date(Date.now() + d * day).toISOString();
    const future = await makeQuiz(
      { name: "Stats Quiz Future", duration: 10, openAt: iso(2), closeAt: iso(5) },
      [{ questionId: q.mcq.id, order: 1, maxPoints: 1 }]
    );
    await makeQuiz(
      { name: "Stats Quiz Closed", duration: 10, openAt: iso(-10), closeAt: iso(-3) },
      [{ questionId: q.mcq.id, order: 1, maxPoints: 1 }]
    );
    const hw = await req(`/api/courses/${testCourseId}/homeworks`, { method: "POST", cookie: T, body: { name: "Stats HW No Deadline" } });
    assert.strictEqual(hw.status, 201);
    made.push(["homeworks", hw.data.data.id]);
    const put = await req(`/api/homeworks/${hw.data.data.id}/questions`, {
      method: "PUT",
      cookie: T,
      body: { questions: [{ questionId: q.tf.id, order: 1, maxPoints: 1 }] },
    });
    assert.strictEqual(put.status, 200);

    const s = await stats();
    assert.deepStrictEqual(s.upcoming.map((u) => u.name), ["Stats Quiz Future", "Stats HW No Deadline"]); // null closeAt last
    assert.strictEqual(s.upcoming[0].status, "upcoming");
    assert.strictEqual(s.upcoming[0].id, future);
    assert.strictEqual(s.upcoming[1].status, "open");
    assert.strictEqual(s.upcoming[1].closeAt, null);
  });

  await runner.test("cleanup: delete assessments and bank questions", async () => {
    for (const [path, id] of made) {
      const d = await req(`/api/${path}/${id}`, { method: "DELETE", cookie: T });
      assert.strictEqual(d.status, 200);
    }
    for (const x of Object.values(q)) {
      const d = await req(`/api/questions/${x.id}`, { method: "DELETE", cookie: T });
      assert.strictEqual(d.status, 200);
    }
  });
}

module.exports = { runStudentStatisticsTests };
