// The contract of `slice/watches`: what a watch has to do with the plan that set it running, and what members mark. A
// watch linked to its plan, and the question asked once when that plan ends; each member's private watch marks; the
// team's flags for a second look; and which bodies' meetings a document is watched for.
//
// The follows themselves are `slice/following`'s, and how they are read is `slice/follow-readings`'. For now this
// contract only passes items on from `slice/following`: each is declared, explained, bound and started in that package,
// and this one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Following as Watches } from "@civicsmith/slice-following";

// ---- documents watched for a body's meetings ----

export type { MeetingsNamed, MeetingUntold, NoticeUnknown } from "@civicsmith/slice-following";
export { meetingsNamed, nameMeetings } from "@civicsmith/slice-following";

// ---- a watch, and the plan that set it running ----

export type {
  LinkAnswered,
  LinkUnknown,
  MatterUnknown,
  NotAsked,
  PlanClosed,
  PlanUnknown,
  WatchAnswer,
  WatchLink,
  WatchLinkId,
  WatchOver,
  WatchRef,
  WatchReliedOn,
  WatchUnknown,
} from "@civicsmith/slice-following";
export { answerWatchQuestion, linkWatch, planWatches, unlinkWatch } from "@civicsmith/slice-following";

// ---- a member's watch marks, and the team's flags for a second look ----

export type { ItemUnknown, MarkedItem, NoteMalformed, NotFlagged, SecondLook } from "@civicsmith/slice-following";
export {
  clearSecondLook,
  flagSecondLook,
  markWatched,
  SECOND_LOOK_NOTE_MAX,
  secondLooks,
  watchMarks,
} from "@civicsmith/slice-following";

// ---- the slots ----

export type {
  MarkableChange,
  MarkableKindTaken,
  MarkableReader,
  PlanReader,
  StandingQuestions,
} from "@civicsmith/slice-following";
export { registerMarkable, registerPlanReader, registerStandingQuestions } from "@civicsmith/slice-following";

// ---- for the packages below and above ----

export type { MarksRead, MarksTold } from "@civicsmith/slice-following";
export { dutyTold, marksReader } from "@civicsmith/slice-following";

// ---- what members are told ----

export type { KeepOrStopCode, MarkedChangedCode } from "@civicsmith/slice-following";
export { KEEP_OR_STOP, MARKED_CHANGED } from "@civicsmith/slice-following";
