const { assert } = require("./helpers/testClient");

async function runLessonsAndFilesTests(runner, ctx) {
  console.log("\n\x1b[36m[Suite 4] Lessons & MinIO Presigned URLs\x1b[0m");

  const { teacherCookie, studentCookie, testCourseId } = ctx;
  let lesson1Id = null;
  let lesson2Id = null;

  await runner.test("POST /api/files/upload-url blocks student (403) & uploads/downloads live on MinIO", async () => {
    const forbidden = await runner.request("/api/files/upload-url", {
      method: "POST",
      cookie: studentCookie,
      body: { filename: "blocked.pdf", contentType: "application/pdf" },
    });
    assert.strictEqual(forbidden.status, 403);

    const up = await runner.request("/api/files/upload-url", {
      method: "POST",
      cookie: teacherCookie,
      body: { filename: "suite-drill.txt", contentType: "text/plain", fileSize: 36, folder: "lessons" },
    });
    assert.strictEqual(up.status, 200);
    const { uploadUrl, fileKey } = up.data.data;
    ctx.trackFileKeys.push(fileKey);

    const putRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": "text/plain" },
      body: "Automated MinIO Verification Payload",
    });
    assert.strictEqual(putRes.status, 200);

    const badKey = await runner.request("/api/files/download-url?fileKey=../secret.txt", {
      cookie: studentCookie,
    });
    assert.strictEqual(badKey.status, 400);

    const dl = await runner.request(`/api/files/download-url?fileKey=${encodeURIComponent(fileKey)}`, {
      cookie: studentCookie,
    });
    assert.strictEqual(dl.status, 200);

    const fileRes = await fetch(dl.data.data.downloadUrl);
    assert.strictEqual(fileRes.status, 200);
    assert.strictEqual(await fileRes.text(), "Automated MinIO Verification Payload");
  });

  await runner.test("POST /api/courses/:courseId/lessons creates visible & hidden lessons (Teacher)", async () => {
    const res1 = await runner.request(`/api/courses/${testCourseId}/lessons`, {
      method: "POST",
      cookie: teacherCookie,
      body: {
        name: "Suite Lesson 1",
        order: 1,
        isVisible: true,
        sections: {
          intro: { title: "Lesson 1 Intro", content: { type: "summary", text: "Secret paid content" } },
          vid: { title: "Video", content: { type: "video", url: "https://www.youtube.com/watch?v=YG15m2VwSjA" } },
          vid2: { title: "Video 2", content: { type: "video", url: "https://www.youtube.com/watch?v=YG15m2VwSjA" } },
        },
      },
    });
    assert.strictEqual(res1.status, 201);
    lesson1Id = res1.data.data.id;

    const res2 = await runner.request(`/api/courses/${testCourseId}/lessons`, {
      method: "POST",
      cookie: teacherCookie,
      body: {
        name: "Suite Hidden Lesson",
        order: 2,
        isVisible: false,
        sections: { draft: { title: "Draft" } },
      },
    });
    assert.strictEqual(res2.status, 201);
    lesson2Id = res2.data.data.id;
  });

  await runner.test("GET /api/courses/:courseId/lessons hides sections & for enrolled student", async () => {
    const teacherList = await runner.request(`/api/courses/${testCourseId}/lessons`, {
      cookie: teacherCookie,
    });
    assert.strictEqual(teacherList.status, 200);
    assert.strictEqual(teacherList.data.data.length, 2); // Sees both visible and hidden

    const studentList = await runner.request(`/api/courses/${testCourseId}/lessons`, {
      cookie: studentCookie,
    });
    assert.strictEqual(studentList.status, 200);
    assert.strictEqual(studentList.data.data.length, 1); // Only visible lesson
    assert.strictEqual(studentList.data.data[0].isCompleted, false);
    assert.strictEqual(studentList.data.data[0].sections, undefined);
    assert.strictEqual(studentList.data.data[0].miniQuiz, undefined);
    assert.deepStrictEqual([...studentList.data.data[0].contentTypes].sort(), ["summary", "video"]); // jsonb reorders keys
    assert.strictEqual(studentList.data.data[0].hasMiniQuiz, false);
    assert.ok(studentList.data.data[0].createdAt);
  });

  await runner.test("Unenrolled student gets 403 NOT_ENROLLED; hidden lesson is 404 for enrolled student", async () => {
    const phone = `014${String(Date.now()).slice(-8)}`; // own prefix: 019 clashed with suite 2's 0190-0192 phones
    ctx.trackPhones.push(phone);
    const signup = await runner.request("/api/auth/signup", {
      method: "POST",
      cookie: ctx.teacherCookie,
      body: { name: "Suite Outsider", phone, password: "password123" },
    });
    assert.strictEqual(signup.status, 201);
    const login = await runner.request("/api/auth/login", { method: "POST", body: { phone, password: "password123" } });

    const view = await runner.request(`/api/lessons/${lesson1Id}`, { cookie: login.authCookie });
    assert.strictEqual(view.status, 403);
    assert.strictEqual(view.data.code, "NOT_ENROLLED");

    const hidden = await runner.request(`/api/lessons/${lesson2Id}`, { cookie: studentCookie });
    assert.strictEqual(hidden.status, 404);
  });

  await runner.test("Enrolled student opens lesson & marks completed idempotently (no access grant)", async () => {
    const view = await runner.request(`/api/lessons/${lesson1Id}`, { cookie: studentCookie });
    assert.strictEqual(view.status, 200);
    assert(view.data.data.sections && view.data.data.sections.intro);

    const complete1 = await runner.request(`/api/lessons/${lesson1Id}/complete`, {
      method: "POST",
      cookie: studentCookie,
    });
    assert.strictEqual(complete1.status, 200);
    assert.deepStrictEqual(complete1.data.data.completedLessons, [lesson1Id]);

    const complete2 = await runner.request(`/api/lessons/${lesson1Id}/complete`, {
      method: "POST",
      cookie: studentCookie,
    });
    assert.strictEqual(complete2.status, 200);
    assert.strictEqual(complete2.data.data.completedLessons.length, 1);
  });

  await runner.test("Lesson mini-quiz: max 3, correctAnswer must be a choice, valid quiz persists", async () => {
    const mcq = { id: "q1", type: "mcq", name: "What is i^2?", choices: ["1", "-1", "i", "0"], correctAnswer: "-1" };
    const tf = { id: "q2", type: "trueFalse", name: "i^4 = 1", choices: ["True", "False"], correctAnswer: "True" };
    const patch = (miniQuiz) =>
      runner.request(`/api/lessons/${lesson1Id}`, { method: "PATCH", cookie: teacherCookie, body: { miniQuiz } });

    assert.strictEqual((await patch([mcq, tf, { ...tf, id: "q3" }, { ...tf, id: "q4" }])).status, 400);
    assert.strictEqual((await patch([{ ...mcq, correctAnswer: "nope" }])).status, 400);
    assert.strictEqual((await patch([{ ...tf, choices: ["Yes", "No"], correctAnswer: "Yes" }])).status, 400);

    const ok = await patch([mcq, tf]);
    assert.strictEqual(ok.status, 200);
    assert.strictEqual(ok.data.data.miniQuiz.length, 2);

    const detail = await runner.request(`/api/lessons/${lesson1Id}`, { cookie: studentCookie });
    assert.strictEqual(detail.data.data.miniQuiz[0].correctAnswer, "-1");
    const list = await runner.request(`/api/courses/${testCourseId}/lessons`, { cookie: studentCookie });
    assert.strictEqual(list.data.data[0].hasMiniQuiz, true);
    assert.strictEqual(list.data.data[0].miniQuiz, undefined);
  });

  await runner.test("Teacher can update & delete lessons", async () => {
    const patch = await runner.request(`/api/lessons/${lesson2Id}`, {
      method: "PATCH",
      cookie: teacherCookie,
      body: { name: "Updated Hidden Lesson", isVisible: true },
    });
    assert.strictEqual(patch.status, 200);
    assert.strictEqual(patch.data.data.name, "Updated Hidden Lesson");

    const del1 = await runner.request(`/api/lessons/${lesson1Id}`, {
      method: "DELETE",
      cookie: teacherCookie,
    });
    assert.strictEqual(del1.status, 200);

    const del2 = await runner.request(`/api/lessons/${lesson2Id}`, {
      method: "DELETE",
      cookie: teacherCookie,
    });
    assert.strictEqual(del2.status, 200);
  });
}

module.exports = { runLessonsAndFilesTests };
