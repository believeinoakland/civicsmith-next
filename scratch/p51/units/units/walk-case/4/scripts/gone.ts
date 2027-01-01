// For each table: the rows of the seed that name a word and are gone, and that no locked copy has, even changed (by its first differing columns).
import { DatabaseSync } from "node:sqlite";
const [a, b, ...words] = process.argv.slice(2) as string[]; const A = new DatabaseSync(a!, { readOnly: true }), B = new DatabaseSync(b!, { readOnly: true });
const norm = (v: any): any => v instanceof Uint8Array ? "x" + Buffer.from(v).toString("hex") : v;
const L: Record<string, any[]> = {}; for (const r of B.prepare("SELECT n, table_name t FROM store__locked_rows").all() as any[]) { const o: any = {}; for (const v of B.prepare("SELECT column_name c, value v FROM store__locked_values WHERE copied=?").all(r.n) as any[]) o[v.c] = norm(v.v); (L[r.t] ??= []).push(o); }
for (const { name } of A.prepare("SELECT name FROM sqlite_master WHERE type='table' AND sql NOT LIKE '%VIRTUAL%'").all() as any[]) {
  if (name.startsWith("store__locked") || name.startsWith("sqlite")) continue; let rows: any[], now: any[]; try { rows = A.prepare(`SELECT * FROM "${name}"`).all(); now = B.prepare(`SELECT * FROM "${name}"`).all(); } catch { continue; }
  const s = (r: any) => JSON.stringify(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, norm(v)]).sort(([x], [y]) => ((x as string) < (y as string) ? -1 : 1)))); const N = new Set(now.map(s)); const K = new Set((L[name] ?? []).map(s));
  for (const r of rows.map(s)) { if (N.has(r) || K.has(r) || !words.some((w) => r.includes(w))) continue; const o = JSON.parse(r); const near = (all: any[]) => all.map((x) => Object.keys(o).filter((k) => JSON.stringify(norm(x[k])) !== JSON.stringify(o[k]))).sort((p, q) => p.length - q.length)[0]; const l = near(L[name] ?? []), n = near(now); console.log(name, "| nearest locked differs in", l?.slice(0, 5).join(",") ?? "none locked", "| nearest now in", n?.slice(0, 5).join(",") ?? "-", "|", r.slice(0, 230)); }
}
