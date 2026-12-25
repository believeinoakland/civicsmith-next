// The contract of `slice/citing`: what members do with a question's evidence. Adding, changing, withdrawing and
// grouping legs, clearing hunches, applying statements of bias, narrowing a passage and moving to a newer copy;
// accounts of the support, and those the assistant suggests; concluding, dividing and expunging; and the questions that
// other packages open.
//
// The question itself, as it is kept and written, is `slice/inquiry`'s, and what a leg earns and a member reads is
// `slice/question-reading`'s. For now this contract has its own declaration, start and handle, and passes the rest on
// from `slice/inquiry`: each of those items is declared, explained, bound and provided in that package, and this one
// keeps nothing. Whoever needs one of them takes it from here, and gives it this package's handle.

import type { Capturing } from "@civicsmith/intake-capture";
import type { Interpreting } from "@civicsmith/intake-interpretation";
import type { Reviewing } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import type {
  ActiveMemberReader,
  ContributeReader,
  HiddenReader,
  PositionReader,
  ProjectFence,
} from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Bias } from "@civicsmith/slice-bias";
import type { Contents } from "@civicsmith/slice-content";
import type { DemandKindReader, Inquiries } from "@civicsmith/slice-inquiry";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { Entities } from "@civicsmith/substrate-entities";
import { CITING_PACKAGE as CITING_PACKAGEImpl } from "./src/declare.ts";
import { CITING_READINGS as CITING_READINGSImpl } from "./src/readings.ts";
import { startCiting as startCitingImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope and its dependencies. It has no
 *  table yet: what the items below read and keep is in `slice/inquiry`'s. */
export const CITING_PACKAGE: PackageDeclaration<MeaningScope> = CITING_PACKAGEImpl;

/** What this package's exported rows say to whoever checks an export: nothing yet, since it has no table. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CITING_READINGS: OwnerReadings = CITING_READINGSImpl;

/** This package's handle, given by the composition root to the packages that act on a question's evidence. For now it is
 *  inquiry's own. */
export type Citing = Inquiries;

/** What this package is given at startup: its store handle; its holds on ops and the scheduler; the handles of
 *  `slice/inquiry`, by which the items below are served for now, and of `slice/question-reading`; the handles by which a
 *  passage, a newer copy, a reading and a lens are read, and by which what is cited is interpreted; authority's readers,
 *  with whether a project is hidden; the kinds of lawful demand; the clock and the randomness; and the scheduler's own
 *  context, admitted by the composition root once the whole Durable Object is started. The hold on the work kernel bound
 *  with `VERSION_WORK`, and that on the items a moved passage makes, are given to `slice/inquiry` alone, which receives
 *  that work and makes those items until this package's code is here. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type CitingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly contents: Contents;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly entities: Entities;
  readonly bias: Bias;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly hidden: HiddenReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** Takes what this package is given, and returns its handle, which is inquiry's own, since every item passed on here
 *  reads and changes what inquiry keeps. It registers nothing, provides no op and refuses nothing. Called once by the
 *  composition root, at startup, after `slice/inquiry` and `slice/question-reading`. */
export const startCiting: (start: CitingStart) => Outcome<Citing, never> = startCitingImpl;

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

export type { ClaimMissing, ConcludedElsewhere, QuestionOver, VersionNotAccepted } from "@civicsmith/slice-inquiry";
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
