// What this package declares: itself, its ops with the parsers their arguments enter by from outside, and its kinds of
// work. A parser checks only what each argument is; what it holds is judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type ProposeNature,
  type Rung,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { declareWorkKind, parseOpenProposalsAsked, parseProposed, parseSettingAside } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { CANDIDATE_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import * as S from "./shapes.ts";
import { parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  ...["grammar", "store", "ops", "record", "members", "authority", "scheduler", "work", "notice", "dimension"].map(
    (name) => `kernel-${name}`,
  ),
  ...["capture", "file-safety", "interpretation", "review", "text", "withholding"].map((name) => `intake-${name}`),
  ...["entities", "money", "money-sums", "norms", "time"].map((name) => `substrate-${name}`),
  ...["basis", "citing", "content", "inquiry", "question-reading"].map((name) => `slice-${name}`),
];

export const CONTRADICTION_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([CANDIDATE_ID]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<MeaningScope>;

// ---- the ops ----

type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

const LOOKERS: readonly CallerClass[] = ["interface", "assistant"];
const SESSION: readonly CallerClass[] = ["interface"];

/** What an op whose act a member makes weighs: its rung, whether nothing undoes it. */
const rung = (one: Rung, neverUndone = false): Weight => ({ rung: one, neverUndone, effectOutside: false });

const base = (name: string) => ({ owner: PACKAGE_NAME, name, applies: "one", target: null, dryRun: false }) as const;

function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  weight: Weight,
  asksPassword?: boolean,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...base(name),
      classes: SESSION,
      nature: "authored",
      weight,
      asksPassword,
      parse: parse as (input: unknown) => Outcome<A, Codes>,
    }),
    `the op ${name}`,
  );
}

function look<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  classes: readonly CallerClass[] = LOOKERS,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      ...base(name),
      classes,
      nature: "look",
      parse: parse as (input: unknown) => Outcome<A, Codes>,
      model: classes.includes("assistant") ? modelUse(name) : undefined,
    }),
    `the op ${name}`,
  );
}

function propose<A>(name: string, parse: Parser<A>) {
  return must(
    declareOp<A, "one", never, never, ProposeNature>({
      ...base(name),
      classes: LOOKERS,
      nature: "propose",
      parse: parse as never,
      model: modelUse(name),
    }),
    `the op ${name}`,
  );
}

const { text, flag, orNull, list, number, record } = S;
const candidate = text;
const page = { after: orNull(text), limit: number };
const opening = {
  words: text,
  drafted: S.drafted,
  project: orNull(text),
  about: list(S.subject),
  acknowledged: list(text),
};
const proposed =
  <P extends JsonValue>(check: S.Check) =>
  (input: unknown): Outcome<{ readonly request: never; readonly proposal: P }, ArgumentsMalformed> => {
    const read = parseProposed<P>(input);
    if (!read.ok) return read;
    return check(read.value.proposal) ? accept(read.value as never) : refuse("arguments_malformed");
  };

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  pairsToCompare: parser<ArgsOf<typeof C.pairsToCompare>>({ keys: orNull(list(S.key)), about: orNull(S.about) }),
  pairsToJudge: parser<ArgsOf<typeof C.pairsToJudge>>({ pairs: list(S.pair) }),
  askForJudgments: parser<ArgsOf<typeof C.askForJudgments>>({ pairs: list(S.pair) }),
  proposeJudgment: proposed(S.judgment) as Parser<ArgsOf<typeof C.proposeJudgment>>,
  flagCandidate: parser<ArgsOf<typeof C.flagCandidate>>({ a: S.side, b: S.side, reason: text }),
  readCandidate: parser<ArgsOf<typeof C.readCandidate>>({ candidate }),
  candidates: parser<ArgsOf<typeof C.candidates>>({
    about: orNull(S.about),
    weights: orNull(list(S.word("lead", "duty", "plurality"))),
    states: orNull(list(S.word("open", "explained", "taken_up", "resolved", "dismissed"))),
    order: S.word("newest", "stated_date"),
    ...page,
  }),
  candidateHistory: parser<ArgsOf<typeof C.candidateHistory>>({ candidate, ...page }),
  marksOn: parser<ArgsOf<typeof C.marksOn>>({ sides: list(S.side) }),
  askForRespects: parser<ArgsOf<typeof C.askForRespects>>({ candidate }),
  recommendRespects: proposed(S.recommendation) as Parser<ArgsOf<typeof C.recommendRespects>>,
  openRecommendations: parseOpenProposalsAsked,
  setAsideRecommendation: parseSettingAside,
  howJudgmentsFared: parser<ArgsOf<typeof C.howJudgmentsFared>>({ since: orNull(text) }),
  sayHowTheyDiffer: parser<ArgsOf<typeof C.sayHowTheyDiffer>>({
    candidate,
    respects: list(record({ respect: S.respect, accepted: orNull(text), shownBy: S.evidences }), 0, 20),
    words: orNull(text),
    said: S.said,
  }),
  sayOneIsWrong: parser<ArgsOf<typeof C.sayOneIsWrong>>({ candidate, wrong: S.name, reason: text }),
  sayNoDifference: parser<ArgsOf<typeof C.sayNoDifference>>({ candidate, reason: text }),
  dismissLead: parser<ArgsOf<typeof C.dismissLead>>({
    candidate,
    as: S.word("same_fact", "not_same_matter", "real_not_pursued"),
    words: orNull(text),
  }),
  reopenCandidate: parser<ArgsOf<typeof C.reopenCandidate>>({ candidate, reason: text }),
  takeUpCandidate: parser<ArgsOf<typeof C.takeUpCandidate>>({ candidate, around: S.name, ...opening, limited: flag }),
  exploreRespect: parser<ArgsOf<typeof C.exploreRespect>>({ question: text, respect: S.respect, ...opening }),
  concludeCandidate: parser<ArgsOf<typeof C.concludeCandidate>>({
    question: text,
    seen: text,
    version: text,
    falsifier: S.falsifier,
    drafted: S.drafted,
    acknowledged: S.leftOut(list(text)),
    limited: S.leftOut(flag),
    turnedOut: S.turnedOut,
  }),
  contradictionQuestion: parser<ArgsOf<typeof C.contradictionQuestion>>({ question: text }),
  unseenConflicts: parser<ArgsOf<typeof C.unseenConflicts>>({ project: text, ...page }),
  askToResolve: parser<ArgsOf<typeof C.askToResolve>>({ project: text, candidate, words: orNull(text) }),
  respondToConflict: parser<ArgsOf<typeof C.respondToConflict>>({
    project: text,
    candidate,
    text,
    share: record({ cover: flag, reach: orNull(text) }),
  }),
  conflictResponses: parser<ArgsOf<typeof C.conflictResponses>>({ project: text, candidate, ...page }),
  expungeFromCandidate: parser<ArgsOf<typeof C.expungeFromCandidate>>({
    candidate,
    words: list(S.expunged, 1),
    ground: S.ground,
    reason: text,
  }),
};

export const pairsToCompare: typeof C.pairsToCompare = look("pairs_to_compare", PARSE.pairsToCompare);
export const pairsToJudge: typeof C.pairsToJudge = look("pairs_to_judge", PARSE.pairsToJudge);
export const askForJudgments: typeof C.askForJudgments = authored(
  "ask_for_judgments",
  PARSE.askForJudgments,
  rung("reversible"),
);
export const proposeJudgment: typeof C.proposeJudgment = propose("propose_judgment", PARSE.proposeJudgment);
export const flagCandidate: typeof C.flagCandidate = authored("flag_candidate", PARSE.flagCandidate, rung("reasoned"));
export const readCandidate: typeof C.readCandidate = look("read_candidate", PARSE.readCandidate);
export const candidates: typeof C.candidates = look("candidates", PARSE.candidates);
export const candidateHistory: typeof C.candidateHistory = look("candidate_history", PARSE.candidateHistory);
export const marksOn: typeof C.marksOn = look("marks_on", PARSE.marksOn);
export const askForRespects: typeof C.askForRespects = authored(
  "ask_for_respects",
  PARSE.askForRespects,
  rung("reversible"),
);
export const recommendRespects: typeof C.recommendRespects = propose("recommend_respects", PARSE.recommendRespects);
export const openRecommendations: typeof C.openRecommendations = look(
  "open_recommendations",
  PARSE.openRecommendations,
);
export const setAsideRecommendation: typeof C.setAsideRecommendation = authored(
  "set_aside_recommendation",
  PARSE.setAsideRecommendation,
  rung("terminal", true),
  false,
);
export const howJudgmentsFared: typeof C.howJudgmentsFared = look("how_judgments_fared", PARSE.howJudgmentsFared);
export const sayHowTheyDiffer: typeof C.sayHowTheyDiffer = authored(
  "say_how_they_differ",
  PARSE.sayHowTheyDiffer,
  rung("reasoned"),
);
export const sayOneIsWrong: typeof C.sayOneIsWrong = authored(
  "say_one_is_wrong",
  PARSE.sayOneIsWrong,
  rung("reasoned"),
);
export const sayNoDifference: typeof C.sayNoDifference = authored(
  "say_no_difference",
  PARSE.sayNoDifference,
  rung("reasoned"),
);
export const dismissLead: typeof C.dismissLead = authored("dismiss_lead", PARSE.dismissLead, rung("reasoned"));
export const reopenCandidate: typeof C.reopenCandidate = authored(
  "reopen_candidate",
  PARSE.reopenCandidate,
  rung("reasoned"),
);
export const takeUpCandidate: typeof C.takeUpCandidate = authored(
  "take_up_candidate",
  PARSE.takeUpCandidate,
  rung("reversible"),
);
export const exploreRespect: typeof C.exploreRespect = authored(
  "explore_respect",
  PARSE.exploreRespect,
  rung("reversible"),
);
export const concludeCandidate: typeof C.concludeCandidate = authored(
  "conclude_candidate",
  PARSE.concludeCandidate,
  rung("reasoned"),
);
export const contradictionQuestion: typeof C.contradictionQuestion = look(
  "contradiction_question",
  PARSE.contradictionQuestion,
);
export const unseenConflicts: typeof C.unseenConflicts = look("unseen_conflicts", PARSE.unseenConflicts, SESSION);
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const askToResolve: typeof C.askToResolve = authored(
  "ask_to_resolve",
  PARSE.askToResolve,
  rung("terminal", true),
  false,
);
export const respondToConflict: typeof C.respondToConflict = authored(
  "respond_to_conflict",
  PARSE.respondToConflict,
  rung("terminal", true),
  false,
);
export const conflictResponses: typeof C.conflictResponses = look(
  "conflict_responses",
  PARSE.conflictResponses,
  SESSION,
);
export const expungeFromCandidate: typeof C.expungeFromCandidate = authored(
  "expunge_from_candidate",
  PARSE.expungeFromCandidate,
  rung("terminal", true),
  true,
);

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const JUDGMENT_WORK: typeof C.JUDGMENT_WORK = must(
  declareWorkKind<{ readonly pairs: readonly C.PairAsked[] }, C.JudgmentProposal>(
    "judge_pairs",
    proposeJudgment,
    false,
  ),
  "the kind of work by which pairs are judged",
);
export const RECOMMENDATION_WORK: typeof C.RECOMMENDATION_WORK = must(
  declareWorkKind<{ readonly candidate: string }, C.RecommendationProposal>(
    "recommend_respects",
    recommendRespects,
    false,
  ),
  "the kind of work by which respects are recommended",
);
export const CONTRADICTION_WORK = Object.freeze([JUDGMENT_WORK, RECOMMENDATION_WORK] as const);
