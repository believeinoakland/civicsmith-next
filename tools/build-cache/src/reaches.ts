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
type Package = { readonly folder: string; readonly manifest: Manifest; readonly task: Task; readonly files: string[] };

const ROOT = "$TURBO_ROOT$/";
const CODE = /\.(ts|mts|mjs|js)$/;
/** A relative path upward in quotes, and whether it is made a URL there. */
const UPWARD = /(new URL\(\s*)?["'`]((?:\.\.\/)+)([^"'`$\s]*)/g;
const STARTS = /(?<![.\w])(?:spawn|spawnSync|execFile|execFileSync|exec|execSync)\(\s*([^,)\s]+)/g;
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
    const task = files.includes(`${folder}/turbo.json`) ? (read("turbo.json").tasks?.test ?? {}) : {};
    return [{ folder, manifest: read("package.json"), task, files }];
  });
}

/** The packages of the checkout at `root` that reach something undeclared, by name, each with one line for each reach,
 *  saying what to write where. */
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
    const { folder, task } = each;
    let below: Set<Package> | null = null;
    // Turborepo already counts all of a package below but its tests.
    const counted = (path: string): boolean => {
      below ??= restsOn(each);
      const owner = [...below].find((other) => path.startsWith(`${other.folder}/`));
      if (owner !== undefined && !path.startsWith(`${owner.folder}/test/`)) return true;
      return (task.inputs ?? []).some((pattern) => covering(pattern, path));
    };
    const undeclared = (file: string, path: string) =>
      lines.push(`${file} reads ${path}: name it in the inputs of "test" in ${folder}/turbo.json, as "${ROOT}${path}"`);

    for (const file of each.files) {
      if (posix.basename(file) === "Dockerfile") {
        // Some tests lay an image out as its Dockerfile's COPY lines say, from the folder that holds the tiers.
        for (const [, sources = ""] of readFileSync(join(root, file), "utf8").matchAll(/^COPY (?!--from)(.+) \S+$/gm))
          for (const source of sources.split(" ").filter((name) => /^[a-z]+\/[a-z-]+\//.test(name))) {
            const path = `packages/${source}`;
            if (existsSync(join(root, path)) && !path.startsWith(`${folder}/`) && !counted(path))
              undeclared(file, path);
          }
        continue;
      }
      if (!CODE.test(file)) continue;
      const text = readFileSync(join(root, file), "utf8");
      for (const [, url, up = "", rest = ""] of text.matchAll(UPWARD)) {
        const path = posix.join(dirname(file), up, rest).replace(/\/$/, "");
        // Much that looks like a path isn't one: only what is there can be read, and a bare folder only by its URL.
        const there = existsSync(join(root, path)) && (!/^\.*$/.test(rest) || url !== undefined);
        const leaves = there && path !== folder && !path.startsWith(`${folder}/`);
        // The folder of the tiers itself is what the Dockerfile's lines are read against.
        const tiers = path === "packages" && rest === "" && each.files.includes(`${folder}/container/Dockerfile`);
        if (leaves && !tiers && !counted(path)) undeclared(file, path);
      }
      if (!/\/(test|container)\//.test(file) || !text.includes("node:child_process")) continue;
      const starts = [...text.matchAll(STARTS)].some(([, program]) => program !== "process.execPath");
      if (starts && !(task.env ?? []).includes("CHECK_HOST"))
        lines.push(
          `${file} starts a program of the machine: name "CHECK_HOST" in the env of "test" in ${folder}/turbo.json`,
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
