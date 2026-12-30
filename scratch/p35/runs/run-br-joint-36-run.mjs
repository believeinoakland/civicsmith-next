// Runs the one list of joint 36, one suite at a time: the files named by `once`, then the package's one check. Stops at the first failure.
import { spawn } from "node:child_process";
import { appendFileSync, createWriteStream, existsSync, readFileSync, writeFileSync } from "node:fs";
const root = "/home/user/br-joint-36", out = "/tmp/claude-0/s/611683455686/scratchpad/p19/units/br-joint-36/runs";
const LIST = [
  ["slice/case-document", "rules", "evidence"],
  ["slice/case-judging", "told-by-title", "rules", "checks", "sentences"],
  ["slice/publication"],
  ["slice/question-reading", "reads"],
  ["slice/case-drafts", "inside", "letting-out", "writing", "case-drafts"],
  ["tool/case-checker", "calculations"],
  ["slice/docket"],
  ["slice/review-copies", "word-alone", "copies"],
  ["slice/case-evidence", "reach-amounts", "hidden-limit"],
  ["slice/case-check-forms"],
  ["slice/case-checks", "telling", "told-left-out", "named-in-accounts", "left-out", "supported", "chosen", "moved", "judging", "told", "after", "beneath"],
  ["slice/case-preparation", "agreeing"],
  ["slice/success-records", "act-told", "for-cases", "moved", "outcomes", "whole"],
  ["slice/litigation-holds"], ["slice/action-dates"], ["slice/escalation"],
];
const file = `${out}/state.json`, done = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
const log = (s) => appendFileSync(`${out}/progress.txt`, `${new Date().toISOString().slice(11, 19)} ${s}\n`);
const run = (args, cwd, name) => new Promise((ok) => {
  let to = `${out}/${name}.txt`;
  for (let n = 1; existsSync(to); n++) to = `${out}/${name}.${n}.txt`;
  const stream = createWriteStream(to), child = spawn("pnpm", args, { cwd, env: process.env });
  child.stdout.pipe(stream, { end: false }); child.stderr.pipe(stream, { end: false });
  child.on("close", (code) => { stream.end(); ok(code); });
});
// First these files alone: a fault that they find may lie in a package beneath.
for (const [name, ...files] of [
  ["slice/case-document", "rules", "evidence"], ["slice/case-judging", "checks", "sentences", "rules", "told-by-title"], ["tool/case-checker", "calculations"],
]) {
  if (done[name]) continue;
  for (const one of files) {
    const code = await run(["-w", "once", `test/${one}.test.ts`], `${root}/packages/${name}`, `${name.replace("/", "-")}.first.${one}`);
    log(`${name} once ${one} ${code === 0 ? "passed" : `FAILED ${code}`}`);
    if (code !== 0) process.exit(1);
  }
}
for (const [name, ...once] of LIST) {
  if (done[name]) continue;
  const p = `packages/${name}`, slug = name.replace("/", "-");
  log(`${name} begins`);
  for (const one of once) {
    const code = await run(["-w", "once", `test/${one}.test.ts`], `${root}/${p}`, `${slug}.once.${one}`);
    log(`${name} once ${one} ${code === 0 ? "passed" : `FAILED ${code}`}`);
    if (code !== 0) process.exit(1);
  }
  const code = await run(["check", p], root, `${slug}.check`);
  log(`${name} check ${code === 0 ? "passed" : `FAILED ${code}`}`);
  if (code !== 0) process.exit(1);
  done[name] = true; writeFileSync(file, JSON.stringify(done));
}
log("ended");
