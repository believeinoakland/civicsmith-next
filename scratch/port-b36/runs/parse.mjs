// parse.mjs <root>: every .ts of packages and tools read by Node's own reader of TypeScript
import { execFileSync } from "node:child_process"; import { readFileSync } from "node:fs"; import { stripTypeScriptTypes } from "node:module"; import { join } from "node:path";
const root = process.argv[2]; let n = 0, bad = 0;
for (const f of execFileSync("git", ["ls-files", "packages", "tools"], { cwd: root, maxBuffer: 1e9 }).toString().split("\n")) {
  if (!/\.m?ts$/.test(f) || f.endsWith(".d.ts")) continue; n++;
  try { stripTypeScriptTypes(readFileSync(join(root, f), "utf8"), { mode: "strip" }); } catch (e) { bad++; console.log(f, String(e.message).split("\n").slice(0, 3).join(" | ")); }
}
console.log(n, "read,", bad, "refused");
