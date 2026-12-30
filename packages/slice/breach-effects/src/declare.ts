// What the package declares of itself: its name, its kind of id, what it depends on, and its bound. Its ops are
// declared by the file of the section each is of.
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
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type { State } from "./state.ts";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-breach-effects");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const CONSEQUENCE_ID: IdKind<"HARM"> = must(
  declareIdKind("HARM", "opaque", null, false),
  "the id kind of a part of a consequence",
);

export const BREACH_EFFECTS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([CONSEQUENCE_ID]),
  dependsOn: Object.freeze(
    [
      ...["store", "ops", "record", "authority"].map((name) => `kernel-${name}`),
      ...["entities", "organisations", "time"].map((name) => `substrate-${name}`),
      ...["content", "determinations", "inquiry", "project-stances"].map((name) => `slice-${name}`),
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

export const BREACH_EFFECTS_PARTS_MAX = 200 as const;

// ---- makers of ops ----

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
/** The work of an op, by its declaration: it answers what that promises, or refuses with one of its codes. */
export type RunOf<O> =
  O extends Op<infer A, infer T, infer K, infer _N>
    ? (state: State, ctx: CallContext, args: A) => Promise<Outcome<T, K, OffendingItems>>
    : never;

type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. One that can never be undone says whether it asks for the password. */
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
