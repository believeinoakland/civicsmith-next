// The jobs of the map, taken from `docs/engineering/ai-map.md` so that they stand in one place alone:
//   node --no-warnings tools/ai-first-tests/map/jobs.ts <path of ai-map.md>
// It writes `jobs.csv` beside this file, and says which jobs of `forms.csv` the map doesn't have.
import { readFileSync, writeFileSync } from "node:fs";

const [, , map] = process.argv;
if (map === undefined) throw new Error("give the path of ai-map.md");
const cell = (text: string): string => `"${text.replaceAll('"', '""')}"`;
let stage = "";
const jobs: string[][] = [];
for (const line of readFileSync(map, "utf8").split("\n")) {
  if (line.startsWith("## ")) stage = line.slice(3).trim();
  const row = line.match(/^\| (\d+)\. (.+?) \| (.*?) \| (.*?) \| (.*?) \| (.*?) \|/);
  if (row === null) continue;
  const [, number = "", name = "", what = "", part = "", tested = ""] = row;
  const plain = tested.replaceAll("*", "");
  const covers = /^no\b/.test(plain) ? "not tried" : /^yes\b/.test(plain) && !/only|not /.test(plain) ? "tried" : /`propose/.test(plain) ? "not tried" : "tried in part";
  jobs.push([number, stage, name.replace(/\*/g, ""), what, part, covers, plain]);
}
const at = (name: string): URL => new URL(name, import.meta.url);
writeFileSync(at("jobs.csv"), `${[["job", "stage", "name", "what", "part", "covers", "tested"], ...jobs.map((row) => row.map((text, n) => (n === 0 ? text : cell(text))))].map((row) => row.join(",")).join("\n")}\n`);
const known = new Set(jobs.map(([number]) => number));
const strange = readFileSync(at("forms.csv"), "utf8").split("\n").slice(1, -1).map((line) => line.split(",")[0] ?? "").filter((job) => !known.has(job));
console.log(`${jobs.length} jobs; in forms.csv and not in the map: ${[...new Set(strange)].join(", ") || "none"}`);
