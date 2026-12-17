const { chromium } = require("playwright"),
  sharp = require("sharp"),
  path = require("path");
(async () => {
  const browser = await chromium.launch({
    executablePath:
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage();
    p.on("pageerror", console.error);
    await p.route("http://render.test/**", (r) => {
      const file = new URL(r.request().url()).pathname.slice(1);
      return file
        ? r.fulfill({
            path: path.resolve(
              file === "tower.mjs"
                ? "scripts"
                : "../VIDEOS HyperFrames/ETAPA 4/prueba_3d_silqon_nexo/lib",
              file,
            ),
            contentType: "text/javascript",
          })
        : r.fulfill({
            contentType: "text/html",
            body: '<script type="module" src="/tower.mjs"></script>',
          });
    });
    await p.goto("http://render.test/");
    await p.waitForFunction(() => window.renderTower);
    for (let tier of [1, 0, 2]) {
      let frames = [],
        n = 18;
      for (let i = 0; i < n; i++) {
        const src = await p.evaluate(
          ([tier, t]) => window.renderTower(tier, t),
          [tier, i / n],
        );
        const buf = Buffer.from(src.split(",")[1], "base64");
        if (!i)
          await sharp(buf)
            .webp({ quality: 91 })
            .toFile("public/towers/" + tier + ".webp");
        frames.push(
          await sharp(buf).resize(720, 600).ensureAlpha().raw().toBuffer(),
        );
      }
      console.log(
        await sharp(Buffer.concat(frames), {
          raw: { width: 720, height: n * 600, pageHeight: 600, channels: 4 },
        })
          .webp({ loop: 0, delay: 58, quality: 86 })
          .toFile("public/towers/" + tier + "-spin.webp"),
      );
    }
  } finally {
    await browser.close();
  }
})();
