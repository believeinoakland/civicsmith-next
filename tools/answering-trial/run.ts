// Draws a set, looks through it and writes it outside the repository, which is public. It asks no AI.
//
//   node tools/answering-trial/run.ts <seed> <folder> [<record.json of a run of the search's trial>]
//
// Without the third, the large record is the invented papers of that trial alone. The seed isn't to be told in the repository:
// whoever has it can draw the set.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { drawn, older } from "./draw.ts";
import { faultsIn } from "./judge.ts";

const [seed = "", folder = "", record = ""] = process.argv.slice(2);
if (!/^\d+$/.test(seed) || folder === "") throw new Error("run.ts <seed> <folder> [<record.json>]");
if (!relative(join(import.meta.dirname, "../.."), resolve(folder)).startsWith(".."))
  throw new Error("a folder outside the repository");
const set = drawn(Number(seed), older(record === "" ? undefined : JSON.parse(readFileSync(record, "utf8")).record));
const faults = faultsIn(set);
const text = JSON.stringify(set, null, 1);
mkdirSync(folder, { recursive: true });
writeFileSync(join(folder, "set.json"), text);
const pages = set.large.reduce((sum, paper) => sum + paper.pages.length, 0);
console.log(
  `${set.questions.length} questions of ${new Set(set.questions.map(({ form }) => form)).size} forms; the large record: ${set.large.length} papers, ${pages} pages`,
);
console.log(faults.length === 0 ? "no fault found" : `${faults.length} faults\n${faults.join("\n")}`);
console.log(`${join(folder, "set.json")} ${createHash("sha256").update(text).digest("hex")}`);
