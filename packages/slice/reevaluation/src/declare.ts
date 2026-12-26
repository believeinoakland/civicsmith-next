// What the package declares: itself, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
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
import { ground, must, number, orNull, parser, someTexts, text, what, wording } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-reevaluation");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const REEVALUATION_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  // Every package of `dependencies` whose ops, tables or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(
    [
      "intake-withholding",
      "kernel-notice",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "slice-content",
      "slice-contradiction",
      "slice-docket",
      "slice-docket-signing",
      "slice-import",
      "slice-inquiry",
      "slice-public-docket",
      "slice-publication",
      "slice-question-reading",
      "slice-steps",
      "substrate-analysis",
      "substrate-norms",
      "substrate-obligations",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** A read, which admits a member's session and the assistant. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface", "assistant"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model,
    }),
    `the op ${name}`,
  );

/** An act of a member's own session. One that can never be undone asks for the password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  neverUndone: boolean,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone, effectOutside: false },
      asksPassword: neverUndone ? true : undefined,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  reevaluationOf: parser<ArgsOf<typeof C.reevaluationOf>>({ question: text }),
  reevaluations: parser<ArgsOf<typeof C.reevaluations>>({ project: orNull(text), after: orNull(text), limit: number }),
  reachedFrom: parser<ArgsOf<typeof C.reachedFrom>>({ target: text, after: orNull(text), limit: number }),
  recordReevaluation: parser<ArgsOf<typeof C.recordReevaluation>>({ question: text, causes: someTexts, note: wording }),
  reevaluationWords: parser<ArgsOf<typeof C.reevaluationWords>>({
    question: text,
    after: orNull(text),
    limit: number,
  }),
  expungeFromReevaluations: parser<ArgsOf<typeof C.expungeFromReevaluations>>({ what, ground, reason: text }),
};

const said = shapes.text;
export const reevaluationOf: typeof C.reevaluationOf = look("reevaluation_of", PARSE.reevaluationOf, {
  purpose:
    "Says what one finding should be looked at again for: what moved of what it rests on, what could not be read, and what members have looked at since.",
  args: shapes.record("Which finding.", { question: said("The question's id.") }),
});
const after = shapes.orNull(said("The position the page before answered as `next`, or null for the first page."));
const limit = shapes.whole("How many to answer at most.", { least: 1, most: 200 });
export const reevaluations: typeof C.reevaluations = look("reevaluations", PARSE.reevaluations, {
  purpose:
    "Lists the findings to be looked at again, the newest move first, and as of when the list is whole: with none, nothing had moved then, and no more is said.",
  args: shapes.record("Which findings.", {
    project: shapes.orNull(said("The id of a project, for the findings it draws on; null for every finding.")),
    after,
    limit,
  }),
});
export const reachedFrom: typeof C.reachedFrom = look("reached_from", PARSE.reachedFrom, {
  purpose:
    "Lists the questions that rest on one thing, such as a document, a law or another question, each with what its moves give reason to look at again.",
  args: shapes.record("What they rest on.", { target: said("The thing's id."), after, limit }),
});
export const reevaluationWords: typeof C.reevaluationWords = look("reevaluation_words", PARSE.reevaluationWords, {
  purpose: "Lists what members noted each time they looked at one finding again, newest first.",
  args: shapes.record("Which finding.", { question: said("The question's id."), after, limit }),
});
export const recordReevaluation: typeof C.recordReevaluation = act(
  "record_reevaluation",
  PARSE.recordReevaluation,
  "reasoned",
  false,
);
export const expungeFromReevaluations: typeof C.expungeFromReevaluations = act(
  "expunge_from_reevaluations",
  PARSE.expungeFromReevaluations,
  "terminal",
  true,
);
