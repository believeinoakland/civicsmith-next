// What the package declares of itself: its name, its kind of id, what it depends on, and the makers of its ops, which
// the file of each section declares.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallContext,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type OffendingItems,
  type Op,
  type Rung,
} from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type OwnerReadings,
  type PackageDeclaration,
  parsePackageName,
  SAYS_NOTHING,
} from "@civicsmith/kernel-store";
import type { State } from "./state.ts";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-escalation");
export const DETERMINATIONS_NAME = nameOf("slice-determinations");
/** Whose words an outcome of a rule is told in. */
export const RULE_QUESTIONS_NAME = nameOf("found-rule-questions");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:dcw5xt — An id carries no count and is never issued again
export const ESCALATION_ID: IdKind<"ESCL"> = must(
  declareIdKind("ESCL", "opaque", null, false),
  "the id kind of an escalation",
);

export const ESCALATION_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([ESCALATION_ID]),
  dependsOn: Object.freeze([
    ...["store", "ops", "record", "notice", "authority", "work"].map((name) => nameOf(`kernel-${name}`)),
    ...["entities", "norms", "organisations", "time"].map((name) => nameOf(`substrate-${name}`)),
    ...["action", "action-dates", "breach-effects", "guides", "litigation-holds", "project-stances"].map((name) =>
      nameOf(`slice-${name}`),
    ),
    DETERMINATIONS_NAME,
  ]),
}) as PackageDeclaration<MeaningScope>;

/** No row here names a file, or a text the record holds. */
export const ESCALATION_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

export const ESCALATION_PAGE_MAX = 200 as const;

// ---- makers of ops ----

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
/** The work of an op, by its declaration: it answers what that promises, or refuses with one of its codes. */
export type RunOf<O> =
  O extends Op<infer A, infer T, infer K, infer _N>
    ? (state: State, ctx: CallContext, args: A) => Promise<Outcome<T, K, OffendingItems>>
    : never;

type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. One of the rung `terminal` says whether it asks for the password. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  irreversible: { readonly asksPassword: boolean } | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: irreversible !== null, effectOutside: false },
      asksPassword: irreversible?.asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read, by a member's session or the assistant, with what it is for and what it takes in words for a model. */
export const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> => {
  const classes: readonly CallerClass[] = ["interface", "assistant"];
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  return must(
    declareOp<A, "one", T, K, LookNature>({ ...base, name, classes, nature: "look", parse: parses, model }),
    `the op ${name}`,
  );
};
