// A suite counted file by file: what passed by itself doesn't run again with its package.

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { filesOf, passedIn, passOf, restsOfFiles, type TestFile } from "../src/counted.ts";
import { patiently } from "../src/patience.ts";
import { startRelay } from "../src/relay.ts";
import { knownOf } from "../src/rests.ts";
import { FILE_PASS, isFilePass, isMark, isSuitePass, SOME_PASSED } from "../src/stores.ts";
import { checkout, ownCode, storeIn, TURBO, write } from "./support.ts";

const TOP = "packages/x/top";
const noting = (name: string, isFailing = false) =>
  `import { test } from "node:test";\nimport { appendFileSync } from "node:fs";\nappendFileSync("../../../ran", "${name} ");\ntest("${name}", () => {\n  if (${isFailing}) throw new Error("no");\n});\n`;

function repository(t: TestContext, files: Readonly<Record<string, string>> = {}): string {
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
    ...files,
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

/** A record that lacks everything and never answers whoever gives it a pass, seen by a clock a hundred times as fast. It
 *  writes down each pass offered. */
const NEVER_TAKES = {
  GITHUB_ACTIONS: "true",
  ACTIONS_ID_TOKEN_REQUEST_URL: "https://github.example/token?x=1",
  ACTIONS_ID_TOKEN_REQUEST_TOKEN: "ask",
  NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(`
    import { writeSync } from "node:fs";
    const [soon, limit] = [setTimeout, AbortSignal.timeout.bind(AbortSignal)];
    globalThis.setTimeout = (act, ms, ...rest) => soon(act, ms / 100, ...rest);
    AbortSignal.timeout = (ms) => limit(Math.ceil(ms / 100));
    const token = "x." + btoa(JSON.stringify({ exp: 9999999999 })) + ".x";
    globalThis.fetch = async (url, { method = "GET", signal } = {}) => {
      if (url.startsWith("https://github.example")) return Response.json({ value: token });
      if (method === "GET") return new Response(null, { status: 404 });
      writeSync(1, "offered\\n");
      return new Promise((_, fail) => signal.addEventListener("abort", () => fail(signal.reason)));
    };`)}`,
};

test("a record that takes no pass costs a run one bounded wait, however many files have passed", (t) => {
  const root = repository(t);
  for (let n = 0; n < 60; n++) write(root, `${TOP}/test/n${n}.test.ts`, "");
  const { code, said } = run(root, ["run", "test"], NEVER_TAKES);
  assert.equal(code, 0, said);
  const offered = said.match(/^offered$/gm)?.length ?? 0;
  assert.ok(offered > 0 && offered <= 32, `offered ${offered} times`);
  assert.match(said, /new passes it still lacks: 6\d/);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a change to how tests are run, or to whether a file can be, runs each file again", (t) => {
  const root = repository(t);
  assert.equal(run(root, ["check", "x/top"]).code, 0);
  const every = ["one", "top", "two"];
  for (const [path, from, to] of [
    ["tools/build-cache/src/suite.ts", /$/, "// another runner\n"],
    ["tools/build-cache/src/parts.ts", /$/, "// other parts\n"],
    ["turbo.json", '"outputs": []', '"outputs": ["made/**"]'],
    ["package.json", /\}$/, ',"engines":{"node":">=1"}}'],
  ] as const) {
    write(
      root,
      path,
      readFileSync(join(root, path), "utf8").replaceAll(from instanceof RegExp ? new RegExp(from, "g") : from, to),
    );
    assert.deepEqual(run(root, ["check", "x/top"]).ran, every, path);
    assert.deepEqual(run(root, ["check", "x/top"]).ran, []);
  }
  chmodSync(join(root, TOP, "contract.ts"), 0o755);
  assert.deepEqual(run(root, ["check", "x/top"]).ran, every, "a file's mode");
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("what a folder that a package declares whole rests on counts for each of its files, as for its suite", (t) => {
  const root = repository(t, {
    [`${TOP}/turbo.json`]: JSON.stringify({
      extends: ["//"],
      tasks: { test: { inputs: ["$TURBO_EXTENDS$", "$TURBO_ROOT$/tools/world/**"] } },
    }),
    "tools/world/package.json": '{"name":"@civicsmith/world","dependencies":{"@civicsmith/low":"workspace:*"}}',
    "tools/world/src/a.ts": 'export const at = new URL("../../../packages/x/low/contract.ts", import.meta.url);\n',
  });
  assert.equal(run(root, ["check", "x/top"]).code, 0);
  write(root, "packages/x/low/contract.ts", "export const low = 2;\n");
  assert.deepEqual(run(root, ["check", "x/top"]).ran, ["one", "top", "two"]);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("what is kept of a suite, of a file and of some of its files are never taken for each other", async () => {
  const encoded = (text: string) => new TextEncoder().encode(text);
  const planned = { taskId: "p#test", task: "test", directory: "p", hash: "0", logFile: "l" };
  const bodies = {
    suite: passOf(planned, "x"),
    file: encoded(FILE_PASS),
    some: encoded(SOME_PASSED),
    none: encoded("<html>"),
  };
  for (const [asked, isPass] of Object.entries({ suite: isSuitePass, file: isFilePass, some: isMark }))
    for (const [held, body] of Object.entries(bodies)) {
      const relay = await startRelay(storeIn(new Map()), null, { barred: () => false, changed: () => false });
      const store = { ...storeIn(new Map()), read: async () => body };
      const { lacking, unanswered } = await relay.lookUp(["a"], store, true, isPass);
      assert.deepEqual([lacking.size, unanswered.size], [0, held === asked ? 0 : 1], `${asked}, answered ${held}`);
      await relay.stop();
    }
});

test("once the record was given up, or failed to keep two in a row, it is given no more", async () => {
  let asked = 0;
  const down = async (): Promise<never> => {
    asked += 1;
    throw new Error("down");
  };
  const patient = patiently({ name: "down", read: down, keep: down }, { quietMs: 0, mostMs: 0 }, () => {});
  for (let n = 0; n < 9; n++) await assert.rejects(patient.keep("a", new Uint8Array()));
  assert.equal(asked, 2);
  await assert.rejects(patient.read("a"));
  await assert.rejects(patient.keep("a", new Uint8Array()), /down/);
  assert.equal(asked, 3);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a file that passed by itself doesn't run again with its package, whose pass then counts in ci too", (t) => {
  const root = repository(t);
  assert.deepEqual(run(root, ["once", `${TOP}/test/one.test.ts`]).ran, ["one"]);
  // As it was kept before there were marks.
  const passes = join(root, ".turbo/passes");
  const marks = readdirSync(passes).filter((hash) => isMark(readFileSync(join(passes, hash))));
  assert.equal(marks.length, 1);
  for (const hash of marks) rmSync(join(passes, hash));
  assert.deepEqual(run(root, ["once", `${TOP}/test/one.test.ts`]).ran, []);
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

  write(root, `${TOP}/contract.ts`, "export const top = 3;\n");
  write(root, `${TOP}/test/one.test.ts`, noting("one", true));
  assert.equal(run(root, ["once", `${TOP}/test/one.test.ts`]).code, 1);
  const others = run(root, ["check", "x/top"]);
  assert.deepEqual([others.code, others.ran], [1, ["top", "two"]], others.said);
  const left = run(root, ["check", "x/top"]);
  assert.deepEqual([left.code, left.ran], [1, []], left.said);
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
  assert.deepEqual(
    passed(`ℹ cancelled 0
ℹ fail 1
✖ failing tests:

test at test/a.test.ts:1:1
✖ no
  it said "✖ failing tests:"
`),
    ["test/b.test.ts", "test/c.test.ts"],
  );
  assert.deepEqual(passed("ℹ cancelled 0\nℹ fail 1\n"), []);
});
