// Run after next build. Use an isolated temporary database, never the real inbox.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os"),
  crypto = require("node:crypto");
const assert = require("node:assert/strict");
const key = crypto.randomBytes(32).toString("hex");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nexo-report-test-"));
const site = "http://127.0.0.1:3194",
  url = site + "/api/reportes";
const headers = { authorization: "Bearer " + key };
let server;
async function start() {
  server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "3194",
    ],
    {
      windowsHide: true,
      env: {
        ...process.env,
        NEXO_REPORTS_KEY: key,
        NEXO_REPORTS_DIR: dir,
        NEXT_TELEMETRY_DISABLED: "1",
      },
    },
  );
  server.stderr.on("data", (b) => process.stderr.write(b));
  for (let i = 0; i < 45; i++) {
    await new Promise((r) => setTimeout(r, 180));
    if (server.exitCode !== null)
      throw Error("No se pudo iniciar servidor aislado");
    if ((await fetch(url, { headers }).catch(() => null))?.ok) return;
  }
  throw Error("Sin conexión al almacén temporal");
}
async function stop() {
  if (server && server.exitCode === null && !server.killed)
    await new Promise((r) => {
      server.once("exit", r);
      server.kill();
    });
}
async function main() {
  await start();
  const b = await chromium.launch({
    executablePath:
      process.env.EDGE_PATH ||
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  });
  try {
    const p = await b.newPage({ viewport: { width: 360, height: 800 } });
    p.setDefaultTimeout(4500);
    await p.route("https://**", (r) => r.abort());
    assert.equal((await fetch(url)).status, 401);
    assert.equal((await fetch(url, { method: "PATCH" })).status, 401);
    assert.equal(
      (
        await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        })
      ).status,
      400,
    );
    await p.goto(site + "/comparador?pais=CO#precios");
    await p.waitForTimeout(480);
    const form = p.locator(".listing").first().locator(".report").first();
    await form.locator("summary").click();
    await form.locator("input").fill("1800000");
    const response = p.waitForResponse((r) => r.url() === url);
    await form.locator("button").click();
    const reply = await response;
    assert.equal(reply.status(), 201);
    const data = await reply.json();
    const payload = reply.request().postDataJSON();
    const send = (patch) =>
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, ...patch }),
      });
    assert.equal((await (await send({})).json()).ticket, data.ticket);
    for (let patch of [
      { price: "-1" },
      { url: "https://example.org" },
      { region: "FR" },
      { price: "USD 10" },
      { reason: "texto libre" },
    ])
      assert.equal((await send(patch)).status, 400);
    await stop();
    await start();
    let reports = await (await fetch(url, { headers })).json();
    assert.equal(reports.rows.length, 1);
    assert.equal(reports.rows[0].observed, 180000000);
    await p.goto(site + "/reportes");
    await p.waitForTimeout(320);
    await p.locator("input[type=password]").fill(key);
    await p.getByText("Abrir bandeja").click();
    await p.getByText("Marcar revisado").click();
    await p.getByText(/Revisados · 1/).click();
    await p.getByText("Reabrir").click();
    await p.getByText(/Pendientes · 1/).click();
    await p.getByText("Descartar").click();
    await p.getByText(/Descartados · 1/).click();
    await p.getByText("Reabrir").waitFor();
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      0,
    );
    console.log(
      "OK · alta, duplicados, validación, autenticación, reinicio, revisión, reapertura, descarte",
    );
  } finally {
    await b.close();
  }
}
main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(stop);
