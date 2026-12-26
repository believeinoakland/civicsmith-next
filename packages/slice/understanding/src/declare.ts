// What the package declares: itself, its id kind, its limits, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type ArgumentShape,
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  either,
  flag,
  listOf,
  matter,
  must,
  number,
  orNull,
  parser,
  record,
  STATED,
  text,
  word,
  wording,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-understanding");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:dcw5xt — An id carries no count and is never issued again
export const HYPOTHESIS_ID: IdKind<"HYP"> = must(
  declareIdKind("HYP", "opaque", null, false),
  "the id kind of a hypothesis",
);

export const UNDERSTANDING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([HYPOTHESIS_ID]),
  dependsOn: Object.freeze(
    [
      "intake-withholding",
      "kernel-dimension",
      "kernel-notice",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "slice-citing",
      "slice-content",
      "slice-inquiry",
      "slice-question-reading",
      "slice-steps",
      "substrate-entities",
      "substrate-interest-checks",
      "substrate-money",
      "substrate-money-sums",
      "substrate-obligations",
      "substrate-patterns",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

// ---- limits ----

export const UNDERSTANDING_PAGE_MAX: typeof C.UNDERSTANDING_PAGE_MAX = 200;
export const TEXT_MAX: typeof C.TEXT_MAX = Object.freeze({ statement: 4000, reason: 2000, note: 100000 });
export const ABOUT_MAX: typeof C.ABOUT_MAX = 50;
export const SIDE_BY_SIDE_MAX: typeof C.SIDE_BY_SIDE_MAX = 20;

// ---- ops ----

/** What an op takes. */
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. One that can never be undone always says whether it asks for the password. */
const act = <A, T extends JsonValue, K extends string>(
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
/** A read, admitted to a member's session and to the assistant, which is told what it is for and what it takes. */
const look = <A, T extends JsonValue, K extends string>(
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

const paged = { after: orNull(text), limit: number };
const said = { ...STATED, statement: wording, acknowledged: listOf(text) };
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  holdHypothesis: parser<ArgsOf<typeof C.holdHypothesis>>({
    ...said,
    question: text,
    project: orNull(text),
    fromFinding: orNull(text),
  }),
  reviseHypothesis: parser<ArgsOf<typeof C.reviseHypothesis>>({
    ...said,
    hypothesis: text,
    reason: wording,
    was: text,
  }),
  withdrawHypothesis: parser<ArgsOf<typeof C.withdrawHypothesis>>({ hypothesis: text, reason: wording }),
  hypotheses: parser<ArgsOf<typeof C.hypotheses>>({ question: text, withdrawn: flag, ...paged }),
  readHypothesis: parser<ArgsOf<typeof C.readHypothesis>>({ hypothesis: text, ...paged }),
  sayBearing: parser<ArgsOf<typeof C.sayBearing>>({
    hypothesis: text,
    weighed: either(record({ leg: text }), matter),
    bears: orNull(word("for", "against", "neither")),
    why: orNull(wording),
  }),
  weighSideBySide: parser<ArgsOf<typeof C.weighSideBySide>>({ question: text, hypotheses: listOf(text), ...paged }),
};

export const pageShapes: Readonly<Record<"after" | "limit", ArgumentShape>> = {
  after: shapes.orNull(shapes.text("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: UNDERSTANDING_PAGE_MAX }),
};

export const holdHypothesis: typeof C.holdHypothesis = act("hold_hypothesis", PARSE.holdHypothesis, "reversible");
export const reviseHypothesis: typeof C.reviseHypothesis = act(
  "revise_hypothesis",
  PARSE.reviseHypothesis,
  "reversible",
);
export const withdrawHypothesis: typeof C.withdrawHypothesis = act(
  "withdraw_hypothesis",
  PARSE.withdrawHypothesis,
  "reversible",
);
export const hypotheses: typeof C.hypotheses = look("hypotheses", PARSE.hypotheses, {
  purpose:
    "Lists what members suppose about a question, oldest first. Each is a hypothesis: a member's supposition with no grade, never a fact, and nothing rests on it.",
  args: shapes.record("Which hypotheses.", {
    question: shapes.text("The question's id."),
    withdrawn: shapes.flag("Whether to include those that were withdrawn."),
    ...pageShapes,
  }),
});
export const readHypothesis: typeof C.readHypothesis = look("read_hypothesis", PARSE.readHypothesis, {
  purpose:
    "Reads one hypothesis a member holds, and all that was done on it, newest first. It is a supposition with no grade, never a fact.",
  args: shapes.record("Which hypothesis.", { hypothesis: shapes.text("The hypothesis' id."), ...pageShapes }),
});
export const sayBearing: typeof C.sayBearing = act("say_bearing", PARSE.sayBearing, "reversible");
export const weighSideBySide: typeof C.weighSideBySide = look("weigh_side_by_side", PARSE.weighSideBySide, {
  purpose:
    "Sets hypotheses of one question side by side: for each piece of evidence, how members said it bears on each, and what nobody has weighed yet. It names no likeliest.",
  args: shapes.record("Which hypotheses.", {
    question: shapes.text("The question's id."),
    hypotheses: shapes.list("The ids of the hypotheses to compare, all of that question.", shapes.text("An id."), {
      least: 1,
      most: SIDE_BY_SIDE_MAX,
    }),
    ...pageShapes,
  }),
});
