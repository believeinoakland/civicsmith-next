// Stands for the pinned LibreOffice: it makes a PDF, in the form test/programs/pdfinfo.ts reads, of the pages it was
// asked for of a source that says `PAGES:<n>;`. As the pinned one does, it cannot load a ZIP64 package. A source that
// says `WHOLE` is converted whole whatever was asked, `PASSWORD` asks for one, and `HANG` never ends. It notes what it
// was asked for and keeps the document it was given beside its note.

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const source = args.at(-1) as string;
const bytes = readFileSync(source);
const text = bytes.toString("latin1");
const filter = args[args.indexOf("--convert-to") + 1] as string;
const log = process.env.PROGRAM_LOG as string;
writeFileSync(log, JSON.stringify({ filter, name: source.split("/").pop() }));
copyFileSync(source, `${log}.document`);
if (text.includes("HANG")) await new Promise((resolve) => setTimeout(resolve, 60_000));
if (text.includes("PASSWORD")) {
  console.error("Error: source file is password protected");
  process.exit(1);
}
const isZip64 = bytes.length > 42 && bytes.readUInt32LE(bytes.length - 42) === 0x07064b50;
const pages = Number(/PAGES:(\d+);/.exec(text)?.[1] ?? 0);
const last = Number(/"value":"1-(\d+)"/.exec(filter)?.[1]);
const made = text.includes("WHOLE") ? pages : Math.min(pages, last);
if (isZip64 || made === 0) {
  console.error("Error: source file could not be loaded");
  process.exit(0);
}
const out = args[args.indexOf("--outdir") + 1] as string;
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "source.pdf"), `%PDF-1.4 PAGES:${made};`);
