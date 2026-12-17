const { assert, signAuthToken } = require("./helpers/testClient");

async function runAuthTests(runner, ctx) {
  console.log("\n\x1b[36m[Suite 2] Authentication & Configurations (Phone Number Login)\x1b[0m");

  const suffix = String(ctx.runId).slice(-7);
  const teacherPhone = `+20190${suffix}`;
  const assistantPhone = `+20191${suffix}`;
  const studentPhone = `+20192${suffix}`;
  // The API stores local-format phones (+20 prefix stripped).
  const local = (p) => p.replace(/^\+2/, "");
  ctx.trackPhones.push(local(teacherPhone), local(assistantPhone), local(studentPhone));

  let studentCookie = null;
  let studentId = null;
  let teacherCookie = null;

  await runner.test("POST /api/auth/login rejects short phone / empty password (400 VALIDATION_ERROR)", async () => {
    const res = await runner.request("/api/auth/login", {
      method: "POST",
      body: { phone: "123", password: "" },
    });
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.data.code, "VALIDATION_ERROR");
  });

  await runner.test("POST /api/auth/signup requires login (401, no public self-signup)", async () => {
    const res = await runner.request("/api/auth/signup", {
      method: "POST",
      body: { name: "Anon Student", phone: studentPhone, password: "password123" },
    });
    assert.strictEqual(res.status, 401);
  });

  await runner.test("POST /api/auth/login succeeds for seeded teacher by phone (even with spaces) + httpOnly cookie", async () => {
    const res = await runner.request("/api/auth/login", {
      method: "POST",
      body: { phone: "+20 100 123 4567", password: "password123" },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.user.role, "teacher");
    assert.strictEqual(res.data.data.user.phone, "01001234567");
    assert(res.rawSetCookie && res.rawSetCookie.includes("HttpOnly"));
    teacherCookie = res.authCookie;
    ctx.teacherUser = res.data.data.user;
    ctx.teacherCookie = teacherCookie;
  });

  await runner.test("POST /api/auth/signup lets a teacher create a student by phone (without email), linked to them", async () => {
    const res = await runner.request("/api/auth/signup", {
      method: "POST",
      cookie: teacherCookie,
      body: {
        name: "Suite Student",
        phone: studentPhone,
        password: "password123",
        level: "Grade 12",
      },
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.data.user.role, "student");
    assert.strictEqual(res.data.data.user.phone, local(studentPhone));
    assert.strictEqual(res.data.data.user.email, null);
    assert.strictEqual(res.data.data.user.passwordHash, undefined);
    assert.strictEqual(res.data.data.linkedExisting, false);
    studentId = res.data.data.user.id;

    const login = await runner.request("/api/auth/login", {
      method: "POST",
      body: { phone: studentPhone, password: "password123" },
    });
    assert.strictEqual(login.status, 200);
    assert(login.rawSetCookie && login.rawSetCookie.includes("HttpOnly"));
    studentCookie = login.authCookie;
  });

  await runner.test("POST /api/auth/signup with an existing student phone links instead of duplicating (200)", async () => {
    const res = await runner.request("/api/auth/signup", {
      method: "POST",
      cookie: teacherCookie,
      body: { name: "Duplicate Student", phone: studentPhone, password: "password123" },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.linkedExisting, true);
    assert.strictEqual(res.data.data.user.id, studentId);
  });

  await runner.test("POST /api/auth/signup rejects a staff phone (409 PHONE_ALREADY_EXISTS)", async () => {
    const res = await runner.request("/api/auth/signup", {
      method: "POST",
      cookie: teacherCookie,
      body: { name: "Clash", phone: "01001234567", password: "password123" },
    });
    assert.strictEqual(res.status, 409);
    assert.strictEqual(res.data.code, "PHONE_ALREADY_EXISTS");
  });

  await runner.test("POST /api/auth/signup: a teacher cannot create teachers or assistants (403)", async () => {
    for (const role of ["teacher", "assistant"]) {
      const res = await runner.request("/api/auth/signup", {
        method: "POST",
        cookie: teacherCookie,
        body: { name: "Rogue Staff", phone: teacherPhone, password: "password123", role },
      });
      assert.strictEqual(res.status, 403);
    }
  });

  await runner.test("POST /api/auth/login also accepts 'number' alias", async () => {
    const res = await runner.request("/api/auth/login", {
      method: "POST",
      body: { number: studentPhone, password: "password123" },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.user.id, studentId);
  });

  await runner.test("POST /api/auth/signup lets the center create an assistant linked to a teacher", async () => {
    const center = await runner.request("/api/auth/login", {
      method: "POST",
      body: { phone: "01000000000", password: "password123" },
    });
    assert.strictEqual(center.status, 200);
    assert.strictEqual(center.data.data.user.role, "center");
    ctx.centerCookie = center.authCookie;

    const res = await runner.request("/api/auth/signup", {
      method: "POST",
      cookie: ctx.centerCookie,
      body: {
        name: "Assistant Person",
        phone: assistantPhone,
        password: "password123",
        role: "assistant",
        teacherIds: [ctx.teacherUser.id],
      },
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.data.user.role, "assistant");
  });

  await runner.test("POST /api/auth/login rejects wrong password (401 INVALID_CREDENTIALS)", async () => {
    const res = await runner.request("/api/auth/login", {
      method: "POST",
      body: { phone: studentPhone, password: "wrongPassword" },
    });
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.data.code, "INVALID_CREDENTIALS");
  });

  await runner.test("POST /api/auth/login locks a phone after 5 failed attempts (429)", async () => {
    const phone = "01000000999"; // no such user: every attempt fails
    for (let i = 0; i < 5; i += 1) {
      const res = await runner.request("/api/auth/login", { method: "POST", body: { phone, password: "nope" } });
      assert.strictEqual(res.status, 401);
    }
    const locked = await runner.request("/api/auth/login", { method: "POST", body: { phone, password: "nope" } });
    assert.strictEqual(locked.status, 429);
    assert.strictEqual(locked.data.code, "TOO_MANY_ATTEMPTS");
  });

  await runner.test("GET /api/auth/me requires auth (401), accepts cookie (200), and accepts Bearer (200)", async () => {
    const unauth = await runner.request("/api/auth/me");
    assert.strictEqual(unauth.status, 401);

    const viaCookie = await runner.request("/api/auth/me", { cookie: studentCookie });
    assert.strictEqual(viaCookie.status, 200);
    assert.strictEqual(viaCookie.data.data.user.phone, local(studentPhone));

    const bearerToken = signAuthToken(viaCookie.data.data.user);
    const viaBearer = await runner.request("/api/auth/me", { bearer: bearerToken });
    assert.strictEqual(viaBearer.status, 200);
    assert.strictEqual(viaBearer.data.data.user.id, studentId);
  });

  await runner.test("POST /api/auth/reset-password blocks student (403) and works for teacher by phone (200)", async () => {
    const forbidden = await runner.request("/api/auth/reset-password", {
      method: "POST",
      cookie: studentCookie,
      body: { userId: studentId, newPassword: "resetPass99" },
    });
    assert.strictEqual(forbidden.status, 403);

    const allowed = await runner.request("/api/auth/reset-password", {
      method: "POST",
      cookie: teacherCookie,
      body: { phone: studentPhone, newPassword: "resetPass99" },
    });
    assert.strictEqual(allowed.status, 200);
    assert.strictEqual(allowed.data.data.userId, studentId);

    const loginNew = await runner.request("/api/auth/login", {
      method: "POST",
      body: { phone: studentPhone, password: "resetPass99" },
    });
    assert.strictEqual(loginNew.status, 200);
    studentCookie = loginNew.authCookie;
  });

  await runner.test("PUT /api/auth/change-password validates current password & updates it", async () => {
    const wrong = await runner.request("/api/auth/change-password", {
      method: "PUT",
      cookie: studentCookie,
      body: { currentPassword: "nope", newPassword: "newPass123" },
    });
    assert.strictEqual(wrong.status, 401);

    const ok = await runner.request("/api/auth/change-password", {
      method: "PUT",
      cookie: studentCookie,
      body: { currentPassword: "resetPass99", newPassword: "newPass123" },
    });
    assert.strictEqual(ok.status, 200);
    assert(ok.authCookie, "change-password re-issues this session's cookie");

    const oldSession = await runner.request("/api/auth/me", { cookie: studentCookie });
    assert.strictEqual(oldSession.status, 401, "old token is revoked");
    studentCookie = ok.authCookie;
    const newSession = await runner.request("/api/auth/me", { cookie: studentCookie });
    assert.strictEqual(newSession.status, 200);
  });

  await runner.test("PATCH /api/auth/profile updates name and level for student", async () => {
    const res = await runner.request("/api/auth/profile", {
      method: "PATCH",
      cookie: studentCookie,
      body: { name: "Updated Suite Student", level: "Grade 11" },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.user.name, "Updated Suite Student");
    assert.strictEqual(res.data.data.user.level, "Grade 11");
  });

  await runner.test("POST /api/auth/logout clears the token cookie", async () => {
    const res = await runner.request("/api/auth/logout", { method: "POST" });
    assert.strictEqual(res.status, 200);
    assert(res.rawSetCookie && res.rawSetCookie.includes("token=;"));
  });

  await runner.test("POST /api/auth/logout revokes the token server-side", async () => {
    const login = await runner.request("/api/auth/login", {
      method: "POST",
      body: { phone: studentPhone, password: "newPass123" },
    });
    assert.strictEqual(login.status, 200);
    const out = await runner.request("/api/auth/logout", {
      method: "POST",
      cookie: login.authCookie,
      headers: { "X-App": "student" },
    });
    assert.strictEqual(out.status, 200);
    const reuse = await runner.request("/api/auth/me", { cookie: login.authCookie });
    assert.strictEqual(reuse.status, 401);
    assert.strictEqual(reuse.data.code, "INVALID_TOKEN");

    // Logout revoked every session of this student; log in again for later suites.
    const again = await runner.request("/api/auth/login", {
      method: "POST",
      body: { phone: studentPhone, password: "newPass123" },
    });
    studentCookie = again.authCookie;
  });

  ctx.studentUser = { id: studentId, phone: local(studentPhone) };
  ctx.studentCookie = studentCookie;
}

module.exports = { runAuthTests };
