// Reads the stopped copy's store beside the seed's, and tells of every row that the seed had and the copy has no more:
// whether a locked copy of it stands. Read-only.   node store.ts <seed.sqlite> <hold.sqlite> [word ...]
import { DatabaseSync } from "node:sqlite";
const [a, b, ...words] = process.argv.slice(2) as string[];
const open = (p: string) => new DatabaseSync(p, { readOnly: true });
const A = open(a!), B = open(b!);
const norm = (v: any): any => v instanceof Uint8Array ? "x" + Buffer.from(v).toString("hex") : typeof v === "bigint" ? Number(v) : v;
const tables = (d: DatabaseSync) => d.prepare("SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE '%_fts%' AND name NOT LIKE 'sqlite_%'").all() as any[];
const has = (d: DatabaseSync, t: string) => tables(d).some((x) => x.name === t);
const locked = new Map<string, number>(); const perTable: Record<string, number> = {};
if (has(B, "store__locked")) {
  for (const r of B.prepare("SELECT * FROM store__locked").all() as any[]) { const ids = (B.prepare("SELECT id FROM store__locked_ids WHERE removal=?").all(r.n) as any[]).map((x) => x.id).join(","); const n = (B.prepare("SELECT table_name t, count(*) c FROM store__locked_rows WHERE removal=? GROUP BY 1").all(r.n) as any[]).map((x) => `${x.t}:${x.c}`).join(" "); const f = (B.prepare("SELECT digest, whose FROM store__locked_files WHERE removal=?").all(r.n) as any[]).map((x) => JSON.stringify([norm(x.digest), x.whose])).join(" "); console.log("LOCKED", r.n, r.by_actor, r.at, r.ground, r.project, "| ids", ids, "| rows", n.slice(0, 900), "| files", f); }
  for (const r of B.prepare("SELECT n, table_name FROM store__locked_rows").all() as any[]) {
    const o: any = {}; for (const v of B.prepare("SELECT column_name c, value v FROM store__locked_values WHERE copied=?").all(r.n) as any[]) o[v.c] = norm(v.v);
    const k = r.table_name + JSON.stringify(Object.entries(o).sort(([x], [y]) => (x < y ? -1 : 1))); locked.set(k, (locked.get(k) ?? 0) + 1); perTable[r.table_name] = (perTable[r.table_name] ?? 0) + 1;
  }
  console.log("TOLD", JSON.stringify(B.prepare("SELECT * FROM store__locked_told").all())); console.log("WENT", JSON.stringify(B.prepare("SELECT * FROM store__locked_went").all()));
} else console.log("no locked tables");
console.log("\nROWS OF THE SEED THAT ARE GONE (table: gone, of which locked as they were; then one that isn't)");
for (const { name } of tables(A)) {
  if (!has(B, name) || name.startsWith("store__locked")) { if (!has(B, name)) console.log("no table", name); continue; }
  let rows: any[], now: Set<string>; const key = (r: any) => JSON.stringify(Object.entries(r).map(([k, v]) => [k, norm(v)]).sort(([x], [y]) => ((x as string) < (y as string) ? -1 : 1)));
  try { rows = A.prepare(`SELECT * FROM "${name}"`).all(); now = new Set((B.prepare(`SELECT * FROM "${name}"`).all() as any[]).map(key)); } catch (e) { console.log("unread", name, String(e).slice(0, 80)); continue; }
  const gone = rows.map(key).filter((k) => !now.has(k)); if (!gone.length) continue;
  const not = gone.filter((k) => !locked.has(name + k)); const on = words.length ? not.filter((k) => words.some((w) => k.includes(w))) : not;
  console.log(`${name}: ${gone.length}, ${gone.length - not.length} locked; not locked that name them: ${on.length}${on[0] ? " e.g. " + on[0].slice(0, 260) : ""}`);
}
console.log("\nWORDS STILL FOUND OUTSIDE THE LOCKED TABLES / INSIDE THEM");
for (const w of words) { const out: string[] = []; for (const { name } of tables(B)) { let n = 0; try { for (const r of B.prepare(`SELECT * FROM "${name}"`).iterate() as any) for (const v of Object.values(r)) { const s = v instanceof Uint8Array ? Buffer.from(v).toString("utf8") : String(v); if (s.includes(w)) { n++; break; } } } catch { } if (n) out.push(name + ":" + n); } console.log(JSON.stringify(w), out.join(" ") || "nowhere"); }
