// Deletes only demo rows made by walk.js: courses "Physics 101 — Electricity (" and students "Nour Hassan ".
const { chromium } = require("playwright");
const DASH = "http://localhost:3003/en";
(async () => {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.setDefaultTimeout(10000);
  await page.goto(DASH);
  await page.waitForLoadState("networkidle");
  await page.locator("#phone").fill("01001234567");
  await page.locator("#password").fill("password123");
  await page.locator("form button[type=submit]").click();
  await page.waitForURL("**/admin/courses");
  await page.locator("article").first().waitFor();
  const confirm = async () => {
    await page.waitForTimeout(500);
    const dlg = page.locator("[role=dialog], [role=alertdialog]").last();
    await dlg.getByRole("button", { name: /delete|remove|confirm/i }).last().click();
    await page.waitForTimeout(1200);
  };
  for (;;) {
    const card = page.locator("article", { hasText: "Physics 101 — Electricity" }).first();
    if (!(await card.count())) break;
    const name = (await card.locator("h2,h3").first().textContent()).trim();
    console.log("del course", name);
    await card.getByRole("button", { name: "Delete" }).click();
    await page.waitForTimeout(500);
    await page.locator("input:visible").last().fill(name); // type-name-to-confirm
    await page.locator("button:visible:enabled", { hasText: /^\s*Delete\s*$/ }).last().click();
    await page.waitForTimeout(1500);
  }
  await page.goto(`${DASH}/admin/students`);
  await page.waitForTimeout(1500);
  for (;;) {
    const btn = page.getByText(/^Nour Hassan( \d+)?$/).first();
    if (!(await btn.count())) break;
    // walk up from the name to the nearest container holding a Remove Student button
    const remove = btn.locator("xpath=ancestor::*[.//button[@aria-label='Remove Student']][1]//button[@aria-label='Remove Student']").first();
    console.log("del student", await btn.textContent());
    await remove.click();
    await confirm();
  }
  await browser.close();
})().catch((e) => { console.error("FAIL", e.message.split("\n")[0]); process.exit(1); });
