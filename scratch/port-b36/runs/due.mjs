// node due.mjs <checkout> [base: origin/main] [packages in a group: 10]
// Which packages' suites are due for the checkout's head against the base, by the gate's own function (beneathOf of
// tools/build-cache): its own files changed, or an item that it uses beneath it. The lowest come first, in groups that
// can run one after another. It runs no test. The base is read at the merge base, so take the base in first.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [, , root, base = "origin/main", most = "10"] = process.argv;
if (root === undefined) throw new Error("usage: node due.mjs <checkout> [base] [packages in a group]");
// In ci alone (p18/runs/worker.md).
const CI_ONLY = new Set(
  `packages/dist/ai-list packages/dist/bundler packages/fleet/ai-tester packages/fleet/archive-worker packages/fleet/browser
  packages/fleet/file-scanner packages/fleet/provider-programs packages/found/formats-container packages/found/signatures
  packages/slice/seal-format packages/tool/browser-capture packages/ui/shell`.split(/\s+/),
);
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 }).trim();
const from = git("merge-base", base, "HEAD");
if (from !== git("rev-parse", base)) console.error(`NOTE: ${base} isn't taken in whole; held against ${from.slice(0, 9)}`);
if (git("status", "--porcelain") !== "") console.error("NOTE: uncommitted changes count beneath, and not as a package's own");

const { beneathOf } = await import(`${root}/tools/build-cache/src/beneath.ts`);
const { packagesOf, restsOn } = await import(`${root}/tools/build-cache/src/packages.ts`);
const held = mkdtempSync(join(tmpdir(), "due-"));
const was = join(held, "base");
let before;
try {
  git("worktree", "add", "--detach", "--quiet", was, from);
  before = beneathOf(was);
} finally {
  git("worktree", "remove", "--force", was);
  rmSync(held, { recursive: true, force: true });
}
const now = beneathOf(root);
const files = git("diff", "--name-only", from, "HEAD").split("\n");
const all = packagesOf(root);
const byName = new Map(all.map((one) => [one.manifest.name, one]));
const due = all.flatMap((one) => {
  const { folder, manifest } = one;
  if (!manifest.scripts?.test) return [];
  const own = files.filter((file) => file.startsWith(`${folder}/`) && !/\/(CLAUDE|README)\.md$/.test(file)).length;
  const old = new Set((before.get(folder) ?? "").split("\n"));
  const lines = (now.get(folder) ?? "").split("\n").filter((line) => !old.has(line));
  const beneath = lines.map((line) => line.slice(line.indexOf(" ") + 1));
  return own > 0 || beneath.length > 0 ? [{ folder, own, beneath, depth: [...restsOn(one, byName)].length }] : [];
});
// What rests on fewer packages can't rest on one that rests on more.
due.sort((a, b) => a.depth - b.depth || (a.folder < b.folder ? -1 : 1));
for (const { folder, own, beneath } of due) console.log(`${folder} | own ${own} | beneath ${beneath.join("; ")}`);
const here = due.map(({ folder }) => folder).filter((folder) => !CI_ONLY.has(folder));
console.log(`\n${due.length} due, ${here.length} of them here`);
for (let n = 0; n * Number(most) < here.length; n++)
  console.log(`g${n + 1}: ${here.slice(n * Number(most), (n + 1) * Number(most)).join(" ")}`);
const inCi = due.filter(({ folder }) => CI_ONLY.has(folder));
if (inCi.length > 0) console.log(`in ci alone: ${inCi.map(({ folder }) => folder).join(" ")}`);
