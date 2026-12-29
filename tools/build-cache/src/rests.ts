// What one test file, or one check program with its arguments, rests on: enough to say whether it has to run again
// (single.ts). A package's test file rests on what the package's tests do (README), but for the test files it doesn't
// name. Any other program rests on its own code and all that names, followed to the end.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, isAbsolute, join, matchesGlob, relative, resolve } from "node:path";
import type ts from "typescript-parser";
import { beneathOf, LIST } from "./beneath.ts";
import { Lockfile } from "./lockfile.ts";
import { hostOf, toolchainOf } from "./machine.ts";
import { CODE, digest, FROM_ROOT, type Package, packagesOf, testTasks } from "./packages.ts";
import { TESTS, testsRunBy } from "./reaches.ts";

const { compiler, parse } = (await import(new URL("../../canon/cli/extract.mjs", import.meta.url).href)) as {
  compiler: () => typeof ts;
  parse: (text: string, path: string) => ts.SourceFile;
};

export type Rests = {
  readonly hash: string;
  /** The files that count, with the time each last changed: a pass made while one of them did is not kept. */
  readonly times: string;
  readonly files: readonly string[];
  /** Of a package's test file: the hash of all that every test file of the package rests on, but for the tests. */
  readonly common?: string;
};
/** What counts of a file that is followed, by its path from the root: its text, or less of it, or null for nothing. */
export type Counted = (file: string, text: string) => string | null;

const isFile = (path: string): boolean => statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;
const isFolder = (path: string): boolean => statSync(path, { throwIfNoEntry: false })?.isDirectory() ?? false;
const isIn = (folder: string, path: string): boolean => !/^\.\.(\/|$)/.test(relative(folder, path));

const listed = (root: string, ...places: string[]): string[] =>
  execFileSync("git", ["ls-files", "-z", "-co", "--exclude-standard", "--", ...places], {
    cwd: root,
    maxBuffer: 1 << 28,
  })
    .toString()
    .split("\0")
    .filter((file) => file !== "" && isFile(join(root, file)));

/** Every file in a folder: in the repository those Git doesn't ignore, elsewhere all, links followed. */
function filesIn(root: string, folder: string): string[] {
  if (isIn(root, folder)) return listed(root, relative(root, folder) || ".").map((file) => join(root, file));
  return readdirSync(folder)
    .filter((name) => name !== ".git" && name !== "node_modules")
    .map((name) => join(folder, name))
    .flatMap((path) => (isFolder(path) ? filesIn(root, path) : isFile(path) ? [path] : []));
}

/** The files and folders that a file of code names: by an import, by a path in quotes from its own folder or its
 *  package's, or by one put together from its own place and quotes. What it takes for its types alone isn't among them.
 *  With them the file's text without its comments, but for the few that stand before a sign. */
function namedIn(file: string, text: string, own: string, packages: ReadonlyMap<string, Package>, root: string) {
  const t = compiler();
  const imported = new Set<string>();
  const named = new Set<string>();
  /** The constants that hold a path, by name. */
  const paths = new Map<string, string>();
  const pathOf = (node: ts.Node | undefined): string | null => {
    if (node === undefined) return null;
    if (t.isIdentifier(node)) return node.text === "__dirname" ? dirname(file) : (paths.get(node.text) ?? null);
    if (t.isPropertyAccessExpression(node)) {
      if (!t.isMetaProperty(node.expression))
        return /^(pathname|href)$/.test(node.name.text) ? pathOf(node.expression) : null;
      return node.name.text === "dirname" ? dirname(file) : /^(url|filename)$/.test(node.name.text) ? file : null;
    }
    if (!(t.isCallExpression(node) || t.isNewExpression(node))) return null;
    const [first, ...rest] = node.arguments ?? [];
    const name = node.expression.getText().replace(/^path\./, "");
    if (name === "URL") {
      const base = pathOf(rest[0]);
      return base === null || first === undefined || !t.isStringLiteralLike(first)
        ? null
        : resolve(dirname(base), first.text);
    }
    const from = pathOf(first);
    if (from === null) return null;
    if (name === "dirname") return dirname(from);
    if (/^(fileURLToPath|realpathSync)$/.test(name)) return from;
    if (!/^(join|resolve)$/.test(name)) return null;
    const words = rest.flatMap((each) => (t.isStringLiteralLike(each) ? [each.text] : []));
    return words.length === rest.length ? resolve(from, ...words) : null;
  };
  const ofPackage = (said: string): string | null => {
    const [, name = "", sub = ""] = said.match(/^(@civicsmith\/[^/]+)(\/.+)?$/) ?? [];
    const folder = packages.get(name)?.folder;
    if (folder === undefined) return null;
    const { exports: given = {} } = JSON.parse(readFileSync(join(root, folder, "package.json"), "utf8")) as {
      exports?: Record<string, string>;
    };
    const place = given[`.${sub}`] ?? given["./*"]?.replace("*", sub.slice(1));
    return place === undefined ? null : join(root, folder, place);
  };
  const source = parse(text, file);
  let [uncommented, read] = ["", 0];
  const visit = (node: ts.Node): void => {
    const [before, start] = [node.getFullStart(), node.getStart(source)];
    if (before >= read && text.slice(before, start).includes("/")) {
      uncommented += `${text.slice(read, before)}\n`;
      read = start;
    }
    if (t.isImportTypeNode(node)) return;
    if (t.isImportDeclaration(node) && node.importClause?.isTypeOnly) return;
    if (t.isExportDeclaration(node) && node.isTypeOnly) return;
    if (t.isVariableDeclaration(node) && t.isIdentifier(node.name)) {
      const path = pathOf(node.initializer);
      if (path !== null) paths.set(node.name.text, path);
    }
    if (t.isCallExpression(node) || t.isNewExpression(node)) {
      const path = pathOf(node);
      if (path !== null && existsSync(path) && !isIn(path, file)) named.add(path);
    }
    if (t.isStringLiteralLike(node) && /^[\w@./-]+$/.test(node.text)) {
      const isImport = t.isImportDeclaration(node.parent) || t.isExportDeclaration(node.parent);
      const other = ofPackage(node.text);
      if (other !== null) imported.add(other);
      else
        for (const path of [resolve(dirname(file), node.text), resolve(own, node.text)])
          if (isFile(path)) (isImport ? imported : named).add(path);
    }
    t.forEachChild(node, visit);
  };
  visit(source);
  return { imported, named, uncommented: uncommented + text.slice(read) };
}

/** The parts of a check program that has them: the names in its own list `PARTS`, asked for by `--part=<number>`. */
export function partsIn(text: string): readonly string[] {
  const [, names = ""] = text.match(/^const PARTS = \[([\w\s,]+)\];$/m) ?? [];
  return names.split(",").flatMap((name) => name.trim() || []);
}

/** Such a program's text without the functions of its other parts, as far as nothing that is left names them. */
function onlyPart(text: string, part: string): string {
  const parts = partsIn(text);
  const statements = parse(text, "program.ts").statements.map((each) => each.getText());
  const nameOf = (said: string): string => said.match(/^(?:async )?function (\w+)\(/)?.[1] ?? "";
  const kept = statements.filter(
    (said) => !/^const PARTS\b/.test(said) && !(parts.includes(nameOf(said)) && nameOf(said) !== part),
  );
  const left = statements.filter((said) => parts.includes(nameOf(said)) && nameOf(said) !== part);
  for (let at = 0; at < kept.length; at++)
    kept.push(
      ...left.filter((said) => !kept.includes(said) && new RegExp(`\\b${nameOf(said)}\\b`).test(kept[at] ?? "")),
    );
  return kept.join("\n");
}

/** What the lists of other packages (beneath.ts) were when single files began to be kept, by their folders. A package that
 *  declares the whole of such a folder counts its list in its suite; its files' hashes don't mention one that is as it
 *  was, and the passes kept until then stand. */
const LISTS_COUNTED: Readonly<Record<string, string>> = { "tools/world": "f70eb0732f2550a6" };

/** The files that a package's test file rests on in the package and by what it declares, and the lines that say the rest. */
function inPackage(root: string, own: Package, file: string, { packages, beneath, declared }: Known) {
  const { folder, files, tasks } = own;
  const within = (path: string): string => path.slice(folder.length + 1);
  const its = testsRunBy(root, own, [relative(join(root, folder), file)]);
  const counts = files.filter(
    (path) =>
      !/^(CLAUDE\.md|README\.md|biome\.json)$/.test(within(path)) && (!TESTS.test(path) || its.has(within(path))),
  );
  const places = testTasks(own)
    .flatMap((task) => tasks[task]?.inputs ?? [])
    .flatMap((input) => (input.startsWith(FROM_ROOT) ? [input.slice(FROM_ROOT.length)] : []));
  const outside = declared([...new Set(places)]);
  const lists = packages.flatMap((other) => {
    // Turborepo's patterns take in names that begin with a dot, and Node's don't.
    const place = `${other.folder}/${LIST.replace(/^\./, "")}`;
    const isDeclared = places.some((each) => place.startsWith(`${each}/`) || matchesGlob(place, each));
    const list = isDeclared && other.folder !== folder ? digest(beneath(other.folder)) : undefined;
    return list === undefined || list === LISTS_COUNTED[other.folder] ? [] : [`${list} what ${other.folder} rests on`];
  });
  const shared = ["tsconfig.base.json", ".node-version"].filter((path) => existsSync(join(root, path)));
  const isToldHost = testTasks(own).some((task) => tasks[task]?.env?.includes("CHECK_HOST"));
  return {
    files: [...counts, ...outside, ...shared].map((path) => join(root, path)),
    lines: [beneath(folder), ...lists],
    isToldHost,
  };
}

/** The package whose test file this is, if it is one's. */
export const packageOf = (
  root: string,
  file: string,
  packages: readonly Package[] = packagesOf(root),
): Package | undefined => packages.find(({ folder }) => isIn(join(root, folder, "test"), file) && TESTS.test(file));

/** How a package's tests are run: what counts for each whole suite, by turbo.json, and isn't among what a file of it
 *  counts otherwise. */
const COUNTED_BY_ITSELF = [".node-version", "tsconfig.base.json"];
/** The passes of single files kept before this counted were made while it was exactly what this is the digest of. While it
 *  is unchanged a hash doesn't mention it, and those passes stand. */
const RUNNER_COUNTED = "62d2865bf13897cb";
export function runnerOf(root: string): string {
  const read = (path: string) =>
    JSON.parse(existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : "{}");
  const { cacheMaxSize: _, $schema: __, tasks = {}, globalDependencies = [], ...settings } = read("turbo.json");
  const patterns: string[] = globalDependencies.filter((each: string) => !COUNTED_BY_ITSELF.includes(each));
  const files = patterns.flatMap((each) =>
    isFile(join(root, each)) ? [each] : listed(root).filter((file) => matchesGlob(file, each)),
  );
  const texts = files.map((file) => [file, digest(readFileSync(join(root, file)))]);
  return digest(
    JSON.stringify([settings, globalDependencies, tasks.beneath, tasks.test, texts, read("package.json").engines]),
  );
}

/** What many of a checkout's programs rest on, read once for all of them while its code stands still. */
export type Known = {
  readonly packages: readonly Package[];
  readonly lockfile: Lockfile;
  readonly beneath: (folder: string) => string;
  /** The files of the checkout that a package's patterns from the root name. */
  readonly declared: (places: readonly string[]) => readonly string[];
  readonly toolchain: string;
  readonly host: () => string;
  /** How a package's tests are run, or nothing while that is as it was. */
  readonly runner: readonly string[];
};
export function knownOf(root: string, beneath?: ReadonlyMap<string, string>): Known {
  let host: string | undefined;
  let all: readonly string[] | undefined;
  const lists = new Map(beneath);
  const named = new Map<string, readonly string[]>();
  const runner = runnerOf(root);
  return {
    packages: packagesOf(root),
    lockfile: new Lockfile(root),
    beneath: (folder) => {
      if (!lists.has(folder)) lists.set(folder, beneathOf(root, false, folder).get(folder) ?? "");
      return lists.get(folder) ?? "";
    },
    declared: (places) => {
      const key = places.join("\n");
      all ??= places.length === 0 ? undefined : listed(root);
      const found =
        named.get(key) ??
        (all ?? []).filter((path) => places.some((place) => path.startsWith(`${place}/`) || matchesGlob(path, place)));
      named.set(key, found);
      return found;
    },
    toolchain: toolchainOf(root),
    runner: runner === RUNNER_COUNTED ? [] : [`${runner} how a package's tests are run`],
    host: () => (host ??= hostOf(process.env.PATH ?? "")),
  };
}

/** What a program rests on, run from `root` with these arguments. An argument that names a file or a folder counts by
 *  what is in it, wherever it stands. `counted` says what counts of a file of code. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export function restsOf(
  root: string,
  program: string,
  args: readonly string[] = [],
  counted: Counted = (_, text) => text,
  known: Known = knownOf(root),
): Rests {
  const { packages, lockfile } = known;
  const byName = new Map(packages.map((each) => [each.manifest.name, each]));
  const told: string[] = [];
  const given: string[] = [];
  /** Where a file that stands outside the repository is told from. */
  const places = [root];
  for (const arg of args) {
    const [, option = "", value = ""] = arg.match(/^(--[\w-]+=)?(.*)$/s) ?? [];
    const path = isAbsolute(value) ? value : resolve(root, value);
    if (!value.includes("/") || !existsSync(path)) given.push(arg);
    else {
      const its = isFolder(path) ? filesIn(root, path) : [path];
      told.push(...its);
      const place = isFolder(path) ? path : dirname(path);
      if (!isIn(root, path)) places.push(place);
      given.push(`${option}${isIn(root, path) ? relative(root, path) : basename(path)}`);
    }
  }
  const label = (path: string): string => {
    const place = places.find((each) => isIn(each, path));
    return place === undefined ? path : relative(place, path);
  };
  const lines: string[] = [];
  const files = new Set<string>();
  const count = (path: string, text: string | Uint8Array): void => {
    files.add(path);
    lines.push(`${digest(text)} ${label(path)}`);
  };
  const own = packageOf(root, program, packages);
  let isToldHost = true;
  const folders = new Set<string>(["."]);
  if (own !== undefined) {
    const its = inPackage(root, own, program, known);
    for (const path of new Set([...its.files, ...told])) {
      count(path, readFileSync(path));
      // Turborepo counts whether a file can be run.
      if ((statSync(path).mode & 0o111) !== 0) lines.push(`can be run: ${label(path)}`);
    }
    lines.push(...its.lines, ...known.runner);
    folders.add(own.folder);
    isToldHost = its.isToldHost;
  } else {
    const part = args.find((arg) => arg.startsWith("--part="))?.slice("--part=".length);
    /** What counts of a file, or null. */
    const textOf = (path: string): string | Uint8Array | null => {
      if (!CODE.test(path)) return counted(relative(root, path), "") === null ? null : readFileSync(path);
      const text = counted(relative(root, path), readFileSync(path, "utf8"));
      const parts = text === null || path !== program || part === undefined ? [] : partsIn(text);
      return text === null || parts.length === 0 ? text : onlyPart(text, parts[Number(part) - 1] ?? "");
    };
    const texts = new Map<string, string | Uint8Array | null>();
    const without = new Map<string, string>();
    /** Those that are named otherwise than by an import, which may be read as they are written, comments and all. */
    const whole = new Set(told);
    const waiting = [program, ...told];
    for (const path of waiting) {
      // What the modules hold is the lockfile's to say.
      if (texts.has(path) || path.includes("/node_modules/")) continue;
      const text = textOf(path);
      texts.set(path, text);
      if (typeof text !== "string") continue;
      const folder = relative(root, path).match(/^(?:packages\/[^/]+\/[^/]+|tools\/[^/]+)(?=\/)/)?.[0];
      if (folder !== undefined) folders.add(folder);
      const place = folder === undefined ? dirname(path) : join(root, folder);
      const { imported, named, uncommented } = namedIn(path, text, place, byName, root);
      without.set(path, uncommented);
      // One outside the repository, as in /proc, counts only where an argument names it.
      const plain = [...named]
        .filter((each) => places.some((its) => isIn(its, each)))
        .flatMap((each) => (isFolder(each) ? filesIn(root, each) : [each]));
      for (const each of plain) whole.add(each);
      waiting.push(...imported, ...plain);
    }
    for (const [path, text] of texts)
      if (text !== null) count(path, (whole.has(path) ? undefined : without.get(path)) ?? text);
    // One with a lockfile of its own, as the canon's tool.
    for (const folder of folders) {
      const lock = join(root, folder, "package-lock.json");
      if (existsSync(lock)) count(lock, readFileSync(lock));
    }
  }
  for (const folder of folders) lines.push(`${lockfile.givenTo(folder)} ${folder}'s part of the lockfile`);
  const machine = [known.toolchain, isToldHost ? known.host() : null];
  const tests = own === undefined ? [] : own.files.filter((path) => TESTS.test(path));
  const shared = lines.filter((line) => !tests.some((path) => line.endsWith(` ${path}`)));
  return {
    ...(own === undefined ? {} : { common: digest(JSON.stringify(["some", own.folder, machine, shared.sort()])) }),
    hash: digest(JSON.stringify(["once", label(program), given, machine, lines.sort()])),
    times: [...files]
      .sort()
      .map((path) => `${path} ${statSync(path, { throwIfNoEntry: false })?.ctimeMs}`)
      .join("\n"),
    files: [...files].map(label),
  };
}
