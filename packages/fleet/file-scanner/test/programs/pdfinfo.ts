// Stands for `pdfinfo`, of a PDF that says `PAGES:<n>;` and, when it needs a password, `/Encrypt`.

import { readFileSync } from "node:fs";

const text = readFileSync(process.argv.at(-1) as string, "latin1");
if (text.includes("/Encrypt")) {
  console.error("Command Line Error: Incorrect password");
  process.exit(1);
}
const pages = /PAGES:(\d+);/.exec(text)?.[1];
if (pages === undefined) {
  console.error("Syntax Error: Couldn't read page catalog");
  process.exit(1);
}
console.log(`Title:          x\nPages:          ${pages}\nEncrypted:      no`);
