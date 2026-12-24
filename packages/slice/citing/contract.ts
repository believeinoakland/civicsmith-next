// The contract of `slice/citing`: what members do with a question's evidence. Adding, changing, withdrawing and
// grouping legs, clearing hunches, applying statements of bias, narrowing a passage and moving to a newer copy;
// accounts of the support, and those the assistant suggests; concluding, dividing and expunging; and the questions that
// other packages open.
//
// The question itself, as it is kept and written, is `slice/inquiry`'s, and what a leg earns and a member reads is
// `slice/question-reading`'s. For now this contract only passes items on from `slice/inquiry`: each is declared,
// explained, bound and started in that package, and this one keeps and starts nothing. Whoever needs one of these items
// takes it from here.

// ---- the handle ----

export type { Inquiries as Citing } from "@civicsmith/slice-inquiry";

// ---- citing, and changing a leg ----

export type { GroundLeftEmpty, HunchUncleared, LegHeld, LegMoved, LegsOver } from "@civicsmith/slice-inquiry";
export { changeLeg, citeLeg, LEGS_MAX, restoreLeg, withdrawLeg } from "@civicsmith/slice-inquiry";

// ---- clearing a hunch ----

export type { HunchUnevidenced, NeedsTheHunch, NotAHunch } from "@civicsmith/slice-inquiry";
export { clearHunch } from "@civicsmith/slice-inquiry";

// ---- sets of reasons ----

export type { RegroupingUnexplained } from "@civicsmith/slice-inquiry";
export { groupLegs } from "@civicsmith/slice-inquiry";

// ---- accounts of the support ----

export type {
  SuggestionSetAside,
  VersionLegless,
  VersionListed,
  VersionsOver,
  VersionUndecided,
  VersionUnmoved,
} from "@civicsmith/slice-inquiry";
export {
  compareVersionsOf,
  hideVersion,
  moveVersion,
  readVersion,
  VERSIONS_MAX,
  versionsOf,
  writeVersion,
} from "@civicsmith/slice-inquiry";

// ---- versions the assistant suggests ----

export type { SuggestionUnknown, VersionProposal } from "@civicsmith/slice-inquiry";
export {
  acceptSuggestedVersion,
  askForVersions,
  openSuggestedVersions,
  setAsideSuggestedVersion,
  suggestVersion,
  VERSION_WORK,
} from "@civicsmith/slice-inquiry";

// ---- narrowing, and a newer copy ----

export type {
  LegIn,
  NarrowerPart,
  NoPassage,
  NotANewerCopy,
  NothingToKeep,
  NotNarrower,
} from "@civicsmith/slice-inquiry";
export { adoptNewerCopy, keepCited, narrowerParts, narrowLeg } from "@civicsmith/slice-inquiry";

// ---- bias statements ----

export type { EffectMalformed, LensUntold, NotConcluded, StatementNotInForce } from "@civicsmith/slice-inquiry";
export { applyStatement, statementsBearing } from "@civicsmith/slice-inquiry";

// ---- concluding outside any project ----

export type { ClaimMissing, ConcludedElsewhere, VersionNotAccepted } from "@civicsmith/slice-inquiry";
export { concludeQuestion } from "@civicsmith/slice-inquiry";

// ---- setting aside, and dividing ----

export type { LegUnplaced, PartAsked, PartLegless, PartsMiscounted } from "@civicsmith/slice-inquiry";
export { divideQuestion } from "@civicsmith/slice-inquiry";

// ---- removing what may not be held ----

export type { ChangedFirst, DemandKindUnlisted, ExpungedPlace, NothingThere } from "@civicsmith/slice-inquiry";
export { expungeFromQuestion } from "@civicsmith/slice-inquiry";

// ---- what members are told ----

export type { CitationMovedCode } from "@civicsmith/slice-inquiry";
export { newerCopiesNoticed } from "@civicsmith/slice-inquiry";

// ---- accounts, for the packages above ----

export type { VersionStanding } from "@civicsmith/slice-inquiry";
export { acceptOwnVersion, versionStanding } from "@civicsmith/slice-inquiry";

// ---- questions another package opens ----

export type { LegOpened, LegsReady, OpenedFor, OpenerBound, QuestionOpener } from "@civicsmith/slice-inquiry";
export { bindQuestionOpener, concludeFor, openFor, readyLegs } from "@civicsmith/slice-inquiry";
