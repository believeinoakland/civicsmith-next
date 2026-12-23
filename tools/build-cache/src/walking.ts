// The script `walk` of the package that walks the whole program. Inside Turborepo it walks; called by anyone else it goes
// by the command, which says whether the walk is due (walk.ts).

import { spawnSync } from "node:child_process";
import { globSync } from "node:fs";
import { fileURLToPath } from "node:url";

const run = (...args: string[]): number =>
  spawnSync(process.execPath, ["--no-warnings", ...args], { stdio: "inherit" }).status ?? 1;

process.exitCode =
  process.env.TURBO_HASH === undefined
    ? run(fileURLToPath(new URL("cli.ts", import.meta.url)), "walk", ...process.argv.slice(2))
    : run("--test", "--test-reporter=spec", ...globSync("test/*.test.ts").sort());
