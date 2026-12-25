// What fetch declares: its package, and its ops with the parsers their arguments enter by from outside. A parser checks
// only each argument's type; what each holds is judged by the op.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { TABLES } from "./tables.ts";

export const FETCH_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    ["grammar", "store", "ops", "members", "authority"].map((kernel) => named(`@civicsmith/kernel-${kernel}`)),
  ),
}) as PackageDeclaration<CorpusScope>;

// ---- parsers ----

type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is { readonly [key: string]: unknown } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that reads back as it was given: a lone surrogate is stored as another character. */
const text: Check = (value) => typeof value === "string" && !/\p{Surrogate}/u.test(value);
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const figure: Check = (value) => typeof value === "number" && !Number.isNaN(value);

/** Whether a value is an object holding each of the fields given, of its type, and nothing else. */
const fields =
  (checks: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).length === Object.keys(checks).length &&
    Object.entries(checks).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));

function parser<A>(checks: Readonly<Record<string, Check>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  const check = fields(checks);
  return (input) => (check(input) ? accept(input as A) : refuse("arguments_malformed"));
}

// ---- ops ----

/** An act whose effect stays here and can be set right by another. */
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };

type Spec<A, Codes extends string> = {
  readonly name: string;
  readonly classes: readonly CallerClass[];
  readonly parse: (input: unknown) => Outcome<A, Codes>;
};

const common = <A, Codes extends string>(spec: Spec<A, Codes>) => ({
  ...spec,
  owner: PACKAGE_NAME,
  applies: "one" as const,
  target: null,
  dryRun: false,
});

const lookOp = <A, T extends JsonValue, Codes extends string>(spec: Spec<A, Codes>): Op<A, T, Codes, LookNature> =>
  must(declareOp<A, "one", T, Codes, LookNature>({ ...common(spec), nature: "look" }), `the op ${spec.name}`);

const authoredOp = <A, T extends JsonValue, Codes extends string>({
  weight,
  ...spec
}: Spec<A, Codes> & { readonly weight: Weight }): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "one", T, Codes, AuthoredNature>({ ...common(spec), nature: "authored", weight }),
    `the op ${spec.name}`,
  );

// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
export const hostPaces: typeof C.hostPaces = lookOp({
  name: "host_paces",
  classes: ["interface", "operator"],
  parse: parser({}),
});

// canon:tw15x6 — Administrators do not run the copy
export const setHostAppetite: typeof C.setHostAppetite = authoredOp({
  name: "set_host_appetite",
  classes: ["interface", "operator"],
  weight: REVERSIBLE,
  parse: parser({ host: text, perMinute: orNull(figure) }),
});
