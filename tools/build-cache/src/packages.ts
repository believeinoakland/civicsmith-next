// The packages of a checkout, as Git lists their files, with what each uses and which files outside itself it names.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, matchesGlob, posix } from "node:path";
import { partsOf } from "./parts.ts";

type Manifest = {
  readonly name: string;
  readonly scripts?: { readonly test?: string; readonly walk?: string };
  readonly dependencies?: Record<string, string>;
  readonly devDependencies?: Record<string, string>;
};
export type Task = {
  readonly inputs?: readonly string[];
  readonly env?: readonly string[];
  readonly dependsOn?: readonly string[];
};
type Tasks = Readonly<Record<string, Task | undefined>>;
export type Package = {
  readonly folder: string;
  readonly manifest: Manifest;
  readonly tasks: Tasks;
  readonly files: string[];
  /** The parts its tests are run in, beside the task `test` (parts.ts). */
  readonly parts: readonly string[];
  readonly hasContract: boolean;
};

export const digest = (value: string | Uint8Array): string =>
  createHash("sha256").update(value).digest("hex").slice(0, 16);

/** How a turbo.json writes a path from the root. */
export const FROM_ROOT = "$TURBO_ROOT$/";
export const CODE = /\.(ts|mts|mjs|js)$/;
/** A relative path upward in quotes, and whether it is made a URL there. */
const UPWARD = /(new URL\(\s*)?["'`]((?:\.\/)*(?:\.\.\/)+)([^"'`$\s]*)/g;
/** A path made of the file's own folder and what follows it in quotes. */
const JOINED =
  /\b(?:join|resolve)\(\s*(?:import\.meta\.dirname|__dirname|dirname\(\s*fileURLToPath\(\s*import\.meta\.url\s*\)\s*\))((?:\s*,\s*(?:"[^"]*"|'[^']*'|`[^`]*`))+)/g;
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
export function packagesOf(root: string): Package[] {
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
    const hasContract = files.includes(`${folder}/contract.ts`);
    return [{ folder, manifest: read("package.json"), tasks, files, parts: partsOf(join(root, folder)), hasContract }];
  });
}

/** The tasks that run a package's tests: `test` and its parts, or the walk of the whole program. */
export const testTasks = ({ manifest: { scripts = {} }, parts }: Package): string[] => [
  ...("test" in scripts || !("walk" in scripts) ? ["test", ...parts.map((part) => `test:${part}`)] : []),
  ...("walk" in scripts ? ["walk"] : []),
];

/** Whether the task leaves a file of its package out of what it counts. Turborepo takes a pattern from the package's
 *  folder or from the root, and one for a folder as all that is in it. */
export const leavesOut = ({ folder, tasks }: Package, task: string, file: string): boolean =>
  (tasks[task]?.inputs ?? []).some((input) => {
    if (!input.startsWith("!")) return false;
    const pattern = input.slice(1);
    const place = pattern.startsWith(FROM_ROOT) ? pattern.slice(FROM_ROOT.length) : posix.join(folder, pattern);
    return [place, posix.join(place, "**")].some((each) => matchesGlob(file, each));
  });

/** The packages that `of` names in its package.json, those of its tests too. */
export const usedBy = (of: Package, byName: ReadonlyMap<string, Package>): Package[] =>
  Object.keys({ ...of.manifest.dependencies, ...of.manifest.devDependencies }).flatMap(
    (name) => byName.get(name) ?? [],
  );

/** Every package beneath `of`, directly or not. */
export function restsOn(of: Package, byName: ReadonlyMap<string, Package>): Set<Package> {
  const all = new Set<Package>();
  const visit = (each: Package) => {
    for (const next of usedBy(each, byName))
      if (!all.has(next)) {
        all.add(next);
        visit(next);
      }
  };
  visit(of);
  return all;
}

/** The files and folders outside itself that a package's code names, each with the file that names it, from the root. */
export function pathsRead(
  root: string,
  { folder, files }: Package,
): { readonly file: string; readonly path: string }[] {
  return files.flatMap((file) => {
    if (posix.basename(file) === "Dockerfile")
      // Some tests lay an image out as its Dockerfile's COPY lines say, from the folder that holds the tiers.
      return [...readFileSync(join(root, file), "utf8").matchAll(/^COPY (?!--from)(.+) \S+$/gm)]
        .flatMap(([, sources = ""]) => sources.split(" ").filter((name) => /^[a-z]+\/[a-z-]+\//.test(name)))
        .map((source) => ({ file, path: `packages/${source}` }))
        .filter(({ path }) => existsSync(join(root, path)) && !path.startsWith(`${folder}/`));
    if (!CODE.test(file)) return [];
    const text = readFileSync(join(root, file), "utf8");
    const paths = [
      // Much that looks like a path isn't one: a bare folder is read only where the text makes a path of it.
      ...[...text.matchAll(UPWARD)].map(([, url, up = "", rest = ""]) => ({
        to: `${up}${rest}`,
        sure: url !== undefined || !/^\.*$/.test(rest),
      })),
      ...[...text.matchAll(JOINED)].map(([, parts = ""]) => ({ to: joined(parts), sure: true })),
    ];
    return paths.flatMap(({ to, sure }) => {
      const path = posix.join(dirname(file), to).replace(/\/$/, "");
      const leaves = sure && existsSync(join(root, path)) && path !== folder && !path.startsWith(`${folder}/`);
      // The folder of the tiers itself is what the Dockerfile's lines are read against.
      const tiers = path === "packages" && files.includes(`${folder}/container/Dockerfile`);
      return leaves && !tiers ? [{ file, path }] : [];
    });
  });
}
