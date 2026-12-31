// The turn that one group of suites has on a machine, each time in a small checkout with a lock of its own.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { fileURLToPath } from "node:url";
import { begin, checkout, runnable, write } from "./support.ts";

const TURN = fileURLToPath(new URL("../src/turn.ts", import.meta.url));
const taking = (root: string): string =>
  `import { takeTurn } from ${JSON.stringify(TURN)};
   console.log("waited " + (await takeTurn(${JSON.stringify(root)}, "check x/low", 50)));`;

/** A process that takes the turn and keeps it until it is killed. */
const holding = (t: TestContext, root: string) =>
  begin(t, root, ["--input-type=module", "-e", `${taking(root)}\nsetInterval(() => {}, 1000);`]);
type Begun = ReturnType<typeof begin>;
const kill = async ({ child, ended }: Begun): Promise<void> => {
  child.kill("SIGKILL");
  await ended;
};

test("all worktrees share one turn, which a killed holder leaves to one of those that wait, and to nobody's harm", async (t) => {
  const root = checkout(t);
  const other = `${root}-other`;
  t.after(() => rmSync(other, { recursive: true, force: true }));
  execFileSync("git", ["worktree", "add", "-q", "--detach", other], { cwd: root });
  const first = holding(t, root);
  await first.saying(/waited false/);
  const waiting = [holding(t, root), holding(t, other), holding(t, other)];
  const whom = `waits for ${root}, which runs \`check x/low\` (pid ${first.child.pid}).`;
  for (const each of waiting) await each.saying(/waits for/);
  await kill(first);
  const isIn = ({ said }: Begun): boolean => /waited true/.test(said());
  for (let left = waiting; left.length > 0; left = left.filter((each) => !isIn(each))) {
    await Promise.race(left.map((each) => each.saying(/waited true/)));
    await new Promise((done) => setTimeout(done, 200));
    const inside = left.filter(isIn);
    assert.equal(inside.length, 1);
    for (const each of inside) await kill(each);
  }
  for (const { said } of waiting)
    assert.deepEqual([said().includes(whom), said().split("waits for").length], [true, 2]);
  await holding(t, root).saying(/waited false/);
});

test("a run that one with the turn started, at any depth, doesn't wait for it", async (t) => {
  const root = checkout(t);
  const below = `import { spawnSync } from "node:child_process";
    spawnSync("sh", ["-c", '"$0" --no-warnings --input-type=module -e "$1"; true', process.execPath, ${JSON.stringify(taking(root))}], { stdio: "inherit" });`;
  const { ended, said } = begin(t, root, ["--input-type=module", "-e", `${taking(root)}\n${below}`]);
  assert.equal(await ended, 0, said());
  assert.equal(said(), "waited false\nwaited false\n");
});

test("suites wait for their turn and are then looked up anew; what passed, and one file, wait for nobody", async (t) => {
  const root = runnable(t);
  const run = (...args: string[]) => begin(t, root, [join(root, "tools/build-cache/src/cli.ts"), ...args]);
  const holder = holding(t, root);
  await holder.saying(/waited false/);
  const suites = run("check", "x/low");
  await suites.saying(/waits for/);
  write(root, "packages/x/low/contract.ts", "export const low = 2;\n");
  await kill(holder);
  assert.equal(await suites.ended, 0, suites.said());
  assert.match(suites.said(), /Passed: 2 tasks/);
  assert.doesNotMatch(suites.said(), /not kept/);
  assert.equal(suites.said().split("waits for").length, 2);

  await holding(t, root).saying(/waited false/);
  for (const args of [
    ["check", "x/low"],
    ["once", "packages/x/mid/test/mid.test.ts"],
  ]) {
    const { ended, said } = run(...args);
    assert.equal(await ended, 0, said());
    assert.doesNotMatch(said(), /waits for/);
  }
});
