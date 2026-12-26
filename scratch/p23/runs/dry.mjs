// node wave2-dry.mjs <script.js> [<label that waits>]: runs a script with stand-ins, and writes its prompts beside it.
import { readFileSync, writeFileSync } from "node:fs";
const [file, stop = ""] = process.argv.slice(2);
const src = readFileSync(file, "utf8").replace("export const meta", "const meta");
const log = [];
const agent = async (prompt, o) => {
  log.push({ label: o.label, prompt });
  const m = /compacted\.ts "([^"]+)"/.exec(prompt);
  if (m && o.label.startsWith("compacted?")) return `OK 200K ${m[1]}`;
  if (stop && o.label === stop) return "WAITS TO LAND: a trial";
  if (o.schema) return { findings: [{ id: "V1", severity: "gap", where: "x:1", what: "trial" }], uncovered: "" };
  return `said by ${o.label}`;
};
const parallel = (fs) => Promise.all(fs.map((f) => f()));
const run = new (Object.getPrototypeOf(async () => {}).constructor)("agent", "parallel", "phase", "log", src);
console.log(JSON.stringify(await run(agent, parallel, () => {}, () => {})));
console.log(log.filter((l) => !l.label.startsWith("compacted?")).map((l) => `${l.label} ${l.prompt.length}${/undefined/.test(l.prompt) ? " UNDEFINED" : ""}`).join("\n"));
writeFileSync(file.replace(/\.js$/, ".prompts.txt"), log.map((l) => `##### ${l.label}\n${l.prompt}\n`).join("\n"));
