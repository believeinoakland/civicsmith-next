// node clear-of.mjs <tree> <folder,folder...> < list of folders : those of the list that rest at no depth on any of the named, nor are one
import { readFileSync } from "node:fs";
const [, , root, named] = process.argv; const bad = new Set(named.split(","));
const { packagesOf, restsOn } = await import(`${root}/tools/build-cache/src/packages.ts`);
const all = packagesOf(root), m = new Map(all.map((o) => [o.manifest.name, o]));
const key = (x) => (typeof x === "string" ? (m.get(x)?.folder ?? x) : x.folder);
for (const f of readFileSync(0, "utf8").split("\n").filter(Boolean)) { const o = all.find((x) => x.folder === f); if (!bad.has(f) && ![...restsOn(o, m)].map(key).some((x) => bad.has(x))) console.log(f); }
