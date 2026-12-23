// A package's `test` script, and that of each of its parts (`suite.ts asking`; see parts.ts). Inside Turborepo it runs
// the package's tests, or the part's; called by anyone else it goes through the cache, so that what passed isn't run
// again. With test files named it runs those, for work on one of them.

import { spawnSync } from "node:child_process";
import { globSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { partsOf } from "./parts.ts";

const given = process.argv.slice(2);
const files = given.filter((argument: string) => argument.endsWith(".ts"));
const flags = given.filter((argument: string) => argument.startsWith("-"));
const [part] = given.filter((argument: string) => !argument.endsWith(".ts") && !argument.startsWith("-"));
// A larger heap set on one machine would hide what a small one shows.
const { NODE_OPTIONS: _, ...env } = process.env;

function own(): string[] {
  if (part !== undefined) return [`test/${part}.test.ts`];
  const others = partsOf(process.cwd()).map((name) => `test/${name}.test.ts`);
  return globSync("test/**/*.test.ts")
    .sort()
    .filter((file) => !others.includes(file));
}

const throughTheCache = env.TURBO_HASH === undefined && files.length === 0;
const toRun = files.length > 0 ? files : throughTheCache ? [] : own();
if (throughTheCache) {
  const cli = ["--no-warnings", fileURLToPath(new URL("cli.ts", import.meta.url))];
  const asked = part === undefined ? ["check", process.cwd()] : ["part", process.cwd(), part];
  process.exitCode = spawnSync(process.execPath, [...cli, ...asked], { stdio: "inherit" }).status ?? 1;
} else if (toRun.length === 0) console.log("No test file here is outside the package's parts.");
else {
  const args = ["--test", "--no-warnings", "--test-reporter=spec", ...flags, ...toRun];
  process.exitCode = spawnSync(process.execPath, args, { stdio: "inherit", env }).status ?? 1;
}
