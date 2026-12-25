// The contract of `slice/contradiction-acts`: what is done with two assertions that may conflict. Which pairs are put side
// by side, how a pair is judged, what an AI must have shown before its judgments and recommendations count, and every
// act by which a member decides a candidate or explores it as a question.
//
// What a candidate is, how it stands, its marks and what a case must disclose of it are `slice/contradiction`'s. For now
// this contract only passes items on from there: each is declared, explained, bound and started in that package, and this
// one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Contradictions as ContradictionActs } from "@civicsmith/slice-contradiction";

// ---- pairing ----

export type { JudgedNoConflict, KeyReport, Pair } from "@civicsmith/slice-contradiction";
export { KEYS_AWAITING_TEST, PAIRS_MAX, pairsToCompare } from "@civicsmith/slice-contradiction";

// ---- judging a pair ----

export type {
  JudgedSide,
  JudgeUntested,
  JudgmentProposal,
  LabelMisplaced,
  PairAsked,
  PairsOver,
  PairToJudge,
  PairUnformed,
  QuoteAbsent,
} from "@civicsmith/slice-contradiction";
export {
  askForJudgments,
  flagCandidate,
  JUDGMENT_WORK,
  MACHINE_INSTRUCTIONS,
  pairsToJudge,
  proposeJudgment,
} from "@civicsmith/slice-contradiction";

// ---- whether the machine's work is measured ----

export type { Measured, MeasuredReader, MeasuredRegistered } from "@civicsmith/slice-contradiction";
export { FALSE_CONFLICTS_MAX, RESPECTS_NAMED_MIN, registerMeasured } from "@civicsmith/slice-contradiction";

// ---- what the machine recommends ----

export type { RecommendationProposal, RespectTaken } from "@civicsmith/slice-contradiction";
export {
  askForRespects,
  CONTRADICTION_WORK,
  howJudgmentsFared,
  openRecommendations,
  RECOMMENDATION_WORK,
  recommendRespects,
  setAsideRecommendation,
} from "@civicsmith/slice-contradiction";

// ---- what a member does with a candidate ----

export type {
  KindUnfit,
  LegShowsNothing,
  NotAContradiction,
  NotALead,
  NothingToReopen,
  NotPlurality,
  NoWrongSide,
  OnlyALead,
  QuestionOver,
  RealInTheRecord,
  RespectLookedInto,
  ShowsNothing,
  SideUncitable,
  TurnedOut,
  WordsMissing,
} from "@civicsmith/slice-contradiction";
export {
  concludeCandidate,
  contradictionQuestion,
  dismissLead,
  exploreRespect,
  reopenCandidate,
  sayHowTheyDiffer,
  sayNoDifference,
  sayOneIsWrong,
  takeUpCandidate,
} from "@civicsmith/slice-contradiction";

// ---- what members are told ----

export type { CandidateCode } from "@civicsmith/slice-contradiction";
export { CONTRADICTION_ITEMS } from "@civicsmith/slice-contradiction";
