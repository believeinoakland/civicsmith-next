// Stands for `pdftoppm -jpeg`: for each page asked for, a file with a JPEG's first headers, of `PICTURE:<n>;` bytes when
// the PDF says so. A PDF that says `UNDRAWABLE` fails.

import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const [pdf, prefix] = args.slice(-2) as [string, string];
const text = readFileSync(pdf, "latin1");
if (text.includes("UNDRAWABLE")) process.exit(1);
const last = Number(args[args.indexOf("-l") + 1]);
const picture = Buffer.alloc(Number(/PICTURE:(\d+);/.exec(text)?.[1] ?? 200));
Buffer.from("ffd8ffe000040000ffc0001108000a0014030111000211010311", "hex").copy(picture);
const digits = String(last).length;
for (let page = 1; page <= last; page++) writeFileSync(`${prefix}-${String(page).padStart(digits, "0")}.jpg`, picture);
