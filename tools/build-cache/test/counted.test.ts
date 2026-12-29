// A suite counted file by file: what passed by itself doesn't run again with its package.

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { filesOf, passedIn, restsOfFiles, type TestFile } from "../src/counted.ts";
import { knownOf } from "../src/rests.ts";
import { checkout, ownCode, TURBO, write } from "./support.ts";

const TOP = "packages/x/top";
const noting = (name: string, isFailing = false) =>
  `import { test } from "node:test";\nimport { appendFileSync } from "node:fs";\nappendFileSync("../../../ran", "${name} ");\ntest("${name}", () => {\n  if (${isFailing}) throw new Error("no");\n});\n`;

function repository(t: TestContext): string {
  const root = checkout(t, {
    "tsconfig.json": '{"files":[],"references":[]}',
    ".gitignore": ".turbo/\nnode_modules/\nran\n",
    [`${TOP}/package.json`]: JSON.stringify({
      name: "@civicsmith/top",
      scripts: { test: "node ../../../tools/build-cache/src/suite.ts" },
      dependencies: { "@civicsmith/mid": "workspace:*" },
      devDependencies: { esbuild: "0.28.2" },
    }),
    ...Object.fromEntries(["one", "top", "two"].map((name) => [`${TOP}/test/${name}.test.ts`, noting(name)])),
  });
  ownCode(root);
  write(root, ".node-version", process.version.slice(1));
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, stdio: "ignore" });
  git("add", "-A");
  git("-c", "user.name=t", "-c", "user.email=t@example.org", "commit", "-qm", "x");
  write(root, "node_modules/.bin/turbo", `#!/bin/sh\nexec "${TURBO}" --skip-infer "$@"\n`);
  execFileSync("chmod", ["+x", join(root, "node_modules/.bin/turbo")]);
  cpSync(join(root, "pnpm-lock.yaml"), join(root, "node_modules/.pnpm/lock.yaml"));
  return root;
}

/** Runs the command, and gives its exit code, the test files that ran and what it said. */
function run(root: string, args: readonly string[], more: Readonly<Record<string, string>> = {}) {
  writeFileSync(join(root, "ran"), "");
  const env = { PATH: process.env.PATH ?? "", HOME: "/tmp", ...more };
  const cli = join(root, "tools/build-cache/src/cli.ts");
  const { status, stdout, stderr } = spawnSync(process.execPath, ["--no-warnings", cli, ...args], { cwd: root, env });
  const ran = readFileSync(join(root, "ran"), "utf8").trim().split(" ").filter(Boolean).sort();
  return { code: status, ran, said: `${stdout}${stderr}` };
}

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a file that passed by itself doesn't run again with its package, whose pass then counts in ci too", (t) => {
  const root = repository(t);
  assert.deepEqual(run(root, ["once", `${TOP}/test/one.test.ts`]).ran, ["one"]);
  const rest = run(root, ["check", "x/top"]);
  assert.deepEqual([rest.code, rest.ran], [0, ["top", "two"]], rest.said);
  assert.match(rest.said, /^Passed: [^]*top#test: 1 of 3 test files had passed before by themselves, 2 ran$/m);
  const inCi = run(root, ["run", "test"], { GITHUB_ACTIONS: "true" });
  assert.deepEqual([inCi.code, inCi.ran], [0, []], inCi.said);

  write(root, `${TOP}/test/two.test.ts`, noting("two", true));
  const failing = run(root, ["check", "x/top"]);
  assert.deepEqual([failing.code, failing.ran], [1, ["two"]], failing.said);
  assert.match(failing.said, /^FAILED: [^]*failed, file by file \(above\): @civicsmith\/top#test/m);
  const again = run(root, ["check", "x/top"]);
  assert.deepEqual([again.code, again.ran], [1, []]);
  assert.match(again.said, /it failed on exactly this code/);
  write(root, `${TOP}/test/two.test.ts`, noting("two"));
  assert.deepEqual(run(root, ["check", "x/top"]).ran, [], "as it was when it passed");
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a run of the whole suite counts for each of its files, and one that fails for those that didn't", (t) => {
  const root = repository(t);
  write(root, `${TOP}/test/two.test.ts`, noting("two", true));
  const whole = run(root, ["check", "x/top"]);
  assert.deepEqual([whole.code, whole.ran], [1, ["one", "top", "two"]], whole.said);
  write(root, `${TOP}/test/two.test.ts`, `${noting("two")}// mended\n`);
  const mended = run(root, ["check", "x/top"]);
  assert.deepEqual([mended.code, mended.ran], [0, ["two"]], mended.said);
  write(root, `${TOP}/contract.ts`, "export const top = 2;\n");
  assert.deepEqual(run(root, ["check", "x/top"]).ran, ["one", "top", "two"], "every file rests on it");
  write(root, `${TOP}/test/one.test.ts`, `${noting("one")}// changed\n`);
  assert.deepEqual(run(root, ["check", "x/top"]).ran, ["one"]);
});

test("only a package's suite is counted by its files", (t) => {
  const root = checkout(t, {
    "tools/build-cache/package.json": '{"name":"@civicsmith/build-cache","scripts":{"test":"node src/suite.ts"}}',
    "tools/build-cache/test/a.test.ts": "",
  });
  const own = { taskId: "a#test", task: "test", directory: "tools/build-cache", hash: "0", logFile: "l" };
  assert.deepEqual(filesOf(root, own), ["test/a.test.ts"]);
  assert.deepEqual(restsOfFiles(root, own, knownOf(root)), []);
});

test("of a failed suite no file counts as passed where its log leaves a doubt", () => {
  const file = (name: string, more: string[] = []): TestFile => ({
    file: name,
    name: `p/${name}`,
    hash: name,
    times: "",
    files: [`p/${name}`, ...more],
  });
  const files = [file("test/a.test.ts"), file("test/b.test.ts"), file("test/c.test.ts", ["p/test/b.test.ts"])];
  const suite = { taskId: "p#test", task: "test", directory: "p", hash: "0", logFile: "l" };
  const log = (places: readonly string[], cancelled = 0) =>
    `ℹ cancelled ${cancelled}\nℹ fail 1\n\n✖ failing tests:\n\n${places.map((each) => `${each === "" ? "" : `test at ${each}:3:1\n`}✖ no (1ms)\n`).join("\n")}`;
  const passed = (said: string) => passedIn(said, suite, files).map(({ hash }) => hash);
  assert.deepEqual(passed(log(["test/b.test.ts"])), ["test/a.test.ts"], "c takes tests from b");
  assert.deepEqual(passed(log(["test/b.test.ts"], 1)), []);
  assert.deepEqual(passed(log(["test/b.test.ts", ""])), []);
  assert.deepEqual(passed(log(["test/b.test.ts", "test/x.cases.ts"])), []);
  assert.deepEqual(passed("ℹ cancelled 0\nℹ fail 1\n"), []);
});
