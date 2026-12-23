// A package's tests in parts: every test file is run by one of them, each is kept by itself, and none counts too little.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { fileURLToPath } from "node:url";
import { partsOf } from "../src/parts.ts";
import { undeclaredReaches } from "../src/reaches.ts";
import { checkout, TURBO, write } from "./support.ts";

const TOP = "packages/x/top";
const SUITE = "node ../../../tools/build-cache/src/suite.ts";
const others = (...names: string[]) => ["$TURBO_DEFAULT$", "!README.md", `!test/**/{${names}}.{test,cases}.ts`];
const part = (...left: string[]) => ({ dependsOn: ["beneath"], inputs: others(...left) });
const TASKS = {
  test: { inputs: ["$TURBO_EXTENDS$", "!test/**/{one,two}.{test,cases}.ts"] },
  "test:one": part("two", "top"),
  "test:two": part("one", "top"),
};
const SCRIPTS = { test: SUITE, "test:one": `${SUITE} one`, "test:two": `${SUITE} two` };
const turbo = (tasks: object) => JSON.stringify({ extends: ["//"], tasks });
const manifest = (scripts: object) => JSON.stringify({ name: "@civicsmith/top", scripts });
const named = (name: string) => `new URL("./${name}", import.meta.url);\n`;
/** A test that notes in the file `ran` of the checkout that it ran. */
const noting = (name: string, more = "") =>
  `import { appendFileSync } from "node:fs";\nappendFileSync("../../../ran", "${name} ");\n${more}`;

/** A checkout whose package `x/top` has two parts, `one` and `two`, and a test file that is in neither. */
function inParts(t: TestContext, files: Readonly<Record<string, string>> = {}): string {
  const root = checkout(t, {
    "tsconfig.json": '{"files":[],"references":[]}',
    ".gitignore": ".turbo/\nnode_modules/\nran\n",
    [`${TOP}/package.json`]: manifest(SCRIPTS),
    [`${TOP}/turbo.json`]: turbo(TASKS),
    [`${TOP}/test/one.test.ts`]: noting("one", named("workers/one.cases.ts")),
    [`${TOP}/test/two.test.ts`]: noting("two", named("workers/two.cases.ts")),
    [`${TOP}/test/top.test.ts`]: noting("top"),
    [`${TOP}/test/workers/one.cases.ts`]: 'import "./support.ts";\n',
    [`${TOP}/test/workers/two.cases.ts`]: 'import "./support.ts";\n',
    [`${TOP}/test/workers/support.ts`]: "// what both share\n",
    ...files,
  });
  cpSync(fileURLToPath(new URL("../src", import.meta.url)), join(root, "tools/build-cache/src"), { recursive: true });
  write(root, ".node-version", process.version.slice(1));
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, stdio: "ignore" });
  git("add", "-A");
  git("-c", "user.name=t", "-c", "user.email=t@example.org", "commit", "-qm", "x");
  write(root, "node_modules/.bin/turbo", `#!/bin/sh\nexec "${TURBO}" --skip-infer "$@"\n`);
  execFileSync("chmod", ["+x", join(root, "node_modules/.bin/turbo")]);
  cpSync(join(root, "pnpm-lock.yaml"), join(root, "node_modules/.pnpm/lock.yaml"));
  return root;
}

/** Runs the command, and gives how it ended and which test files ran, in the order of their names. */
function run(root: string, ...args: string[]): { readonly passed: boolean; readonly ran: string[] } {
  writeFileSync(join(root, "ran"), "");
  const env = { PATH: process.env.PATH ?? "", HOME: "/tmp" };
  let passed = true;
  try {
    const cli = join(root, "tools/build-cache/src/cli.ts");
    execFileSync(process.execPath, ["--no-warnings", cli, ...args], { cwd: root, env, stdio: "ignore" });
  } catch {
    passed = false;
  }
  return { passed, ran: readFileSync(join(root, "ran"), "utf8").trim().split(" ").filter(Boolean).sort() };
}

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("each part is run and kept by itself: what is mended or changed runs its own part, and what all share runs all", (t) => {
  const root = inParts(t);
  const change = (path: string) => appendFileSync(join(root, TOP, path), "// changed\n");
  assert.deepEqual(run(root, "check", "x/top"), { passed: true, ran: ["one", "top", "two"] });
  assert.deepEqual(run(root, "run", "test"), { passed: true, ran: [] });
  const broken = join(root, TOP, "test/workers/two.cases.ts");
  write(root, `${TOP}/test/two.test.ts`, noting("two", `${named("workers/two.cases.ts")}process.exitCode = 1;`));
  assert.deepEqual(run(root, "check", "x/top"), { passed: false, ran: ["two"] });
  assert.deepEqual(run(root, "check", "x/top"), { passed: false, ran: ["two"] });
  write(root, `${TOP}/test/two.test.ts`, noting("two", `${named("workers/two.cases.ts")}// mended\n`));
  assert.deepEqual(run(root, "check", "x/top"), { passed: true, ran: ["two"] });
  appendFileSync(broken, "// changed\n");
  assert.deepEqual(run(root, "since", "HEAD"), { passed: true, ran: ["two"] });
  for (const [path, ran] of [
    ["test/workers/one.cases.ts", ["one"]],
    ["test/top.test.ts", ["top"]],
    ["test/workers/support.ts", ["one", "top", "two"]],
    ["contract.ts", ["one", "top", "two"]],
    ["turbo.json", ["one", "top", "two"]],
  ] as const) {
    if (path === "turbo.json") write(root, `${TOP}/turbo.json`, `${turbo(TASKS)}\n`);
    else change(path);
    assert.deepEqual(run(root, "since", "HEAD"), { passed: true, ran }, path);
  }
  change("test/two.test.ts");
  assert.deepEqual(run(root, "part", "x/top", "two"), { passed: true, ran: ["two"] });
  change("contract.ts");
  assert.deepEqual(run(root, "run", "@civicsmith/top#test"), { passed: true, ran: ["one", "top", "two"] });
});

test("a test file that no part names, or whose part lacks its script or its task, is run with the rest", (t) => {
  const root = inParts(t, { [`${TOP}/test/new.test.ts`]: noting("new") });
  assert.deepEqual(run(root, "check", "x/top").ran, ["new", "one", "top", "two"]);
  const folder = join(root, TOP);
  assert.deepEqual(partsOf(folder), ["one", "two"]);
  const { "test:two": _, ...tasks } = TASKS;
  write(root, `${TOP}/turbo.json`, turbo(tasks));
  assert.deepEqual(partsOf(folder), ["one"]);
  assert.deepEqual(run(root, "check", "x/top").ran, ["new", "one", "top", "two"]);
  write(root, `${TOP}/turbo.json`, turbo(TASKS));
  for (const two of [undefined, `${SUITE} one`, "true"]) {
    write(root, `${TOP}/package.json`, manifest({ ...SCRIPTS, "test:two": two }));
    assert.deepEqual(partsOf(folder), ["one"], two);
  }
  assert.deepEqual(run(root, "check", "x/top").ran, ["new", "one", "top", "two"]);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a test file in a deeper folder that has a part's name is run with the rest, and no pass of it is kept", (t) => {
  const root = inParts(t, { [`${TOP}/test/deep/one.test.ts`]: noting("deep") });
  assert.deepEqual(run(root, "check", "x/top"), { passed: true, ran: ["deep", "one", "top", "two"] });
  write(root, `${TOP}/test/deep/one.test.ts`, noting("deep", "process.exitCode = 1;"));
  const { passed, ran } = run(root, "check", "x/top");
  assert.deepEqual([passed, ran.includes("deep")], [false, true]);
});

test("a part whose test file is gone fails, and a package all of whose files are in parts passes", (t) => {
  const root = inParts(t);
  rmSync(join(root, TOP, "test/top.test.ts"));
  assert.deepEqual(run(root, "check", "x/top"), { passed: true, ran: ["one", "two"] });
  rmSync(join(root, TOP, "test/two.test.ts"));
  assert.equal(run(root, "check", "x/top").passed, false);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a part that leaves out what it may rest on is found, so its package is never kept", async (t) => {
  const one = (task: object) => ({ [`${TOP}/turbo.json`]: turbo({ ...TASKS, "test:one": task }) });
  const declaring = {
    "docs/a.json": "{}",
    [`${TOP}/turbo.json`]: turbo({ ...TASKS, test: { inputs: [...TASKS.test.inputs, "$TURBO_ROOT$/docs/a.json"] } }),
  };
  const cases: [string, Record<string, string>, RegExp | null][] = [
    ["parts that leave out each other's tests alone", {}, null],
    ["its own test file", one(part("one", "two")), /"test:one" leaves out test\/one\.test\.ts/],
    ["what all parts share", one(part("two", "support")), null],
    [
      "a file that is no test",
      one({ ...part("two"), inputs: [...others("two"), "!test/workers/support.ts"] }),
      /"test:one" leaves out test\/workers\/support\.ts/,
    ],
    ["the package's code", one({ ...part(), inputs: [...others("two"), "!contract.ts"] }), /leaves out contract\.ts/],
    ["the contracts beneath", one({ inputs: others("two") }), /"test:one" counts too little/],
    ["most of the package", one({ ...part(), inputs: ["test/one.test.ts"] }), /"test:one" counts too little/],
    [
      "cases that its own import",
      { [`${TOP}/test/workers/one.cases.ts`]: 'import { a } from "./two.cases.ts";\n' },
      /"test:one" leaves out test\/workers\/two\.cases\.ts/,
    ],
    [
      "cases that what all share imports",
      { [`${TOP}/test/workers/support.ts`]: 'export * from "./two.cases.ts";\n' },
      /"test:one" leaves out test\/workers\/two\.cases\.ts/,
    ],
    [
      "cases the rest names by a word",
      { [`${TOP}/test/top.test.ts`]: 'for (const n of ["one"]) new URL(`./workers/${n}.cases.ts`, import.meta.url);' },
      /"test" leaves out test\/workers\/one\.cases\.ts/,
    ],
    [
      "its own cases, by a pattern from the root",
      one({ ...part("two"), inputs: [...others("two"), `!$TURBO_ROOT$/${TOP}/test/workers/one.cases.ts`] }),
      /"test:one" leaves out test\/workers\/one\.cases\.ts/,
    ],
    [
      "a folder",
      one({ ...part("two"), inputs: [...others("two"), "!./test/workers"] }),
      /"test:one" leaves out test\/workers\/support\.ts/,
    ],
    [
      "cases the rest names by a key that isn't in quotes",
      {
        [`${TOP}/test/top.test.ts`]:
          "const c = { one: 3 };\nfor (const n in c) new URL(`./workers/${n}.cases.ts`, import.meta.url);",
      },
      /"test" leaves out test\/workers\/one\.cases\.ts/,
    ],
    [
      "cases the rest names by a path joined with a sign",
      {
        [`${TOP}/test/top.test.ts`]:
          'for (const n of ["one"]) new URL("./workers/" + n + ".cases.ts", import.meta.url);',
      },
      /"test" leaves out test\/workers\/one\.cases\.ts/,
    ],
    [
      "cases the rest names by values from another file",
      {
        [`${TOP}/test/top.test.ts`]:
          'import { NAMES } from "../contract.ts";\nfor (const n of NAMES) new URL(`./workers/${n}.cases.ts`, import.meta.url);',
      },
      /"test" leaves out test\/workers\/one\.cases\.ts/,
    ],
    [
      "whatever is in the folder",
      { [`${TOP}/test/top.test.ts`]: 'readdirSync("test/workers");' },
      /"test" leaves out test\/workers\/one\.cases\.ts/,
    ],
    [
      "a file outside the package that all read and the rest alone declares",
      { [`${TOP}/test/workers/support.ts`]: named("../../../../../docs/a.json"), ...declaring },
      /in the inputs of "test:one" and "test:two"/,
    ],
    [
      "a file outside the package that only the rest reads, and declares",
      { [`${TOP}/test/top.test.ts`]: named("../../../../docs/a.json"), ...declaring },
      null,
    ],
  ];
  for (const [what, files, found] of cases)
    await t.test(what, (t) => {
      const lines = undeclaredReaches(inParts(t, files)).get("@civicsmith/top") ?? [];
      if (found === null) assert.deepEqual(lines, []);
      else assert.match(lines.join("\n"), found);
    });
});
