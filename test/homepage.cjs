const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const base = "/personal-website/";
const root = path.resolve("_site");
const mime = { ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".html": "text/html; charset=utf-8" };
const server = http.createServer((request, response) => {
  const url = new URL(request.url, "http://localhost").pathname;
  const file = path.resolve(root, url.slice(base.length) + (url.endsWith("/") ? "index.html" : ""));
  if (!url.startsWith(base) || !file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.setHeader("Content-Type", mime[path.extname(file)] || "application/octet-stream");
  fs.createReadStream(file).pipe(response);
});
async function check() {
  for (const name of ["blog", "cv", "_pages", "assets/pdf/example_pdf.pdf", "assets/img/prof_pic.jpg", "test", "AGENTS.md"]) {
    assert(!fs.existsSync(path.join(root, name)), name + " leaked into build");
  }
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const origin = "http://127.0.0.1:" + server.address().port;
    for (const width of [390, 1366]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("response", (response) => {
        if (!response.ok()) errors.push(response.url());
      });
      await page.goto(origin + base);
      for (const lang of ["en", "zh"]) {
        assert.equal(await page.locator("html").getAttribute("lang"), lang);
        assert.equal(await page.locator("link[rel=canonical]").getAttribute("href"), page.url().replace(origin, "https://m1eraki.github.io"));
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        assert.doesNotMatch(await page.content(), /Einstein|You R\. Name|\/al-folio\/|example_pdf/);
        const snapshot = () => page.locator("#mini").evaluate((el) => el.toDataURL());
        const initial = await snapshot();
        await page.locator(".primary").click();
        assert(page.url().endsWith("#projects"));
        await page.locator("#generate").click();
        assert.notEqual(await snapshot(), initial);
        await page.locator("#theme").click();
        assert.equal(await page.locator("#theme").getAttribute("aria-pressed"), lang === "en" ? "true" : "false");
        await page.locator(".tools a").click();
        await page.waitForLoadState("load");
      }
      assert.equal(page.url(), origin + base);
      assert.deepEqual(errors, []);
      console.log(width, "px, English and Chinese passed");
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
server.listen(0, "127.0.0.1", () =>
  check()
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(() => server.close())
);
