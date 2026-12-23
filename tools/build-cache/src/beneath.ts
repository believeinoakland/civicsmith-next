// What a package's tests rest on beneath it: the contracts of the packages it uses, and not the code behind them. It is
// written before each run to a file of the package, which Turborepo counts (the task `beneath` in the root's turbo.json).

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { type Package, packagesOf, pathsRead, restsOn, usedBy } from "./packages.ts";
import type { Asked, Told } from "./values.ts";

/** Where a package's list stands, from its folder. */
const LIST = ".turbo/beneath";
/** This checkout, which has the modules of others installed. */
const HERE = fileURLToPath(new URL("../../../", import.meta.url));

export const digest = (value: string | Uint8Array): string =>
  createHash("sha256").update(value).digest("hex").slice(0, 16);

/** What a file imports or passes on by name: the names as the other module has them, and the module. */
const NAMED = /^(?:import|export) (type )?\{([^}]*)\} from "([^"]+)";/gm;
/** An exported constant and the type it states. */
const TYPED = /^export const (\w+): ([^=]*(?:=>[^=]*)*?) =(?!>)/gm;

const namesIn = (list: string): { theirs: string; ours: string }[] =>
  list.split(",").flatMap((each) => {
    const [theirs = "", ours = theirs] = each
      .trim()
      .replace(/^type /, "")
      .split(" as ");
    return theirs === "" ? [] : [{ theirs, ours }];
  });

type Lines = Map<string, string>;

/** What the lockfile gave a package, each dependency by its version. */
export function givenTo(root: string, { folder }: Package): string {
  const lock = join(root, "pnpm-lock.yaml");
  const from = existsSync(lock) ? (`${readFileSync(lock, "utf8")}\n`.split(`\n  ${folder}:\n`)[1] ?? "") : "";
  return digest(from.split(/\n(?! {4})/)[0] ?? "");
}

/** Reads a checkout once, and answers what each of its contracts says. */
class Contracts {
  readonly #root: string;
  readonly #byName: ReadonlyMap<string, Package>;
  readonly #told: Told;
  readonly #said = new Map<Package, Lines>();
  /** For each package, the constants of its code that a type of its contract describes, by file. */
  readonly #data = new Map<Package, Map<string, string[]>>();

  constructor(root: string, packages: readonly Package[]) {
    this.#root = root;
    this.#byName = new Map(packages.map((each) => [each.manifest.name, each]));
    const files: Record<string, readonly string[] | null> = {};
    for (const each of packages) {
      if (!each.hasContract) continue;
      this.#data.set(each, this.#dataOf(each));
      files[`${each.folder}/contract.ts`] = null;
      for (const { from } of this.#ownTaken(each)) files[from] = null;
      for (const [file, names] of this.#data.get(each) ?? []) files[file] ??= names;
    }
    const asked: Asked = {
      root,
      modules: HERE,
      packages: Object.fromEntries(
        packages.flatMap(({ manifest, folder, hasContract }) => (hasContract ? [[manifest.name, folder]] : [])),
      ),
      files,
    };
    const program = fileURLToPath(new URL("values.ts", import.meta.url));
    const { status, stdout, stderr } = spawnSync(process.execPath, ["--no-warnings", program], {
      input: JSON.stringify(asked),
      maxBuffer: 1 << 28,
      env: { PATH: process.env.PATH, TZ: "UTC", LANG: "C.UTF-8" },
    });
    if (status !== 0) throw new Error(`The values of the contracts can't be read: ${stderr}`);
    this.#told = JSON.parse(stdout.toString()) as Told;
  }

  #text(file: string): string {
    return readFileSync(join(this.#root, file), "utf8");
  }

  /** The files of its own code that a contract takes types from: those it imports as types, and that of a function it
   *  gives without stating its type. */
  #ownTaken({ folder }: Package): { readonly from: string }[] {
    const text = this.#text(`${folder}/contract.ts`);
    const untyped = new Set([...text.matchAll(/^export const \w+ = (\w+)/gm)].map(([, name]) => name));
    return [...text.matchAll(NAMED)].flatMap(([statement, isType, list = "", place = ""]) => {
      if (!place.startsWith(".")) return [];
      const from = posix.join(folder, place);
      const isFunction = (name: string) =>
        new RegExp(`\\bfunction\\*? ${name}\\b|\\bconst ${name} = .*=>`).test(this.#text(from));
      const takes =
        isType !== undefined ||
        statement.startsWith("export") ||
        /[{,]\s*type /.test(statement) ||
        namesIn(list).some(
          ({ ours, theirs }) => text.includes(`typeof ${ours}`) || (untyped.has(ours) && isFunction(theirs)),
        );
      return takes ? [{ from }] : [];
    });
  }

  #dataOf({ folder, files }: Package): Map<string, string[]> {
    const found = new Map<string, string[]>();
    for (const file of files) {
      if (!file.startsWith(`${folder}/src/`) || !file.endsWith(".ts")) continue;
      const text = this.#text(file);
      const types = new Set(
        [...text.matchAll(NAMED)].flatMap(([, , list = "", from = ""]) =>
          posix.join(dirname(file), from) === `${folder}/contract.ts` ? namesIn(list).map(({ ours }) => ours) : [],
        ),
      );
      if (types.size === 0) continue;
      const names = [...text.matchAll(TYPED)].flatMap(([, name = "", type = ""]) =>
        !type.includes("=>") && type.split(/\W+/).some((word) => types.has(word)) ? [name] : [],
      );
      if (names.length > 0) found.set(file, names);
    }
    return found;
  }

  /** What a package's contract says: the whole file, comments too; the files of its own code it takes types from; the
   *  values it gives, whatever code works them out; and the data that code holds under one of the contract's own types,
   *  which its functions answer with, as a jurisdiction's profile is. */
  says(each: Package): Lines {
    const known = this.#said.get(each);
    if (known !== undefined) return known;
    const contract = `${each.folder}/contract.ts`;
    const lines: Lines = new Map([[contract, digest(this.#text(contract))]]);
    this.#said.set(each, lines);
    const told = (file: string): Readonly<Record<string, string | null>> => {
      const its = this.#told[file];
      if (typeof its === "object") return its;
      // What can't be read counts whole, so that nothing of it changes unseen.
      lines.set(...this.code(each));
      return {};
    };
    const values = (file: string) =>
      digest(JSON.stringify(Object.entries(told(file)).sort(([a], [b]) => (a < b ? -1 : 1))));
    lines.set(`${contract}, its values`, values(contract));
    for (const { from } of this.#ownTaken(each)) {
      lines.set(from, digest(this.#text(from)));
      lines.set(`${from}, its values`, values(from));
    }
    for (const [file, names] of this.#data.get(each) ?? []) {
      const its = told(file);
      for (const name of names)
        if (typeof its[name] === "string") lines.set(`${file}, ${name}`, its[name].slice(0, 16));
    }
    // Types of others' modules are those of the version installed.
    const others = [...this.#text(contract).matchAll(/^(?:import|export) [^;]*? from "([^"]+)";/gm)].some(
      ([, from = ""]) => !from.startsWith(".") && !this.#byName.has(from),
    );
    if (others) lines.set(`${each.folder}'s part of the lockfile`, givenTo(this.#root, each));
    return lines;
  }

  /** Every file of a package but its tests and what is written about it, as one line. */
  code({ folder, files }: Package): readonly [string, string] {
    const its = files.filter(
      (file) => !/^(?:test\/|(?:CLAUDE\.md|README\.md|biome\.json)$)/.test(file.slice(folder.length + 1)),
    );
    const each = its.map((file) => `${file} ${digest(readFileSync(join(this.#root, file)))}`);
    return [`${folder}, all of its code`, digest(each.join("\n"))];
  }

  /** Adds `from` and every package its contract takes something of, at any depth. */
  reach(from: Package, into: Set<Package>): void {
    if (into.has(from) || !from.hasContract) return;
    into.add(from);
    for (const [, name = ""] of this.#text(`${from.folder}/contract.ts`).matchAll(/\bfrom "([^".]+)"/g)) {
      const next = this.#byName.get(name);
      if (next !== undefined) this.reach(next, into);
    }
  }
}

/** What the tests of each package of the checkout at `root` rest on beneath it, by the package's folder: one line for
 *  each thing, with its digest. They are the contract of every package its package.json names, and of those these
 *  contracts take something from, at any depth; whatever of a package beneath it its code names by path; and all of a
 *  tool, which has no contract. With `whole` it is all the code beneath, for a run that relies on no contract. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export function beneathOf(root: string, whole = false): Map<string, string> {
  const packages = packagesOf(root);
  const byName = new Map(packages.map((each) => [each.manifest.name, each]));
  const contracts = new Contracts(root, packages);
  return new Map(
    packages.map((each) => {
      const lines: Lines = new Map();
      const add = (more: Lines) => {
        for (const [what, value] of more) lines.set(what, value);
      };
      const all = (of: Package) =>
        lines.set(...contracts.code(of)).set(`${of.folder}'s part of the lockfile`, givenTo(root, of));
      const below = restsOn(each, byName);
      const reached = new Set<Package>();
      const tools = new Set<Package>();
      const visit = (of: Package): void => {
        for (const next of usedBy(of, byName)) {
          if (next.hasContract) contracts.reach(next, reached);
          else if (!tools.has(next)) {
            tools.add(next);
            all(next);
            visit(next);
          }
        }
      };
      if (whole) for (const next of below) all(next);
      else visit(each);
      for (const next of reached) add(contracts.says(next));
      for (const { path } of pathsRead(root, each)) {
        const owner = [...below].find(({ folder }) => path.startsWith(`${folder}/`));
        if (owner === undefined) continue;
        if (path === `${owner.folder}/contract.ts`) add(contracts.says(owner));
        else if (!path.startsWith(`${owner.folder}/test/`)) all(owner);
      }
      const list = [...lines].map(([what, value]) => `${value} ${what}\n`);
      return [each.folder, list.sort().join("")];
    }),
  );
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
