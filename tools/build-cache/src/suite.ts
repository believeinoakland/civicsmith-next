// A package's `test` script. Inside Turborepo it runs the package's tests; called by anyone else it goes through the
// cache, so that a package that passed isn't run again. With test files named it runs those, for work on one of them.

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const given = process.argv.slice(2);
const files = given.filter((argument: string) => argument.endsWith(".ts"));
const flags = given.filter((argument: string) => !argument.endsWith(".ts"));
// A larger heap set on one machine would hide what a small one shows.
const { NODE_OPTIONS: _, ...env } = process.env;

const [args, environment] =
  env.TURBO_HASH !== undefined || files.length > 0
    ? [
        [
          "--test",
          "--no-warnings",
          "--test-reporter=spec",
          ...flags,
          ...(files.length > 0 ? files : ["test/**/*.test.ts"]),
        ],
        env,
      ]
    : [["--no-warnings", fileURLToPath(new URL("cli.ts", import.meta.url)), "check", process.cwd()], process.env];
process.exitCode = spawnSync(process.execPath, args, { stdio: "inherit", env: environment }).status ?? 1;
