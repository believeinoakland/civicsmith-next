import { mkdirSync, writeFileSync, readdirSync, readFileSync, existsSync, cpSync, rmSync } from "node:fs";
const W = "/home/user/w7-content-contracts", C = new URL("check/", import.meta.url).pathname;
rmSync(C, { recursive: true, force: true }); mkdirSync(C + "papers", { recursive: true });
const paths = {};
for (const t of ["found", "kernel", "intake", "substrate", "slice", "fleet"]) for (const p of readdirSync(`${W}/packages/${t}`)) { const f = `${W}/packages/${t}/${p}/contract.ts`; if (existsSync(f)) paths[`@civicsmith/${t}-${p}`] = [f]; }
for (const f of readdirSync(W + "/docs/engineering/slices/splits/contracts")) { const n = f.replace(".ts", ""); if (n === "intake-file-safety" || n === "slice-content" || n === "slice-renditions") continue; cpSync(`${W}/docs/engineering/slices/splits/contracts/${f}`, `${C}papers/${f}`); paths["@civicsmith/" + n] = [`${C}papers/${f}`]; }
for (const p of ["content", "renditions"]) { cpSync(new URL(`slice-${p}.ts`, import.meta.url).pathname, `${C}papers/slice-${p}.ts`); paths["@civicsmith/slice-" + p] = [`${C}papers/slice-${p}.ts`]; }
const ops = readFileSync(new URL("ops-facts.ts", import.meta.url), "utf8").replaceAll('"./src/', `"${W}/packages/kernel/ops/src/`);
writeFileSync(C + "papers/kernel-ops.ts", ops); paths["@civicsmith/kernel-ops"] = [C + "papers/kernel-ops.ts"];
writeFileSync(C + "package.json", `{"type":"module"}`);
const base = JSON.parse(readFileSync(W + "/packages/slice/content/tsconfig.json", "utf8"));
writeFileSync(C + "tsconfig.json", JSON.stringify({ extends: W + "/" + "tsconfig.base.json", compilerOptions: { noEmit: true, composite: false, incremental: false, paths, typeRoots: [W + "/node_modules/@types"] }, files: ["papers/slice-content.ts", "papers/slice-renditions.ts", ...["case-preparation","assistant","determinations","filings","find","inquiry","contradiction","projects","steps","understanding","registers","docket"].map((x) => `${W}/packages/slice/${x}/contract.ts`)] }, null, 1));
console.log(JSON.stringify(base));
