// Runs the one list of units 12b, 13 and 14b (claude/br-14b), at most two suites at a time, and none beside one that it rests on: the files named by
// `once`, then the package's one check. After a failure nothing more begins.
import { spawn } from "node:child_process";
import { appendFileSync, createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
const root = "/home/user/br-14b", out = "/tmp/claude-0/s/970101132441/scratchpad/p19/units/br-14b/runs";
mkdirSync(out, { recursive: true });
const LIST = [
  ["slice/case-words", "words"],
  ["slice/case-facts"],
  ["slice/case-document", "duty-ended", "rules", "two-kinds", "covered", "days", "document", "edition", "evidence", "extracts"],
  ["slice/case-judging", "left-out-events", "marking", "rules", "checks"],
  ["tool/case-checker", "specification", "program"],
  ["slice/case-drafts", "confirming", "timeline-out", "case-drafts", "shapes", "moving", "writing"],
  ["slice/review-copies"],
  ["slice/case-check-forms"],
  ["slice/case-checks", "told-aside", "duty-ended", "timeline-out", "copied-event", "marking", "confirmed", "told-left-out", "left-out", "chosen", "judging", "settled", "after", "told"],
  ["slice/case-preparation", "agreeing"],
  ["slice/case-signing"],
  ["slice/success-records", "act-told", "whole"],
  ["edge/words"],
  ["ui/case", "agreeing", "agreeing-moved", "ceremony", "against", "timeline-out", "confirming", "duty-ended", "record-not-shown", "marking", "docket", "review"],
  ["ui/published", "duty-ended", "two-kinds", "left-out", "published"],
];
const FIRST = LIST.slice(0, 5).filter(([, ...files]) => files.length > 0);
const file = `${out}/state.json`, done = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
const log = (s) => appendFileSync(`${out}/progress.txt`, `${new Date().toISOString().slice(11, 19)} ${s}\n`);
const save = () => writeFileSync(file, JSON.stringify(done));
const run = (args, cwd, name) => new Promise((ok) => {
  let to = `${out}/${name}.txt`;
  for (let n = 1; existsSync(to); n++) to = `${out}/${name}.${n}.txt`;
  const stream = createWriteStream(to), child = spawn("pnpm", args, { cwd, env: process.env });
  child.stdout.pipe(stream, { end: false }); child.stderr.pipe(stream, { end: false });
  child.on("close", (code) => { stream.end(); ok(code); });
});
/** A file by `once`, never again here once it passed. */
async function once(name, one) {
  if (done[`${name} ${one}`]) return true;
  const code = await run(["-w", "once", `test/${one}.test.ts`], `${root}/packages/${name}`, `${name.replace("/", "-")}.once.${one}`);
  log(`${name} once ${one} ${code === 0 ? "passed" : `FAILED ${code}`}`);
  if (code === 0) { done[`${name} ${one}`] = true; save(); }
  return code === 0;
}
/** All that a package rests on, however deep. */
const nameOf = (id) => id.replace("@civicsmith/", "");
const dirs = Object.fromEntries(LIST.map(([name]) => [JSON.parse(readFileSync(`${root}/packages/${name}/package.json`, "utf8")).name, name]));
const known = new Map();
import { realpathSync } from "node:fs";
function restsOn(dir) {
  const real = realpathSync(dir);
  if (known.has(real)) return known.get(real);
  const all = new Set(); known.set(real, all);
  const { dependencies = {}, devDependencies = {} } = JSON.parse(readFileSync(`${real}/package.json`, "utf8"));
  for (const id of Object.keys({ ...dependencies, ...devDependencies })) {
    if (!id.startsWith("@civicsmith/")) continue;
    if (dirs[id]) all.add(dirs[id]);
    const next = `${real}/node_modules/${id}`;
    if (existsSync(next)) for (const one of restsOn(next)) all.add(one);
  }
  return all;
}
const rests = Object.fromEntries(LIST.map(([name]) => [name, restsOn(`${root}/packages/${name}`)]));
if (process.argv[2] === "plan") {
  for (const [name] of LIST) console.log(name, "<-", [...rests[name]].join(" "));
  process.exit(0);
}
for (const [name, ...files] of FIRST)
  for (const one of files) if (!(await once(name, one))) process.exit(1);
let failed = false;
const running = new Map();
async function whole([name, ...files]) {
  log(`${name} begins`);
  for (const one of files) if (failed || !(await once(name, one))) { failed = true; return; }
  const code = await run(["check", `packages/${name}`], root, `${name.replace("/", "-")}.check`);
  log(`${name} check ${code === 0 ? "passed" : `FAILED ${code}`}`);
  if (code === 0) { done[name] = true; save(); } else failed = true;
}
for (;;) {
  const left = LIST.filter(([name]) => !done[name] && !running.has(name));
  if (left.length === 0 && running.size === 0) break;
  // None begins beneath which something is left, or that rests on what is running.
  const next = failed || running.size >= 2 ? undefined
    : left.find(([name]) => LIST.every(([other]) => done[other] || other === name || !rests[name].has(other)));
  if (next !== undefined) { running.set(next[0], whole(next).finally(() => running.delete(next[0]))); continue; }
  if (running.size === 0) break;
  await Promise.race(running.values());
}
log(failed ? "stopped" : "ended");
process.exit(failed ? 1 : 0);
