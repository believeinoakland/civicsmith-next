// A small stand-in for Cloudflare D1 over Node's built-in SQLite, so the same code runs
// in the Worker, in tests and in the command's local mode. Only the parts the canon uses.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

class Statement {
  constructor(db, sql, args = []) { this.db = db; this.sql = sql; this.args = args; }
  // D1 refuses a query of more than 100 bound values, and SQLite here would take it: refused alike, so a test shows it.
  bind(...args) {
    if (args.length > 100) throw new Error("D1_ERROR: too many SQL variables: SQLITE_ERROR");
    return new Statement(this.db, this.sql, args);
  }
  #prep() { return this.db.prepare(this.sql); }
  async all() { return { results: this.#prep().all(...this.args) }; }
  async first(col) {
    const row = this.#prep().get(...this.args);
    if (!row) return null;
    return col ? row[col] : row;
  }
  async run() { const r = this.#prep().run(...this.args); return { meta: { changes: r.changes } }; }
  runSync() { return this.#prep().run(...this.args); }
}

export class D1Node {
  constructor(path = ":memory:") { this.db = new DatabaseSync(path); }
  prepare(sql) { return new Statement(this.db, sql); }
  async exec(sql) { this.db.exec(sql); }
  // D1 refuses a batch above 32 MiB, each statement's text and values counted, and SQLite here would take it.
  async batch(statements) {
    const size = statements.reduce((n, s) => n + Buffer.byteLength(JSON.stringify([s.sql, s.args])), 0);
    if (size > 32 * 1024 * 1024) throw new Error(`D1_ERROR: Serialized RPC arguments or return values are limited to 32MiB, but the size of this value was: ${size} bytes.`);
    this.db.exec("BEGIN");
    try {
      const out = statements.map((s) => { const r = s.runSync(); return { meta: { changes: r.changes } }; });
      this.db.exec("COMMIT");
      return out;
    } catch (e) {
      this.db.exec("ROLLBACK");
      throw e;
    }
  }
}

export function openLocal(path, schemaPath) {
  const d = new D1Node(path);
  d.db.exec(readFileSync(schemaPath, "utf8"));
  return d;
}
