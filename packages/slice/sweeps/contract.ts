// The contract of `slice/sweeps`: sweeping listing pages for documents. A sweep, its fields and the owner who puts it
// in force; its runs, what each read, fetched and passed over; what is due among all unattended fetching; and what is
// proposed for watching, requesting or sweeping.
//
// What every such act has in common is `slice/standing-acts`', and watches, named requests and looks are
// `slice/operations`'. For now this contract only passes items on from `slice/operations`: each is declared, explained,
// bound and started in that package, and this one keeps and starts nothing. Whoever needs one of these items takes it
// from here.

// ---- the handle ----

export type { Operating as Sweeps } from "@civicsmith/slice-operations";

// ---- what is wrong with a request or a sweep ----

export { checkStanding } from "@civicsmith/slice-operations";

// ---- sweeps ----

export type {
  LinkFetched,
  LinkPassed,
  LinkSkipped,
  ListingRead,
  Ratified,
  RunEnded,
  RunUnknown,
  Sweep,
  SweepCondition,
  SweepFields,
  SweepRun,
  SweepState,
  TakenOut,
} from "@civicsmith/slice-operations";
export {
  changeSweep,
  draftSweep,
  ratifySweep,
  SILENT_RUNS,
  sweepPassedOver,
  sweepRuns,
  sweeps,
  YIELD_ANOMALY,
} from "@civicsmith/slice-operations";

// ---- what is due ----

export type { DueAct } from "@civicsmith/slice-operations";
export { dueSlate } from "@civicsmith/slice-operations";

// ---- proposals ----

export type { ProposalUnknown, StandingProposal, StandingWork } from "@civicsmith/slice-operations";
export {
  acceptStanding,
  askForStanding,
  declineStanding,
  openStandingProposals,
  proposeStanding,
  STANDING_WORK,
} from "@civicsmith/slice-operations";

// ---- taking a sweep out of force ----

export { takeOutOfForce } from "@civicsmith/slice-operations";
