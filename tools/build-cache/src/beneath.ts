// What a package's tests rest on beneath it: the items it uses of others' contracts, with what these refer to, and not
// the rest of those contracts nor the code behind them. It is written before each run to a file of the package, which
// Turborepo counts (the task `beneath` in the root's turbo.json).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { Lockfile } from "./lockfile.ts";
import { digest, type Package, packagesOf, pathsRead, restsOn, usedBy } from "./packages.ts";

// The canon's tool reads contracts, for its notices as for this, so that both mean the same by what a package uses.
type Source = { readonly list: () => string[]; readonly read: (file: string) => string };
const { usesOf } = (await import(new URL("../../canon/cli/contracts.mjs", import.meta.url).href)) as {
  usesOf: (source: Source, folder: string, reader: Map<string, unknown>) => Map<string, { readonly says: string[] }>;
};

/** Where a package's list stands, from its folder. */
const LIST = ".turbo/beneath";

/** What the tests of each package of the checkout at `root` rest on beneath it, by the package's folder: one line for
 *  each thing, with its digest. They are the items it uses of contracts, and what these refer to at any depth, told by
 *  the file that states them; the whole of a contract whose package it names by path; and what the lockfile gives the
 *  tools it uses. With `whole` it is all the code beneath, for a run that relies on no contract. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export function beneathOf(root: string, whole = false): Map<string, string> {
  const packages = packagesOf(root);
  const byName = new Map(packages.map((each) => [each.manifest.name, each]));
  const lockfile = new Lockfile(root);
  const text = (file: string): string => readFileSync(join(root, file), "utf8");
  const files = packages.flatMap((each) => each.files).filter((file) => file.startsWith("packages/"));
  const source: Source = { list: () => files, read: text };
  const reader = new Map<string, unknown>();
  const given = ({ folder }: Package) => `${lockfile.givenTo(folder)} ${folder}'s part of the lockfile`;
  const code = ({ folder, files }: Package): string => {
    const its = files.filter(
      (file) => !/^(?:test\/|(?:CLAUDE\.md|README\.md|biome\.json)$)/.test(file.slice(folder.length + 1)),
    );
    const each = its.map((file) => `${file} ${digest(readFileSync(join(root, file)))}`);
    return `${digest(each.join("\n"))} ${folder}, all of its code`;
  };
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
      ...[...usesOf(source, each.folder, reader)].map(([file, { says }]) => `${digest(says.join("\n"))} ${file}`),
      ...new Set(named.map(({ folder }) => `${digest(text(`${folder}/contract.ts`))} ${folder}/contract.ts, whole`)),
      ...[...toolsOf(each)].map(given),
    ];
  };
  return new Map(packages.map((each) => [each.folder, linesOf(each).sort().join("\n")]));
}

/** Writes each package's list where Turborepo counts it, and answers whether they all still stand as written: another
 *  run in the same checkout may have written its own since. */
export function writeBeneath(root: string, lists: ReadonlyMap<string, string>): () => boolean {
  const placed = [...lists].map(([folder, list]) => [join(root, folder, LIST), list] as const);
  const stands = ([file, list]: readonly [string, string]): boolean =>
    existsSync(file) && readFileSync(file, "utf8") === list;
  for (const each of placed) {
    if (stands(each)) continue;
    mkdirSync(dirname(each[0]), { recursive: true });
    writeFileSync(each[0], each[1]);
  }
  return () => placed.every(stands);
}
