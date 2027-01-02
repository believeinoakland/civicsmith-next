// Runs the one list, two suites at most at once; a package only once every one beneath it in the list has passed.
import { spawn } from "node:child_process";
import { appendFileSync, createWriteStream, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
const root = "/home/user/ui-action";
const out = "/tmp/claude-0/s/176718746820/scratchpad/p19/units/screens-action/runs";
const LIST = [
  ["found/rule-questions", "acts"], ["slice/case-facts", "acts"], ["slice/case-document", "rules"], ["slice/case-judging"],
  ["slice/publication", "publication"], ["slice/case-drafts", "declared", "case-drafts"],
  ["tool/case-checker", "program", "rules", "specification"], ["slice/import-keeping", "keeping"], ["slice/import"],
  ["slice/docket", "docket"], ["slice/docket-signing", "preparing-filings", "placing-filings"],
  ["slice/review-copies", "review-copies"], ["slice/case-check-forms"],
  ["slice/case-checks", "after"],
  ["slice/case-preparation", "agreeing", "signing"],
  ["slice/determinations", "standing"],
  ["slice/success-records", "act-told", "for-cases", "said"], ["slice/action", "carrying"],
  ["slice/action-dates", "removed", "proposed"], ["slice/filings"],
  ["slice/case-signing"], ["edge/words", "bound", "say"], ["ui/case", "docket", "ceremony", "case"],
  ["ui/published", "published"], ["ui/action", "send"],
  ["ui/matter", "matter"], ["ui/subjects", "subjects"], ["ui/projects", "dashboard-objective"],
  ["ui/home"], ["ui/interface"], ["app/plane"],
];
const state = `${out}/state.json`;
const done = existsSync(state) ? JSON.parse(readFileSync(state, "utf8")) : {};
// Files that passed by themselves needn't be named again.
const names = {}, deps = {};
for (const base of ["packages", "tools"])
  for (const a of readdirSync(`${root}/${base}`)) {
    const each = base === "tools" ? [`${base}/${a}`] : readdirSync(`${root}/${base}/${a}`).map((b) => `${base}/${a}/${b}`);
    for (const p of each) {
      const file = `${root}/${p}/package.json`;
      if (!existsSync(file)) continue;
      const j = JSON.parse(readFileSync(file, "utf8"));
      names[j.name] = p;
      deps[p] = Object.keys({ ...j.dependencies, ...j.devDependencies });
    }
  }
const beneath = (p, seen = new Set()) => {
  for (const d of deps[p] ?? []) { const q = names[d]; if (q && !seen.has(q)) { seen.add(q); beneath(q, seen); } }
  return seen;
};
const log = (s) => appendFileSync(`${out}/progress.txt`, `${new Date().toISOString().slice(11, 19)} ${s}\n`);
const run = (args, cwd, file) => new Promise((ok) => {
  const to = createWriteStream(file);
  const child = spawn("pnpm", args, { cwd, env: process.env });
  child.stdout.pipe(to, { end: false }); child.stderr.pipe(to, { end: false });
  child.on("close", (code) => { to.end(); ok(code); });
});
let going = 0; const failed = new Set(), started = new Set();
const n = Object.keys(done).length;
async function one([name, ...once]) {
  const p = `packages/${name}`, slug = name.replace("/", "-");
  if (once.length > 0) {
    const code = await run(["-w", "once", ...once.map((o) => `test/${o}.test.ts`)], `${root}/${p}`, `${out}/${slug}.once.${n}.txt`);
    log(`${name} once ${code === 0 ? "passed" : `FAILED ${code}`}`);
    if (code !== 0) return false;
  }
  const code = await run(["check", p], root, `${out}/${slug}.check.${n}.txt`);
  log(`${name} check ${code === 0 ? "passed" : `FAILED ${code}`}`);
  return code === 0;
}
const next = () => {
  while (going < 2) {
    const it = LIST.find(([name]) => {
      if (done[name] || started.has(name)) return false;
      if (process.argv[2] === "slices" && !/^(slice|found|tool)\//.test(name)) return false;
      const under = beneath(`packages/${name}`);
      return LIST.every(([o]) => o === name || done[o] || !under.has(`packages/${o}`));
    });
    if (!it) break;
    going++; started.add(it[0]); log(`${it[0]} begins`);
    one(it).then((ok) => {
      going--;
      if (ok) { done[it[0]] = true; writeFileSync(state, JSON.stringify(done)); } else failed.add(it[0]);
      if (failed.size === 0) next(); else if (going > 0) log("nothing new begins");
      if (going === 0) log(`ended: ${Object.keys(done).length} of ${LIST.length} passed; failed ${[...failed].join(" ") || "none"}`);
    });
  }
};
next();
