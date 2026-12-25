// The contract of `slice/docket-inbox`: what waits before anything is filed on a published case. What people outside
// the team send in answer to a case, who has standing to have their response listed, claims set aside, and what the
// assistant takes to be a response, each until a member acts on it. Nothing here is on the docket, public or the
// team's, and nothing here is evidence.
//
// What members file is `slice/docket`'s, beneath this package. For now this contract has its own declaration, start and
// handle, and passes the rest on from `slice/docket`: each of those items is declared, explained, bound and provided in
// that package, and this one keeps nothing. Whoever needs one of them takes it from here, and gives it this package's
// handle. What was sent is filed by `fileToDocket` of `slice/docket`, and what is set down here in confidence or by
// mistake is expunged by its `expungeFromDocket`.

import type { Capturing } from "@civicsmith/intake-capture";
import type { Inbox } from "@civicsmith/intake-inbox";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { ContributeReader, HiddenReader, ProjectReader } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { DemandKindReader, Docket } from "@civicsmith/slice-docket";
import type { PublicDocket } from "@civicsmith/slice-public-docket";
import type { Publication } from "@civicsmith/slice-publication";
import { DOCKET_INBOX_PACKAGE as DOCKET_INBOX_PACKAGEImpl } from "./src/declare.ts";
import { DOCKET_INBOX_READINGS as DOCKET_INBOX_READINGSImpl } from "./src/readings.ts";
import { startDocketInbox as startDocketInboxImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope and its dependencies. It has no
 *  table yet: what the items below read and keep is in `slice/docket`'s. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
export const DOCKET_INBOX_PACKAGE: PackageDeclaration<MeaningScope> = DOCKET_INBOX_PACKAGEImpl;

/** What this package's exported rows say to whoever checks an export: nothing yet, since it has no table. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DOCKET_INBOX_READINGS: OwnerReadings = DOCKET_INBOX_READINGSImpl;

/** The handle of this package, given by the composition root to the packages above. For now it is the docket's own. */
export type DocketInbox = Docket;

/** What this package is given at startup: its store handle; its holds on ops and the scheduler; the handles of the
 *  inbox, of capture and withholding, of the published editions, of the public docket, and of the docket, by which the
 *  items below are served for now; authority's readers of who holds contribute, who owns a project and whether one is
 *  hidden; the kinds of lawful demand; the clock; and the randomness. The hold on work bound with `RESPONSE_WORK`, and
 *  that on items bound with `DOCKET_ITEMS`, are given to `slice/docket` alone, which receives that work and makes those
 *  items until this package's code is here. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type DocketInboxStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly inbox: Inbox;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly publication: Publication;
  readonly publicDocket: PublicDocket;
  readonly docket: Docket;
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly hidden: HiddenReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what this package is given, and returns its handle, which is the docket's own, since every item passed on here
 *  reads and changes what the docket keeps. It registers nothing, provides no op and refuses nothing. Called once by
 *  the composition root, at startup, after `slice/docket` has started. */
export const startDocketInbox: (start: DocketInboxStart) => Outcome<DocketInbox, never> = startDocketInboxImpl;

// ---- who has standing ----

export type { StandingGiven } from "@civicsmith/slice-docket";
export { standingOf, subjectsOf } from "@civicsmith/slice-docket";

// ---- sending to a docket ----

export type { SenderClaims, SenderTold } from "@civicsmith/slice-docket";
export { docketDoor, SUBMISSION_BOUNDS, SUBMISSION_BYTES_MAX, sendToDocket } from "@civicsmith/slice-docket";

// ---- what becomes of what was sent ----

export type {
  ClaimSetAsideFor,
  NoClaimMade,
  SubmissionStanding,
  SubmissionUnknown,
} from "@civicsmith/slice-docket";
export { setClaimAside } from "@civicsmith/slice-docket";

// ---- responses the assistant suggests ----

export type { ResponseSuggestion, SuggestionOther, SuggestionUnknown } from "@civicsmith/slice-docket";
export {
  askForResponses,
  openSuggestedResponses,
  RESPONSE_WORK,
  setResponseAside,
  suggestResponse,
  takeUpResponse,
} from "@civicsmith/slice-docket";

// ---- what members are told ----

// `DOCKET_ITEMS` holds every kind of item the docket makes, of which the first tells of what was sent.
export type { SubmissionWaitsCode } from "@civicsmith/slice-docket";
export { DOCKET_ITEMS } from "@civicsmith/slice-docket";
