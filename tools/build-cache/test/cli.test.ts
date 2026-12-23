// The command itself, in a small checkout with this tool's own code and Turborepo.

import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { cpSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkout, manifest, TURBO, write } from "./support.ts";

const SOURCE = fileURLToPath(new URL("../src", import.meta.url));

/** The three packages, each with the test given for it, and this tool. */
function repository(t: TestContext, tests: Readonly<Record<string, string>>, files: Record<string, string> = {}) {
  const root = checkout(t, {
    "tsconfig.json": '{"files":[],"references":[]}',
    ...Object.fromEntries(
      [
        ["low", []],
        ["mid", ["low"]],
        ["top", ["mid"]],
      ].flatMap(([name, below]) => [
        [`packages/x/${name}/package.json`, manifest(name as string, below as string[], "node test/own.test.ts")],
        [`packages/x/${name}/test/own.test.ts`, tests[name as string] ?? ""],
      ]),
    ),
    ...files,
  });
  cpSync(SOURCE, join(root, "tools/build-cache/src"), { recursive: true });
  write(root, ".node-version", process.version.slice(1));
  commit(root);
  write(root, "node_modules/.bin/turbo", `#!/bin/sh\nexec "${TURBO}" --skip-infer "$@"\n`);
  execFileSync("chmod", ["+x", join(root, "node_modules/.bin/turbo")]);
  cpSync(join(root, "pnpm-lock.yaml"), join(root, "node_modules/.pnpm/lock.yaml"));
  return root;
}

function commit(root: string): void {
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, stdio: "ignore" });
  git("add", "-A");
  git("-c", "user.name=t", "-c", "user.email=t@example.org", "commit", "-qm", "x");
}

function start(root: string, args: readonly string[]) {
  const env = { PATH: process.env.PATH ?? "", HOME: "/tmp" };
  const child = spawn(process.execPath, ["--no-warnings", join(root, "tools/build-cache/src/cli.ts"), ...args], {
    cwd: root,
    env,
  });
  let said = "";
  for (const stream of [child.stdout, child.stderr]) stream.on("data", (piece) => (said += String(piece)));
  const ended = new Promise<{ code: number | null; said: string }>((done) =>
    child.on("close", (code) => done({ code, said })),
  );
  return { child, ended };
}
const run = (root: string, ...args: string[]) => start(root, args).ended;
const passes = (root: string): string[] => readdirSync(join(root, ".turbo/passes"));

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("what passed isn't run again, however Turborepo is asked, and by no way past the rules", async (t) => {
  const root = repository(t, {});
  const first = await run(root, "run", "test");
  assert.equal(first.code, 0, first.said);
  assert.match(first.said, /Passed: 3 tasks/);
  assert.match(first.said, /3 ran, 0 failed/);
  for (const args of [["test"], ["--concurrency=2", "run", "test"], ["check", "x/low", "x/mid", "x/top"]]) {
    const again = await run(root, ...args);
    assert.equal(again.code, 0, again.said);
    assert.match(again.said, /3 had passed before \(0 from the shared cache, 3 from this machine's\)/, args.join(" "));
  }
  assert.equal((await run(root, "watch", "test")).code, 1);
});

test("a run that is stopped says so and doesn't exit as one that passed", async (t) => {
  const root = repository(t, { top: "setTimeout(() => {}, 60_000);" });
  const { child, ended } = start(root, ["run", "test"]);
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    const kept = await Promise.resolve()
      .then(() => passes(root).length)
      .catch(() => 0);
    if (kept >= 2) break;
    await new Promise((done) => setTimeout(done, 50));
  }
  child.kill("SIGTERM");
  const { code, said } = await ended;
  assert.equal(code, 143, said);
  assert.match(said, /CUT OFF by SIGTERM: 3 tasks/);
  assert.match(said, /1 not reached or not finished/);
  assert.equal(passes(root).length, 2, "what had passed is kept");
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("no pass made while the code changed is kept, though the same file is saved again later", async (t) => {
  const save = (after: number) =>
    `import { writeFileSync } from "node:fs";
     setTimeout(() => writeFileSync(process.cwd() + "/../low/contract.ts", "export const low = 2;"), ${after});`;
  const root = repository(t, { low: save(0), mid: save(1500), top: "setTimeout(() => {}, 3000);" });
  const { code, said } = await run(root, "run", "test");
  assert.equal(code, 0, said);
  assert.match(said, /3 passes not kept/);
  assert.deepEqual(passes(root), []);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("no pass is kept where a contract changed while the contracts were being read", async (t) => {
  // Reading top's contract is what changes low's, after low's has been read.
  const contract = `import { writeFileSync } from "node:fs";
    writeFileSync(new URL("../low/contract.ts", import.meta.url), "export const low = 2;");
    export const top = 1;`;
  const root = repository(t, {}, { "packages/x/top/contract.ts": contract });
  const { code, said } = await run(root, "run", "test");
  assert.equal(code, 0, said);
  assert.match(said, /3 passes not kept/);
  assert.deepEqual(passes(root), []);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a test found to read what it doesn't declare runs, though it had passed before that could be seen", async (t) => {
  const read = `import { existsSync } from "node:fs";
    process.exitCode = existsSync(new URL("../../../../docs/x.json", import.meta.url)) ? 1 : 0;`;
  const root = repository(t, { top: read });
  assert.equal((await run(root, "run", "test")).code, 0);
  write(root, "docs/x.json", "{}");
  const { code, said } = await run(root, "run", "test");
  assert.equal(code, 1, said);
  assert.match(said, /failed: @civicsmith\/top#test/);
  assert.match(said, /top is never kept/);
});

test("nothing runs on modules that aren't the lockfile's", async (t) => {
  const root = repository(t, {});
  write(root, "node_modules/.pnpm/lock.yaml", "other");
  const { code, said } = await run(root, "run", "test");
  assert.equal(code, 1);
  assert.match(said, /pnpm install/);
});

test("a package without a test file is named, not only counted as passed", async (t) => {
  const root = repository(t, {});
  execFileSync("git", ["mv", "packages/x/top/test/own.test.ts", "packages/x/top/test/own.ts"], { cwd: root });
  execFileSync("git", ["rm", "-q", "packages/x/top/test/top.test.ts"], { cwd: root });
  write(root, "packages/x/top/package.json", manifest("top", ["mid"], "node -e 0"));
  const { said } = await run(root, "run", "test");
  assert.match(said, /no test file, so nothing was tested: @civicsmith\/top$/m);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a change since a commit affects what rests on it, and one to the whole repository's settings everything", async (t) => {
  const root = repository(t, {});
  const affected = async (base = "HEAD") => {
    const { said } = await run(root, "since", base, "--dry=json");
    const { tasks } = JSON.parse(said.slice(said.indexOf("{"))) as { tasks: { taskId: string }[] };
    return tasks.flatMap(({ taskId }) => (taskId.endsWith("#test") ? [taskId.replace("@civicsmith/", "")] : [])).sort();
  };
  const every = ["low#test", "mid#test", "top#test"];
  assert.deepEqual(await affected(), []);
  assert.deepEqual(await affected("0000000000000000000000000000000000000000"), every);
  write(root, "tsconfig.json", '{"files":[],"references":[{"path":"packages/x/top"}]}');
  assert.deepEqual(await affected(), [], "a new package in the list");
  write(root, "packages/x/mid/contract.ts", "export const mid = 2;");
  assert.deepEqual(await affected(), ["mid#test", "top#test"]);
  commit(root);
  write(root, "packages/x/mid/src/a.ts", "export const a = 1;");
  assert.deepEqual(await affected(), ["mid#test"], "the code beneath, and no contract");
  for (const [path, text] of [
    ["tsconfig.json", '{"files":[],"compilerOptions":{},"references":[]}'],
    [".npmrc", "node-linker=hoisted"],
    ["tools/build-cache/src/machine.ts", `${execFileSync("cat", [join(SOURCE, "machine.ts")])}\n`],
  ] as const) {
    commit(root);
    assert.deepEqual(await affected(), []);
    write(root, path, text);
    assert.deepEqual(await affected(), every, path);
  }
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a run of everything counts all the code beneath, so what passed on other code beneath runs again", async (t) => {
  const root = repository(t, {});
  assert.match((await run(root, "all")).said, /3 ran, 0 failed|6 ran, 0 failed/);
  write(root, "packages/x/low/src/a.ts", "export const a = 1;");
  const planned = async (...args: string[]) => {
    const { said } = await run(root, ...args, "--dry=json");
    const { tasks } = JSON.parse(said.slice(said.indexOf("{"))) as { tasks: { taskId: string; hash: string }[] };
    return new Map(tasks.flatMap(({ taskId, hash }) => (taskId.endsWith("#test") ? [[taskId, hash]] : [])));
  };
  const [everything, usual] = [await planned("all"), await planned("run", "test")];
  write(root, "packages/x/low/src/a.ts", "export const a = 2;");
  const [then, thenUsual] = [await planned("all"), await planned("run", "test")];
  const top = "@civicsmith/top#test";
  assert.notEqual(then.get(top), everything.get(top));
  assert.equal(thenUsual.get(top), usual.get(top));
});

// canon:axb1ex — `e2e/journeys`: the end-to-end walks
// canon:z0v3vz — Each package is tested alone; one end-to-end package proves only the wiring
test("the walk runs only when it is asked for, and not before it is due unless told to", async (t) => {
  const walking = (name: string) =>
    JSON.stringify({
      name: `@civicsmith/${name}`,
      scripts: { walk: "node ../../../tools/build-cache/src/walking.ts" },
      dependencies: { "@civicsmith/top": "workspace:*" },
    });
  const root = repository(
    t,
    {},
    {
      "packages/x/walk/package.json": walking("walk"),
      "packages/x/walk/test/one.test.ts": 'import { test } from "node:test";\ntest("walked", () => {});\n',
    },
  );
  for (const args of [["run", "typecheck", "test"], ["since", "HEAD~0"], ["check", "x/walk"], ["all"]]) {
    const { said } = await run(root, ...args, "--dry=json").catch(() => ({ said: "" }));
    assert.doesNotMatch(said, /"@civicsmith\/walk#walk"/, args.join(" "));
  }
  const ways = [["walk"], ["run", "walk"], ["run", "@civicsmith/walk#walk"], ["--concurrency=2", "run", "walk"]];
  for (const args of ways) {
    const early = await run(root, ...args);
    assert.equal(early.code, 1, args.join(" "));
    assert.match(early.said, /isn't due yet:\n {2}/);
  }
  const own = spawnSync(process.execPath, ["--no-warnings", "../../../tools/build-cache/src/walking.ts"], {
    cwd: join(root, "packages/x/walk"),
    env: { PATH: process.env.PATH, HOME: "/tmp" },
  });
  assert.equal(own.status, 1);
  assert.match(String(own.stdout), /isn't due yet:\n {2}/, "by the package's own script");
  const told = await run(root, "walk", "--anyway");
  assert.equal(told.code, 0, told.said);
  assert.match(told.said, /1 ran, 0 failed/);
  assert.match((await run(root, "run", "walk", "--anyway")).said, /1 had passed before/);
  write(root, "packages/x/low/src/a.ts", "export const a = 1;");
  for (const args of ways.slice(1)) {
    const { said } = await run(root, ...args, "--anyway");
    assert.match(said, args === ways[1] ? /1 ran, 0 failed/ : /1 had passed before/, "all the code beneath counts");
  }
});
