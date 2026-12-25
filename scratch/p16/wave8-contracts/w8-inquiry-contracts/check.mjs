import { mkdirSync, writeFileSync, readdirSync, existsSync, cpSync, rmSync } from "node:fs";
const W = "/home/user/w8-inquiry-contracts", C = new URL("check/", import.meta.url).pathname, MINE = ["question-keeping", "inquiry", "question-reading", "citing"];
rmSync(C, { recursive: true, force: true }); mkdirSync(C + "papers", { recursive: true });
const paths = {};
for (const t of ["found", "kernel", "intake", "substrate", "slice", "fleet"]) for (const p of readdirSync(`${W}/packages/${t}`)) { const f = `${W}/packages/${t}/${p}/contract.ts`; if (existsSync(f)) paths[`@civicsmith/${t}-${p}`] = [f]; }
for (const f of readdirSync(W + "/docs/engineering/slices/splits/contracts")) { const n = f.replace(".ts", ""); if (n === "intake-file-safety" || MINE.includes(n.replace("slice-", ""))) continue; cpSync(`${W}/docs/engineering/slices/splits/contracts/${f}`, `${C}papers/${f}`); paths["@civicsmith/" + n] = [`${C}papers/${f}`]; }
for (const p of MINE) { cpSync(new URL(`slice-${p}.ts`, import.meta.url).pathname, `${C}papers/slice-${p}.ts`); paths["@civicsmith/slice-" + p] = [`${C}papers/slice-${p}.ts`]; }
writeFileSync(C + "package.json", `{"type":"module"}`);
const users = process.argv[2] === "users" ? ["action","assistant","case-preparation","case-signing","contradiction","determinations","docket","filings","import","plans","projects","steps","understanding","case-drafts"].map((x) => `${W}/packages/slice/${x}/contract.ts`) : [];
writeFileSync(C + "tsconfig.json", JSON.stringify({ extends: W + "/tsconfig.base.json", compilerOptions: { noEmit: true, lib: ["ES2023", "DOM", "DOM.Iterable", "DOM.AsyncIterable"], composite: false, incremental: false, paths, typeRoots: [W + "/node_modules/@types"] }, files: [...MINE.map((p) => `papers/slice-${p}.ts`), ...users] }, null, 1));
