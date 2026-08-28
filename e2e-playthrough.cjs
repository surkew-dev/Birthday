const { chromium } = require("playwright-core");

(async () => {
  const browser = await chromium.launch({
    executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const page = await browser.newPage({ viewport: { width: 420, height: 760 } });
  const msgs = [];
  page.on("console", (m) => { if (m.type() === "error") msgs.push(`[console.error] ${m.text()}`); });
  page.on("pageerror", (e) => msgs.push(`[pageerror] ${e.message}`));

  await page.goto("http://127.0.0.1:4174/fashion/index.html", { waitUntil: "networkidle" });

  async function activeView() {
    return page.evaluate(() => document.querySelector(".view.active")?.id);
  }

  console.log("view:", await activeView());
  await page.click("#btn-start", { timeout: 5000 });
  console.log("after start ->", await activeView());

  for (let level = 1; level <= 5; level++) {
    await page.click("#btn-enter", { timeout: 5000 });
    console.log(`level ${level} -> after enter:`, await activeView());

    const tabs = await page.$$(".tab");
    console.log(`  tabs: ${tabs.length}`);
    for (let i = 0; i < tabs.length; i++) {
      await page.click(`.tab:nth-child(${i + 1})`, { timeout: 5000 });
      const swatches = await page.$$(".swatch");
      if (swatches.length) {
        await page.click(`.swatch:nth-child(1)`, { timeout: 5000 });
        if (swatches.length > 1) await page.click(`.swatch:nth-child(2)`, { timeout: 5000 });
      }
    }

    await page.click("#btn-rate", { timeout: 5000 });
    console.log(`  after rate:`, await activeView());
    await page.waitForTimeout(1600); // let stars/message animate in
    const starCount = await page.$$eval(".star.show", (els) => els.length);
    console.log(`  stars shown: ${starCount}`);

    await page.click("#btn-continue", { timeout: 5000 });
    console.log(`  after continue:`, await activeView());
  }

  await page.waitForTimeout(500);
  console.log("final view:", await activeView());
  const galleryCount = await page.$$eval(".gallery-item", (els) => els.length);
  console.log("gallery items:", galleryCount);

  await page.screenshot({ path: "/home/claude/fashion_finale.png" });

  await page.click("#btn-replay", { timeout: 5000 });
  console.log("after replay ->", await activeView());

  console.log("\n--- errors captured ---");
  if (msgs.length === 0) console.log("(none)");
  msgs.forEach((m) => console.log(m));

  await browser.close();
  process.exit(msgs.length ? 1 : 0);
})().catch((e) => {
  console.error("SCRIPT/CLICK ERROR:", e.message);
  process.exit(1);
});
