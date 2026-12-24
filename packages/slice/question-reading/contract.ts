// The contract of `slice/question-reading`: what a question is worth, and what a member reads of it. What a leg may
// rest on, what it has earned and what became of it; the strength that follows and what would change it; the chains
// between questions; every read of a question, its history and what rests on it; and the record's flag on one.
//
// The question itself, as it is kept and written, is `slice/inquiry`'s, and the acts on its evidence are
// `slice/citing`'s. For now this contract only passes items on from `slice/inquiry`: each is declared, explained, bound
// and started in that package, and this one keeps and starts nothing. Whoever needs one of these items takes it from
// here.

// ---- the handle ----

export type { Inquiries as QuestionReading } from "@civicsmith/slice-inquiry";

// ---- a page of an answer ----

export type { InquiryPage, PositionMalformed } from "@civicsmith/slice-inquiry";
export { INQUIRY_PAGE_MAX } from "@civicsmith/slice-inquiry";

// ---- what a leg may rest on ----

export type {
  AcceptanceAbsent,
  BearingUnsaid,
  CircleFound,
  ConnectionUnderived,
  LegUncitable,
  LegUnknown,
  LettersRefused,
  LettersStated,
  LetterUnearned,
  RestsAsked,
  TargetLimited,
  TargetRefused,
  TargetRetired,
  TargetUnknown,
} from "@civicsmith/slice-inquiry";

// ---- hunches as they stand ----

export type { HunchClearedShown, HunchHeld } from "@civicsmith/slice-inquiry";
export { hunchesToClear } from "@civicsmith/slice-inquiry";

// ---- legs grouped, as asked ----

export type { GroundAsked, GroupingRefused, LegTwiceGrouped } from "@civicsmith/slice-inquiry";

// ---- a leg as it is read ----

export type {
  BasisShown,
  ConnectedThrough,
  Earning,
  GroundShown,
  LegCondition,
  LegConditionCode,
  LegMove,
  LegShown,
} from "@civicsmith/slice-inquiry";

// ---- reading strength ----

export type {
  AxisShown,
  LegReadingShown,
  OriginsShown,
  SetShown,
  StrengthShown,
  StructureUnstated,
} from "@civicsmith/slice-inquiry";
export { strengthOf, whatIf } from "@civicsmith/slice-inquiry";

// ---- a question's own conclusion ----

export type { OwnConclusion } from "@civicsmith/slice-inquiry";

// ---- projects that draw on a question ----

export type { DrawingShown } from "@civicsmith/slice-inquiry";
export { drawingsOf } from "@civicsmith/slice-inquiry";

// ---- reading questions ----

export type { QuestionAct, QuestionListed, QuestionShown, RestingLeg } from "@civicsmith/slice-inquiry";
export { INQUIRY_FIND_FIELDS, questionHistory, questions, readQuestion, restingOn } from "@civicsmith/slice-inquiry";

// ---- for the packages above ----

export type { BasisHeld, Chain, ChainAsked, FindingResolved } from "@civicsmith/slice-inquiry";
export { basesHeld, chainOf } from "@civicsmith/slice-inquiry";

// ---- the record's flag on a question ----

export type { FlagEvent, FlagMoved, FlagStamp, QuestionFlag } from "@civicsmith/slice-inquiry";
export { flagOf, settleFlag } from "@civicsmith/slice-inquiry";

// ---- the slots, and the readers others ask for ----

export type { AcceptedFinding, AcceptedFindingReader, AcceptedFindingsRegistered } from "@civicsmith/slice-inquiry";
export {
  citedReader,
  purposeWordsReader,
  questionCheck,
  registerAcceptedFindings,
  restingReader,
} from "@civicsmith/slice-inquiry";
