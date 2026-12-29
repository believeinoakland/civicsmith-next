// What a package's tests rest on that Turborepo can't see for itself: a file of another package, and a program of the
// machine. Each must be declared in the package's turbo.json, or a change to it would leave a stale pass standing.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import {
  CODE,
  FROM_ROOT,
  leavesOut,
  type Package,
  packagesOf,
  pathsRead,
  restsOn,
  type Task,
  testTasks,
} from "./packages.ts";

const STARTS = /(?<![.\w])(?:spawn|spawnSync|execFile|execFileSync|exec|execSync)\(\s*([^,)\s]+)/g;
export const TESTS = /\.(test|cases)\.ts$/;

/** A text in quotes that ends as a code file's name does, with the sign before it that joins it to another. */
const FILE_NAMES = /(\+\s*)?(?:"([^"\n]*\.ts)"|'([^'\n]*\.ts)'|`([^`]*\.ts)`)/g;

// Whether the text makes a file's name out of values: it holds the end of one that is no whole name.
const makesNames = (written: string): boolean =>
  [...written.matchAll(FILE_NAMES)].some(([, joins, ...texts]) => {
    const text = texts.find((each) => each !== undefined) ?? "";
    return joins !== undefined || text.includes("${") || /^\.(?:(?:test|cases)\.)?ts$/.test(posix.basename(text));
  });

/** The test files of a package that a run of `begun` could reach, by their paths in it: those begun, what they name, and
 *  what the files that all of them share name. */
export function testsRunBy(root: string, { folder, files }: Package, begun: readonly string[]): Set<string> {
  const own = files.map((file) => file.slice(folder.length + 1));
  const tests = own.filter((file) => TESTS.test(file));
  const text = (file: string): string => readFileSync(join(root, folder, file), "utf8").replace(/^\s*\/\/.*$/gm, "");
  const nameOf = (file: string): string => posix.basename(file).replace(TESTS, "");
  const shared = own.filter((file) => file.startsWith("test/") && CODE.test(file) && !TESTS.test(file));
  const namedIn = (from: string): string[] => {
    const written = text(from);
    if (/\b(readdir|glob)(Sync)?\(/.test(written)) return tests;
    const whole = tests.filter((file) => written.includes(posix.basename(file)));
    if (!makesNames(written)) return whole;
    // The values are words beside it, in quotes or not. Where none is a test's name they come from elsewhere: any may be.
    const words = new Set(written.match(/[\w-]+/g));
    const made = tests.filter((file) => file !== from && words.has(nameOf(file)));
    return made.length === 0 ? tests : [...whole, ...made];
  };
  const its = new Set(begun);
  for (const file of shared) for (const other of namedIn(file)) its.add(other);
  // What a case imports of another's file counts for it too.
  for (const file of its) if (own.includes(file)) for (const other of namedIn(file)) its.add(other);
  return its;
}

// What is wrong with what a package's parts count. A part may leave out the tests of the others and nothing else, so
// that a mended test runs its own part alone. A test file is another's only if nothing this part runs could name it:
// not its own test file nor the cases that names, and not what all of them share.
function wrongParts(root: string, each: Package): string[] {
  const { folder, tasks, files, parts } = each;
  const own = files.map((file) => file.slice(folder.length + 1));
  return ["test", ...parts.map((part) => `test:${part}`)].flatMap((name) => {
    const { inputs = [], dependsOn = [] } = tasks[name] ?? {};
    const lines: string[] = [];
    if (name !== "test" && !(inputs.includes("$TURBO_DEFAULT$") && dependsOn.includes("beneath")))
      lines.push(`"${name}" counts too little: "beneath" in its dependsOn and "$TURBO_DEFAULT$" in its inputs`);
    const out = own.filter((file) => leavesOut(each, name, `${folder}/${file}`));
    const its = testsRunBy(
      root,
      each,
      name === "test"
        ? own.filter((file) => /\.test\.ts$/.test(file) && !parts.some((part) => file === `test/${part}.test.ts`))
        : [`test/${name.slice("test:".length)}.test.ts`],
    );
    for (const file of out)
      if (its.has(file) || !(TESTS.test(file) || /^(CLAUDE\.md|README\.md|biome\.json)$/.test(file)))
        lines.push(`"${name}" leaves out ${file}, on which it rests`);
    return lines.map((line) => `${folder}/turbo.json: ${line}`);
  });
}

/** The packages of the checkout at `root` that reach something undeclared, by name, each with one line for each reach,
 *  saying what to write where; with `only`, of the package in that folder alone. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export function undeclaredReaches(root: string, only?: string): Map<string, string[]> {
  const packages = packagesOf(root);
  const byName = new Map(packages.map((each) => [each.manifest.name, each]));
  const covering = (pattern: string, path: string): boolean => {
    const place = pattern.startsWith(FROM_ROOT) ? pattern.slice(FROM_ROOT.length) : "";
    if (path === ".") return place !== "";
    // A folder is covered by a pattern for what is read in it.
    return (
      place === path ||
      place.startsWith(`${path}/`) ||
      (place.endsWith("/**") && `${path}/`.startsWith(place.slice(0, -2)))
    );
  };

  const found = new Map<string, string[]>();
  for (const each of packages) {
    if (only !== undefined && each.folder !== only) continue;
    const lines = wrongParts(root, each);
    const { folder, tasks } = each;
    // A part that leaves out the test file that reads something needn't declare it.
    const lacking = (file: string, declares: (task: Task) => boolean): string =>
      testTasks(each)
        .filter((task) => !leavesOut(each, task, file) && !declares(tasks[task] ?? {}))
        .map((task) => `"${task}"`)
        .join(" and ");
    const below = restsOn(each, byName);
    for (const { file, path } of pathsRead(root, each)) {
      // A package below that it names by path counts by its whole contract (beneath.ts); its tests don't.
      const owner = [...below].find((other) => path.startsWith(`${other.folder}/`));
      if (owner !== undefined && !path.startsWith(`${owner.folder}/test/`)) continue;
      const where = lacking(file, ({ inputs = [] }) => inputs.some((pattern) => covering(pattern, path)));
      if (where !== "")
        lines.push(
          `${file} reads ${path}: name it in the inputs of ${where} in ${folder}/turbo.json, as "${FROM_ROOT}${path}"`,
        );
    }
    for (const file of each.files) {
      if (!CODE.test(file)) continue;
      const text = readFileSync(join(root, file), "utf8");
      // A .mjs or .js beside the code in src/ is a tool a person runs, not a test.
      if (!(/\/(test|container)\//.test(file) || file.endsWith(".ts")) || !/["'](node:)?child_process["']/.test(text))
        continue;
      const starts = [...text.matchAll(STARTS)].some(([, program]) => program !== "process.execPath");
      const where = starts ? lacking(file, ({ env = [] }) => env.includes("CHECK_HOST")) : "";
      if (where !== "")
        lines.push(
          `${file} starts a program of the machine: name "CHECK_HOST" in the env of ${where} in ${folder}/turbo.json`,
        );
    }
    if (lines.length > 0) found.set(each.manifest.name, [...new Set(lines)]);
  }
  return found;
}

/** The tasks that count the programs of the machine (CHECK_HOST), by `package#task`. No two kinds of machine have these
 *  alike, so a pass made on a worker's never counts in `ci`, nor the other way. */
export const restingOnMachine = (root: string): Set<string> =>
  new Set(
    packagesOf(root).flatMap(({ manifest: { name }, tasks }) =>
      Object.entries(tasks).flatMap(([task, its]) => (its?.env?.includes("CHECK_HOST") ? [`${name}#${task}`] : [])),
    ),
  );

/** The packages of the checkout at `root` whose own `test` script would run their tests past the cache. */
export const pastTheCache = (root: string): string[] =>
  packagesOf(root).flatMap(({ manifest: { name, scripts } }) =>
    scripts?.test === undefined || scripts.test.includes("build-cache/src/suite.ts") ? [] : [name],
  );

/** The packages of the checkout at `root` that have a `test` script and no test for it to run. */
export const withoutTests = (root: string): string[] =>
  packagesOf(root).flatMap(({ folder, files, manifest: { name, scripts } }) =>
    scripts?.test === undefined ||
    files.some((file) => file.startsWith(`${folder}/test/`) && /\.test\.[a-z]+$/.test(file))
      ? []
      : [name],
  );

/** The tasks that run the parts of the packages of the checkout at `root`, by the package's name. */
export const partTasks = (root: string): Map<string, string[]> =>
  new Map(packagesOf(root).map(({ manifest, parts }) => [manifest.name, parts.map((part) => `test:${part}`)]));

/** What the packages of the checkout at `root` declare outside themselves, as patterns from the root. */
export function declaredOutside(root: string): string[] {
  const listed = execFileSync("git", ["ls-files", "-z", "-co", "--exclude-standard", "packages", "tools"], {
    cwd: root,
    maxBuffer: 1 << 28,
  });
  const found = listed
    .toString()
    .split("\0")
    .filter((file) => file.endsWith("/turbo.json") && existsSync(join(root, file)))
    .flatMap((file) =>
      Object.values((JSON.parse(readFileSync(join(root, file), "utf8")).tasks ?? {}) as Record<string, Task>),
    )
    .flatMap(({ inputs = [] }) => inputs)
    .flatMap((input) => (input.startsWith(FROM_ROOT) ? [input.slice(FROM_ROOT.length)] : []));
  return [...new Set(found)];
}
