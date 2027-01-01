// How an op is declared here, with the parser its arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Weight } from "@civicsmith/kernel-ops";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import type { Read } from "./shapes.ts";

/** An op as its contract declares it, with how its arguments are read. */
export type Declared<A, T extends JsonValue, Codes extends string, N extends "look" | "authored"> = {
  readonly op: Op<A, T, Codes, N>;
  readonly parse: (input: unknown) => Outcome<A, Catalog.ArgumentsMalformed>;
};

const parser =
  <A>(read: Read<A>) =>
  (input: unknown): Outcome<A, Catalog.ArgumentsMalformed> => {
    const args = read(input);
    return args === undefined ? refuse("arguments_malformed") : accept(args);
  };

/** An act that another takes back, or the same one again; or that adds to the record and ends nothing. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export const REVERSIBLE: Weight = Object.freeze({ rung: "reversible", neverUndone: false, effectOutside: false });
/** An act that no act takes back. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export const TERMINAL: Weight = Object.freeze({ rung: "terminal", neverUndone: false, effectOutside: false });
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export const SENT_OUTSIDE: Weight = Object.freeze({ rung: "reversible", neverUndone: false, effectOutside: true });
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const OWN_SETTINGS: Weight = Object.freeze({
  rung: null,
  ground: "own_settings",
  neverUndone: false,
  effectOutside: false,
});

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type AnswerOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type CodesOf<O> = O extends Op<infer _A, infer _T, infer Codes, infer _N> ? Codes : never;

/** Declares an act of a member's in their own session. */
export function act<O>(name: string, read: Read<ArgsOf<O>>, weight: Weight) {
  const parse = parser(read);
  const op = must(
    declareOp<ArgsOf<O>, "one", AnswerOf<O>, CodesOf<O>, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "authored",
      weight,
      asksPassword: false,
      parse: parse as (input: unknown) => Outcome<ArgsOf<O>, CodesOf<O>>,
    }),
    `the op ${name}`,
  );
  return { op, parse };
}

/** Declares a look in a member's session. */
export function look<O>(name: string, read: Read<ArgsOf<O>>) {
  const parse = parser(read);
  const op = must(
    declareOp<ArgsOf<O>, "one", AnswerOf<O>, CodesOf<O>, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse: parse as (input: unknown) => Outcome<ArgsOf<O>, CodesOf<O>>,
    }),
    `the op ${name}`,
  );
  return { op, parse };
}
