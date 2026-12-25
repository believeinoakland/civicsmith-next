import { readFileSync } from "node:fs";
const t = readFileSync(process.argv[2], "utf8").split("\n\n");
for (const n of process.argv.slice(3)) { const f = t.findIndex((b) => new RegExp(`(const|type) ${n}\\b`).test(b.replace(/\/\*\*[\s\S]*?\*\//g, ""))); console.log(t[f]?.startsWith("/**") || f < 1 ? t[f] : t.slice(f - 1, f + 1).join("\n\n"), "\n"); }
