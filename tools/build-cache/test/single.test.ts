// One test file or check program through the record of passes, in a small checkout.

import assert from "node:assert/strict";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { runSingly } from "../src/single.ts";
import { isFilePass } from "../src/stores.ts";
import { checkout, storeIn, write } from "./support.ts";

/** A program that writes down that it ran, and what more it is given to do. */
const counting = (more = "") =>
  `import { appendFileSync } from "node:fs";\nappendFileSync(process.argv.at(-1), "x");\n${more}\n`;

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a program runs once for each state of what it rests on, and only a pass on code that stood still is kept", async (t) => {
  const root = checkout(t, { "tools/ai/check.ts": counting() });
  const count = join(root, ".turbo-count");
  const held = new Map<string, Uint8Array<ArrayBuffer>>();
  const failed: string[] = [];
  let isStopped = false;
  const runs = async (more: string): Promise<readonly [number, number]> => {
    write(root, "tools/ai/check.ts", counting(more));
    writeFileSync(count, "");
    const code = await runSingly(root, root, ["tools/ai/check.ts", ".turbo-count"], {
      stores: [storeIn(held)],
      withAll: async () => false,
      stops: async (due) => (isStopped ? { lines: ["not now"], out: due } : { lines: [], out: [] }),
      failed: ({ name }, log) => failed.push(`${name}: ${readFileSync(log, "utf8")}`),
    });
    return [code, readFileSync(count, "utf8").length];
  };
  assert.deepEqual(await runs(""), [0, 1]);
  assert.deepEqual(await runs(""), [0, 0]);
  assert.deepEqual(await runs('console.log("why");\nprocess.exitCode = 3;'), [3, 1]);
  assert.deepEqual(failed.splice(0), ["tools/ai/check.ts .turbo-count: why\n"]);
  assert.deepEqual(await runs('process.kill(process.pid, "SIGKILL");'), [1, 1]);
  assert.deepEqual(failed, [], "one that was cut off hasn't failed");
  isStopped = true;
  assert.deepEqual(await runs("process.exitCode = 4;"), [1, 0]);
  assert.deepEqual(await runs(""), [0, 0], "nothing is left to stop");
  isStopped = false;
  const touches = 'appendFileSync(import.meta.filename, "\\nexport const more = 1;");';
  assert.deepEqual(await runs(touches), [0, 1]);
  assert.deepEqual(await runs(touches), [0, 1]);
  assert.equal(held.size, 1);
  assert.deepEqual(await runs(""), [0, 0]);
});

test("each test file and each part is kept by itself, and a file whose package passed whole doesn't run", async (t) => {
  const root = checkout(t, {
    "packages/x/top/test/one.test.ts": "",
    "packages/x/top/test/two.test.ts": 'throw new Error("not now");',
    "tools/ai/parts.ts":
      'async function first() {}\nasync function second() {\n  process.exitCode = 1;\n}\nconst PARTS = [first, second];\nawait PARTS[Number(process.argv[2].slice("--part=".length)) - 1]();\n',
  });
  const held = new Map<string, Uint8Array<ArrayBuffer>>();
  const asked: string[] = [];
  const run = (words: readonly string[], isPassed = false) =>
    runSingly(root, join(root, "packages/x/top"), words, {
      stores: [storeIn(held)],
      withAll: async (folder, file) => {
        asked.push(`${folder} ${file}`);
        return isPassed;
      },
    });
  const both = ["test/one.test.ts", "test/two.test.ts"];
  assert.equal(await run(both), 1);
  assert.deepEqual(asked, ["packages/x/top test/one.test.ts", "packages/x/top test/two.test.ts"]);
  assert.deepEqual([...held.values()].map(isFilePass).sort(), [false, true], "one, and that some of the package has");
  assert.equal(await run(both), 1);
  assert.equal(asked.length, 3, "the one that passed isn't looked at again");
  assert.equal(await run(both, true), 0);

  held.clear();
  assert.equal(await run(["tools/ai/parts.ts"]), 1);
  assert.equal(held.size, 1);
  rmSync(join(root, "tools/ai/parts.ts"));
  await assert.rejects(run(["tools/ai/parts.ts"]), /there is no file/);
});

test("a test's failure is told of only where nothing changed, behind a contract beneath it neither", async (t) => {
  const root = checkout(t, {
    "packages/x/low/src/a.ts": "",
    "packages/x/top/test/one.test.ts":
      'import { appendFileSync } from "node:fs";\nappendFileSync("../low/src/a.ts", "//");\nthrow new Error("half");',
    "packages/x/top/test/two.test.ts": 'throw new Error("whole");',
  });
  const failed: string[] = [];
  const run = (word: string) =>
    runSingly(root, join(root, "packages/x/top"), [word], {
      stores: [],
      withAll: async () => false,
      failed: ({ name }) => failed.push(name),
    });
  assert.deepEqual([await run("test/one.test.ts"), await run("test/two.test.ts")], [1, 1]);
  assert.deepEqual(failed, ["packages/x/top/test/two.test.ts"]);
});
