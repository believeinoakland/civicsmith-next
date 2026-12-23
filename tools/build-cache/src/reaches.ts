// What a package's tests rest on that Turborepo can't see for itself: a file of another package, and a program of the
// machine. Each must be declared in the package's turbo.json, or a change to it would leave a stale pass standing.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";

type Manifest = {
  readonly name: string;
  readonly scripts?: { readonly test?: string };
  readonly dependencies?: Record<string, string>;
  readonly devDependencies?: Record<string, string>;
};
type Task = { readonly inputs?: readonly string[]; readonly env?: readonly string[] };
type Tasks = { readonly test?: Task; readonly code?: Task };
type Package = {
  readonly folder: string;
  readonly manifest: Manifest;
  readonly tasks: Tasks;
  readonly files: string[];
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
    return [{ folder, manifest: read("package.json"), tasks, files }];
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
    const lines: string[] = [];
    const { folder, tasks } = each;
    const needed = (file: string): ("test" | "code")[] =>
      /^(test|container)\//.test(file.slice(folder.length + 1)) ? ["test"] : ["test", "code"];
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
