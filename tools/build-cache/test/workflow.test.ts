// The workflow of `ci`: the step that decides which suites it looks at, run as the runner runs it, and what may fail it.

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { checkout, write } from "./support.ts";

const WORKFLOW = readFileSync(new URL("../../../.github/workflows/ci.yml", import.meta.url), "utf8");
const step = WORKFLOW.match(/ {6}- name: What changed\n.*?\n {8}run: \|\n(.*?)(?=\n {6}- )/s)?.[1] ?? "";
const SCRIPT = step.replace(/^ {10}/gm, "");

// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
test("the packages are looked at when a package changes, or a file that one declares outside itself, and not for other documents", (t) => {
  assert.match(SCRIPT, /git diff --name-only/);
  const inputs = ["$TURBO_EXTENDS$", "$TURBO_ROOT$/docs/read/**"];
  const declares = JSON.stringify({ extends: ["//"], tasks: { test: { inputs } } }, null, 2);
  for (const [path, turbo, looked] of [
    ["docs/read/deep/a.md", declares, { canon: "false", packages: "true" }],
    ["docs/read/deep/a.md", null, { canon: "false", packages: "false" }],
    ["docs/other.md", declares, { canon: "false", packages: "false" }],
    ["packages/x/low/contract.ts", null, { canon: "false", packages: "true" }],
    [".npmrc", null, { canon: "true", packages: "true" }],
    [".node-version", null, { canon: "true", packages: "true" }],
    ["tools/canon/a.mjs", null, { canon: "true", packages: "false" }],
  ] as const) {
    const root = checkout(t, turbo === null ? {} : { "packages/x/low/turbo.json": turbo });
    const git = (...args: string[]) => execFileSync("git", args, { cwd: root }).toString().trim();
    const before = git("rev-parse", "HEAD");
    write(root, path, "changed");
    git("add", "-A");
    git("-c", "user.name=t", "-c", "user.email=t@example.org", "commit", "-qm", "y");
    const output = join(root, ".turbo-output");
    execFileSync("bash", ["-e", "-c", SCRIPT], {
      cwd: root,
      env: { PATH: process.env.PATH, GITHUB_EVENT_NAME: "push", BEFORE: before, GITHUB_OUTPUT: output },
    });
    const { base, ...said } = Object.fromEntries(
      readFileSync(output, "utf8")
        .trim()
        .split("\n")
        .map((line) => line.split("=")),
    );
    assert.equal(base, before);
    assert.deepEqual(said, looked, path);
  }
});

test("a file of the output that can't be sent doesn't fail the check", () => {
  const steps = WORKFLOW.split(/^ {6}- /m).filter((each) => each.startsWith("uses: actions/upload-artifact@"));
  assert.equal(steps.length, 2);
  for (const each of steps) assert.match(each, /^ {8}continue-on-error: true$/m);
});

test("the required check runs whatever became of the other jobs, and is green only where all the work was done and passed", () => {
  const job = WORKFLOW.split(/^ {2}(?=\w+:$)/m).find((each) => each.startsWith("ci:\n")) ?? "";
  assert.match(job, /^ {4}name: ci\n {4}needs: \[work, share\]\n {4}if: always\(\)$/m);
  const script = (job.match(/ {8}run: \|\n(.*)/s)?.[1] ?? "").replace(/^ {10}/gm, "");
  const results = ["success", "failure", "cancelled", "skipped"];
  const green = results.flatMap((WORK) =>
    ["true", "false", ""].flatMap((SPLIT) =>
      results.flatMap((SHARES) => {
        const env = { PATH: process.env.PATH, WORK, SPLIT, SHARES };
        return spawnSync("bash", ["-e", "-c", script], { env }).status === 0 ? [`${WORK} ${SPLIT} ${SHARES}`] : [];
      }),
    ),
  );
  assert.deepEqual(green, ["success true success", "success false skipped"]);
});

// canon:z0v3vz — Each package is tested alone; one end-to-end package proves only the wiring
test("no step of ci walks the whole program, and the walk's package has nothing else for ci to test", () => {
  const commands = WORKFLOW.replace(/^\s*#.*$/gm, "");
  assert.match(commands, /cli\.ts since/);
  assert.doesNotMatch(commands, /cli\.ts (walk|all)|pnpm (run )?(walk|test:all)/);
  const { scripts } = JSON.parse(
    readFileSync(new URL("../../../packages/e2e/journeys/package.json", import.meta.url), "utf8"),
  );
  assert.deepEqual(Object.keys(scripts).sort(), ["typecheck", "walk"]);
  assert.equal(scripts.walk, "node ../../../tools/build-cache/src/walking.ts", "its own script asks whether it is due");
});
