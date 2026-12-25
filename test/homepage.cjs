const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const base = "/personal-website/";
const root = path.resolve(process.env.SITE_DIR || "_site");
const mime = {
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".html": "text/html; charset=utf-8",
};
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
  for (const name of ["mountains", "_pages", "assets/pdf/example_pdf.pdf", "test", "AGENTS.md"]) {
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
      // Exercise the site without relying on third-party font or icon CDNs.
      await page.route("https://**", (route) => route.abort());
      await page.goto(origin + base);
      for (const lang of ["en", "zh"]) {
        const portrait = page.locator(".academic-portrait img");
        if (await portrait.count()) {
          const photo = await portrait.boundingBox();
          const name = await page.locator("h1.post-title").boundingBox();
          const details = await page.locator(".academic-details").boundingBox();
          assert(await portrait.evaluate((img) => img.naturalWidth > 0));
          assert(photo.x + photo.width < name.x, "Portrait should sit left of the name");
          assert(Math.abs(photo.y - name.y) < 1 && Math.abs(photo.height - details.height) < 1, "Portrait should match the profile height");
        }
        const weights = await page
          .locator("h1.post-title")
          .evaluate((h) => [h, ...h.querySelectorAll("span")].map((el) => Number(getComputedStyle(el).fontWeight)));
        assert(
          weights.every((weight) => weight >= 700),
          "Full name should be bold"
        );
        assert.equal(await page.locator("html").getAttribute("lang"), lang);
        assert.equal(await page.locator("link[rel=canonical]").getAttribute("href"), page.url().replace(origin, "https://m1eraki.github.io"));
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        assert.equal(await page.locator("a[href*='/blog']").count(), 0, "Blog should not be linked");
        for (const label of await page.locator("nav .nav-link").allTextContents()) {
          assert.doesNotMatch(label.trim(), /^[a-z]/, "Navigation labels should be capitalized");
        }
        assert.equal(await page.locator(".academic .publications .bibliography > li").count(), 3, "Home should list three publications");
        const heading = await page.locator(".academic h2", { has: page.locator("a[href$='/publications/']") }).boundingBox();
        for (const title of await page.locator(".academic .publications .title").all()) {
          assert(Math.abs((await title.boundingBox()).x - heading.x) < 1, "Papers should align with their heading");
        }
        assert.equal((await page.locator(".academic").innerText()).split("CEREA").length - 1, 1, "CEREA should appear once");
        assert.doesNotMatch(await page.content(), /You R\. Name|["']\/al-folio\/|example_pdf/);
        for (const href of await page
          .locator(".academic a[href^='/'], .academic img[src^='/']")
          .evaluateAll((nodes) => nodes.map((el) => el.getAttribute("href") || el.getAttribute("src")))) {
          assert(href.startsWith(base), href);
          const file = path.resolve(root, decodeURIComponent(href.slice(base.length).split(/[?#]/)[0]));
          assert(fs.existsSync(file), "Missing linked file: " + href);
        }
        if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + lang + width + ".png", fullPage: true });
        const menu = page.locator(".navbar-toggler-main");
        if (await menu.isVisible()) await menu.click();
        const theme = page.locator("#light-toggle");
        const before = await page.evaluate(() => localStorage.getItem("theme"));
        await theme.click({ timeout: 3000 });
        assert.notEqual(await page.evaluate(() => localStorage.getItem("theme")), before);
        if (await menu.isVisible()) await menu.click();
        await page.locator(".contacts a[lang]").click();
        await page.waitForURL(origin + base + (lang === "en" ? "zh/" : ""));
        await page.waitForLoadState("load");
      }
      assert.equal(page.url(), origin + base);
      assert.doesNotMatch(await page.innerText("body"), /Mountain studies|Personal website/);
      for (const path of ["publications", "projects", "cv"]) {
        const address = base + path + "/";
        assert(await page.locator('nav a[href="' + address + '"]').count());
        const response = await page.goto(origin + address);
        assert.equal(response.status(), 200);
        assert(await page.locator("article").innerText());
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
      const cv = await page.locator("article a[href$='.pdf']").getAttribute("href");
      assert(fs.existsSync(path.resolve(root, cv.slice(base.length))), "Missing CV: " + cv);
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
