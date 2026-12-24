// Passes from before the present form of a hash, carried over to the hashes of now.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { carryOver, commitsBefore } from "../src/carry.ts";
import { checkout, ownCode, storeIn, TURBO, write } from "./support.ts";

const INPUTS = ["$TURBO_DEFAULT$", "!CLAUDE.md", "!README.md", "!biome.json"];
const OLD = {
  globalEnv: ["CHECK_TOOLCHAIN"],
  tasks: {
    code: { dependsOn: ["^code"], inputs: [...INPUTS, "!test/**"] },
    typecheck: {},
    test: { dependsOn: ["^code"], inputs: INPUTS },
  },
};

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("a pass is carried where the package and the items it uses are the same, and says what it was taken from", async (t) => {
  const root = checkout(t);
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root }).toString().trim();
  const commit = () => {
    git("add", "-A");
    git("-c", "user.name=t", "-c", "user.email=t@example.org", "commit", "-qm", "y");
    return git("rev-parse", "HEAD");
  };
  ownCode(root);
  // Whatever it counted, the old form said it by these two, and read contracts by the canon tool's code.
  const said =
    'await import(new URL("../../canon/cli/contracts.mjs", import.meta.url).href);\nexport const beneathOf = () => new Map();\nexport const writeBeneath = () => () => true;\n';
  write(root, "tools/build-cache/src/beneath.ts", said);
  rmSync(join(root, "tools/build-cache/src/uncommented.ts"));
  write(root, "turbo.json", JSON.stringify(OLD));
  write(root, ".node-version", process.version.slice(1));
  const old = commit();
  write(root, "tools/build-cache/src/uncommented.ts", "");
  write(root, "packages/x/low/src/a.ts", "export const a = 1;");
  write(root, "packages/x/top/test/top.test.ts", "// other\n");
  assert.deepEqual(commitsBefore(root, old), [old]);
  const now = commit();
  assert.deepEqual(commitsBefore(root, old), [old]);
  assert.deepEqual(commitsBefore(root, now), []);
  // Main has the present form, and the branch's last commit was made before it did.
  git("checkout", "-q", "-b", "branch", old);
  write(root, "docs/a.md", "a");
  const tip = commit();
  git("-c", "user.name=t", "-c", "user.email=t@example.org", "merge", "-q", "--no-edit", now);
  assert.deepEqual(commitsBefore(root, now), [tip]);
  git("checkout", "-q", "--detach", now);

  const planned = ["low", "mid", "top"].map((name, at) => ({
    package: `@civicsmith/${name}`,
    task: "test",
    hash: `${at + 1}`.repeat(16),
  }));
  // Whatever hash the old form had, a pass is held under it.
  const asked: string[] = [];
  const kept = new Map<string, Uint8Array<ArrayBuffer>>();
  const memory = storeIn(kept);
  const store = {
    ...memory,
    read: async (hash: string) => {
      asked.push(hash);
      return /^(\d)\1{15}$/.test(hash) ? memory.read(hash) : new TextEncoder().encode("a pass");
    },
  };
  const { carried, lacking } = await carryOver(root, TURBO, [old], planned, [store]);
  assert.deepEqual([...carried.keys()], ["2".repeat(16)], "low's own code and top's own test changed");
  assert.deepEqual(lacking.map((each) => each.package).sort(), ["@civicsmith/low", "@civicsmith/top"]);
  const source = carried.get("2".repeat(16));
  assert.ok(source !== undefined && asked.includes(source.hash));
  const note = new TextDecoder().decode(kept.get("2".repeat(16)));
  assert.ok(note.startsWith("a pass"));
  assert.ok(
    note.includes(`Carried over: @civicsmith/mid#test passed under the hash ${source.hash} at the commit ${old}`),
  );

  const keepsNone = { ...store, keep: async () => {} };
  kept.clear();
  assert.equal((await carryOver(root, TURBO, [old], planned, [keepsNone])).carried.size, 1);
  const editing = await carryOver(root, TURBO, [old], planned, [keepsNone], () => true);
  assert.equal(editing.carried.size, 0, "the code changed since the hashes were taken");
  for (const [path, text] of [
    ["tsconfig.json", '{"compilerOptions":{"strict":false}}'],
    [".node-version", "1.0.0"],
    [".npmrc", "node-linker=hoisted\n"],
    ["pnpm-workspace.yaml", 'packages:\n  - "packages/*/*"\nnodeLinker: hoisted\n'],
  ] as const) {
    const had = existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : null;
    write(root, path, text);
    const { carried } = await carryOver(root, TURBO, [old], planned, [keepsNone]);
    assert.equal(carried.size, 0, `made under another ${path}`);
    if (had === null) rmSync(join(root, path));
    else write(root, path, had);
  }

  const none = await carryOver(root, TURBO, [old], planned, [storeIn(new Map())]);
  assert.equal(none.carried.size, 0, "nothing was held");
  assert.equal(git("worktree", "list").split("\n").length, 1);
});
