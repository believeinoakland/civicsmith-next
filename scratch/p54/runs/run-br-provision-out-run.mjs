// Runs the one list of the one landing (claude/br-provision-out), at most two suites at a time, and none beside one that it rests on: first every file named by
// `once`, lowest first, and only when all of them pass each package's one check. After a failure nothing more begins.
// `plan` as its argument prints what each rests on and runs nothing.
import { spawn } from "node:child_process";
import { appendFileSync, createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
const root = "/home/user/br-provision-out", out = "/tmp/claude-0/s/176718746820/scratchpad/p19/units/br-provision-out/runs";
mkdirSync(out, { recursive: true });
const LIST = [
  ["substrate/norms", "withdrawn-portions", "uncounted-versions"],
  ["substrate/norm-binding", "withdrawn-sections", "uncounted-ends"],
  ["substrate/obligation-forms"],
  ["substrate/obligations", "withdrawn-provision", "asked-anew"],
  ["substrate/datasets", "withdrawn-paper"],
  ["substrate/analysis", "limits", "withdrawn-paper", "stale-now"],
  ["slice/inquiry", "withdrawn-provision"],
  ["slice/following", "withdrawn-provision"],
  ["slice/norm-answers", "withdrawn-provisions", "enough", "uncounted", "between", "provisions", "own-policy"],
  ["slice/question-reading"],
  ["slice/filings"],
  ["slice/plans"],
  ["slice/plan-replies"],
  ["slice/counsel-packets", "packets"],
  ["slice/case-checks", "rule-not-shown", "own-policy"],
  ["slice/project-stances", "no-project"],
  ["slice/case-evidence"],
  ["slice/case-preparation", "preparing-later"],
  ["edge/words"],
  ["ui/assets", "scrolls"],
  ["ui/entry", "setup-signed-out"],
  ["ui/action", "rule-otherwise", "send", "counsel", "way-there"],
  ["ui/matter", "plan-aside", "no-address"],
  ["ui/subjects", "withdrawn-provisions", "provisions"],
  ["app/plane", "named"],
];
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
let failed = false;
/** Two at once, and one alone while joint 36's runner is at work on this machine. */
const isOther = () => readdirSync("/proc").some((one) => {
  try { return /^\d+$/.test(one) && readFileSync(`/proc/${one}/cmdline`, "utf8").startsWith("node\0") && readFileSync(`/proc/${one}/cmdline`, "utf8").includes("no-other-runner"); } catch { return false; }
});
const free = () => Number(/MemAvailable:\s+(\d+)/.exec(readFileSync("/proc/meminfo", "utf8"))[1]) / 1048576;
// Port B, 31 December: two groups at once ran 16 GB out; a second begins only with 9 GB free.
const room = () => (isOther() || free() < 9 ? 1 : 2);
/** The new and changed files of a package. */
async function files([name, ...all]) {
  for (const one of all) if (failed || !(await once(name, one))) { failed = true; return; }
}
async function whole([name]) {
  log(`${name} begins`);
  const code = await run(["check", `packages/${name}`], root, `${name.replace("/", "-")}.check`);
  log(`${name} check ${code === 0 ? "passed" : `FAILED ${code}`}`);
  if (code === 0) { done[name] = true; save(); } else failed = true;
}
async function phase(isDone, work) {
  const running = new Map();
  for (;;) {
    const left = LIST.filter((one) => !isDone(one) && !running.has(one[0]));
    // None begins beneath which something is left, or that rests on what is running.
    const next = failed || running.size >= room() ? undefined
      : left.find(([name]) => LIST.every((other) => isDone(other) || other[0] === name || !rests[name].has(other[0])));
    if (next !== undefined) { running.set(next[0], work(next).finally(() => running.delete(next[0]))); continue; }
    if (running.size === 0) break;
    await Promise.race(running.values());
  }
}
await phase(([name, ...all]) => all.every((one) => done[`${name} ${one}`]), files);
if (!failed) await phase(([name]) => done[name], whole);
log(failed ? "stopped" : "ended");
process.exit(failed ? 1 : 0);
