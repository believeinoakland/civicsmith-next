// reads the patterns of say.test.ts and names EVERY word they bar, not the first alone
import { readFileSync } from "node:fs"; import { pathToFileURL } from "node:url";
const root = process.argv[2], src = readFileSync(`${root}/packages/edge/words/test/say.test.ts`, "utf8");
const i = src.indexOf("const avoided"), j = src.indexOf("for (const { key, en } of words())", i);
const body = src.slice(i, j).replaceAll(": readonly RegExp[]", "").replaceAll(": readonly string[]", "");
const { avoided, british, named } = new Function(`${body}; return { avoided, british, named };`)();
const { words } = await import(pathToFileURL(`${root}/packages/edge/words/contract.ts`));
let n = 0; for (const { key, en } of words()) { n++; for (const r of avoided) if (!named.includes(key) && r.test(en)) console.log(key, "|", en.match(r)[0]); if (british.test(en)) console.log("british", key, en.match(british)[0]); }
console.log(n, "words read");
