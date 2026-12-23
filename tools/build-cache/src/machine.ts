// What a task's result rests on beside the repository's files, and the environment every task gets, the same everywhere.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, join } from "node:path";

const digest = (value: unknown): string =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16);

/** Node, the platform, and what the root tsconfig.json says beside its list of packages. Turborepo adds the lockfile,
 *  tsconfig.base.json and its own version (turbo.json). A pass counts only between machines where this is the same. */
export function toolchainOf(root: string): string {
  const { references: _, ...rest } = JSON.parse(readFileSync(join(root, "tsconfig.json"), "utf8")) as {
    references?: unknown;
  };
  return `${process.version}-${process.platform}-${process.arch}-${digest(rest)}`;
}

/** The programs of the machine that some packages' tests start or, where it has none, skip a test over. pnpm is left
 *  out: the root package.json fixes its version, and `ci` installs it anew for each run, at a new time. */
const PROGRAMS = [
  "git",
  "ssh-keygen",
  "openssl",
  "python3",
  "unzip",
  "zip",
  "soffice",
  "pdfinfo",
  "pdftoppm",
  "/opt/pw-browsers/chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];

/** Which of those programs this machine has, by place, size and time of change, whether it runs as root, and whether
 *  Python has oletools. The tests that use any of it count it (`CHECK_HOST` in their package's turbo.json). */
export function hostOf(path: string): string {
  const found = PROGRAMS.map((program) => {
    for (const folder of program.startsWith("/") ? [""] : path.split(delimiter)) {
      try {
        const real = realpathSync(folder === "" ? program : join(folder, program));
        const { size, mtimeMs } = statSync(real);
        return [program, real, size, mtimeMs];
      } catch {
        // Not there: the next folder may have it.
      }
    }
    return [program];
  });
  const oletools = spawnSync("python3", ["-c", "import oletools"], { stdio: "ignore" }).status === 0;
  return digest([found, process.getuid?.() === 0, oletools]);
}

/** The whole environment of Turborepo and its tasks. It is made anew rather than cleaned, so that nothing set on one
 *  machine alone, such as a larger heap in `NODE_OPTIONS`, can let a test pass there and count elsewhere. */
export function environment(root: string, given: Readonly<Record<string, string | undefined>>): Record<string, string> {
  const path = given.PATH ?? "";
  return {
    PATH: path,
    HOME: given.HOME ?? homedir(),
    TMPDIR: given.TMPDIR ?? "/tmp",
    LANG: "C.UTF-8",
    TZ: "UTC",
    CI: "true",
    TURBO_TELEMETRY_DISABLED: "1",
    TURBO_NO_UPDATE_NOTIFIER: "1",
    CHECK_TOOLCHAIN: toolchainOf(root),
    CHECK_HOST: hostOf(path),
  };
}
