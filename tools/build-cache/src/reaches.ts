// What a package's tests rest on that Turborepo can't see for itself: a file of another package, and a program of the
// machine. Each must be declared in the package's turbo.json, or a change to it would leave a stale pass standing.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, matchesGlob, posix } from "node:path";
import { partsOf } from "./parts.ts";

type Manifest = {
  readonly name: string;
  readonly scripts?: { readonly test?: string };
  readonly dependencies?: Record<string, string>;
  readonly devDependencies?: Record<string, string>;
};
type Task = {
  readonly inputs?: readonly string[];
  readonly env?: readonly string[];
  readonly dependsOn?: readonly string[];
};
type Tasks = Readonly<Record<string, Task | undefined>>;
type Package = {
  readonly folder: string;
  readonly manifest: Manifest;
  readonly tasks: Tasks;
  readonly files: string[];
  /** The parts its tests are run in, beside the task `test` (parts.ts). */
  readonly parts: readonly string[];
};

const ROOT = "$TURBO_ROOT$/";
const CODE = /\.(ts|mts|mjs|js)$/;
/** A relative path upward in quotes, and whether it is made a URL there. */
const UPWARD = /(new URL\(\s*)?["'`]((?:\.\/)*(?:\.\.\/)+)([^"'`$\s]*)/g;
/** A path made of the file's own folder and what follows it in quotes. */
const JOINED =
  /\b(?:join|resolve)\(\s*(?:import\.meta\.dirname|__dirname|dirname\(\s*fileURLToPath\(\s*import\.meta\.url\s*\)\s*\))((?:\s*,\s*(?:"[^"]*"|'[^']*'|`[^`]*`))+)/g;
const STARTS = /(?<![.\w])(?:spawn|spawnSync|execFile|execFileSync|exec|execSync)\(\s*([^,)\s]+)/g;
/** The path that quoted parts make together, as far as it is known: up to the first value put into one. */
function joined(parts: string): string {
  const known: string[] = [];
  for (const [literal] of parts.matchAll(/"[^"]*"|'[^']*'|`[^`]*`/g)) {
    const text = literal.slice(1, -1);
    known.push(text.replace(/\$\{.*$/s, ""));
    if (text.includes("${")) break;
  }
  return posix.join(...known);
}
/** This tool's own code reads the whole checkout, but its tests run none of that part. */
const OWN = "tools/build-cache";

/** Reads the packages of the checkout at `root`, with their files as Git lists them. */
function packagesOf(root: string): Package[] {
  const listed = execFileSync("git", ["ls-files", "-z", "-co", "--exclude-standard", "packages", "tools"], {
    cwd: root,
    maxBuffer: 1 << 28,
  });
  const byFolder = new Map<string, string[]>();
  for (const file of listed.toString().split("\0")) {
    const folder = file.match(/^(?:packages\/[^/]+\/[^/]+|tools\/[^/]+)(?=\/)/)?.[0];
    if (folder === undefined || !existsSync(join(root, file))) continue;
    byFolder.set(folder, [...(byFolder.get(folder) ?? []), file]);
  }
  return [...byFolder].flatMap(([folder, files]) => {
    if (folder === OWN || !files.includes(`${folder}/package.json`)) return [];
    const read = (name: string) => JSON.parse(readFileSync(join(root, folder, name), "utf8"));
    // The canon's tool has its own tests, which Turborepo doesn't run.
    if (!read("package.json").name?.startsWith("@civicsmith/")) return [];
    const tasks: Tasks = files.includes(`${folder}/turbo.json`) ? (read("turbo.json").tasks ?? {}) : {};
    return [{ folder, manifest: read("package.json"), tasks, files, parts: partsOf(join(root, folder)) }];
  });
}

const TESTS = /\.(test|cases)\.ts$/;

/** A text in quotes that ends as a code file's name does, with the sign before it that joins it to another. */
const FILE_NAMES = /(\+\s*)?(?:"([^"\n]*\.ts)"|'([^'\n]*\.ts)'|`([^`]*\.ts)`)/g;

// Whether the text makes a file's name out of values: it holds the end of one that is no whole name.
const makesNames = (written: string): boolean =>
  [...written.matchAll(FILE_NAMES)].some(([, joins, ...texts]) => {
    const text = texts.find((each) => each !== undefined) ?? "";
    return joins !== undefined || text.includes("${") || /^\.(?:(?:test|cases)\.)?ts$/.test(posix.basename(text));
  });

// What is wrong with what a package's parts count. A part may leave out the tests of the others and nothing else, so
// that a mended test runs its own part alone. A test file is another's only if nothing this part runs could name it:
// not its own test file nor the cases that names, and not what all of them share.
function wrongParts(root: string, { folder, tasks, files, parts }: Package): string[] {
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
  // Turborepo takes a pattern from the package's folder or from the root, and one for a folder as all that is in it.
  const matches = (file: string, pattern: string): boolean => {
    const place = pattern.startsWith(ROOT) ? pattern.slice(ROOT.length) : posix.join(folder, pattern);
    return [place, posix.join(place, "**")].some((each) => matchesGlob(`${folder}/${file}`, each));
  };
  return ["test", ...parts.map((part) => `test:${part}`)].flatMap((name) => {
    const { inputs = [], dependsOn = [] } = tasks[name] ?? {};
    const lines: string[] = [];
    if (name !== "test" && !(inputs.includes("$TURBO_DEFAULT$") && dependsOn.includes("^code")))
      lines.push(`"${name}" counts too little: "^code" in its dependsOn and "$TURBO_DEFAULT$" in its inputs`);
    const left = inputs.flatMap((input) => (input.startsWith("!") ? [input.slice(1)] : []));
    const out = own.filter((file) => left.some((pattern) => matches(file, pattern)));
    const its = new Set(
      name === "test"
        ? own.filter((file) => /\.test\.ts$/.test(file) && !parts.some((part) => file === `test/${part}.test.ts`))
        : [`test/${name.slice("test:".length)}.test.ts`],
    );
    for (const file of shared) for (const other of namedIn(file)) its.add(other);
    // What a case imports of another's file counts for it too.
    for (const file of its) if (own.includes(file)) for (const other of namedIn(file)) its.add(other);
    for (const file of out)
      if (its.has(file) || !(TESTS.test(file) || /^(CLAUDE\.md|README\.md|biome\.json)$/.test(file)))
        lines.push(`"${name}" leaves out ${file}, on which it rests`);
    return lines.map((line) => `${folder}/turbo.json: ${line}`);
  });
}

/** The packages of the checkout at `root` that reach something undeclared, by name, each with one line for each reach,
 *  saying what to write where. A reach from its tests or its image is its own; one from the rest of its code is also that of every
 *  package above it, which counts it through the task `code`. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export function undeclaredReaches(root: string): Map<string, string[]> {
  const packages = packagesOf(root);
  const byName = new Map(packages.map((each) => [each.manifest.name, each]));
  const restsOn = (of: Package): Set<Package> => {
    const all = new Set<Package>();
    const visit = (each: Package) => {
      for (const name of Object.keys({ ...each.manifest.dependencies, ...each.manifest.devDependencies })) {
        const next = byName.get(name);
        if (next !== undefined && !all.has(next)) {
          all.add(next);
          visit(next);
        }
      }
    };
    visit(of);
    return all;
  };
  const covering = (pattern: string, path: string): boolean => {
    const place = pattern.startsWith(ROOT) ? pattern.slice(ROOT.length) : "";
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
    const lines = wrongParts(root, each);
    const { folder, tasks } = each;
    const tests = ["test", ...each.parts.map((part) => `test:${part}`)];
    const needed = (file: string): string[] =>
      /^(test|container)\//.test(file.slice(folder.length + 1)) ? tests : [...tests, "code"];
    const lacking = (file: string, declares: (task: Task) => boolean): string =>
      needed(file)
        .filter((task) => !declares(tasks[task] ?? {}))
        .map((task) => `"${task}"`)
        .join(" and ");
    let below: Set<Package> | null = null;
    const read = (file: string, path: string): void => {
      // Turborepo already counts all of a package below but its tests.
      below ??= restsOn(each);
      const owner = [...below].find((other) => path.startsWith(`${other.folder}/`));
      if (owner !== undefined && !path.startsWith(`${owner.folder}/test/`)) return;
      const where = lacking(file, ({ inputs = [] }) => inputs.some((pattern) => covering(pattern, path)));
      if (where !== "")
        lines.push(
          `${file} reads ${path}: name it in the inputs of ${where} in ${folder}/turbo.json, as "${ROOT}${path}"`,
        );
    };

    for (const file of each.files) {
      if (posix.basename(file) === "Dockerfile") {
        // Some tests lay an image out as its Dockerfile's COPY lines say, from the folder that holds the tiers.
        for (const [, sources = ""] of readFileSync(join(root, file), "utf8").matchAll(/^COPY (?!--from)(.+) \S+$/gm))
          for (const source of sources.split(" ").filter((name) => /^[a-z]+\/[a-z-]+\//.test(name))) {
            const path = `packages/${source}`;
            if (existsSync(join(root, path)) && !path.startsWith(`${folder}/`)) read(file, path);
          }
        continue;
      }
      if (!CODE.test(file)) continue;
      const text = readFileSync(join(root, file), "utf8");
      const paths = [
        // Much that looks like a path isn't one: a bare folder is read only where the text makes a path of it.
        ...[...text.matchAll(UPWARD)].map(([, url, up = "", rest = ""]) => ({
          to: `${up}${rest}`,
          sure: url !== undefined || !/^\.*$/.test(rest),
        })),
        ...[...text.matchAll(JOINED)].map(([, parts = ""]) => ({ to: joined(parts), sure: true })),
      ];
      for (const { to, sure } of paths) {
        const path = posix.join(dirname(file), to).replace(/\/$/, "");
        const leaves = sure && existsSync(join(root, path)) && path !== folder && !path.startsWith(`${folder}/`);
        // The folder of the tiers itself is what the Dockerfile's lines are read against.
        const tiers = path === "packages" && each.files.includes(`${folder}/container/Dockerfile`);
        if (leaves && !tiers) read(file, path);
      }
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
    .flatMap((input) => (input.startsWith(ROOT) ? [input.slice(ROOT.length)] : []));
  return [...new Set(found)];
}
