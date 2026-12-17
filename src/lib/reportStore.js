import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

export function withStore(action) {
  if (process.env.VERCEL || !process.env.NEXO_REPORTS_KEY)
    throw Error("Missing persistent report store");
  const dir =
    process.env.NEXO_REPORTS_DIR || join(process.cwd(), ".nexo-private");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(dir, "reports.sqlite"));
  try {
    db.exec(`PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS reports(
 ticket TEXT PRIMARY KEY, created INTEGER NOT NULL, market TEXT NOT NULL, model TEXT NOT NULL,
 seller TEXT NOT NULL, url TEXT NOT NULL, reason TEXT NOT NULL, previous INTEGER NOT NULL, observed INTEGER,
 state TEXT NOT NULL DEFAULT 'pendiente', reviewed INTEGER);
 CREATE INDEX IF NOT EXISTS reportsByDate ON reports(created);
 CREATE INDEX IF NOT EXISTS inbox ON reports(state,created);`);
    return action(db);
  } finally {
    db.close();
  }
}
export function submit(data) {
  return withStore((db) => {
    db.exec("BEGIN IMMEDIATE");
    const now = Date.now();
    const existing = db
      .prepare(
        "SELECT ticket FROM reports WHERE url=? AND reason=? AND observed IS ? AND state='pendiente' AND created>? LIMIT 1",
      )
      .get(data.url, data.reason, data.observed, now - 86400000);
    if (existing) {
      db.exec("COMMIT");
      return { duplicate: true, ticket: existing.ticket };
    }
    const { count } = db
      .prepare("SELECT count(*) AS count FROM reports WHERE created>?")
      .get(now - 60000);
    if (
      count >= 30 ||
      db
        .prepare("SELECT COUNT(*) AS n FROM reports WHERE created>?")
        .get(now - 86400000).n >= 500
    ) {
      db.exec("ROLLBACK");
      return null;
    }
    const ticket = randomUUID();
    db.prepare(
      "INSERT INTO reports(ticket,created,market,model,seller,url,reason,previous,observed) VALUES(?,?,?,?,?,?,?,?,?)",
    ).run(
      ticket,
      now,
      data.market,
      data.model,
      data.seller,
      data.url,
      data.reason,
      data.previous,
      data.observed,
    );
    db.exec("COMMIT");
    return { ticket, duplicate: false };
  });
}
export function readReports(state, page) {
  return withStore((db) => ({
    rows: db
      .prepare(
        "SELECT * FROM reports WHERE state=? ORDER BY created DESC LIMIT 25 OFFSET ?",
      )
      .all(state, 25 * page),
    counts: db
      .prepare("SELECT state,COUNT(*) AS n FROM reports GROUP BY state")
      .all(),
  }));
}
export function review(state, ticket) {
  return withStore((db) =>
    db
      .prepare("UPDATE reports SET state=?, reviewed=? WHERE ticket=?")
      .run(state, state === "pendiente" ? null : Date.now(), ticket),
  );
}
