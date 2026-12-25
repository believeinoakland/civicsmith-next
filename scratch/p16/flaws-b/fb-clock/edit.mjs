import { readFileSync as r, writeFileSync as w, existsSync } from "node:fs";
const sub = (f, pairs) => { let t = r(f, "utf8"); for (const [a, b] of pairs) { if (!(a instanceof RegExp ? a.test(t) : t.includes(a))) throw new Error(f + ": " + a); if (a instanceof RegExp) a.lastIndex = 0; t = a instanceof RegExp ? t.replace(a, b) : t.replaceAll(a, () => b); } w(f, t); };
sub("pnpm-workspace.yaml", [['  - "tools/checks"\n', '  - "tools/checks"\n  - "tools/clock"\n']]);
sub("biome.json", [['      "tools/checks/**",\n', '      "tools/checks/**",\n      "tools/clock/**",\n']]);
sub("tools/world/src/world.ts", [['import { keepTime, START, timeless } from "./time.ts";\n', ""], ['from "./time.ts"', 'from "@civicsmith/clock"']]);
const addDep = (f, key) => { const j = JSON.parse(r(f, "utf8")); const d = j[key]; d["@civicsmith/clock"] = "workspace:*"; j[key] = Object.fromEntries(Object.entries(d).sort(([a], [b]) => (a < b ? -1 : 1))); w(f, JSON.stringify(j, null, 2) + "\n"); };
addDep("tools/world/package.json", "dependencies");
const input = '"$TURBO_ROOT$/tools/clock/src/**"';
const ref = (f, path) => { const t = r(f, "utf8"); w(f, t.replace(/\n {4}\}\n {2}\]\n\}\n$/, `\n    },\n    {\n      "path": "${path}"\n    }\n  ]\n}\n`)); if (r(f, "utf8") === t) throw new Error(f); };
for (const f of ["tools/template", "packages/ui/feed"]) sub(f + "/turbo.json", [['        "$TURBO_EXTENDS$",\n', `        "$TURBO_EXTENDS$",\n        ${input},\n`]]);
ref("tools/template/test/workers/tsconfig.json", "../../../clock");
ref("packages/ui/feed/test/workers/tsconfig.json", "../../../../../tools/clock");
for (const p of ["intake/fetch", "intake/attestations", "intake/member-sign-ins", "slice/find", "slice/standing", "slice/steps"]) {
  const d = "packages/" + p;
  addDep(d + "/package.json", "devDependencies");
  ref(d + "/test/workers/tsconfig.json", "../../../../../tools/clock");
  if (!existsSync(d + "/turbo.json")) w(d + "/turbo.json", `{\n  "$schema": "https://turbo.build/schema.json",\n  "extends": ["//"],\n  "tasks": {\n    "test": { "inputs": ["$TURBO_EXTENDS$", ${input}] }\n  }\n}\n`);
  else if (p === "slice/steps") sub(d + "/turbo.json", [[/( +)("\$TURBO_(?:EXTENDS|DEFAULT)\$",)\n/g, (_, s, x) => `${s}${x}\n${s}${input},\n`]]);
  else sub(d + "/turbo.json", [['"$TURBO_EXTENDS$", ', `"$TURBO_EXTENDS$", ${input}, `]]);
  for (const f of ["support.ts", "browser.ts", "internet.ts", "world.ts"]) { const q = `${d}/test/workers/${f}`; if (existsSync(q) && r(q, "utf8").includes('"./time.ts"')) sub(q, [['"./time.ts"', '"@civicsmith/clock"']]); }
}
