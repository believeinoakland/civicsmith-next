// What a package's tests rest on beneath it: the contracts of the packages it uses, and not the code behind them. It is
// written before each run to a file of the package, which Turborepo counts (the task `beneath` in the root's turbo.json).

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { Lockfile } from "./lockfile.ts";
import { digest, type Package, packagesOf, pathsRead, restsOn, usedBy } from "./packages.ts";
import type { Asked, Told } from "./values.ts";

/** Where a package's list stands, from its folder. */
const LIST = ".turbo/beneath";
/** This checkout, which has the modules of others installed. */
const HERE = fileURLToPath(new URL("../../../", import.meta.url));

/** What a file takes from a module: whether as types alone, the names or the whole, and the module. */
const TAKEN = /^(import|export) (type )?(\{[^}]*\}|\*(?: as \w+)?|\w+) from "([^"]+)";/gm;
/** A module named inside a type. */
const INLINE = /\bimport\("([^"]+)"\)/g;
/** A constant, up to the line that begins the next statement. */
const CONSTANT = /^(export )?const (\w+)\b(.*(?:\n(?![a-zA-Z@/]).*)*)/gm;

const namesIn = (list: string): { theirs: string; ours: string }[] =>
  list
    .replace(/^\{|\}$/g, "")
    .split(",")
    .flatMap((each) => {
      const [theirs = "", ours = theirs] = each
        .trim()
        .replace(/^type /, "")
        .split(" as ");
      return theirs === "" ? [] : [{ theirs, ours }];
    });

/** The words of the type a constant is stated to have, whether before its value or after it. */
function typeOf(rest: string): string[] {
  const before = rest.match(/^: ([^=]*(?:=>[^=]*)*?) =(?!>)/)?.[1];
  const after = rest.match(/\b(?:as|satisfies) ([^"'`(){}=;]+);\s*(?:\/\/.*)?\s*$/)?.[1];
  return [before, after].flatMap((type) => (type === undefined || type.includes("=>") ? [] : type.split(/\W+/)));
}

type Lines = Map<string, string>;

/** Reads a checkout once, and answers what each of its contracts says. */
class Contracts {
  readonly #root: string;
  readonly #lockfile: Lockfile;
  readonly #byName: ReadonlyMap<string, Package>;
  readonly #told: Told;
  readonly #said = new Map<Package, Lines>();
  readonly #taken = new Map<Package, readonly { readonly file: string; readonly direct: boolean }[]>();
  /** For each package, the constants of its code that a type of its contract describes, by file. */
  readonly #data = new Map<Package, Map<string, string[]>>();

  constructor(root: string, packages: readonly Package[]) {
    this.#root = root;
    this.#lockfile = new Lockfile(root);
    this.#byName = new Map(packages.map((each) => [each.manifest.name, each]));
    const files: Record<string, readonly string[] | null> = {};
    for (const each of packages) {
      if (!each.hasContract) continue;
      this.#data.set(each, this.#dataOf(each));
      files[`${each.folder}/contract.ts`] = null;
      for (const { file, direct } of this.#ownTaken(each)) if (direct) files[file] = null;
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

  /** The files of its own code that a contract takes types from, `direct`, and those that these take types from in turn.
   *  Types are what is taken as such, passed on, named by `typeof` or within a type, and the type of a function that the
   *  contract gives without stating it. */
  #ownTaken(each: Package): readonly { readonly file: string; readonly direct: boolean }[] {
    const known = this.#taken.get(each);
    if (known !== undefined) return known;
    const contract = `${each.folder}/contract.ts`;
    const text = this.#text(contract);
    const untyped = new Set([...text.matchAll(/^export const \w+ = ([\w.]+)/gm)].map(([, name]) => name));
    // A constant whose type is stated takes no more than a value of what it is bound to; and a comment or a text that
    // holds a module's name takes nothing.
    const stated = text
      .replace(/\/\*[^]*?\*\/|\/\/.*|"[^"\n]*"/g, "")
      .replace(/(?<!^export (?:const \w+|type .*)) =\s+\w+\.\w+;$/gm, ";");
    const isFunction = (file: string, name: string) =>
      new RegExp(`\\bfunction\\*? ${name}\\b|\\bconst ${name} = .*=>`).test(this.#text(file));
    const first = this.#typesOf(contract, (list, file) =>
      list.startsWith("* as ")
        ? new RegExp(`\\b${list.slice(5)}\\.`).test(stated)
        : namesIn(list).some(
            ({ ours, theirs }) => text.includes(`typeof ${ours}`) || (untyped.has(ours) && isFunction(file, theirs)),
          ),
    );
    const found = new Map(first.map((file) => [file, true]));
    found.delete(contract);
    // What is added while the files are gone through is gone through too.
    for (const file of found.keys())
      for (const next of this.#typesOf(file, () => false))
        if (next !== contract && next.startsWith(`${each.folder}/`) && !found.has(next)) found.set(next, false);
    const taken = [...found].map(([file, direct]) => ({ file, direct }));
    this.#taken.set(each, taken);
    return taken;
  }

  /** The files beside it that a file takes types from; `also` says it of one taken by names, or whole, as values. */
  #typesOf(file: string, also: (list: string, from: string) => boolean): string[] {
    const text = this.#text(file);
    const at = (place: string): string => posix.join(dirname(file), place);
    const taken = [...text.matchAll(TAKEN)].flatMap(([, verb, isType, list = "", place = ""]) =>
      place.startsWith(".") &&
      (isType !== undefined || verb === "export" || /[{,]\s*type /.test(list) || also(list, at(place)))
        ? [at(place)]
        : [],
    );
    const inline = [...text.matchAll(INLINE)].flatMap(([, place = ""]) => (place.startsWith(".") ? [at(place)] : []));
    return [...new Set([...taken, ...inline])].filter((each) => existsSync(join(this.#root, each)));
  }

  /** The modules that are no file beside it from which a contract takes something, or types by way of its own code. */
  #modulesOf(each: Package): string[] {
    const named = (file: string, typesAlone: boolean): string[] => {
      const text = this.#text(file);
      const taken = [...text.matchAll(TAKEN)].flatMap(([, verb, isType, list = "", place = ""]) =>
        !typesAlone || isType !== undefined || verb === "export" || /[{,]\s*type /.test(list) ? [place] : [],
      );
      return [...taken, ...[...text.matchAll(INLINE)].map(([, place = ""]) => place)];
    };
    const all = [
      ...named(`${each.folder}/contract.ts`, false),
      ...this.#ownTaken(each).flatMap(({ file }) => named(file, true)),
    ];
    return [...new Set(all)].filter((place) => !place.startsWith("."));
  }

  #dataOf({ folder, files }: Package): Map<string, string[]> {
    const found = new Map<string, string[]>();
    for (const file of files) {
      if (!file.startsWith(`${folder}/src/`) || !file.endsWith(".ts")) continue;
      const text = this.#text(file);
      const types = new Set(
        [...text.matchAll(TAKEN)].flatMap(([, , , list = "", from = ""]) =>
          posix.join(dirname(file), from) !== `${folder}/contract.ts`
            ? []
            : list.startsWith("* as ")
              ? [list.slice(5)]
              : namesIn(list).map(({ ours }) => ours),
        ),
      );
      if (types.size === 0) continue;
      const listed = [...text.matchAll(/^export (\{[^}]*\});/gm)].flatMap(([, list = ""]) => namesIn(list));
      const names = [...text.matchAll(CONSTANT)].flatMap(([, exported, name = "", rest = ""]) => {
        if (!typeOf(rest).some((word) => types.has(word))) return [];
        const others = listed.flatMap(({ theirs, ours }) => (theirs === name ? [ours] : []));
        return exported === undefined ? others : [name, ...others];
      });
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
    for (const { file, direct } of this.#ownTaken(each)) {
      lines.set(file, digest(this.#text(file)));
      if (direct) lines.set(`${file}, its values`, values(file));
    }
    for (const [file, names] of this.#data.get(each) ?? []) {
      const its = told(file);
      for (const name of names)
        if (typeof its[name] === "string") lines.set(`${file}, ${name}`, its[name].slice(0, 16));
    }
    // Types of others' modules are those of the versions installed.
    if (this.#modulesOf(each).some((place) => !this.#byName.has(place))) lines.set(...this.given(each));
    return lines;
  }

  /** What the lockfile gives a package, as one line. */
  given({ folder }: Package): readonly [string, string] {
    return [`${folder}'s part of the lockfile`, this.#lockfile.givenTo(folder)];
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
    for (const name of this.#modulesOf(from)) {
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
      const all = (of: Package) => lines.set(...contracts.code(of)).set(...contracts.given(of));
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
