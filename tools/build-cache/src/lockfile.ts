// What the lockfile gives a package: its own dependencies, and at any depth what these rest on.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { digest } from "./packages.ts";

/** The blocks under a heading of the lockfile, by their keys. */
function blocksOf(text: string, heading: string): Map<string, string> {
  const section = `\n${text}`.split(`\n${heading}:\n`)[1]?.split(/\n(?=\S)/)[0] ?? "";
  return new Map(
    section.split(/\n(?= {2}\S)/).flatMap((block) => {
      const [, quoted, plain] = block.trimStart().match(/^(?:'([^']+)'|(\S+)):(?=\s|$)/) ?? [];
      const key = quoted ?? plain;
      return key === undefined ? [] : [[key, block.trim()] as const];
    }),
  );
}

/** What a dependency's name and version are called among the modules; nothing for a package of this repository. An
 *  alias has the whole of the other's name for its version. */
const calledIn = (snapshots: ReadonlyMap<string, string>, name: string, version: string): string | null =>
  version.startsWith("link:") ? null : snapshots.has(version) ? version : `${name}@${version}`;

export class Lockfile {
  readonly #importers: Map<string, string>;
  readonly #packages: Map<string, string>;
  readonly #snapshots: Map<string, string>;
  readonly #given = new Map<string, string>();

  constructor(root: string) {
    const file = join(root, "pnpm-lock.yaml");
    const text = existsSync(file) ? readFileSync(file, "utf8") : "";
    this.#importers = blocksOf(text, "importers");
    this.#packages = blocksOf(text, "packages");
    this.#snapshots = blocksOf(text, "snapshots");
  }

  /** The digest of what the package in a folder is given. */
  // canon:6arkxn — A test that has passed is not run again until one of its inputs changes
  givenTo(folder: string): string {
    const known = this.#given.get(folder);
    if (known !== undefined) return known;
    const own = this.#importers.get(folder) ?? "";
    const found = new Map<string, string>();
    const visit = (name: string, version: string): void => {
      const key = calledIn(this.#snapshots, name, version);
      if (key === null || found.has(key)) return;
      const rests = this.#snapshots.get(key);
      const module = this.#packages.get(key.split("(")[0] ?? "");
      if (rests === undefined || module === undefined)
        throw new Error(`pnpm-lock.yaml names ${key} for ${folder} and doesn't say what it is`);
      found.set(key, `${module}\n${rests}`);
      for (const [, quoted, plain, each = ""] of rests.matchAll(/^ {6}(?:'([^']+)'|(\S+)): '?([^'\s]+)'?$/gm))
        visit(quoted ?? plain ?? "", each);
    };
    for (const [, quoted, plain, version = ""] of own.matchAll(
      /^ {6}(?:'([^']+)'|(\S+)):\n {8}specifier: .*\n {8}version: '?([^'\s]+)'?$/gm,
    ))
      visit(quoted ?? plain ?? "", version);
    const given = digest([own, ...[...found.values()].sort()].join("\n"));
    this.#given.set(folder, given);
    return given;
  }
}
