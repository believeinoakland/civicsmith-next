import { readFileSync } from "node:fs";
const n = (s) => [...s.matchAll(/^export declare const (\w+)/gm)].map((m) => m[1]);
// what binding adds, counted from today's contract: its imports from src and its ` = ...Impl`
const main = readFileSync("main.ts", "utf8"); const imps = [...main.matchAll(/^import \{[^}]*\} from "\.\/src[^"]*";\n/gm)].reduce((a, m) => a + m[0].length, 0);
const vals = [...main.matchAll(/^export const (\w+)/gm)].length; const names = [...main.matchAll(/^export const (\w+)/gm)].reduce((a, m) => a + 2 * m[1].length + 13, 0);
const per = (imps - names) / vals; console.log("import lines beside the names, per value:", per.toFixed(1));
for (const p of ["slice-public-docket", "slice-publication"]) { const s = readFileSync(p + ".ts", "utf8"); const v = n(s); const add = v.reduce((a, x) => a + 2 * x.length + 13 + per + (x.length + 7) - 8, 0); console.log(p, s.length, Buffer.byteLength(s), v.length, "values; bound", Math.round(Buffer.byteLength(s) + add)); }
