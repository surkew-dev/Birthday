const { chromium } = require("playwright-core");

(async () => {
  const browser = await chromium.launch({
    executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  for (const mode of ["standalone", "iframe"]) {
    console.log(`\n========== ${mode} ==========`);
    const page = await browser.newPage();
    const msgs = [];
    page.on("console", (m) => msgs.push(`[console.${m.type()}] ${m.text()}`));
    page.on("pageerror", (e) => msgs.push(`[pageerror] ${e.message}`));
    page.on("crash", () => msgs.push("[crash]"));

    if (mode === "standalone") {
      await page.goto("http://127.0.0.1:4174/fashion/index.html", { waitUntil: "networkidle" });
    } else {
      await page.setContent(`
        <html><body style="margin:0">
          <iframe src="http://127.0.0.1:4174/fashion/index.html" style="width:100vw;height:100vh;border:0"></iframe>
        </body></html>
      `);
      await page.waitForTimeout(1500);
    }

    const frame = mode === "iframe" ? page.frames().find(f => f.url().includes("fashion")) : page.mainFrame();
    console.log("frame found:", !!frame, frame && frame.url());

    const btnExists = await frame.$('#btn-start');
    console.log("#btn-start exists:", !!btnExists);

    const activeViewBefore = await frame.evaluate(() => document.querySelector(".view.active")?.id);
    console.log("active view before click:", activeViewBefore);

    if (btnExists) {
      await frame.click('#btn-start');
      await page.waitForTimeout(800);
    }

    const activeViewAfter = await frame.evaluate(() => document.querySelector(".view.active")?.id);
    console.log("active view after click:", activeViewAfter);

    await page.screenshot({ path: `/home/claude/fashion_${mode}.png` });

    console.log("--- messages ---");
    msgs.forEach((m) => console.log(m));

    await page.close();
  }

  await browser.close();
})().catch((e) => {
  console.error("SCRIPT ERROR:", e);
  process.exit(1);
});
