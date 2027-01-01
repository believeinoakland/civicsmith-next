// The command itself, in a small checkout with this tool's own code and Turborepo.

import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { fileURLToPath } from "node:url";
import { checkout, manifest, ownCode, TURBO, write } from "./support.ts";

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
  ownCode(root);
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

function start(root: string, args: readonly string[], more: Readonly<Record<string, string>> = {}) {
  const env = { PATH: process.env.PATH ?? "", HOME: "/tmp", ...more };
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

/** What cuts a run off from the shared cache, and lets the clock run on with every request that fails. */
const CUT_OFF = {
  CLOUDFLARE_ACCOUNT_ID: "a",
  NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(
    'let late = 0; const { now } = Date; Date.now = () => now() + late; globalThis.fetch = async () => { late += 100_000; throw new TypeError("fetch failed"); };',
  )}`,
};

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("where the record can't be reached nothing runs on a worker's machine unless told to, and ci goes on and says so", async (t) => {
  const root = repository(t, {});
  const file = "packages/x/low/test/own.test.ts";
  for (const args of [
    ["check", "x/low"],
    ["once", file],
  ]) {
    const { code, said } = await start(root, args, CUT_OFF).ended;
    assert.equal(code, 1, said);
    assert.match(
      said,
      /STOPPED before anything ran: the record of passes can't be reached \(fetch failed\).*--without-record/,
    );
    assert.deepEqual(passes(root), []);
  }
  const told = await start(root, ["check", "x/low", "--without-record"], CUT_OFF).ended;
  assert.equal(told.code, 0, told.said);
  assert.match(told.said, /gave no answer for 2 of 2 tasks \(fetch failed\)/);
  const inCi = {
    ...CUT_OFF,
    GITHUB_ACTIONS: "true",
    ACTIONS_ID_TOKEN_REQUEST_URL: "https://x",
    ACTIONS_ID_TOKEN_REQUEST_TOKEN: "secret",
  };
  const { code, said } = await start(root, ["check", "x/mid"], inCi).ended;
  assert.equal(code, 0, said);
  assert.match(said, /::warning::the record of passes gave no answer/);
  assert.doesNotMatch(said, /secret/);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("what failed doesn't run again on the same code but for a cause outside it, which the totals say", async (t) => {
  const failing = 'import { test } from "node:test";\ntest("no", () => { throw new Error("no"); });\n';
  const root = repository(t, { low: failing });
  const file = "packages/x/low/test/own.test.ts";
  write(root, "packages/x/low/package.json", manifest("low", [], "node --test --test-reporter=spec test/own.test.ts"));
  assert.equal((await run(root, "check", "x/low", "x/mid")).code, 1);
  for (const args of [
    ["check", "x/low"],
    ["once", file],
  ]) {
    const { code, said } = await run(root, ...args);
    assert.equal(code, 1);
    assert.match(said, /NOT RUN, since it failed on exactly this code[^]*check-\d+\.log/, args.join(" "));
    assert.doesNotMatch(said, /[1-9] ran|FAILED: packages/);
  }
  write(root, "packages/x/mid/src/a.ts", "export const a = 1;");
  const both = await run(root, "check", "x/low", "x/mid");
  assert.equal(both.code, 1, "it bars no other");
  assert.match(both.said, /^FAILED: [^]*2 ran, 0 failed[^]*not run, since it had failed .*: @civicsmith\/low#test$/m);
  assert.match((await run(root, "check", "x/low", "--again=")).said, /Say the cause/);
  const told = await run(root, "check", "x/low", "--again=the disk was full");
  assert.equal(told.code, 1);
  assert.match(told.said, /1 ran, 1 failed[^]*because of "the disk was full": @civicsmith\/low#test/);
  write(root, file, "");
  assert.equal((await run(root, "check", "x/low")).code, 0, "mended");
});

/** What a test does only the first time: it finds no file that says it ran, by a path that no hash can count. */
const first = (does: string): string =>
  `import { existsSync, writeFileSync } from "node:fs";
   import { test } from "node:test";
   const ran = ["..", "..", "..", ".turbo", "ran"].join("/");
   test("one", () => {
     if (existsSync(ran)) return;
     writeFileSync(ran, "");
     ${does}
   });\n`;

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a suite whose runner was killed from outside hasn't failed, and one all of whose files passed since is free again", async (t) => {
  const suite = (does: string) => {
    const root = repository(t, { low: first(does) });
    write(root, "packages/x/low/package.json", manifest("low", [], "node ../../../tools/build-cache/src/suite.ts"));
    return root;
  };
  const killed = suite('process.kill(process.ppid, "SIGKILL");');
  assert.equal((await run(killed, "check", "x/low")).code, 1);
  const then = await run(killed, "check", "x/low");
  assert.equal(then.code, 0, then.said);

  const failed = suite('throw new Error("no");');
  assert.equal((await run(failed, "check", "x/low")).code, 1);
  assert.equal((await run(failed, "check", "x/low")).code, 1, "it is remembered");
  const file = "packages/x/low/test/own.test.ts";
  const other = await run(failed, "once", file, "--test-name-pattern=other", "--again=the disk was full");
  assert.equal(other.code, 0, other.said);
  assert.match((await run(failed, "once", file)).said, /NOT RUN/, "a run of some of its tests doesn't free the file");
  assert.equal((await run(failed, "once", file, "--again=the disk was full")).code, 0);
  const free = await run(failed, "check", "x/low");
  assert.equal(free.code, 0, free.said);
});

test("a run that is stopped while a commit is laid out leaves nothing of it behind", async (t) => {
  const root = repository(t, {});
  const carry = JSON.stringify(join(root, "tools/build-cache/src/carry.ts"));
  const laying = `import { inCommit } from ${carry};
    await inCommit(${JSON.stringify(root)}, "HEAD", (folder) => { console.log(folder); return new Promise(() => setInterval(() => {}, 1000)); });`;
  const child = spawn(process.execPath, ["--no-warnings", "--input-type=module", "-e", laying], { cwd: root });
  const folder = await new Promise<string>((done) => child.stdout.once("data", (piece) => done(String(piece).trim())));
  assert.ok(existsSync(folder));
  child.kill("SIGINT");
  assert.equal(await new Promise((done) => child.on("close", done)), 130);
  assert.ok(!existsSync(folder));
  const { stdout } = spawnSync("git", ["worktree", "list"], { cwd: root, encoding: "utf8" });
  assert.equal(stdout.trim().split("\n").length, 1);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("the canon tool's tests are looked at only where something they rest on changed since the commit named", async (t) => {
  const root = repository(t, {});
  const canon = () => start(root, ["canon", "HEAD"], { GITHUB_ACTIONS: "true" }).ended;
  assert.match((await canon()).said, /nothing they rest on has changed/);
  write(root, ".npmrc", "node-linker=hoisted");
  assert.match((await canon()).said, /The canon tool's tests FAILED/, "there is no such tool here to test");
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a test doesn't run while main has changed what it rests on, and one that main leaves as it is does", async (t) => {
  // mid counts a shared tool's folder whole, and so the list written there, which Git ignores.
  const root = repository(
    t,
    {},
    {
      "tools/world/package.json": '{"name":"@civicsmith/world"}',
      "packages/x/mid/turbo.json":
        '{"extends":["//"],"tasks":{"test":{"inputs":["$TURBO_EXTENDS$","$TURBO_ROOT$/tools/world/**"]}}}',
    },
  );
  const main = `${root}-main`;
  t.after(() => rmSync(main, { recursive: true, force: true }));
  const git = (cwd: string, ...args: string[]) => execFileSync("git", args, { cwd, stdio: "ignore" });
  git(root, "branch", "-M", "own");
  git(root, "clone", "-q", ".", main);
  git(main, "checkout", "-qb", "main");
  git(root, "remote", "add", "origin", main);
  write(main, "packages/x/low/src/a.ts", "export const a = 1;");
  commit(main);
  write(root, "packages/x/mid/src/new.ts", "export const own = 1;");
  for (const args of [
    ["check", "x/low", "x/mid"],
    ["once", "packages/x/low/test/own.test.ts"],
  ]) {
    const { code, said } = await run(root, ...args);
    assert.equal(code, 1, said);
    assert.match(said, /main has changed what these rest on, so they would run again: \S*low\S*\nTake main in first/);
  }
  assert.equal((await run(root, "check", "x/mid")).code, 0, "the code beneath, and no item of a contract");
  assert.match((await run(root, "check", "x/low", "--behind-main")).said, /1 ran, 0 failed|2 ran, 0 failed/);
  const merge = () =>
    spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.org", "merge", "-q", "origin/main"], {
      cwd: root,
    });
  assert.equal(merge().status, 0);
  assert.equal((await run(root, "check", "x/low")).code, 0);

  write(main, "packages/x/low/src/a.ts", "export const a = 2;");
  commit(main);
  write(root, "packages/x/low/src/a.ts", "export const a = 3;");
  commit(root);
  assert.equal((await run(root, "check", "x/low")).code, 1);
  assert.equal(merge().status, 1);
  write(root, "packages/x/low/src/a.ts", "export const a = 4;");
  const settled = await run(root, "check", "x/low");
  assert.equal(settled.code, 0, `a merge settled and not yet committed: ${settled.said}`);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a suite that counts the machine's programs is left to ci, and ci runs it", async (t) => {
  const own = '{"extends":["//"],"tasks":{"test":{"env":["CHECK_HOST"]}}}';
  const root = repository(t, {}, { "packages/x/low/turbo.json": own });
  const here = await run(root, "run", "test");
  assert.equal(here.code, 0, here.said);
  assert.match(here.said, /2 ran, 0 failed[^]*left to ci, .*: @civicsmith\/low#test$/m);
  const there = await start(root, ["run", "test"], { GITHUB_ACTIONS: "true" }).ended;
  assert.match(there.said, /2 had passed before[^]*1 ran, 0 failed/);
  assert.match((await run(root, "run", "test")).said, /3 had passed before/);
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
  const uses = 'import { mid } from "@civicsmith/mid";\nexport const a = mid;\n';
  const root = repository(t, {}, { "packages/x/top/src/a.ts": uses });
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
  assert.deepEqual(await affected(), ["mid#test"], "the code beneath, and no item of a contract");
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
