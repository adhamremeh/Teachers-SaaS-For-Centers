const { assert } = require("./helpers/testClient");

async function runAssessmentsTests(runner, ctx) {
  console.log("\n\x1b[36m[Suite 5] Question Bank, Quizzes & Homeworks\x1b[0m");

  const { teacherCookie: T, studentCookie: S, testCourseId } = ctx;
  const q = {}; // bank questions
  let quizId, hwId, attemptId, essayAnswerQ;
  const req = (path, opts = {}) => runner.request(path, opts);

  await runner.test("complete answers match across Arabic digits, spaces and case", async () => {
    const { normalizeAnswer: n } = require("../backend/src/utils/normalizeAnswer");
    assert.strictEqual(n("١٢"), n("12"));
    assert.strictEqual(n(" -۷ "), n("-7"));
    assert.strictEqual(n("Cairo  City"), n("cairo city"));
    assert.notStrictEqual(n("12"), n("21"));
  });

  await runner.test("teacher creates bank questions; validation + student blocked", async () => {
    const bad = await req("/api/questions", { method: "POST", cookie: T, body: { type: "mcq", name: "x", choices: ["a", "b"], correctAnswer: "z" } });
    assert.strictEqual(bad.status, 400);
    const blocked = await req("/api/questions", { cookie: S });
    assert.strictEqual(blocked.status, 403);

    const mk = async (key, body) => {
      const r = await req("/api/questions", { method: "POST", cookie: T, body });
      assert.strictEqual(r.status, 201);
      q[key] = r.data.data;
    };
    await mk("mcq", { type: "mcq", name: "Suite 2+2?", choices: ["3", "4"], correctAnswer: "4" });
    await mk("tf", { type: "trueFalse", name: "Suite sky is blue", correctAnswer: "True" });
    await mk("essay", { type: "essay", name: "Suite explain gravity" });
    assert.deepStrictEqual(q.tf.choices, ["True", "False"]);
    ctx.questionIds = Object.values(q).map((x) => x.id);
  });

  await runner.test("teacher creates quiz and attaches questions", async () => {
    const r = await req(`/api/courses/${testCourseId}/quizzes`, {
      method: "POST",
      cookie: T,
      body: { name: "Suite Quiz", duration: 10, password: "pw123" },
    });
    assert.strictEqual(r.status, 201);
    quizId = r.data.data.id;

    const put = await req(`/api/quizzes/${quizId}/questions`, {
      method: "PUT",
      cookie: T,
      body: {
        questions: [
          { questionId: q.mcq.id, order: 1, maxPoints: 2 },
          { questionId: q.tf.id, order: 2, maxPoints: 1 },
          { questionId: q.essay.id, order: 3, maxPoints: 4 },
        ],
      },
    });
    assert.strictEqual(put.status, 200);
    assert.strictEqual(put.data.data.questions.length, 3);
    const dup = await req(`/api/quizzes/${quizId}/questions`, {
      method: "PUT",
      cookie: T,
      body: { questions: [{ questionId: q.mcq.id, order: 1, maxPoints: 1 }, { questionId: q.mcq.id, order: 2, maxPoints: 1 }] },
    });
    assert.strictEqual(dup.status, 400);
  });

  await runner.test("student list/start never leak password or correctAnswer; wrong password 403", async () => {
    const list = await req(`/api/courses/${testCourseId}/quizzes`, { cookie: S });
    assert.strictEqual(list.status, 200);
    const text = JSON.stringify(list.data);
    assert.ok(!text.includes("pw123") && !text.includes("correctAnswer") && !text.includes('"password"'));
    const item = list.data.data.find((x) => x.id === quizId);
    assert.strictEqual(item.requiresPassword, true);
    assert.strictEqual(item.myStatus, "open");
    assert.strictEqual(item.totalPoints, 7);

    const wrong = await req(`/api/quizzes/${quizId}/start`, { method: "POST", cookie: S, body: { password: "nope" } });
    assert.strictEqual(wrong.status, 403);
    assert.strictEqual(wrong.data.code, "INVALID_PASSWORD");

    const s1 = await req(`/api/quizzes/${quizId}/start`, { method: "POST", cookie: S, body: { password: "pw123" } });
    assert.strictEqual(s1.status, 200);
    assert.ok(!JSON.stringify(s1.data).includes("correctAnswer"));
    attemptId = s1.data.data.attemptId;
    essayAnswerQ = q.essay.id;
    const s2 = await req(`/api/quizzes/${quizId}/start`, { method: "POST", cookie: S, body: {} });
    assert.strictEqual(s2.data.data.attemptId, attemptId);
  });

  await runner.test("draft autosave, submit -> awaiting_grading, locked afterwards", async () => {
    const draft = await req(`/api/quizzes/${quizId}/answers`, {
      method: "PUT",
      cookie: S,
      body: { answers: { [q.essay.id]: "draft text" } },
    });
    assert.strictEqual(draft.status, 200);
    const resume = await req(`/api/quizzes/${quizId}/start`, { method: "POST", cookie: S, body: {} });
    assert.strictEqual(resume.data.data.answers[q.essay.id], "draft text");

    const sub = await req(`/api/quizzes/${quizId}/submit`, {
      method: "POST",
      cookie: S,
      body: { answers: { [q.mcq.id]: "4", [q.tf.id]: "False", [q.essay.id]: "Mass attracts mass." } },
    });
    assert.strictEqual(sub.status, 200);
    assert.strictEqual(sub.data.data.status, "awaiting_grading");
    assert.ok(!JSON.stringify(sub.data).includes("correctAnswer"));

    const again = await req(`/api/quizzes/${quizId}/start`, { method: "POST", cookie: S, body: {} });
    assert.strictEqual(again.status, 409);
    const again2 = await req(`/api/quizzes/${quizId}/submit`, { method: "POST", cookie: S, body: { answers: {} } });
    assert.strictEqual(again2.status, 409);
  });

  await runner.test("teacher: questions locked after attempts; used question undeletable/uneditable", async () => {
    const put = await req(`/api/quizzes/${quizId}/questions`, { method: "PUT", cookie: T, body: { questions: [] } });
    assert.strictEqual(put.status, 409);
    const del = await req(`/api/questions/${q.mcq.id}`, { method: "DELETE", cookie: T });
    assert.strictEqual(del.status, 409);
    const patch = await req(`/api/questions/${q.mcq.id}`, { method: "PATCH", cookie: T, body: { name: "changed" } });
    assert.strictEqual(patch.status, 409);
  });

  await runner.test("teacher grades: out of range 400, valid grade finalizes result", async () => {
    const subs = await req(`/api/quizzes/${quizId}/submissions`, { cookie: T });
    assert.strictEqual(subs.status, 200);
    const row = subs.data.data.find((x) => x.attemptId === attemptId);
    assert.strictEqual(row.status, "pending_grading");
    assert.strictEqual(row.totalGrade, null);
    assert.strictEqual(row.maxTotal, 7);

    const url = `/api/quizzes/${quizId}/submissions/${attemptId}`;
    const detail = await req(url, { cookie: T });
    assert.strictEqual(detail.status, 200);
    const mcqAns = detail.data.data.answers.find((a) => a.questionId === q.mcq.id);
    assert.strictEqual(mcqAns.grade, 2);
    const tfAns = detail.data.data.answers.find((a) => a.questionId === q.tf.id);
    assert.strictEqual(tfAns.grade, 0);

    const over = await req(`${url}/grades`, {
      method: "PATCH",
      cookie: T,
      body: { grades: [{ questionId: essayAnswerQ, grade: 5 }] },
    });
    assert.strictEqual(over.status, 400);
    assert.strictEqual(over.data.code, "GRADE_OUT_OF_RANGE");

    const ok = await req(`${url}/grades`, {
      method: "PATCH",
      cookie: T,
      body: { grades: [{ questionId: essayAnswerQ, grade: 3, feedback: "Good" }] },
    });
    assert.strictEqual(ok.status, 200);
    assert.strictEqual(ok.data.data.totalGrade, 5);

    const result = await req(`/api/quizzes/${quizId}/result`, { cookie: S });
    assert.strictEqual(result.data.data.status, "graded");
    assert.strictEqual(result.data.data.totalGrade, 5);
    const essay = result.data.data.answers.find((a) => a.questionId === essayAnswerQ);
    assert.strictEqual(essay.feedback, "Good");
    const mcq = result.data.data.answers.find((a) => a.questionId === q.mcq.id);
    assert.strictEqual(mcq.correctAnswer, "4");
  });

  await runner.test("homework: past closeAt with late off -> start 403 CLOSED; late on works", async () => {
    const past = new Date(Date.now() - 3600 * 1000).toISOString();
    const r = await req(`/api/courses/${testCourseId}/homeworks`, {
      method: "POST",
      cookie: T,
      body: { name: "Suite HW", closeAt: past },
    });
    assert.strictEqual(r.status, 201);
    hwId = r.data.data.id;
    const put = await req(`/api/homeworks/${hwId}/questions`, {
      method: "PUT",
      cookie: T,
      body: { questions: [{ questionId: q.tf.id, order: 1, maxPoints: 1 }] },
    });
    assert.strictEqual(put.status, 200);

    const closed = await req(`/api/homeworks/${hwId}/start`, { method: "POST", cookie: S, body: {} });
    assert.strictEqual(closed.status, 403);
    assert.strictEqual(closed.data.code, "CLOSED");

    const patch = await req(`/api/homeworks/${hwId}`, { method: "PATCH", cookie: T, body: { allowLateSubmission: true } });
    assert.strictEqual(patch.status, 200);
    const start = await req(`/api/homeworks/${hwId}/start`, { method: "POST", cookie: S, body: {} });
    assert.strictEqual(start.status, 200);
    assert.strictEqual(start.data.data.deadline, null);
    const sub = await req(`/api/homeworks/${hwId}/submit`, {
      method: "POST",
      cookie: S,
      body: { answers: { [q.tf.id]: "True" } },
    });
    assert.strictEqual(sub.status, 200);
    assert.strictEqual(sub.data.data.status, "graded");
    assert.strictEqual(sub.data.data.totalGrade, 1);
    const subs = await req(`/api/homeworks/${hwId}/submissions`, { cookie: T });
    assert.strictEqual(subs.data.data[0].isLate, true);
  });

  await runner.test("cleanup: delete assessments then bank questions", async () => {
    for (const [path, id] of [["quizzes", quizId], ["homeworks", hwId]]) {
      const d = await req(`/api/${path}/${id}`, { method: "DELETE", cookie: T });
      assert.strictEqual(d.status, 200);
    }
    for (const id of ctx.questionIds) {
      const d = await req(`/api/questions/${id}`, { method: "DELETE", cookie: T });
      assert.strictEqual(d.status, 200);
    }
  });
}

module.exports = { runAssessmentsTests };
