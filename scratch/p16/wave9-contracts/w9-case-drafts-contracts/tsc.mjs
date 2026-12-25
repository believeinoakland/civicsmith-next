import { readdirSync, readFileSync, writeFileSync, existsSync, symlinkSync, mkdirSync, cpSync } from "node:fs";
const W = "/home/user/w9-case-drafts-contracts", T = process.argv[2];
const paths = {}; const contracts = `${W}/docs/engineering/slices/splits/contracts`;
for (const g of readdirSync(`${W}/packages`)) for (const p of readdirSync(`${W}/packages/${g}`)) {
  const c = `${W}/packages/${g}/${p}/contract.ts`; if (!existsSync(c)) continue;
  const paper = `${contracts}/${g}-${p}.ts`;
  paths[`@civicsmith/${g}-${p}`] = [existsSync(paper) && !paper.endsWith('intake-file-safety.ts') ? paper : c];
}
for (const f of readdirSync(contracts)) paths[`@civicsmith/${f.replace(/\.ts$/, "")}`] ??= [`${contracts}/${f}`];
writeFileSync(`${T}/tsconfig.json`, JSON.stringify({ compilerOptions: { target: "esnext", module: "nodenext", moduleResolution: "nodenext", strict: true, noUncheckedIndexedAccess: true, verbatimModuleSyntax: true, noEmit: true, skipLibCheck: true, allowImportingTsExtensions: true, noUnusedLocals: true, exactOptionalPropertyTypes: true, erasableSyntaxOnly: true, noImplicitOverride: true, resolveJsonModule: true, types: [], lib: ["es2023"], paths }, files: process.argv.slice(3) }, null, 1));
