import assert from "node:assert/strict";
import { test } from "node:test";
import { pastTheCache, undeclaredReaches } from "../src/reaches.ts";
import { checkout, write } from "./support.ts";

const TEST = "packages/x/top/test/top.test.ts";
const declaring = (test: object) => JSON.stringify({ extends: ["//"], tasks: { test } });
const URL_OF = (path: string) => `readFileSync(new URL(${path}, import.meta.url));`;

test("a test that reads another package's file is found unless the file is counted already or declared", async (t) => {
  const cases: [string, Record<string, string>, boolean][] = [
    ["a fixture of a package below", { [TEST]: URL_OF("`../../low/test/fixtures/${name}`") }, true],
    [
      "the same, declared",
      {
        [TEST]: URL_OF("`../../low/test/fixtures/${name}`"),
        "packages/x/top/turbo.json": declaring({
          inputs: ["$TURBO_EXTENDS$", "$TURBO_ROOT$/packages/x/low/test/fixtures/**"],
        }),
      },
      false,
    ],
    ["the code of a package below", { [TEST]: URL_OF('"../../low/contract.ts"') }, false],
    ["the folder of all packages", { [TEST]: URL_OF('"../../../"') }, true],
    [
      "the same, declared by what is read there",
      {
        [TEST]: URL_OF('"../../../"'),
        "packages/x/top/turbo.json": declaring({
          inputs: ["$TURBO_EXTENDS$", "$TURBO_ROOT$/packages/*/*/contract.ts"],
        }),
      },
      false,
    ],
    ["the root itself", { [TEST]: URL_OF('"../../../.."') }, true],
    [
      "the same, declared by what is read there",
      {
        [TEST]: URL_OF('"../../../.."'),
        "packages/x/top/turbo.json": declaring({ inputs: ["$TURBO_EXTENDS$", "$TURBO_ROOT$/packages/*/*/src/**"] }),
      },
      false,
    ],
    ["a file of the root", { [TEST]: URL_OF('"../../../../pnpm-lock.yaml"') }, true],
    ["a file of its own", { [TEST]: URL_OF('"../contract.ts"') }, false],
    ["text that only looks like a path", { [TEST]: 'ends("../1985"); ["../..", "../etc/passwd"];' }, false],
  ];
  for (const [what, files, found] of cases)
    await t.test(what, (t) => {
      const root = checkout(t, { "packages/x/low/test/fixtures/a.txt": "a", ...files });
      assert.deepEqual([...undeclaredReaches(root).keys()], found ? ["@civicsmith/top"] : []);
    });
});

test("a package not below the one whose file is read must declare it, the code too", (t) => {
  const root = checkout(t);
  write(root, "packages/x/low/test/low.test.ts", URL_OF('"../../top/contract.ts"'));
  assert.deepEqual([...undeclaredReaches(root).keys()], ["@civicsmith/low"]);
});

test("what a Dockerfile copies must come from the packages below", (t) => {
  const root = checkout(t);
  write(root, "packages/x/mid/container/Dockerfile", "FROM node\nCOPY x/low/contract.ts x/low/\n");
  assert.equal(undeclaredReaches(root).size, 0);
  write(root, "packages/x/mid/container/Dockerfile", "FROM node\nCOPY x/low/contract.ts x/top/contract.ts x/\n");
  assert.deepEqual([...undeclaredReaches(root).keys()], ["@civicsmith/mid"]);
});

test("a test that starts a program of the machine must count the machine's programs", (t) => {
  const root = checkout(t);
  const starting = (program: string) => `import { spawnSync } from "node:child_process";\nspawnSync(${program}, []);`;
  write(root, TEST, `${starting("process.execPath")}\n/x/.exec(text);`);
  assert.equal(undeclaredReaches(root).size, 0);
  write(root, TEST, starting('"ssh-keygen"'));
  assert.deepEqual([...undeclaredReaches(root).keys()], ["@civicsmith/top"]);
  write(root, "packages/x/top/turbo.json", declaring({ env: ["CHECK_HOST"] }));
  assert.equal(undeclaredReaches(root).size, 0);
});

test("a package whose own test script goes past the cache is named", (t) => {
  const root = checkout(t);
  assert.deepEqual(pastTheCache(root).sort(), ["@civicsmith/low", "@civicsmith/mid", "@civicsmith/top"]);
  const script = { name: "@civicsmith/low", scripts: { test: "node ../../../tools/build-cache/src/suite.ts" } };
  write(root, "packages/x/low/package.json", JSON.stringify(script));
  assert.deepEqual(pastTheCache(root).sort(), ["@civicsmith/mid", "@civicsmith/top"]);
});
