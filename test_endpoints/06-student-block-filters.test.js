const { assert } = require("./helpers/testClient");

async function runBlockAndFilterTests(runner, ctx) {
  console.log("\n\x1b[36m[Suite 6] Student Blocking & List Filters\x1b[0m");

  const { teacherCookie: T, studentCookie: S, centerCookie: C, testCourseId } = ctx;
  const tag = `Blk${ctx.runId}`;
  const phoneA = `018${String(ctx.runId).slice(-8)}`;
  const phoneB = `017${String(ctx.runId).slice(-8)}`;
  ctx.trackPhones.push(phoneA, phoneB);
  const req = (p, o = {}) => runner.request(p, o);
  let a, b, level;

  const signup = async (name, phone, lvl) => {
    const r = await req("/api/auth/signup", { method: "POST", cookie: T, body: { name, phone, password: "password123", level: lvl } });
    assert.strictEqual(r.status, 201);
    const lg = await req("/api/auth/login", { method: "POST", body: { phone, password: "password123" } });
    return { id: r.data.data.user.id, cookie: lg.authCookie, phone };
  };
  const login = (phone) => req("/api/auth/login", { method: "POST", body: { phone, password: "password123" } });
  const list = async (qs) => {
    const r = await req(`/api/students?search=${tag}&limit=100&${qs}`, { cookie: T });
    assert.strictEqual(r.status, 200);
    return r.data.data.map((x) => x.id);
  };

  await runner.test("setup: two fresh students (EN / AR level), A enrolled in test course", async () => {
    const lv = await req("/api/levels", { cookie: T });
    assert.strictEqual(lv.status, 200);
    level = lv.data.data[0];
    a = await signup(`${tag} A`, phoneA, level.nameEn);
    b = await signup(`${tag} B`, phoneB, level.nameAr);
    const enroll = await req(`/api/courses/${testCourseId}/enroll`, { method: "POST", cookie: T, body: { studentId: a.id } });
    assert.strictEqual(enroll.status, 201);
  });

  await runner.test("block: guards (student 403, teacher 403, teacher id 404) and login/session refused", async () => {
    const asStudent = await req(`/api/students/${a.id}/block`, { method: "POST", cookie: S });
    assert.strictEqual(asStudent.status, 403);
    const asTeacher = await req(`/api/students/${a.id}/block`, { method: "POST", cookie: T });
    assert.strictEqual(asTeacher.status, 403);
    const teacherId = ctx.teacherUser.id;
    const onTeacher = await req(`/api/students/${teacherId}/block`, { method: "POST", cookie: C });
    assert.strictEqual(onTeacher.status, 404);

    const blk = await req(`/api/students/${a.id}/block`, { method: "POST", cookie: C });
    assert.strictEqual(blk.status, 200);
    assert.ok(blk.data.data.blockedAt);
    const again = await req(`/api/students/${a.id}/block`, { method: "POST", cookie: C });
    assert.strictEqual(again.data.data.blockedAt, blk.data.data.blockedAt); // idempotent

    const lg = await login(a.phone);
    assert.strictEqual(lg.status, 403);
    assert.strictEqual(lg.data.code, "ACCOUNT_BLOCKED");
    assert.strictEqual(lg.authCookie, null);
    const bad = await req("/api/auth/login", { method: "POST", body: { phone: a.phone, password: "wrongpass1" } });
    assert.strictEqual(bad.status, 401); // wrong password never reveals the block

    const me = await req("/api/auth/me", { cookie: a.cookie });
    assert.strictEqual(me.status, 403);
    assert.strictEqual(me.data.code, "ACCOUNT_BLOCKED");
  });

  await runner.test("filters: status, courseId, courseId=none, levelId (EN and AR)", async () => {
    assert.deepStrictEqual(await list("status=blocked"), [a.id]);
    assert.deepStrictEqual(await list("status=active"), [b.id]);
    assert.deepStrictEqual(await list(`courseId=${testCourseId}`), [a.id]);
    assert.deepStrictEqual(await list("courseId=none"), [b.id]);
    const byLevel = await list(`levelId=${level.id}`);
    assert.deepStrictEqual([...byLevel].sort(), [a.id, b.id].sort());
    const missing = await req(`/api/students?levelId=00000000-0000-4000-8000-000000000000`, { cookie: T });
    assert.strictEqual(missing.status, 404);
  });

  await runner.test("unblock: login works again", async () => {
    const ub = await req(`/api/students/${a.id}/unblock`, { method: "POST", cookie: C });
    assert.strictEqual(ub.status, 200);
    assert.strictEqual(ub.data.data.blockedAt, null);
    const lg = await login(a.phone);
    assert.strictEqual(lg.status, 200);
  });
}

module.exports = { runBlockAndFilterTests };
