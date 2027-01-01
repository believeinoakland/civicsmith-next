// once-list.mjs <worktree> <out folder> <list file>: runs each "package file" line by `pnpm -w once`, lowest first as listed, at most
// three at a time and none beside or before a package of the list that it rests on. After a failure nothing more begins. What passed isn't run again.
import { spawn } from "node:child_process";
import { appendFileSync, createWriteStream, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
const [root, out, listFile, plan] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const LIST = readFileSync(listFile, "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("#")).map((l) => l.trim().split(/\s+/));
for (const [p, f] of LIST) if (!existsSync(`${root}/packages/${p}/test/${f}.test.ts`)) { console.log(`no such file: ${p} ${f}`); process.exit(2); }
const state = `${out}/state.json`, done = existsSync(state) ? JSON.parse(readFileSync(state, "utf8")) : {};
const log = (s) => appendFileSync(`${out}/progress.txt`, `${new Date().toISOString().slice(11, 19)} ${s}\n`);
const names = [...new Set(LIST.map(([p]) => p))];
const dirs = Object.fromEntries(names.map((n) => [JSON.parse(readFileSync(`${root}/packages/${n}/package.json`, "utf8")).name, n]));
const known = new Map();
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
const rest = Object.fromEntries(names.map((n) => [n, new Set([...restsOn(`${root}/packages/${n}`)].filter((x) => x !== n))]));
if (plan) { for (const n of names) console.log(n, "<-", [...rest[n]].join(" ")); process.exit(0); }
let left = LIST.filter(([p, f]) => !done[`${p} ${f}`]), running = [], failed = false;
const go = ([p, f]) => new Promise((ok) => {
  let to = `${out}/${p.replace("/", "-")}.${f}.txt`;
  for (let n = 1; existsSync(to); n++) to = `${out}/${p.replace("/", "-")}.${f}.${n}.txt`;
  const s = createWriteStream(to), c = spawn("pnpm", ["-w", "once", `test/${f}.test.ts`], { cwd: `${root}/packages/${p}`, env: process.env });
  c.stdout.pipe(s, { end: false }); c.stderr.pipe(s, { end: false });
  c.on("close", (code) => {
    s.end(); log(`${p} ${f} ${code === 0 ? "passed" : `FAILED ${code}`}`);
    if (code === 0) { done[`${p} ${f}`] = true; writeFileSync(state, JSON.stringify(done)); } else failed = true;
    ok();
  });
});
while (left.length || running.length) {
  if (!failed) for (const one of [...left]) {
    if (running.length >= (Number(process.env.AT_ONCE) || 3)) break;
    const [p] = one;
    // none of its own package beside it, nor one it rests on that is still to pass
    if (running.some((r) => r.one[0] === p)) continue;
    if (left.some(([q]) => q !== p && rest[p].has(q)) || running.some((r) => rest[p].has(r.one[0]))) continue;
    left = left.filter((x) => x !== one);
    const r = { one }; r.p = go(one).then(() => { running = running.filter((x) => x !== r); }); running.push(r);
  }
  if (!running.length) break;
  await Promise.race(running.map((r) => r.p));
}
log(failed ? "stopped" : "ended");
