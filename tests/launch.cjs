// Run against the local production preview with Playwright on NODE_PATH.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const site = "http://127.0.0.1:3186";
async function run() {
  const browser = await chromium.launch({
    executablePath:
      process.env.EDGE_PATH ||
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(4500);
    await p.route("https://**", (r) => r.abort());
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const xml = await p.request.get(site + "/sitemap.xml");
    assert.equal(xml.status(), 200);
    const routes = [...(await xml.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(
      (m) => new URL(m[1]).pathname,
    );
    assert.equal(new Set(routes).size, 16);
    assert(!routes.includes("/mi-pc"));
    assert.equal((await p.request.get(site + "/robots.txt")).status(), 200);
    for (const width of [390, 1366]) {
      await p.setViewportSize({ width, height: 844 });
      for (const route of [...routes, "/mi-pc"]) {
        const res = await p.goto(site + route, {
          waitUntil: "domcontentloaded",
        });
        assert.equal(res.status(), 200);
        await p.locator("main h1").first().waitFor();
        await p.waitForTimeout(140);
        const ok = await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelectorAll("h1").length === 1 &&
            document.querySelector("link[rel=canonical]") &&
            document.querySelector('meta[property="og:image"]') &&
            Array.from(
              document.querySelectorAll(".brand path,.brand rect"),
            ).every((n) => getComputedStyle(n).fill === "rgb(255, 255, 255)"),
        );
        assert(ok, route + " " + width);
      }
      await p.goto(site + "/traductor");
      await p.waitForTimeout(350);
      for (const prefix of ["RTX 5060 Ti", "RX 9060 XT"]) {
        for (const suffix of ["", " 8GB", " 16 GB", " 12GB"]) {
          await p
            .locator("main input")
            .first()
            .fill(prefix + suffix);
          await p.waitForTimeout(150);
          const part = await p.locator("main article h3").allTextContents();
          if (!suffix || suffix.includes("12")) assert(!part.length);
          else assert(part[0].endsWith(suffix.replaceAll(" ", "")));
        }
      }
      await p.goto(site + "/comparador?pais=MX#precios");
      await p.waitForTimeout(350);
      for (const k of [3, 0, 4, 2, 1]) {
        await p.locator(".shop a:last-child").nth(k).click();
        await p.waitForTimeout(200);
        let ids = await p
          .locator("#duelo select")
          .evaluateAll((nodes) => nodes.map((n) => n.value));
        assert.deepEqual(
          ids,
          ["a", "b"].map((v) => new URL(p.url()).searchParams.get(v)),
        );
      }
      await p.goto(site + "/?pais=CO");
      await p.waitForTimeout(380);
      await p.locator(".card").nth(1).click();
      await p.locator(".planner input").fill("5000000");
      await p.locator('[data-model="rx-9060-xt-16"] summary').first().click();
      await p
        .locator('[data-model="rx-9060-xt-16"] .option button')
        .last()
        .click();
      await p.locator(".part input").first().fill("600000");
      await p.locator(".planner>button").click();
      await p.locator(".optim .primary").click();
      await p.waitForTimeout(260);
      assert((await p.locator(".liveTotal").innerText()).includes("2.749.900"));
      await p.locator(".liveTotal a").click();
      const url = await p.locator(".share input").inputValue();
      assert(!url.includes("600000") && !url.includes("5000000"));
      console.log(width, "OK");
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
