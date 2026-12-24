// The contract of `slice/standing-acts`: what a watch, a named request and a sweep have in common as acts by which the
// system fetches on its own. Who is behind an act, whether it runs and why not; stopping it, taking it over and its
// history; what may be wrong with its fields; the one pause of unattended fetching; addresses closed; and words that
// may not be held.
//
// Watches and named requests themselves, and what a look found, are `slice/operations`', and sweeps, with what is
// proposed and what is due, are `slice/sweeps`'. For now this contract only passes items on from `slice/operations`:
// each is declared, explained, bound and started in that package, and this one keeps and starts nothing. Whoever needs
// one of these items takes it from here.

// ---- the handle ----

export type { Operating as StandingActs } from "@civicsmith/slice-operations";

// ---- ids, and the bundles of the three acts ----

export type { ActId, NamedRequestId, SweepId, WatchId } from "@civicsmith/slice-operations";
export { NAMED_REQUEST_ID, OPERATIONS_BUNDLES, SWEEP_ID, WATCH_ID } from "@civicsmith/slice-operations";

// ---- shared by the ops ----

export type {
  ActMovedOn,
  ActStanding,
  ActUnknown,
  AddressClosed,
  Behind,
  Frequency,
  NotRunning,
  OperationsPage,
  PauseNow,
  PositionMalformed,
  ProjectUnknown,
  ReasonMalformed,
  Running,
} from "@civicsmith/slice-operations";
export { FREQUENCIES, INTERVAL_HOURS, OPERATIONS_PAGE_MAX, REASON_MAX } from "@civicsmith/slice-operations";

// ---- an address's own frequency ----

export type { FrequencyReason, FrequencySet } from "@civicsmith/slice-operations";

// ---- what is wrong with a request or a sweep ----

export type { FieldFault, FieldFinding, FieldsRefused } from "@civicsmith/slice-operations";
export { STANDING_LIMITS } from "@civicsmith/slice-operations";

// ---- stopping, starting again, taking over ----

export type { ActEntry } from "@civicsmith/slice-operations";
export { actHistory, stopAct, takeOverAct } from "@civicsmith/slice-operations";

// ---- words that may not be held ----

export type {
  NothingToExpunge,
  StandingWordsExpunged,
  StandingWordsItem,
  StandingWordsPosition,
} from "@civicsmith/slice-operations";
export { expungeStandingWords, standingWordsExpungedUnderHold } from "@civicsmith/slice-operations";

// ---- the pause ----

export type { FetchingPaused, FetchingStands, PauseHeld } from "@civicsmith/slice-operations";
export { fetchingPause, fetchingPauses, pauseFetching, resumeFetching } from "@civicsmith/slice-operations";

// ---- how an act was taken up from a proposal ----

export type { TakenUp } from "@civicsmith/slice-operations";

// ---- a slot already filled ----

export type { SlotFilled } from "@civicsmith/slice-operations";

// ---- the slots, and what the packages above read ----

export type { ProjectStandingReader, WorkOrder } from "@civicsmith/slice-operations";
export {
  addressClosed,
  OPERATIONS_TEAM_TEXTS,
  registerProjectStanding,
  registerWorkOrder,
  standingBehind,
} from "@civicsmith/slice-operations";

// ---- what members are told ----

export type { ActPausedCode, ActStoppedCode } from "@civicsmith/slice-operations";
