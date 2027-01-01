// What a package's tests rest on beneath it: the items it uses of others' contracts, with what these refer to, and not
// the rest of those contracts nor the code behind them. It is written before each run to a file of the package, which
// Turborepo counts (the task `beneath` in the root's turbo.json).

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, matchesGlob } from "node:path";
import { Lockfile } from "./lockfile.ts";
import { digest, FROM_ROOT, type Package, packagesOf, pathsRead, restsOn, usedBy } from "./packages.ts";
import { uncommented } from "./uncommented.ts";

// The canon's tool reads contracts, for its notices as for this, so that both mean the same by what a package uses.
type Source = { readonly list: () => string[]; readonly read: (file: string) => string };
type Contract = { readonly items: readonly { readonly name: string; readonly text: string }[] };
const { usesOf } = (await import(new URL("../../canon/cli/contracts.mjs", import.meta.url).href)) as {
  /** The names used of each file. It puts each file it reads in `reader`. */
  usesOf: (
    source: Source,
    folder: string,
    reader: Map<string, Contract>,
  ) => Map<string, { readonly names: ReadonlySet<string> }>;
};

/** Where a package's list stands, from its folder. */
export const LIST = ".turbo/beneath";

/** What the tests of each package of the checkout at `root` rest on beneath it, by the package's folder: one line for
 *  each thing, with its digest. They are the items it uses of contracts, and what these refer to at any depth, without
 *  their comments, told by the file that states them; the whole of a contract whose package it names by path; and what the lockfile gives the
 *  tools it uses. With `whole` it is all the code beneath, for a run that relies on no contract; with `only` it is of the
 *  package in that folder alone. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export function beneathOf(root: string, whole = false, only?: string): Map<string, string> {
  const packages = packagesOf(root);
  const byName = new Map(packages.map((each) => [each.manifest.name, each]));
  const lockfile = new Lockfile(root);
  const text = (file: string): string => readFileSync(join(root, file), "utf8");
  // The template of a package (tools/template) has a contract and uses others, as a package does.
  const files = packages
    .filter(({ folder, hasContract }) => hasContract || folder.startsWith("packages/"))
    .flatMap((each) => each.files);
  const source: Source = { list: () => files, read: text };
  const reader = new Map<string, Contract>();
  const given = ({ folder }: Package) => `${lockfile.givenTo(folder)} ${folder}'s part of the lockfile`;
  const code = ({ folder, files }: Package): string => {
    const its = files.filter(
      (file) => !/^(?:test\/|(?:CLAUDE\.md|README\.md|biome\.json)$)/.test(file.slice(folder.length + 1)),
    );
    const each = its.map((file) => `${file} ${digest(readFileSync(join(root, file)))}`);
    return `${digest(each.join("\n"))} ${folder}, all of its code`;
  };
  const codeUsed = (file: string, names: ReadonlySet<string>): string =>
    names.has("*")
      ? uncommented(text(file))
      : (reader.get(file)?.items ?? [])
          .filter(({ name }) => names.has(name))
          .map((item) => uncommented(item.text))
          .join("\n");
  const toolsOf = (of: Package, into = new Set<Package>()): Set<Package> => {
    for (const next of usedBy(of, byName)) if (!next.hasContract && !into.has(next)) toolsOf(next, into.add(next));
    return into;
  };
  const linesOf = (each: Package): string[] => {
    const below = [...restsOn(each, byName)];
    if (whole) return below.flatMap((next) => [code(next), given(next)]);
    const named = pathsRead(root, each).flatMap(
      ({ path }) => below.find(({ folder, hasContract }) => hasContract && path.startsWith(`${folder}/`)) ?? [],
    );
    return [
      ...[...usesOf(source, each.folder, reader)].map(
        ([file, { names }]) => `${digest(codeUsed(file, names))} ${file}`,
      ),
      ...new Set(named.map(({ folder }) => `${digest(text(`${folder}/contract.ts`))} ${folder}/contract.ts, whole`)),
      ...[...toolsOf(each)].map(given),
    ];
  };
  const asked = packages.filter(({ folder }) => only === undefined || folder === only);
  return new Map(asked.map((each) => [each.folder, linesOf(each).sort().join("\n")]));
}

/** The folders whose lists the hashes of these packages' tasks count: their own, and those within a folder elsewhere
 *  that one of them declares (`tools/world/**`), where Turborepo counts what Git ignores too. */
export function listsCounted(root: string, folders: readonly string[]): string[] {
  const packages = packagesOf(root);
  const declared = packages
    .filter(({ folder }) => folders.includes(folder))
    .flatMap(({ tasks }) => Object.values(tasks).flatMap((task) => task?.inputs ?? []))
    .flatMap((input) => (input.startsWith(FROM_ROOT) ? [input.slice(FROM_ROOT.length)] : []));
  // Node's patterns pass over a name that begins with a dot, and Turborepo's don't.
  const place = LIST.replace(".", "");
  const within = packages.filter(({ folder }) => declared.some((each) => matchesGlob(`${folder}/${place}`, each)));
  return [...new Set([...folders, ...within.map(({ folder }) => folder)])];
}

/** Writes each package's list where Turborepo counts it. What it returns names those that no longer stand as written, by
 *  their paths from the root: another run in the same checkout may have written its own since, also one put back as it was,
 *  whose hash may have been taken in between. */
export function writeBeneath(root: string, lists: ReadonlyMap<string, string>): () => string[] {
  const placed = [...lists].map(([folder, list]) => [`${folder}/${LIST}`, list] as const);
  const stands = ([file, list]: readonly [string, string]): boolean =>
    existsSync(join(root, file)) && readFileSync(join(root, file), "utf8") === list;
  for (const each of placed) {
    if (stands(each)) continue;
    mkdirSync(dirname(join(root, each[0])), { recursive: true });
    writeFileSync(join(root, each[0]), each[1]);
  }
  const writtenAt = (file: string) => statSync(join(root, file), { throwIfNoEntry: false })?.ctimeMs;
  const times = new Map(placed.map(([file]) => [file, writtenAt(file)]));
  return () =>
    placed.filter((each) => !stands(each) || writtenAt(each[0]) !== times.get(each[0])).map(([file]) => file);
}
