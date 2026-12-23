// What the package declares: its name and tables, and its ops with the parsers their arguments enter by. A parser judges
// only that each argument is of its type; what it holds is the op's.
import { type ConnectionName, type KeyholderLimit, keyholderLimits, type Receipt } from "@civicsmith/fleet-keyholder";
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { declareOp, type Op, type Weight } from "@civicsmith/kernel-ops";
import { type HeadScope, type PackageDeclaration, type PackageName, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accept, must, refuse } from "./outcome.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/slice-web-search");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:6f95mq — The head: who is asking, what they may see, and the lists every call needs
export const WEB_SEARCH_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(["grammar", "store", "ops", "authority"].map((name) => named(`@civicsmith/kernel-${name}`))),
}) as PackageDeclaration<HeadScope>;

// ---- arguments ----

type Read<T> = (value: unknown) => T | undefined;

/** Text that may name something this package or the keyholder drew or lists. */
const name = <T extends string = string>(value: unknown): T | undefined =>
  typeof value === "string" && /^[\w.~-]{1,256}$/u.test(value) ? (value as T) : undefined;
const orNull =
  <T>(read: Read<T>): Read<T | null> =>
  (value) =>
    value === null ? null : read(value);
const limits: Read<readonly KeyholderLimit[]> = (value) =>
  Array.isArray(value) &&
  value.length <= keyholderLimits.length &&
  value.every((limit) => keyholderLimits.includes(limit))
    ? (value as readonly KeyholderLimit[])
    : undefined;

/** An object holding exactly the fields named, each of which reads. */
const record =
  <T extends object>(fields: { readonly [K in keyof T]-?: Read<T[K]> }): Read<T> =>
  (value) => {
    const names = Object.keys(fields) as (keyof T & string)[];
    if (typeof value !== "object" || value === null || Array.isArray(value)) return undefined;
    if (Object.keys(value).length !== names.length) return undefined;
    const held: Partial<T> = {};
    for (const field of names) {
      const one = Object.hasOwn(value, field) ? fields[field]((value as T)[field]) : undefined;
      if (one === undefined) return undefined;
      held[field] = one;
    }
    return held as T;
  };

// ---- ops ----

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type AnswerOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type CodesOf<O> = O extends Op<infer _A, infer _T, infer Codes, infer _N> ? Codes : never;
/** An op as the contract declares it, with how its arguments are read. */
export type Declared<A, T extends JsonValue, Codes extends string, N extends "look" | "authored"> = {
  readonly op: Op<A, T, Codes, N>;
  readonly parse: (input: unknown) => Outcome<A, ArgumentsMalformed>;
};

const parser =
  <A>(read: Read<A>) =>
  (input: unknown): Outcome<A, ArgumentsMalformed> => {
    const args = read(input);
    return args === undefined ? refuse("arguments_malformed") : accept(args);
  };

const REVERSIBLE: Weight = Object.freeze({ rung: "reversible", neverUndone: false, effectOutside: false });
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OWN_SETTINGS: Weight = Object.freeze({
  rung: null,
  ground: "own_settings",
  neverUndone: false,
  effectOutside: false,
});

const SESSION_OP = {
  owner: PACKAGE_NAME,
  classes: ["interface"],
  applies: "one",
  target: null,
  dryRun: false,
} as const;

function act<O>(op: string, read: Read<ArgsOf<O>>, weight: Weight = REVERSIBLE) {
  const parse = parser(read);
  const declared = declareOp<ArgsOf<O>, "one", AnswerOf<O>, CodesOf<O>, "authored">({
    ...SESSION_OP,
    name: op,
    nature: "authored",
    weight,
    parse: parse as (input: unknown) => Outcome<ArgsOf<O>, CodesOf<O>>,
  });
  return { op: must(declared, `the op ${op}`), parse };
}

function look<O>(op: string, read: Read<ArgsOf<O>>) {
  const parse = parser(read);
  const declared = declareOp<ArgsOf<O>, "one", AnswerOf<O>, CodesOf<O>, "look">({
    ...SESSION_OP,
    name: op,
    nature: "look",
    parse: parse as (input: unknown) => Outcome<ArgsOf<O>, CodesOf<O>>,
  });
  return { op: must(declared, `the op ${op}`), parse };
}

const engine = name<string>;

export const OPS = {
  searchSettings: look<typeof C.searchSettings>("web_search_settings", record({})),
  setTeamSearch: act<typeof C.setTeamSearch>("set_team_web_search", record({ engine: orNull(engine) })),
  chooseSearch: act<typeof C.chooseSearch>("choose_web_search", record({ engine: orNull(engine) }), OWN_SETTINGS),
  beginSearchKey: act<typeof C.beginSearchKey>("begin_web_search_key", record({ engine, limitsTold: limits })),
  finishSearchKey: act<typeof C.finishSearchKey>(
    "finish_web_search_key",
    record({ connection: name<ConnectionName>, receipt: name<Receipt> }),
  ),
  removeSearchKey: act<typeof C.removeSearchKey>("remove_web_search_key", record({ engine })),
};
