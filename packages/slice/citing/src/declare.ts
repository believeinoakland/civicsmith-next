// What the package declares: itself and its bounds, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type Op, type Rung } from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { draftMark, either, fields, flag, json, listOf, must, oneOf, orNull, parser, text } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-citing");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const CITING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-scheduler",
      "kernel-notice",
      "kernel-work",
      "intake-text",
      "intake-capture",
      "intake-review",
      "intake-interpretation",
      "substrate-entities",
      "slice-content",
      "slice-bias",
      "slice-question-keeping",
      "slice-inquiry",
      "slice-question-reading",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

/** The most legs a basis or a version holds. */
export const LEGS_MAX: 500 = 500;
/** The most versions a question has. */
export const VERSIONS_MAX: 200 = 200;

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;

/** An act of a member's own session, on one question. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      owner: PACKAGE_NAME,
      applies: "one",
      target: null,
      dryRun: false,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: false, effectOutside: false },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

const role = oneOf("supports", "cuts_against");
const letter = orNull(oneOf("A", "B", "C", "D"));
const stated = fields({ capture: letter, connection: letter });
const rests = either(fields({ document: text, place: json }), fields({ target: json }));
const grounds = listOf(fields({ label: text, legs: listOf(text), statement: orNull(text), drafted: draftMark }));

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  citeLeg: parser<ArgsOf<typeof C.citeLeg>>({
    question: text,
    rests,
    role,
    stated,
    hunch: flag,
    note: orNull(text),
    drafted: draftMark,
    limited: flag,
  }),
  withdrawLeg: parser<ArgsOf<typeof C.withdrawLeg>>({ question: text, leg: text, reason: text }),
  restoreLeg: parser<ArgsOf<typeof C.restoreLeg>>({ question: text, leg: text, role, limited: flag, reason: text }),
  changeLeg: parser<ArgsOf<typeof C.changeLeg>>({
    question: text,
    leg: text,
    was: text,
    role,
    stated,
    hunch: flag,
    note: orNull(text),
    drafted: draftMark,
    reason: text,
  }),
  clearHunch: parser<ArgsOf<typeof C.clearHunch>>({
    question: text,
    seen: text,
    leg: text,
    how: oneOf("evidenced", "holds_without"),
    reason: text,
  }),
  groupLegs: parser<ArgsOf<typeof C.groupLegs>>({ question: text, seen: text, grounds, reason: orNull(text) }),
};

export const citeLeg: typeof C.citeLeg = act("cite_leg", PARSE.citeLeg, "reversible");
export const withdrawLeg: typeof C.withdrawLeg = act("withdraw_leg", PARSE.withdrawLeg, "reasoned");
export const restoreLeg: typeof C.restoreLeg = act("restore_leg", PARSE.restoreLeg, "reasoned");
export const changeLeg: typeof C.changeLeg = act("change_leg", PARSE.changeLeg, "reasoned");
export const clearHunch: typeof C.clearHunch = act("clear_hunch", PARSE.clearHunch, "reasoned");
export const groupLegs: typeof C.groupLegs = act("group_legs", PARSE.groupLegs, "reasoned");
