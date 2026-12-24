// Turborepo itself, under this repository's turbo.json, in a small checkout: what makes a test run again, and what is
// kept of a run.

import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, chmodSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { beneathOf, writeBeneath } from "../src/beneath.ts";
import { noted } from "../src/carry.ts";
import { startRelay } from "../src/relay.ts";
import type { Store } from "../src/stores.ts";
import { checkout, elsewhere, storeIn, TURBO, write } from "./support.ts";

const ENV = {
  PATH: process.env.PATH ?? "",
  HOME: "/tmp",
  TURBO_TELEMETRY_DISABLED: "1",
  CHECK_TOOLCHAIN: "t1",
  CHECK_HOST: "h1",
};

const FREE = { barred: () => false, changed: () => false };

/** Each task's hash in the checkout, by `package#task`. */
function hashesOf(root: string, env: Record<string, string> = {}): Map<string, string> {
  writeBeneath(root, beneathOf(root));
  const said = execFileSync(TURBO, ["--skip-infer", "run", "typecheck", "test", "--dry=json"], {
    cwd: root,
    env: { ...ENV, ...env },
  });
  const { tasks } = JSON.parse(said.toString()) as { tasks: { taskId: string; hash: string }[] };
  return new Map(tasks.map(({ taskId, hash }) => [taskId.replace("@civicsmith/", ""), hash]));
}

const change = (path: string) => (root: string) => appendFileSync(join(root, path), "\n// changed\n");
const replace = (path: string, from: string, to: string) => (root: string) =>
  write(root, path, readFileSync(join(root, path), "utf8").replaceAll(from, to));
const EVERY = ["low#test", "mid#test", "top#test"];

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a test runs again when something it rests on changes, and only then", async (t) => {
  const files = {
    "packages/x/low/src/a.ts": "export const a = 1;",
    "packages/x/mid/src/a.ts": 'import { low } from "@civicsmith/low";\nexport const a = low;\n',
  };
  const contract = (text: string) => (root: string) => write(root, "packages/x/low/contract.ts", text);
  const cases: [string, (root: string) => void, string[]][] = [
    ["its own code", change("packages/x/top/contract.ts"), ["top#test"]],
    ["its own tests", change("packages/x/top/test/top.test.ts"), ["top#test"]],
    ["a fixture not yet committed", (root) => write(root, "packages/x/top/test/new.bin", "x"), ["top#test"]],
    ["an item it uses", contract("export const low = 2;\n"), ["low#test", "mid#test"]],
    ["a comment of an item it uses", contract("/** Low. */\nexport const low = 1;\n"), ["low#test"]],
    ["an item it doesn't use", contract("export const low = 1;\nexport const other = 1;\n"), ["low#test"]],
    ["the code beneath it", (root) => write(root, "packages/x/low/src/a.ts", "export const a = 2;"), ["low#test"]],
    ["another file beneath it", (root) => write(root, "packages/x/low/container/Dockerfile", "x"), ["low#test"]],
    ["the tests of a package below it", change("packages/x/low/test/low.test.ts"), ["low#test"]],
    ["the script that runs tests", change("tools/build-cache/src/suite.ts"), EVERY],
    ["the root's compiler settings", (root) => write(root, "tsconfig.base.json", '{"a":1}'), EVERY],
    ["a file made executable", (root) => chmodSync(join(root, "packages/x/top/contract.ts"), 0o755), ["top#test"]],
    ["words about a package", change("packages/x/low/CLAUDE.md"), []],
    ["the documents", (root) => write(root, "docs/a.md", "x"), []],
  ];
  for (const [what, act, again] of cases)
    await t.test(what, (t) => {
      const root = checkout(t, files);
      const before = hashesOf(root);
      act(root);
      const after = hashesOf(root);
      const changed = [...after].filter(([task, hash]) => task.endsWith("#test") && before.get(task) !== hash);
      assert.deepEqual(changed.map(([task]) => task).sort(), again);
    });
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a new version of a dependency in the lockfile makes the tests of the packages that use it run again", (t) => {
  const root = checkout(t);
  const before = hashesOf(root);
  replace("pnpm-lock.yaml", "0.28.2", "0.28.3")(root);
  for (const [task, hash] of hashesOf(root)) if (task.endsWith("#test")) assert.notEqual(hash, before.get(task), task);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("the toolchain counts for every test, the machine's programs for a package that says so, and nothing else set there", (t) => {
  const declares = { extends: ["//"], tasks: { test: { env: ["CHECK_HOST"] } } };
  const root = checkout(t, { "packages/x/low/turbo.json": JSON.stringify(declares) });
  const before = hashesOf(root);
  const changed = (env: Record<string, string>) =>
    [...hashesOf(root, env)]
      .filter(([task, hash]) => task.endsWith("#test") && before.get(task) !== hash)
      .map(([task]) => task);
  assert.deepEqual(changed({ CHECK_TOOLCHAIN: "t2" }).sort(), EVERY);
  assert.deepEqual(changed({ CHECK_HOST: "h2" }), ["low#test"]);
  assert.deepEqual(
    changed({ NODE_OPTIONS: "--max-old-space-size=9000", TZ: "Asia/Tokyo", CI: "1", HOME: "/var/tmp" }),
    [],
  );
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a file outside a package that it declares counts for its own tests", (t) => {
  const inputs = ["$TURBO_EXTENDS$", "$TURBO_ROOT$/docs/a.json"];
  const root = checkout(t, {
    "docs/a.json": "{}",
    "packages/x/low/turbo.json": JSON.stringify({ extends: ["//"], tasks: { test: { inputs } } }),
  });
  const before = hashesOf(root);
  write(root, "docs/a.json", "[]");
  const after = hashesOf(root);
  assert.deepEqual(
    EVERY.filter((task) => after.get(task) !== before.get(task)),
    ["low#test"],
  );
});

type Outcome = { readonly code: number; readonly said: string };
async function run(root: string, store: Store): Promise<Outcome> {
  const relay = await startRelay(storeIn(new Map()), store, FREE);
  const args = ["--skip-infer", "run", "test", "--continue=dependencies-successful", "--output-logs=full"];
  const child = spawn(TURBO, args, { cwd: root, env: { ...ENV, ...relay.env } });
  let said = "";
  for (const stream of [child.stdout, child.stderr]) stream.on("data", (piece) => (said += String(piece)));
  const code = await new Promise<number>((done) => child.on("close", (status) => done(status ?? 1)));
  await relay.stop();
  return { code, said };
}
const scripts = (name: string, test: string) =>
  JSON.stringify({ name: `@civicsmith/${name}`, scripts: { test }, devDependencies: { esbuild: "0.28.2" } });

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a pass made on one machine isn't run again on another, a failure is, and the rest of a failed run is kept", async (t) => {
  const root = checkout(t, {
    "packages/x/low/package.json": scripts("low", "node -e \"console.log('low ran')\""),
    "packages/x/mid/package.json": scripts("mid", "node -e \"console.log('mid ran');process.exit(1)\""),
    "packages/x/top/package.json": scripts("top", "node -e \"setTimeout(()=>console.log('top ran'),500)\""),
  });
  const held = new Map<string, Uint8Array<ArrayBuffer>>();
  const first = await run(root, storeIn(held));
  assert.notEqual(first.code, 0);
  assert.equal(held.size, 2, "the two that passed, the one that ended after the failure among them");

  // A pass that was carried over is one, with its note.
  const source = { task: "x", hash: "0".repeat(16), commit: "0".repeat(40) };
  for (const [hash, pass] of held) held.set(hash, noted(pass, source));
  const second = await run(elsewhere(t, root), storeIn(held));
  assert.notEqual(second.code, 0);
  assert.match(second.said, /low:test: cache hit/);
  assert.match(second.said, /top:test: cache hit/);
  assert.match(second.said, /mid:test: cache miss/);
  assert.equal(held.size, 2);
});

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a pass is kept as soon as it is made, so a run that is killed loses only what was running", async (t) => {
  const root = checkout(t, {
    "packages/x/low/package.json": scripts("low", "node -e 0"),
    "packages/x/mid/package.json": scripts("mid", 'node -e "setTimeout(()=>{},60000)"'),
    "packages/x/top/package.json": scripts("top", "node -e 0"),
  });
  const held = new Map<string, Uint8Array<ArrayBuffer>>();
  let both = () => {};
  const kept = new Promise<void>((done) => (both = done));
  const memory = storeIn(held);
  const relay = await startRelay(
    storeIn(new Map()),
    { ...memory, keep: async (hash, body) => (await memory.keep(hash, body), held.size === 2 && both()) as undefined },
    FREE,
  );
  const child = spawn(TURBO, ["--skip-infer", "run", "test"], {
    cwd: root,
    env: { ...ENV, ...relay.env },
    stdio: "ignore",
  });
  const ended = new Promise((done) => child.on("close", done));
  await kept;
  child.kill("SIGTERM");
  await ended;
  await relay.stop();
  assert.equal(held.size, 2);
});

test("a run whose shared cache is down runs its tests and passes", async (t) => {
  const root = checkout(t);
  rmSync(join(root, "packages/x/top"), { recursive: true });
  const down = () => Promise.reject(new Error("down"));
  assert.equal((await run(root, { name: "down", read: down, keep: down })).code, 0);
});
