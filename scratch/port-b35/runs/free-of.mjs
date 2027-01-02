// node free-of.mjs <joint tree> <trial tree: the joint with another branch merged> : which packages due for the joint rest on nothing that the other changes
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const [, , a, b] = process.argv;
const git = (root, ...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 }).trim();
const load = async (root) => ({ ...(await import(`${root}/tools/build-cache/src/beneath.ts`)), ...(await import(`${root}/tools/build-cache/src/packages.ts`)) });
const A = await load(a), B = await load(b);
const now = A.beneathOf(a), then = B.beneathOf(b);
const due = readFileSync(0, "utf8").split("\n").map((l) => l.split(" | ")[0]).filter((l) => l.startsWith("packages/"));
const head = git(a, "rev-parse", "HEAD");
const changed = git(b, "diff", "--name-only", head, "HEAD").split("\n");
const outside = changed.filter((f) => !/^(packages|docs|tools\/canon)\//.test(f));
console.log("changed outside packages:", outside.join(" ") || "none");
const free = [], bound = [];
for (const p of due) {
  const own = changed.some((f) => f.startsWith(`${p}/`) && !/\/(CLAUDE|README)\.md$/.test(f));
  (own || now.get(p) !== then.get(p) ? bound : free).push(p);
}
console.log(`free ${free.length}\n${free.join("\n")}\nbound ${bound.length}\n${bound.join("\n")}`);
