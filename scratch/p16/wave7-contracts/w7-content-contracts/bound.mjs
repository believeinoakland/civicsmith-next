import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { importsOf } from "./parse.mjs";
const impl = {}; for (const i of importsOf) { const p = i.match(/from "(.+)"/)[1]; if (p.startsWith("./src")) for (const m of i.matchAll(/(\w+) as \w+Impl/g)) impl[m[1]] = p; }
Object.assign(impl, { RENDITIONS_PACKAGE: "./src/declare.ts", RENDITIONS_READINGS: "./src/readings.ts", startRenditions: "./src/start.ts", forgetRenditions: "./src/forget.ts", registerObservationForgetter: "./src/start.ts", observationsChangedAfter: "./src/observing.ts", placeInDocument: "./src/places.ts", materialHeld: "./src/registers.ts" });
for (const p of ["content", "renditions"]) {
  const t = readFileSync(`slice-${p}.ts`, "utf8"); const by = {};
  let s = t.replace(/^export declare const (\w+)([\s\S]*?);\n(?=\n|\/\*\*|\/\/|export|$)/gm, (m, n, r) => { if (!impl[n]) throw new Error(n); (by[impl[n]] ??= []).push(n); return `export const ${n}${r} = ${n}Impl;\n`; });
  const im = Object.keys(by).sort().map((f) => `import { ${by[f].map((n) => `${n} as ${n}Impl`).join(", ")} } from "${f}";`).join("\n");
  const k = s.indexOf("\n// ---- "); s = s.slice(0, k).trimEnd() + "\n" + im + "\n" + s.slice(k);
  const o = execFileSync("pnpm", ["exec", "biome", "format", "--stdin-file-path=packages/slice/content/contract.ts"], { cwd: "/home/user/w7-content-contracts", input: s, maxBuffer: 1e8 }).toString();
  writeFileSync(`bound-${p}.txt`, o); console.log(p, Buffer.byteLength(t), "bound", Buffer.byteLength(o), (o.match(/declare const/g) ?? []).length);
}
