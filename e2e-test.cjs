const { chromium } = require("playwright-core");

(async () => {
  const browser = await chromium.launch({
    executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const page = await browser.newPage();

  const consoleMsgs = [];
  page.on("console", (msg) => consoleMsgs.push(`[console.${msg.type()}] ${msg.text()}`));
  page.on("pageerror", (err) => consoleMsgs.push(`[pageerror] ${err.message}\n${err.stack}`));
  page.on("requestfailed", (req) => consoleMsgs.push(`[requestfailed] ${req.url()} ${req.failure()?.errorText}`));

  console.log("--- loading main site ---");
  await page.goto("http://127.0.0.1:4174/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);

  const btn = await page.$('button:has-text("START")');
  console.log("start button found:", !!btn);

  const beforeText = await page.textContent("h1").catch(() => "(no h1)");
  console.log("before click, h1:", beforeText);

  await page.screenshot({ path: "/home/claude/before_click.png" });

  if (btn) {
    await btn.click();
    await page.waitForTimeout(1200);
  }

  await page.screenshot({ path: "/home/claude/after_click.png" });

  const afterText = await page.textContent("h1").catch(() => "(no h1)");
  console.log("after click, h1:", afterText);

  console.log("\n--- console/page messages ---");
  consoleMsgs.forEach((m) => console.log(m));

  await browser.close();
})().catch((e) => {
  console.error("SCRIPT ERROR:", e);
  process.exit(1);
});
