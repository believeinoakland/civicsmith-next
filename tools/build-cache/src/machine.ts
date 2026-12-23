// What a task's result rests on beside the repository's files, and the environment every task gets, the same everywhere.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, join } from "node:path";

const digest = (value: unknown): string =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16);

/** What every test is told beside the machine's own folders. */
const SAME_EVERYWHERE = { LANG: "C.UTF-8", TZ: "UTC", CI: "true" };
/** The passes kept before SAME_EVERYWHERE counted were made under exactly what this is the digest of, so while it is
 *  unchanged a hash doesn't mention it, and those passes stand. */
const FIRST_COUNTED = "ee799cb84ff67f0f";

/** The settings of the whole repository that Turborepo doesn't count, by what `read` gives for a file of the root:
 *  tsconfig.json but for its list of packages, pnpm's own settings but for the folders of the packages and what the
 *  lockfile holds too. Empty settings of pnpm's add nothing. */
export function settingsOf(read: (path: string) => string | null): string {
  const { references: _, ...compiler } = JSON.parse(read("tsconfig.json") ?? "{}") as { references?: unknown };
  const pnpm = (read("pnpm-workspace.yaml") ?? "")
    .replace(/^\s*(#.*)?\n/gm, "")
    .replace(/^(packages|patchedDependencies|overrides|catalogs?):.*\n?(?:[ \t-].*\n?)*/gm, "");
  const npmrc = read(".npmrc") ?? "";
  return [digest(compiler), ...(`${pnpm}${npmrc}`.trim() === "" ? [] : [digest([pnpm, npmrc])])].join("-");
}

/** Reads a file of the checkout at `root` by its path from there. */
export const readIn =
  (root: string) =>
  (path: string): string | null =>
    existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : null;

/** Node, the platform, the repository's settings, and what every test is told. Turborepo adds the lockfile,
 *  tsconfig.base.json and its own version (turbo.json). A pass counts only between machines where this is the same. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export function toolchainOf(root: string, told: Readonly<Record<string, string>> = SAME_EVERYWHERE): string {
  const same = digest(told);
  const parts = [process.version, process.platform, process.arch, settingsOf(readIn(root))];
  return [...parts, ...(same === FIRST_COUNTED ? [] : [same])].join("-");
}

/** Whether what `toolchainOf` counts may differ between the checkout and its commit `base`, so that every test is to
 *  be looked up and not only those of the packages that changed. */
export function settingsChanged(root: string, base: string): boolean {
  const inBase = (path: string): string | null => {
    const { status, stdout } = spawnSync("git", ["show", `${base}:${path}`], { cwd: root, encoding: "utf8" });
    return status === 0 ? stdout : null;
  };
  const here = readIn(root);
  const SELF = "tools/build-cache/src/machine.ts";
  return inBase(SELF) !== here(SELF) || settingsOf(inBase) !== settingsOf(here);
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
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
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
    ...SAME_EVERYWHERE,
    TURBO_TELEMETRY_DISABLED: "1",
    TURBO_NO_UPDATE_NOTIFIER: "1",
    CHECK_TOOLCHAIN: toolchainOf(root),
    CHECK_HOST: hostOf(path),
  };
}
