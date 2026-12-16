// LearnFlow promo recorder. Usage: node promo.js [outDir]
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const DASH = "http://localhost:3003/en";
const STUDENT_APP = "http://localhost:3002/en";
const TEACHER = { phone: "01001234567", password: "password123" }; // seed.js test teacher
const OUT = process.argv[2] || path.join(__dirname, "out");
const ts = Date.now().toString().slice(-5);
const COURSE = "Physics 101 — Electricity"; // cleanup.js removes old copies first
const STUDENT = { name: "Nour Hassan", phone: `0109${String(Date.now()).slice(-7)}`, password: "demo1234" };
const LEVEL = "3rd Secondary";

const pause = (p, ms = 1200) => p.waitForTimeout(ms);

async function caption(page, text) {
  const [title, sub = ""] = text.split(" | ");
  await page.evaluate(([t, s]) => { localStorage.setItem("__cap", JSON.stringify({ t, s, k: Date.now() })); }, [title, sub]);
  await page.evaluate(() => window.__drawCap && window.__drawCap());
  await pause(page, 1300);
}

// Full-screen branded title card, drawn over the current page.
async function card(page, { kicker = "", title, sub = "", chips = [] }, ms = 3200) {
  await page.evaluate(({ kicker, title, sub, chips }) => {
    document.getElementById("__cap")?.style.setProperty("opacity", "0");
    const el = document.createElement("div");
    el.id = "__card";
    el.innerHTML = `<div class="k">${kicker}</div><div class="t">${title}</div><div class="s">${sub}</div>
      <div class="c">${chips.map((c) => `<span>${c}</span>`).join("")}</div>`;
    const st = document.createElement("style");
    st.textContent = `#__card{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;
      background:radial-gradient(1200px 600px at 30% 20%,#2f6bff 0%,#1240c9 45%,#0b1a4a 100%);color:#fff;font-family:system-ui,"Segoe UI",sans-serif;text-align:center;
      animation:__in .6s ease both}
      #__card .k{font:600 16px/1 system-ui;letter-spacing:.02em;padding:8px 14px;border:1px solid rgba(255,255,255,.35);border-radius:999px;background:rgba(255,255,255,.08)}
      #__card .t{font:800 64px/1.05 system-ui;max-width:1000px;animation:__up .7s .1s ease both}
      #__card .s{font:400 24px/1.4 system-ui;opacity:.88;max-width:820px;animation:__up .7s .25s ease both}
      #__card .c{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;animation:__up .7s .4s ease both}
      #__card .c span{font:600 16px system-ui;padding:9px 16px;border-radius:10px;background:#fff;color:#1240c9}
      #__card.out{animation:__out .5s ease both}
      @keyframes __in{from{opacity:0}to{opacity:1}} @keyframes __out{to{opacity:0}}
      @keyframes __up{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}`;
    el.appendChild(st);
    document.body.appendChild(el);
  }, { kicker, title, sub, chips });
  await pause(page, 1200);
  if (process.env.PROBE) await page.screenshot({ path: path.join(OUT, `card-${Date.now()}.png`) });
  await pause(page, ms - 1200);
  await page.evaluate(() => { const el = document.getElementById("__card"); el.classList.add("out"); setTimeout(() => el.remove(), 500);
    document.getElementById("__cap")?.style.setProperty("opacity", "1"); });
  await pause(page, 500);
}

async function type(loc, text) {
  await loc.click();
  await loc.fill("");
  await loc.pressSequentially(text, { delay: text.length > 30 ? 12 : 28 });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: "msedge", headless: true, slowMo: 90 });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: OUT, size: { width: 1280, height: 720 } },
  });
  // Headline panel (survives navigations) + visible cursor with click ripple.
  await context.addInitScript(() => {
    const css = `nextjs-portal{display:none!important}
      #__cap{position:fixed;left:28px;bottom:28px;z-index:2147483646;pointer-events:none;max-width:560px;
        background:linear-gradient(135deg,#1d5cff,#0b2a8a);color:#fff;border-radius:16px;padding:16px 22px 16px 20px;
        box-shadow:0 18px 40px rgba(11,42,138,.35);font-family:system-ui,"Segoe UI",sans-serif;transition:opacity .3s}
      #__cap .t{font:800 26px/1.15 system-ui} #__cap .s{font:400 16px/1.35 system-ui;opacity:.85;margin-top:4px}
      #__cap.anim{animation:__capin .55s cubic-bezier(.2,.8,.2,1) both}
      @keyframes __capin{from{opacity:0;transform:translateX(-30px)}to{opacity:1;transform:none}}
      #__cur{position:fixed;z-index:2147483647;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;pointer-events:none;
        background:rgba(29,92,255,.35);border:2px solid #1d5cff;transition:transform .12s;left:-50px;top:-50px}
      .__rip{position:fixed;z-index:2147483647;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;border:3px solid #1d5cff;
        pointer-events:none;animation:__rip .5s ease-out forwards}
      @keyframes __rip{to{transform:scale(3.2);opacity:0}}`;
    let last = "";
    window.__drawCap = () => {
      if (!document.body) return;
      if (!document.getElementById("__promo_css")) {
        const st = document.createElement("style"); st.id = "__promo_css"; st.textContent = css; document.head.appendChild(st);
        const cur = document.createElement("div"); cur.id = "__cur"; document.body.appendChild(cur);
        const pos = JSON.parse(sessionStorage.getItem("__pos") || "null");
        if (pos) { cur.style.left = pos[0] + "px"; cur.style.top = pos[1] + "px"; }
      }
      const raw = localStorage.getItem("__cap");
      if (!raw) return;
      const { t, s, k } = JSON.parse(raw);
      let el = document.getElementById("__cap");
      if (!el) { el = document.createElement("div"); el.id = "__cap"; document.body.appendChild(el); last = ""; }
      if (last !== String(k)) {
        el.innerHTML = `<div class="t"></div><div class="s"></div>`;
        el.querySelector(".t").textContent = t; el.querySelector(".s").textContent = s;
        el.classList.remove("anim"); void el.offsetWidth; el.classList.add("anim"); last = String(k);
      }
    };
    addEventListener("mousemove", (e) => { const c = document.getElementById("__cur"); if (c) { c.style.left = e.clientX + "px"; c.style.top = e.clientY + "px"; }
      sessionStorage.setItem("__pos", JSON.stringify([e.clientX, e.clientY])); }, true);
    addEventListener("mousedown", (e) => { const r = document.createElement("div"); r.className = "__rip";
      r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px"; document.body.appendChild(r); setTimeout(() => r.remove(), 600);
      const c = document.getElementById("__cur"); if (c) { c.style.transform = "scale(.7)"; setTimeout(() => (c.style.transform = ""), 150); } }, true);
    document.addEventListener("DOMContentLoaded", () => window.__drawCap());
    setInterval(() => window.__drawCap(), 300);
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  try {
    // 1. Login
    await page.goto(`${DASH}`);
    await page.evaluate(() => localStorage.removeItem("__cap"));
    await page.waitForLoadState("networkidle");
    await card(page, { kicker: "LearnFlow", title: "Your classroom.<br>Your platform.",
      sub: "Courses, lessons, quizzes and students — managed from one dashboard, built for teachers." }, 3800);
    await caption(page, "Sign in as the teacher | Your own branded dashboard");
    await type(page.locator("#phone"), TEACHER.phone);
    await type(page.locator("#password"), TEACHER.password);
    await pause(page, 500);
    await page.locator("form button[type=submit]").click();
    await page.waitForURL("**/admin/courses");
    await pause(page);

    // 2. Create course
    await caption(page, "Launch a course in seconds | Name it, pick a level, describe it");
    await page.getByRole("button", { name: "New Course" }).first().click();
    await type(page.getByPlaceholder("e.g. Physics — Chapter 1"), COURSE);
    await page.getByRole("combobox").last().selectOption(LEVEL);
    await type(page.getByPlaceholder("Brief summary of what this course covers..."),
      "Current, voltage, resistance and Ohm's law — with weekly quizzes.");
    await pause(page, 600);
    await page.locator("form button[type=submit]").last().click();
    const courseCard = page.locator("article", { hasText: COURSE });
    await courseCard.waitFor();
    await courseCard.scrollIntoViewIfNeeded();
    await pause(page);

    // 3. Open course, add lessons
    await courseCard.getByRole("link", { name: "Manage Course" }).click();
    await page.waitForURL("**/admin/course/**");
    await caption(page, "Add lessons in order | Show or hide each one with a switch");
    for (const title of ["Lesson 1: Electric Current", "Lesson 2: Ohm's Law"]) {
      await page.getByRole("button", { name: "New Lesson" }).first().click();
      await type(page.getByPlaceholder("e.g. Lesson 1: Ohm's Law"), title);
      const vis = page.locator("form input[type=checkbox]").last();
      if (!(await vis.isChecked())) await vis.check();
      await pause(page, 500);
      await page.locator("form button[type=submit]").last().click();
      await page.getByRole("link", { name: title }).waitFor();
      await pause(page);
    }

    // 4. Lesson content
    await page.getByRole("link", { name: "Lesson 1: Electric Current" }).click();
    await page.waitForURL("**/admin/lesson/**");
    await page.getByRole("button", { name: "Add Section" }).first().waitFor();
    await caption(page, "Build rich lessons | Notes, videos, files and a built-in mini-quiz");
    await page.getByRole("button", { name: "Add Section" }).first().click();
    await type(page.getByPlaceholder("Section title (e.g. Video Lecture)").last(), "Key ideas");
    await page.locator("select:has(option[value=summary])").last().selectOption("summary");
    await type(page.getByPlaceholder("Optional notes or summary text...").last(),
      "Electric current is the rate of flow of charge. I = Q / t, measured in amperes.");
    await pause(page);
    await page.getByRole("button", { name: "Add question" }).first().click();
    await type(page.getByPlaceholder("Question text").last(), "Current is measured in amperes.");
    await page.locator("select:has(option[value=trueFalse])").last().selectOption("trueFalse");
    await pause(page, 500);
    await page.getByRole("radio", { name: "Correct answer" }).first().check();
    if (process.env.PROBE) await page.screenshot({ path: path.join(OUT, "probe-quiz.png") });
    await pause(page);
    await page.getByRole("button", { name: "Save changes" }).first().click();
    await page.getByText("Lesson saved successfully.").first().waitFor();
    await pause(page, 1500);

    // 5. Add student
    await caption(page, "Add students in one step | Enrolled automatically by grade level");
    await page.goto(`${DASH}/admin/students`);
    await page.getByRole("button", { name: "Add Student" }).first().click();
    await type(page.getByPlaceholder("Student full name"), STUDENT.name);
    await type(page.getByPlaceholder("01012345678"), STUDENT.phone);
    await page.locator("select:has(option[value='3rd Secondary'])").last().selectOption(LEVEL);
    await pause(page, 800);
    await page.getByText("Will be automatically enrolled in").waitFor(); // level-based auto-enroll
    await type(page.getByPlaceholder("••••••"), STUDENT.password);
    if (process.env.PROBE) await page.screenshot({ path: path.join(OUT, "probe-student.png") });
    await pause(page, 600);
    await page.locator("form button[type=submit]").last().click();
    await page.getByText(STUDENT.name).first().waitFor();
    await pause(page);

    // 6. Back to course page, show enrollment
    await caption(page, "Everything in one place | Lessons and students, side by side");
    await page.goto(`${DASH}/admin/courses`);
    await page.locator("article", { hasText: COURSE }).getByRole("link", { name: "Manage Course" }).click();
    await page.getByText(STUDENT.name).first().waitFor();
    await page.getByText(STUDENT.name).first().scrollIntoViewIfNeeded();
    await pause(page, 2500);

    // 7. Student view
    await card(page, { kicker: "Meanwhile, on the student side", title: "One click. They're in.", sub: "No setup for students — log in with a phone number and start learning." }, 2600);
    await caption(page, "Students see it instantly | Their own portal, on any device");
    await page.goto(STUDENT_APP);
    await pause(page, 1500);
    if (process.env.PROBE) await page.screenshot({ path: path.join(OUT, "probe-studentapp.png") });
    await page.locator("button:visible", { hasText: "Student Login" }).first().click();
    await pause(page, 1000);
    if (process.env.PROBE) await page.screenshot({ path: path.join(OUT, "probe-login.png") });
    const phone = page.locator("input[type=tel]:visible").first();
    if (await phone.count()) {
      await caption(page, "Students see it instantly | Their own portal, on any device");
      await type(phone, STUDENT.phone);
      await type(page.locator("input[type=password]:visible").first(), STUDENT.password);
      await page.getByRole("button", { name: "Log in as a student" }).click();
      await page.getByText(COURSE).first().waitFor();
      await pause(page, 1500);
      await page.getByText(COURSE).first().click();
      await pause(page, 3000);
      if (process.env.PROBE) await page.screenshot({ path: path.join(OUT, "probe-end.png") });
      try {
        await page.getByRole("button", { name: /Start Learning/ }).or(page.getByRole("link", { name: /Start Learning/ })).first().click();
        await caption(page, "Learn, practice, track progress | Lessons and mini-quizzes for every student");
        await pause(page, 1500);
        for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 250); await pause(page, 600); }
        await pause(page, 1200);
      } catch { console.log("WARN: could not open lesson as student"); }
    } else console.log("WARN: student login form not found");
    await card(page, { kicker: "LearnFlow", title: "Teach more.<br>Manage less.",
      sub: "Your courses, lessons, homework, quizzes and students — all on your own platform.",
      chips: ["Courses & Lessons", "Mini-quizzes", "Homework", "Exams", "Student tracking", "Arabic & English"] }, 4500);
    console.log("OK", { COURSE, STUDENT: STUDENT.name, phone: STUDENT.phone });
  } catch (e) {
    console.error("FAIL:", e.message.split("\n")[0], "at", page.url());
    await page.screenshot({ path: path.join(OUT, "fail.png"), fullPage: true }).catch(() => {});
    process.exitCode = 1;
  } finally {
    const v = page.video();
    await context.close();
    await browser.close();
    console.log("VIDEO", v && (await v.path()));
  }
})();
