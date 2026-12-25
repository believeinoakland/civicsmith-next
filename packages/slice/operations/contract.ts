// The contract of `slice/operations`: standing intake. A member asks that a document's address be watched, names a
// document to be fetched, or drafts a sweep of listing pages that a project's owner puts in force; the system then
// fetches on its own what those acts name and nothing else, as the member behind each. What a look found is recorded:
// the same, changed, gone, moved, or what could not be told and why. It also holds the one pause of unattended
// fetching, and lists what is due.
// Finding a change is mechanical, and what it means is never said here. Bytes come through `intake/capture`, and
// nothing in them is read before file safety releases them, so a look that brought new bytes is settled in two steps.
// It lives in the corpus. An act made for a project is seen only by those who see that project, and every read below
// answers a call that may not see an act as though it had never been made. What a look finds of the source itself, such
// as another version or a removal, is evidence and the team's (`Look`); whose look found it is not told.

import type { FormatKey } from "@civicsmith/found-formats";
import type { ChangeKind, Significance } from "@civicsmith/found-recognisers";
import type {
  Capturing,
  DocumentUnknown,
  FilesUnavailable,
  InformationId,
  OverLimit,
  Weighing,
} from "@civicsmith/intake-capture";
import type {
  AddressCode,
  AddressNotCovered,
  AllowanceSpent,
  ArchiveSaveChoice,
  CoolingOff,
  FailureReason,
  Fetching,
  OrderCode,
  OwnHost,
  SourceReason,
  Through,
} from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { BrowserStopped, CaptureStopped, FormatNotTaken, Gathering, PageAs } from "@civicsmith/intake-gathering";
import type { Interpreting } from "@civicsmith/intake-interpretation";
import type { Reviewing, WatchedReader } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { RestingReader as LimitReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CustodyReader,
  NotAnAdministrator,
  NotAnOwner,
  NotASession,
  NotJoined,
  PauseKind,
  PauseReader,
  PositionReader,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { BundleType, BundleView, RecordHold, StateName, VersionKey } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  OpenProposal,
  OpenProposalsAsked,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  RouteAbsent,
  SettingAside,
  Uptake,
  WorkHold,
  WorkKind,
  WorkProposalId,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type { DemandKindUnlisted, KnownDemand, Looks } from "@civicsmith/slice-looks";
import { takeOutOfForce as takeOutOfForceImpl } from "./src/acting.ts";
import { addressClosed as addressClosedImpl } from "./src/address.ts";
import { OPERATIONS_TEAM_TEXTS as OPERATIONS_TEAM_TEXTSImpl } from "./src/bundles.ts";
import {
  acceptStanding as acceptStandingImpl,
  actHistory as actHistoryImpl,
  askForStanding as askForStandingImpl,
  changeRequest as changeRequestImpl,
  changeSweep as changeSweepImpl,
  changeWatch as changeWatchImpl,
  checkNow as checkNowImpl,
  checkStanding as checkStandingImpl,
  declineStanding as declineStandingImpl,
  declineWatch as declineWatchImpl,
  draftSweep as draftSweepImpl,
  dueSlate as dueSlateImpl,
  expungeStandingWords as expungeStandingWordsImpl,
  fetchingPauses as fetchingPausesImpl,
  looksFor as looksForImpl,
  namedRequests as namedRequestsImpl,
  OPERATIONS_PACKAGE as OPERATIONS_PACKAGEImpl,
  openStandingProposals as openStandingProposalsImpl,
  pauseFetching as pauseFetchingImpl,
  plantRequest as plantRequestImpl,
  proposedWatches as proposedWatchesImpl,
  proposeStanding as proposeStandingImpl,
  ratifySweep as ratifySweepImpl,
  resumeFetching as resumeFetchingImpl,
  resumeRequest as resumeRequestImpl,
  STANDING_WORK as STANDING_WORKImpl,
  setFrequency as setFrequencyImpl,
  setWatchEnd as setWatchEndImpl,
  stopAct as stopActImpl,
  sweepPassedOver as sweepPassedOverImpl,
  sweepRuns as sweepRunsImpl,
  sweeps as sweepsImpl,
  takeOverAct as takeOverActImpl,
  takeVersion as takeVersionImpl,
  watchDocument as watchDocumentImpl,
  watches as watchesImpl,
} from "./src/declare.ts";
import { standingWordsExpungedUnderHold as standingWordsExpungedUnderHoldImpl } from "./src/expunge.ts";
import {
  NAMED_REQUEST_ID as NAMED_REQUEST_IDImpl,
  OPERATIONS_BUNDLES as OPERATIONS_BUNDLESImpl,
  SWEEP_ID as SWEEP_IDImpl,
  WATCH_ID as WATCH_IDImpl,
} from "./src/ids.ts";
import { OPERATIONS_ITEMS as OPERATIONS_ITEMSImpl } from "./src/items.ts";
import { fetchingPause as fetchingPauseImpl } from "./src/pausing.ts";
import {
  actsResting as actsRestingImpl,
  newsAfter as newsAfterImpl,
  standingBehind as standingBehindImpl,
  watchedReader as watchedReaderImpl,
  watchReader as watchReaderImpl,
} from "./src/readers.ts";
import {
  OPERATIONS_READINGS as OPERATIONS_READINGSImpl,
  operationsRebuild as operationsRebuildImpl,
} from "./src/readings.ts";
import {
  registerAlsoWatched as registerAlsoWatchedImpl,
  registerRestingSources as registerRestingSourcesImpl,
  watchInvestigation as watchInvestigationImpl,
} from "./src/resting.ts";
import {
  registerMeetingClock as registerMeetingClockImpl,
  registerProjectStanding as registerProjectStandingImpl,
  registerWorkOrder as registerWorkOrderImpl,
  startOperations as startOperationsImpl,
} from "./src/start.ts";
import {
  FREQUENCIES as FREQUENCIESImpl,
  INTERVAL_HOURS as INTERVAL_HOURSImpl,
  OPERATIONS_PAGE_MAX as OPERATIONS_PAGE_MAXImpl,
  QUIET_LOOKS as QUIET_LOOKSImpl,
  REASON_MAX as REASON_MAXImpl,
  REMOVAL_WINDOW_HOURS as REMOVAL_WINDOW_HOURSImpl,
  SILENT_RUNS as SILENT_RUNSImpl,
  STANDING_LIMITS as STANDING_LIMITSImpl,
  YIELD_ANOMALY as YIELD_ANOMALYImpl,
} from "./src/values.ts";

// ---- binding ----

/** What operations declares to the store and to ops: its name, the corpus, its tables, its three id kinds and its
 *  dependencies. Watches, named requests and sweeps, what each look found, the sweeps' runs and every pause are
 *  exported, each act of a project marked with it; proposals not yet taken up, claims and what is waiting never are. No
 *  table keeps a word of a captured document: a finding names documents, addresses, codes and counts. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:gnj4dd — The log is not a transcript, a measure of the system's cost, a capture, or a record of a member's browsing
export const OPERATIONS_PACKAGE: PackageDeclaration<CorpusScope> = OPERATIONS_PACKAGEImpl;

/** What operations' exported rows name, for an export: nothing a check follows. The composition root registers it with
 *  the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const OPERATIONS_READINGS: OwnerReadings = OPERATIONS_READINGSImpl;

/** A watch's id kind: prefix `WATCH`, opaque, so that no gap tells of an act made for a project the reader may not
 *  see. So are the two below. */
// canon:dcw5xt — An id carries no count and is never issued again
export const WATCH_ID: IdKind<"WATCH"> = WATCH_IDImpl;
/** A named request's id kind: prefix `NREQ`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const NAMED_REQUEST_ID: IdKind<"NREQ"> = NAMED_REQUEST_IDImpl;
/** A sweep's id kind: prefix `SWEEP`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const SWEEP_ID: IdKind<"SWEEP"> = SWEEP_IDImpl;

/** A watch's id. */
export type WatchId = Id<"WATCH">;
/** A named request's id. */
export type NamedRequestId = Id<"NREQ">;
/** A sweep's id. */
export type SweepId = Id<"SWEEP">;
/** Any act kept here by which the system fetches on its own, and what each may fetch. In the scheduler's call an act
 *  directs a fetch only while it runs (`Running`), and in a member's own as `checkNow` says. No fetch is signed in, and
 *  none is directed by anything a caller passes. */
// canon:q719ej — Standing intent
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:f5meeh — Fetching is governed by policy, never by the caller
export type ActId =
  /** A watch covers its one address, and whatever public address that leads to, which is then said (`Look.movedTo`). */
  // canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
  | WatchId
  /** A named request covers the addresses it lists, and by a redirect only those on their hosts. What it brings in
   *  enters at `collected`. */
  // canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
  // canon:srf5fe — What a named request fetches enters at collected, and the instance never verifies
  | NamedRequestId
  /** A sweep covers its listing pages and what lies in its scope. A redirect out of it is recorded with its target and
   *  not followed. What it brings in enters at `collected`. */
  // canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  // canon:dq6gmy — What a sweep brings in always lands at collected, never higher
  | SweepId;

/** The three bundle types, `watch`, `named_request` and `sweep`, given by the composition root to `kernel/record`'s
 *  `bindRecordPackage`. Each act is a bundle of the team's record, written by a member's own act, its changes kept in
 *  its history. A watch or a request is `standing` or `stopped`; a sweep moves as `SweepState` says. Entering
 *  `standing` or `in_force` binds, so only a member enters them.
 *
 *  One made for a project names it as its focus and is created restricted to it (`Creation.restrictedTo`), whether the
 *  project is hidden or discoverable, and is released by nobody: to a call that does not see that project in full the
 *  record answers it as an id not held. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:c68ta4 — A sweep is a team-scoped record that names a project as its focus
// canon:fycvfs — A project's interest in material is a property of the project
// canon:97q32s — A member authors every transition that binds
export const OPERATIONS_BUNDLES: readonly [BundleType, BundleType, BundleType] = OPERATIONS_BUNDLESImpl;

/** Operations' handle, given by the composition root to the packages that fill its slots or read its feed. */
export type Operating = Branded<object, "Operating">;

/** Takes the handle, and returns what operations does over its own tables once a team's copy is put back: the feed of
 *  news goes on past the last position given, and what was under way as the copy was taken, which does not travel, is
 *  let go of. A look that waited for its capture then says that nothing was sent (`act_not_in_force`), and its act
 *  looks again at once. The rebuild arms no alarm. The composition root registers it with the package that puts a copy
 *  back. */
export const operationsRebuild: (operating: Operating) => OwnerRebuild = operationsRebuildImpl;

/** What operations is given at startup: its store handle; its holds on ops, the record (with `OPERATIONS_BUNDLES`),
 *  the scheduler, work (with `STANDING_WORK`) and the catalog of items (with `OPERATIONS_ITEMS`); the handles of
 *  fetch, capture, gathering (what it asks for, and what became of it), review (the documents held, and what waits for
 *  a release), withholding (by which it forgets a document expunged), file safety, the text of documents and what it
 *  means, provenance and the log of looks; the readers of the contribute capability, of a caller's position in a
 *  project, of a project's owners, of who administers and of who is active; whether an active profile lists a kind of
 *  lawful demand, as `slice/looks` is given it; the zone the team's days are read in, `null` while it has stated none,
 *  when they are read in UTC; and the clock. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type OperationsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly fetching: Fetching;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly provenance: Provenance;
  readonly looks: Looks;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly owners: ProjectReader;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKnown: KnownDemand;
  readonly zone: () => string | null;
  readonly clock: Clock;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What operations registers with the scheduler. The first four fetch, and want no wake while fetching is paused; the
 *  fifth fetches nothing and goes on. One with nothing to do wants no wake.
 *
 *  Each takes a claim, which expires by itself, before it fetches; writes what a look set off before the look is marked
 *  settled, and marks it settled last; and leaves nothing that a second run would double. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:m7q03v — What hangs on the alarm
export type OperationsConsumer =
  /** Looks at the watched addresses that are due. */
  // canon:tk9pk1 — Watched addresses
  | "monitoring-cadence"
  /** Asks for the documents of the named requests that are due. */
  // canon:39a4cx — Keep named requests and ratified sweeps running
  | "named-requests"
  /** Runs the sweeps that are due. */
  // canon:39a4cx — Keep named requests and ratified sweeps running
  | "gathering-sweep"
  /** Asks once more, without waiting for its turn, for an address whose archive fallback has fallen due by the act's
   *  own looks (`ArchiveDueCode`), once in each run of failures. */
  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  | "archive-fallback"
  /** Settles looks that waited for a safety check or a reading, and goes on with runs that waited for a listing
   *  page. */
  // canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
  | "standing-findings";

/** Takes what operations is given; registers with fetch what a sweep covers and the gate of unattended fetching; with
 *  gathering what a named request and a watch cover and who may see them (`registerNamedRequests`: both direct a fetch
 *  as acts of the kind `request`); with withholding a forgetter (`registerDocumentForgetter`), which does what
 *  `AddressClosed` says;
 *  with provenance and the log who may see a sweep, and with the log who may see a watch; with the record the focus of
 *  each bundle type and a judge that releases none; registers its consumers (`OperationsConsumer`) and the producers of
 *  `OPERATIONS_ITEMS`; provides every op below; and returns the handle, or refuses. Called once by the composition
 *  root, at startup, which then fills the slots below. Nothing here fetches, writes or stops anything in a call made
 *  for a member who is away. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
export const startOperations: (
  start: OperationsStart,
) => Outcome<
  Operating,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startOperationsImpl;

// ---- shared by the ops ----

/** No act of that id is held, or the call may not see it, or may not see the document it is judged against; all answer
 *  alike. Every read of several acts leaves such an act out in the same way. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export type ActUnknown = "act_unknown";
/** No project of that id is held, or the call does not see it; the two answer alike. */
export type ProjectUnknown = "project_unknown";
/** The act was changed since the version the caller read. */
export type ActMovedOn = "act_moved_on";
/** The act is not one this fits as it stands: it is stopped already, or stands already, or has not paused. */
export type ActStanding = "act_standing";
/** A document of the address, one the whole team could see, was expunged, and no member has asked for the address
 *  since.
 *
 *  In the transaction that removes such a document, every watch of its address and every named request that lists it is
 *  stopped, whoever made it, and the member behind each is told. From then on no act here directs a fetch of that
 *  address, by a redirect or in a member's own call either: a watch or a request of it is refused, and a sweep passes
 *  it over. It opens again once a document is held at that address that a member's own act, asked for since, brought
 *  in: by naming the address, or by a file they say is from there (`intake/capture`'s `broughtByMember`). A watch is
 *  then of that document. The address is kept for this as a digest alone. Where the document removed was limited to
 *  projects, only the acts judged against it are stopped and no address is closed, since either would tell of it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type AddressClosed = "address_closed";
/** The position given is not one this read made. */
export type PositionMalformed = "position_malformed";
/** A reason is blank, or longer than `REASON_MAX`. */
export type ReasonMalformed = "reason_malformed";
/** The longest reason a member gives, in characters. */
export const REASON_MAX: 2000 = REASON_MAXImpl;
/** The most items one page holds. A larger limit is read as this one, and one that is no positive whole number as 1. */
export const OPERATIONS_PAGE_MAX: 200 = OPERATIONS_PAGE_MAXImpl;

/** How the pause of unattended fetching stands, which every answer about looks states: the pause; `null` while there is
 *  none; or that it cannot be read, when nothing is fetched either. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export type PauseNow = FetchingPaused | "pause_unread" | null;

/** A page of a read: its items; the opaque position to read the next page after, or `null` when nothing more that the
 *  call may see follows; and how the pause stands. It is filled with what the call may see, and says nothing of what it
 *  passed over. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
// canon:m3nb22 — A count is a disclosure
export type OperationsPage<T> = {
  readonly items: readonly T[];
  readonly next: string | null;
  readonly paused: PauseNow;
};

/** The most often, or least, that something is looked at. `per_meeting` follows a body's meetings
 *  (`registerMeetingClock`). A word that is none of these, met in a damaged record, is read as `monthly`. */
// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
// canon:n3n7eb — Ask for a document to be monitored
export type Frequency = "hourly" | "daily" | "weekly" | "monthly" | "per_meeting";
/** The words, in the order above. */
export const FREQUENCIES: readonly Frequency[] = FREQUENCIESImpl;
/** How long each lasts, in hours: 1, 24, 168 and 720. */
export const INTERVAL_HOURS: Readonly<Record<Exclude<Frequency, "per_meeting">, number>> = INTERVAL_HOURSImpl;

/** The member behind an act: whoever last made it, changed what it fetches, ratified it or took it over, since when,
 *  and whether they are an active member now, `null` where that cannot be told. Every fetch of the act in the
 *  scheduler's call presents as them, and one in a member's own (`checkNow`) as that member. No two acts share a fetch,
 *  though they ask for one address, so what is said of a look is true of the act it is told under and of no other. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
// canon:m3nb22 — A count is a disclosure
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export type Behind = { readonly member: Actor; readonly since: Instant; readonly active: boolean | null };

/** Why an act does not run now. More than one may hold. */
export type NotRunning =
  /** An administrator paused unattended fetching. */
  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  | "fetching_paused"
  /** Whether it is paused cannot be read, which stops it too. */
  | "pause_unread"
  /** The member behind it has left the team, or that cannot be told. It runs again once another member takes it over,
   *  or that member is active again. */
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  | "member_gone"
  /** The browser of the member behind it has never been read, so there is nothing true to present as. It runs
   *  once it is read, as at that member's next act on it, or once another takes it over. */
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  | "browser_unread"
  /** A member stopped it, or it was stopped with a document that was removed (`AddressClosed`). */
  | "stopped"
  /** Its last day has passed. */
  // canon:068rfb — A watched address may be given an end date, after which it is never due
  | "ended"
  /** What is held of the address is an application's shell, which can show no change. */
  // canon:fkvkdf — An unmonitorable address has no frequency, and a look at one grades no change and raises no re-evaluation
  | "unwatchable"
  /** It follows a body's meetings, and when the next is cannot be told. */
  | "meetings_unread"
  /** It asked for its document once, and has it. */
  | "done"
  /** The sweep is not in force. */
  // canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
  | "not_in_force"
  /** Its project is closed: a sweep, or a watch that stands for its investigation's sake. */
  // canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
  | "project_closed"
  /** Its project is deactivated: the same two. */
  | "project_deactivated"
  /** Whether its project is open cannot be told. */
  | "project_unread"
  /** As many of the documents it brought in as its ceiling allows still wait for a member. */
  // canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
  | "backlog_full"
  /** How many wait cannot be read, which counts as over the ceiling. */
  // canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
  | "backlog_unread";

/** When an act's next turn is, whether that has come, and whether it has waited longer than one whole interval of its
 *  own; and whether it runs, or why not. The turn is told though the act does not run, as while fetching is paused or
 *  the member behind it is gone; `next` is `null`, and it is neither due nor overdue, where it has no turn to come:
 *  stopped, ended, done, unwatchable, not in force, or following meetings that cannot be told. */
// canon:8z4wzz — See every watched address, including unscheduled ones
// canon:tk9pk1 — Watched addresses
// canon:hnwasj — Pause unattended fetching and read its due slate
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export type Running = { readonly next: Instant | null; readonly due: boolean; readonly overdue: boolean } & (
  | { readonly runs: true }
  | { readonly runs: false; readonly why: readonly [NotRunning, ...NotRunning[]] }
);

// ---- what a look found ----

/** A look that found the source serving what is held. `same_bytes`: the bytes came, or the source said they are
 *  unchanged. `only_machinery` and `only_surroundings`: only what the site rebuilds at each visit, or its navigation,
 *  differs. */
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:2x3pt2 — When only machinery moved the answer is "unchanged", when only furniture moved "restyled", and both are confirmations
export type FoundUnchanged = {
  readonly found: "unchanged";
  readonly by: "same_bytes" | "only_machinery" | "only_surroundings";
};
/** A look that found another version, held beside the ones before it. `routine`: the source's normal business.
 *  `changed`: a member should look. `undetermined`: the bytes differ, and whether what they say does cannot be told,
 *  as where some text of either was not read, so the difference is reported as one. It confirms nothing and settles
 *  nothing: that version met again is compared anew. The kinds of change are counted here; what moved is worked out on
 *  asking, by `intake/interpretation`'s `compareCaptures`. */
// canon:vxyv0j — Detecting change is mechanical, what a change means is not, and a change raises a flag for a member
// canon:vv9nz7 — When uncertain, monitoring is noisy
// canon:6c70ab — When the stack was only likely, the answer is "undetermined"
// canon:w40nt5 — An outcome is graded once as significant, a notice or routine, and whether it is meaningful is derived from that grade
// canon:j44fan — Change kinds come from one shared catalog
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
export type FoundChanged = {
  readonly found: "changed";
  readonly judged: "changed" | "routine" | "undetermined";
  readonly significance: Significance | null;
  readonly changes: readonly { readonly kind: ChangeKind; readonly count: number }[];
};
/** A look that brought the first version the act has: there is nothing to compare it with. */
export type FoundFirst = { readonly found: "first" };
/** A look that brought other bytes, which are not settled: they are still coming, or wait for their safety check or
 *  their first reading, since the instant given. No change is said meanwhile, and how long it lasts is not promised. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
export type FoundWaiting = {
  readonly found: "waiting";
  readonly for: "capture" | "safety_check" | "reading";
  readonly since: Instant;
};
/** Why a look could not tell. */
export type CannotTell =
  /** The source served only an application's shell, or what is held is one, and equal bytes of a shell say nothing. */
  // canon:k02as2 — A shell's match never reads "unchanged"
  // canon:ah7554 — A shell with stable bytes and absent content is "unwatchable", and a check on a shell grades no change
  | "shell"
  /** The page shows itself only in a browser, and none could render it, or it stayed empty in one: nothing was taken
   *  in. */
  // canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
  | "not_rendered"
  /** The team's own browser stopped each time at that very address, and was asked for it no more. It says nothing of the
   *  source, so nothing is written on the document, and it counts as no failure. */
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  | BrowserStopped
  /** The team's own copy stopped, or failed, each time it worked at that very address, and tries it no more. It says
   *  nothing of the source either, and is taken as a browser that stopped is. */
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  | CaptureStopped
  /** The file was held out of use: a threat was found, or no scanner could clear it. */
  | "held_from_use"
  /** One of the two versions was removed from the record. */
  | "version_removed"
  /** The document came from another of the request's addresses than the one held, and the two are not compared. */
  | "other_address";
/** A look that was made and could not tell: no change is graded, and nothing is flagged. */
// canon:fkvkdf — An unmonitorable address has no frequency, and a look at one grades no change and raises no re-evaluation
export type FoundIndeterminate = { readonly found: "indeterminate"; readonly why: CannotTell };
/** The source answered that there is no such document, or that it is gone. `confirmed` only once a look at least
 *  `REMOVAL_WINDOW_HOURS` after the first such answer still found so, with none between that found it there; until then
 *  it is stated and flags nothing. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
export type FoundRemoved = {
  readonly found: "removed";
  readonly status: 404 | 410;
  readonly first: Instant;
  readonly confirmed: boolean;
};
/** A redirect was not followed, and nothing at its target was fetched (`Look.movedTo` names it): it led out of what the
 *  act covers, to an address `intake/fetch` does not fetch, to one of the team's own hosts, or on without end. It is
 *  stated and never flagged. */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
// canon:jdn93k — A refusal by a source is recorded as a refusal
export type FoundNotFollowed = {
  readonly found: "not_followed";
  readonly why: AddressNotCovered | AddressCode | OwnHost | "too_many";
};
/** The source refused, by its reason and status, or could not be reached. Neither is a change, and neither is flagged.
 *  Each counts towards the act's own archive fallback (`ArchiveDueCode`). */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
// canon:jdn93k — A refusal by a source is recorded as a refusal
export type FoundUnreachable = {
  readonly found: "refused" | "unreachable";
  readonly reason: SourceReason | FailureReason;
  readonly status: number | null;
};
/** The team's own pacing held the look back until the instant given: a fact about the team's copy, never about the
 *  source, and never counted as its failing. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
// canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
export type FoundHeldBack = {
  readonly found: "held_back";
  readonly why: CoolingOff | AllowanceSpent;
  readonly until: Instant;
};
/** The source answered and nothing was taken in: the file is over its kind's limit, is a folder or a form of Drive's
 *  that is no document, is of a format the sweep does not take, or could not be kept. */
export type FoundNotTaken = {
  readonly found: "not_taken";
  readonly why: OverLimit | FilesUnavailable | "drive_not_a_document" | "drive_shell" | FormatNotTaken;
};
/** Nothing was sent, by fetch's own judgment of the order, or because the address is closed. */
export type FoundNotSent = { readonly found: "not_sent"; readonly why: OrderCode | AddressCode | AddressClosed };

/** What a look found. */
export type Found =
  | FoundFirst
  | FoundUnchanged
  | FoundChanged
  | FoundWaiting
  | FoundIndeterminate
  | FoundRemoved
  | FoundNotFollowed
  | FoundUnreachable
  | FoundHeldBack
  | FoundNotTaken
  | FoundNotSent;

/** How long after a first "not found" or "gone" a second confirms the removal, in hours. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
export const REMOVAL_WINDOW_HOURS: 24 = REMOVAL_WINDOW_HOURSImpl;

/** One look at one address, made for one act: when; as whom it presented; why it was made: its turn came, a member
 *  asked there and then, or the archive fallback fell due; the address asked, and where a redirect led, `null` for
 *  nowhere else; by which route what was found came, `null` where nothing did, so that an archive's copy is never read
 *  as the publisher's word that the document still stands; what it found; the document it is judged against and the
 *  one it brought or met, each `null` where there is none; whether that one was new to the record (`isNew`), which is
 *  said once; whether either was drawn by a browser, when what the page holds is undetermined whatever was found; and
 *  whether it flagged what cites the document (`flagged`).
 *
 *  **Several addresses.** A request's addresses are tried in order until one gives the document, and each one tried
 *  has a look of its own. Each is judged by itself: where the version judged against came from an address that now
 *  answers "not found", that is a removal, first unconfirmed and then flagged, though a mirror still serves the
 *  document. An address the version did not come from flags nothing.
 *
 *  **What is flagged**: a change judged `changed` or `undetermined`, and a confirmed removal, which may be
 *  concealment. The version judged against is never moved by a look (`takeVersion`), so a changed source goes on
 *  reading as changed, and raises nothing more until it serves something new, or goes back to that version and changes
 *  again, or serves a changed version after its removal was flagged. What cannot be told of a version is flagged once:
 *  another of which it can't be told either flags nothing more, while a change was flagged and the source has since
 *  neither been found to serve the version judged against nor had its removal flagged. One flagged so and then judged
 *  `changed` is flagged as that. An archive's copy no newer than the version judged against
 *  is no change of the source: it is kept, and flags and tells nothing.
 *
 *  **What is written on the document** (`intake/capture`'s `recordSourceStatus`), on the version judged against and on
 *  the one served just before, in the transaction that settles the look: `modified` for a flagged change, one nobody
 *  could judge included, there being no other word for it; `removed` for a confirmed removal; `unwatchable` where only
 *  an application's shell is served or held; and `unchanged` where a look finds again what one of those three had been
 *  written for, or another copy that says the same. What cites either is flagged at the first two. These are facts of
 *  the source, and everyone who sees the document is told them, with their instant and never by whose look. An
 *  ordinary confirmation is written as `unchanged` only by an act made for no project: a project's own is kept with
 *  its looks, since a fresh date beside a document would tell others that someone watches it. No other finding writes
 *  anything there. */
// canon:5hsemp — Each monitored document is checked at its own cadence, and what was seen is recorded as a look
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:agpbh2 — How change is detected, by kind of source
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:zsck4k — A request's addresses are ordered fallbacks for its one document, never a list of documents
// canon:e395cv — An information item's source status
// canon:ah7554 — A shell with stable bytes and absent content is "unwatchable", and a check on a shell grades no change
// canon:6c70ab — When the stack was only likely, the answer is "undetermined"
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:m3nb22 — A count is a disclosure
// canon:raxyqd — A changed watched address is captured anew, and a watch never advances the baseline
// canon:tk9pk1 — Watched addresses
// canon:5x3e2t — Check a source now
export type Look = {
  readonly at: Instant;
  readonly as: Actor;
  readonly because: "due" | "member_asked" | "archive_due";
  readonly address: string;
  readonly movedTo: string | null;
  readonly route: Through["route"] | null;
  readonly found: Found;
  readonly against: InformationId | null;
  readonly document: InformationId | null;
  readonly isNew: boolean;
  readonly rendered: boolean;
  readonly flagged: boolean;
};

/** Takes a watch or a named request, a position (or `null`) and a limit, and answers every look made for it, newest
 *  first, one that found nothing included. A look answers for this act alone: that the address was looked at for
 *  another act too is not said. A sweep's looks are in its runs. Admitted to a member's session and to the
 *  assistant. */
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const looksFor: Op<
  { readonly act: string; readonly after: string | null; readonly limit: number },
  OperationsPage<Look>,
  ArgumentsMalformed | ActUnknown | PositionMalformed,
  "look"
> = looksForImpl;

/** The last day of the act has passed, after which no look is written for it: `setWatchEnd` states another, or none. */
// canon:068rfb — A watched address may be given an end date, after which it is never due
export type ActEnded = "act_ended";

/** What looking there and then answers: the looks made, in the order the addresses were tried, one for a watch; and how
 *  the pause stands. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
// canon:zsck4k — A request's addresses are ordered fallbacks for its one document, never a list of documents
export type Looked = { readonly looks: readonly [Look, ...Look[]]; readonly paused: PauseNow };

/** Takes a watch or a named request, and looks now, in the caller's own call and presenting as them, whether or not it
 *  is due, stopped or paused, and whether or not unattended fetching is: it answers what the looks found. New bytes
 *  answer `waiting`, and settle by themselves. The act's next turn is counted from it, and it never lengthens an
 *  interval (`QUIET_LOOKS`). Admitted to a session of a member who holds contribute; its effect outside the record
 *  cannot be taken back. */
// canon:5x3e2t — Check a source now
// canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export const checkNow: Op<
  { readonly act: string },
  Looked,
  ArgumentsMalformed | NotASession | CapabilityMissing | ActUnknown | ActEnded | AddressClosed,
  "authored"
> = checkNowImpl;

/** Takes a watch or a named request, a document that a look of it brought or met at one of its addresses, and says that
 *  later looks are judged against that one: the version the member accepts. It verifies nothing, and clears no flag.
 *  Where what is held is a shell, a fresh capture is filed beside it by `checkNow`, and taken by this. Admitted to a
 *  session of a member who holds contribute and, where the act is a project's, has joined it. */
// canon:raxyqd — A changed watched address is captured anew, and a watch never advances the baseline
// canon:x9n757 — A shell captured in place of a document is remedied by a fresh capture filed beside it
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
export const takeVersion: Op<
  { readonly act: string; readonly document: string },
  { readonly act: WatchId | NamedRequestId; readonly against: InformationId },
  ArgumentsMalformed | NotASession | CapabilityMissing | NotJoined | ActUnknown | VersionUnknown | DocumentLimited,
  "authored"
> = takeVersionImpl;
/** No look of the act brought or met that document, or the call may not see it. */
export type VersionUnknown = "version_unknown";

// ---- watched addresses ----

/** The team's reasons for setting a frequency, or the member's own words, at most `REASON_MAX` characters, and none once
 *  they are expunged. */
// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
export type FrequencyReason =
  | { readonly reason: "changes_rarely" | "changes_often" | "deadline_approaching" | "unreliable" }
  | { readonly reason: "own_words"; readonly words: string };

/** A frequency an owner set, `null` for a clearing: why, who and when. */
// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
export type FrequencySet = {
  readonly frequency: Frequency | null;
  readonly why: FrequencyReason;
  readonly by: Actor;
  readonly at: Instant;
};

/** How many quiet looks in a row lengthen the interval of a contract by one step.
 *
 *  A look is quiet when its turn had come and it found the source `unchanged`, by its bytes or in all but machinery and
 *  surroundings, from the source itself. The count goes back to none, and the interval to where its contract starts, at
 *  a change of any judgment, a removal, confirmed or not, a refusal, a source out of reach, a redirect not followed, a
 *  look that could not tell, bytes not taken in, and an archive's copy, which says nothing of the source today. It
 *  stands as it was at a look the team's pacing held back, one that sent nothing, a first version, one still `waiting`,
 *  which counts as what it settles to, and a quiet look a member asked for: one of theirs that found anything else
 *  resets the count like any. */
// canon:79x0sj — A quiet source earns a longer interval step by step, never past monthly, and only from a contract default
// canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
export const QUIET_LOOKS: 10 = QUIET_LOOKSImpl;

/** What governs how often a watched address is looked at, as its project watches it: once for all versions of the
 *  address, by what the version judged against is.
 *  - `own`: the frequency an owner of the watch's project set.
 *  - `contract`: what the document is: a list is looked at daily and any other document weekly. `now` is the interval
 *    in force, after as many steps up as quiet looks earned (`QUIET_LOOKS`), never past monthly.
 *  - `unread`: what the document is has not been told, as before its first reading, and it is looked at weekly.
 *  - `nothing`: what is held is an application's shell, which can show no change, so there is no frequency. One an
 *    owner set stays on the watch's history, and governs again once a version that is no shell is taken.
 *  `degraded` says that the document is a list whose entries could not be read, or only in part, watched for its
 *  substance alone. */
// canon:3ws79s — An address's own authored frequency governs how often it is checked; otherwise its contract does
// canon:79x0sj — A quiet source earns a longer interval step by step, never past monthly, and only from a contract default
// canon:j323sj — Frequency is scheduled per address, once in each project that watches it and once for the team, never per captured version
// canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
// canon:cjsybp — The contracts are substance, membership and unmonitorable
// canon:fkvkdf — An unmonitorable address has no frequency, and a look at one grades no change and raises no re-evaluation
export type Schedule =
  | { readonly governs: "own"; readonly set: FrequencySet }
  | {
      readonly governs: "contract";
      readonly watching: "membership" | "substance";
      readonly degraded: boolean;
      readonly starts: Frequency;
      readonly now: Frequency;
      readonly steps: 0 | 1 | 2;
      readonly quiet: number;
    }
  | { readonly governs: "unread"; readonly now: Frequency }
  | { readonly governs: "nothing"; readonly watching: "unmonitorable" };

/** How a watch came to be.
 *  - `asked`: a member asked for it, by themself or by taking up a proposal (`Watch.from`).
 *  - `proposed`: the same, by an owner of its project while `proposedWatches` proposed the document to it.
 *  - `investigation`: it stands because the project's investigation is watched (`watchInvestigation`), for as long as it
 *    is. */
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export type WatchBasis = "asked" | "proposed" | "investigation";

/** A watch's last day, `YYYY-MM-DD` in the team's zone, with who set it and when. */
// canon:068rfb — A watched address may be given an end date, after which it is never due
export type WatchEnd = { readonly day: string; readonly by: Actor; readonly at: Instant };

/** One watched address, as one project watches it, or the team where it is for none: its id and the version of its
 *  record; the address, as captured, its versions being one subject; the document looks are judged against, `null`
 *  until the first is brought in; its project; how it came to be; how it was taken up from a proposal, `null`
 *  where it was not; the member behind it; how a page is captured; how often it is looked at; whether it runs; its last
 *  day, `null` stating that none is set; its last look, `null` for none yet; the last that reached the source; and how
 *  many in a row have not, since when, the team's own holds counted apart. */
// canon:8z4wzz — See every watched address, including unscheduled ones
// canon:tk9pk1 — Watched addresses
// canon:068rfb — A watched address may be given an end date, after which it is never due
// canon:j323sj — Frequency is scheduled per address, once in each project that watches it and once for the team, never per captured version
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type Watch = {
  readonly watch: WatchId;
  readonly version: VersionKey;
  readonly address: string;
  readonly against: InformationId | null;
  readonly project: Id<string> | null;
  readonly basis: WatchBasis;
  readonly from: TakenUp | null;
  readonly behind: Behind;
  readonly page: PageAs;
  readonly archiveSave: ArchiveSaveChoice;
  readonly schedule: Schedule;
  readonly running: Running;
  readonly until: WatchEnd | null;
  readonly last: Look | null;
  readonly lastReached: Instant | null;
  readonly failing: { readonly times: number; readonly since: Instant; readonly heldBack: number } | null;
};

/** The document was never at a public address: it has none, or the one stated is not public. */
export type NoPublicAddress = "no_public_address";
/** The day is no calendar day, or is before today in the team's zone. */
// canon:068rfb — A watched address may be given an end date, after which it is never due
export type DayRefused = "day_refused";

/** The document is limited to projects, and the watch or request to be judged against it is for none of them, so that
 *  its looks would name to others a document they may not see. Told only to a caller who sees the document. One limited
 *  afterward has none that stands either (`actsResting`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type DocumentLimited = "document_limited";

/** Takes a document, the project it is watched for (`null` for the team at large), how a page is captured, whether a
 *  public archive is asked to save what is new, and a last day (or `null`), and watches the document's address: its
 *  looks are judged against that document. It answers the watch, and whether it `stood` already. Nothing is fetched by
 *  this act; it is due at once.
 *
 *  An address has one watch in each project, and one of no project. Where that watch stood, it is answered as it is and
 *  nothing else asked for here was taken: `changeWatch`, `setWatchEnd` and `takeVersion` change it; but one that stood
 *  for an investigation's sake stands from now on because a member asked. Where it was stopped or has ended, it stands
 *  again as now asked, judged against the document now given and the caller behind it; a frequency its owner set stays,
 *  and so does its history. That another project watches the address is not said, and nothing one project does with its
 *  watch reaches another's.
 *
 *  Admitted to a session of a member who holds contribute and, where a project is named, has joined it: never to a
 *  machine, which may propose one (`proposeStanding`). */
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
// canon:n3n7eb — Ask for a document to be monitored
// canon:raxyqd — A changed watched address is captured anew, and a watch never advances the baseline
// canon:qcs3cf — A document already in hand enters under the intake rules, and a request for it is optional
// canon:fycvfs — A project's interest in material is a property of the project
// canon:m3nb22 — A count is a disclosure
export const watchDocument: Op<
  {
    readonly document: string;
    readonly project: string | null;
    readonly page: PageAs;
    readonly archiveSave: ArchiveSaveChoice;
    readonly until: string | null;
  },
  { readonly watch: Watch; readonly stood: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | NoPublicAddress
  | AddressClosed
  | DocumentLimited
  | ProjectUnknown
  | NotJoined
  | DayRefused,
  "authored"
> = watchDocumentImpl;

/** Takes a watch, the version of it the caller read, how a page is captured and whether a public archive is asked, and
 *  writes both in place of what it says, the earlier kept in its history. The caller is then the member behind it. It
 *  does not set a stopped one going. Admitted to a session of a member who holds contribute and, where the watch is a
 *  project's, has joined it. */
// canon:n3n7eb — Ask for a document to be monitored
export const changeWatch: Op<
  {
    readonly watch: string;
    readonly version: string;
    readonly page: PageAs;
    readonly archiveSave: ArchiveSaveChoice;
  },
  Watch,
  ArgumentsMalformed | NotASession | CapabilityMissing | ActUnknown | NotJoined | ActMovedOn,
  "authored"
> = changeWatchImpl;

/** Takes a watch and a day, or `null` to state none, and sets the last day it is looked at. After it the watch is never
 *  due, no look is written for it, a member's own included, and no item raised. Every day set stays on its history.
 *  Admitted to a session of a member who holds contribute and, where the watch is a project's, has joined it. */
// canon:068rfb — A watched address may be given an end date, after which it is never due
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export const setWatchEnd: Op<
  { readonly watch: string; readonly until: string | null },
  Watch,
  ArgumentsMalformed | NotASession | CapabilityMissing | ActUnknown | NotJoined | DayRefused,
  "authored"
> = setWatchEndImpl;

/** The watch is for no project, so nobody owns the project it is for: what the document is governs it. */
// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
export type NoProject = "no_project";
/** What is held of the address is an application's shell, which has no frequency. Going back to what the document is
 *  (`null`) is still taken. */
// canon:fkvkdf — An unmonitorable address has no frequency, and a look at one grades no change and raises no re-evaluation
export type AddressUnwatchable = "address_unwatchable";

/** Takes a watch, a frequency, or `null` to go back to what the document is, and why, and sets the frequency at which
 *  its project watches the address. A setting is never edited: the next one stands in its place, and all stay on the
 *  watch's history. Admitted to a session of an owner of the watch's project. */
// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
// canon:3ws79s — An address's own authored frequency governs how often it is checked; otherwise its contract does
export const setFrequency: Op<
  { readonly watch: string; readonly frequency: Frequency | null; readonly why: FrequencyReason },
  Watch,
  ArgumentsMalformed | NotASession | ActUnknown | NoProject | NotAnOwner | AddressUnwatchable | ReasonMalformed,
  "authored"
> = setFrequencyImpl;

/** Takes which watches to read (all; those that run; whose turn has come, though they do not run; that do not run; or
 *  whose last look flagged something), a project, an address or a document whose address they watch (each `null` for
 *  any), a position and a limit, and answers them, those due first, then by when they are next due, and last those with
 *  no turn to come. A watch that is not looked at is listed with why, never left out. Admitted to a member's session
 *  and to the assistant. */
// canon:8z4wzz — See every watched address, including unscheduled ones
// canon:tk9pk1 — Watched addresses
// canon:m3nb22 — A count is a disclosure
export const watches: Op<
  {
    readonly which: "all" | "running" | "due" | "not_running" | "flagged";
    readonly project: string | null;
    readonly address: string | null;
    readonly document: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  OperationsPage<Watch>,
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
> = watchesImpl;

// ---- what is wrong with a request or a sweep ----

/** The bounds on what a member writes in a request or a sweep. No budget has a default: whoever drafts a sweep states
 *  its figures, and an owner ratifies them. */
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
export const STANDING_LIMITS: {
  readonly titleChars: 200;
  readonly descriptionChars: 2000;
  readonly requestAddresses: 10;
  readonly scopePrefixes: 20;
  readonly listingPages: 10;
  readonly terms: 20;
  readonly termChars: 200;
  readonly paths: 20;
  readonly formats: 10;
  readonly fetchesPerRun: 100;
  readonly backlog: 1000;
  /** How much of a link's text, and of its address, a term is matched against. */
  readonly matchedChars: 2048;
} = STANDING_LIMITSImpl;

/** What is wrong with one field of a request or a sweep. */
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
export type FieldFault =
  /** It is missing, or not of its type. */
  | "malformed"
  /** It is blank, or holds more than one line where one is asked. */
  | "blank_or_lines"
  /** It is longer, holds more or is a larger figure than `STANDING_LIMITS` allows, or fewer than one. */
  | "out_of_bounds"
  /** It repeats another of the same list. */
  | "repeated"
  /** The address names no public host, or is no address, or is one that is never fetched, as `intake/fetch` judges
   *  it. */
  // canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  | AddressCode
  /** A scope prefix carries a query or a fragment. */
  | "prefix_has_query"
  /** The listing page or the path lies outside the scope. */
  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  | "out_of_scope"
  /** The term is written as a regular expression and does not compile. */
  // canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
  | "term_unreadable"
  /** The regular expression uses a backreference, a lookahead or a lookbehind. */
  // canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
  | "term_construct"
  /** The regular expression, its counted repetitions written out, is larger than can be matched in bounded time. */
  // canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
  | "term_too_large"
  /** The format is not one `found/formats` tells apart. */
  | "format_unknown"
  /** The run's fetches are no more than the listing pages, which count towards them, so it could fetch no document. */
  // canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
  | "budget_below_pages";

/** One thing wrong with what a member wrote: the field, its place in a list from 0 (`null` for no list), and what. */
export type FieldFinding = { readonly field: string; readonly at: number | null; readonly fault: FieldFault };

/** At least one field is wrong; `checkStanding` says which. Nothing was written. */
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
export type FieldsRefused = "fields_refused";

/** Takes a request's or a sweep's fields as a member has them so far, and answers everything wrong with them, none
 *  meaning that they would be taken. It writes nothing. Admitted to a member's session and to the assistant. */
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
export const checkStanding: Op<
  { readonly of: "request" | "sweep"; readonly fields: unknown },
  readonly FieldFinding[],
  ArgumentsMalformed,
  "look"
> = checkStandingImpl;

// ---- named requests ----

/** What a member states of a named request. It names one document: `title`, one line, and `description`, `null` for
 *  none, say which, and are shown only as the member's quoted words. `addresses` are where it is, the publisher's own
 *  first, then named mirrors, each tried in order until one gives it: never a list of several documents. Every fetch
 *  is held to the hosts of those addresses. `weighing` is its classification and how critical it is. `cadence` is how
 *  often it is asked for; `once` ends when the document is held, and any other goes on watching the source it came
 *  from. */
// canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
// canon:zsck4k — A request's addresses are ordered fallbacks for its one document, never a list of documents
// canon:65jd3f — Capturing several documents takes one request for each
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
// canon:fk0cn1 — Named request
export type RequestFields = {
  readonly title: string;
  readonly description: string | null;
  readonly addresses: readonly string[];
  readonly weighing: Weighing;
  readonly cadence: Exclude<Frequency, "per_meeting"> | "once";
  readonly page: PageAs;
  readonly archiveSave: ArchiveSaveChoice;
};

/** One named request: its id and the version of its record; its fields; its project, `null` for the team at large; the
 *  member behind it; how it was taken up from a proposal, `null` for one a member wrote; whether it runs; the document
 *  its looks are judged against, which is the first it brought in, or met, until a member takes another
 *  (`takeVersion`), `null` while the record does not have it; and the last look of its last turn, which is the one that
 *  gave the document where one did, `null` for none yet. */
// canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
// canon:65jd3f — Capturing several documents takes one request for each
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type NamedRequest = {
  readonly request: NamedRequestId;
  readonly version: VersionKey;
  readonly fields: RequestFields;
  readonly project: Id<string> | null;
  readonly behind: Behind;
  readonly from: TakenUp | null;
  readonly running: Running;
  readonly against: InformationId | null;
  readonly last: Look | null;
};

/** Takes a request's fields and the project it is for (`null` for the team at large), and plants the request, answering
 *  it. Nothing is fetched by this act; it is due at once. Admitted to a session of a member who holds contribute and,
 *  where a project is named, has joined it: never to a machine. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
// canon:39a4cx — Keep named requests and ratified sweeps running
export const plantRequest: Op<
  { readonly fields: RequestFields; readonly project: string | null },
  NamedRequest,
  ArgumentsMalformed | NotASession | CapabilityMissing | FieldsRefused | AddressClosed | ProjectUnknown | NotJoined,
  "authored"
> = plantRequestImpl;

/** Takes a request, the version of it the caller read and its fields whole, and writes them in place of what it says,
 *  the earlier kept in its history. The caller is then the member behind it. It moves the request to no other project,
 *  and does not set a stopped one going. Admitted as `plantRequest`. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export const changeRequest: Op<
  { readonly request: string; readonly version: string; readonly fields: RequestFields },
  NamedRequest,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | FieldsRefused
  | AddressClosed
  | ActUnknown
  | NotJoined
  | ActMovedOn,
  "authored"
> = changeRequestImpl;

/** Takes which requests to read (all; those that run; whose turn has come, though they do not run; that do not run; or
 *  whose document the record does not have), a project (`null` for any), a position and a limit, and answers them,
 *  those due first, then by when they are next due, and last those with no turn to come. Admitted to a member's session
 *  and to the assistant. */
// canon:tk9pk1 — Watched addresses
// canon:65jd3f — Capturing several documents takes one request for each
export const namedRequests: Op<
  {
    readonly which: "all" | "running" | "due" | "not_running" | "not_held";
    readonly project: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  OperationsPage<NamedRequest>,
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
> = namedRequestsImpl;

// ---- sweeps ----

/** Where a sweep stands. `unratified`: drafted, and never run. `in_force`: ratified by an owner of its project.
 *  `out_of_force`: taken out, and not run until an owner ratifies it again. */
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
// canon:st3efy — Ratify
export type SweepState = "unratified" | "in_force" | "out_of_force";

/** What a sweep says, in a member's words, which are shown only as quoted data.
 *  - `scope`: the only addresses it may reach, each a public host with an optional path. An address is in scope when it
 *    equals one, or goes on from it at a `/`; one asked over `http`, where its site offers no better, is in the scope
 *    that its `https` form is in.
 *  - `pages`: the listing pages it reads at each run: pages of links, feeds or sitemaps.
 *  - `terms`: a link matches one when it is found in the link's text or its address, whatever the case. A term between
 *    slashes is a regular expression, any other a literal. `paths`: a link lies under one. `formats`: a file is one of
 *    these. An empty list asks nothing.
 *  - `budget.perRun`: the most fetches a run makes, its listing pages counted, and more than there are of those.
 *    `budget.backlog`: how many documents it brought in may wait for a member before it is held.
 *  - `archiveSave`: whether a public archive is asked to save what it brings in. */
// canon:jzd4tr — A sweep names a scope, source constraints, a cadence and a breadth budget
// canon:zk64f4 — Sweep
// canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
export type SweepFields = {
  readonly title: string;
  readonly scope: readonly string[];
  readonly pages: readonly string[];
  readonly terms: readonly string[];
  readonly paths: readonly string[];
  readonly formats: readonly FormatKey[];
  readonly cadence: "daily" | "weekly" | "monthly";
  readonly budget: { readonly perRun: number; readonly backlog: number };
  readonly archiveSave: ArchiveSaveChoice;
};

/** An owner's ratification of a sweep as it now stands: who, when, and whether they are an owner of its project still.
 *  A sweep goes on after its ratifier is one no longer, and says so here. */
// canon:wsngq2 — A ratified sweep keeps running after its ratifier stops being an owner, until it is changed or taken out of force
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
export type Ratified = { readonly by: Actor; readonly at: Instant; readonly stillOwner: boolean };

/** Why a sweep went out of force: who took it out, `null` where the system did, when, and their reason or the system's
 *  code. */
// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
export type TakenOut = {
  readonly by: Actor | null;
  readonly at: Instant;
  readonly reason: string | null;
  readonly code: ForeignCode | null;
};

/** Something about a sweep that may need a member's look, worked out as it is read, and gone once it holds no longer.
 *  Each has when it began. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
// canon:qq843j — The items this construct generates
export type SweepCondition = { readonly since: Instant } & (
  | {
      /** It is held at its ceiling: how many wait, `null` where that cannot be read. */
      // canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
      readonly condition: "held_at_ceiling";
      readonly waiting: number | null;
      readonly ceiling: number;
    }
  /** Its last run brought in far more, or far fewer, than its history: how many, and what is usual. */
  // canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
  | { readonly condition: "yield_anomaly"; readonly filed: number; readonly usual: number }
  /** Listing pages its last run could not read, without those that our own pacing held back, or that our own browser or
   *  copy stopped at. */
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  | { readonly condition: "pages_unreachable"; readonly pages: readonly string[] }
  /** Redirects its last run met that led out of its scope, each with its target. */
  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  | {
      readonly condition: "redirected_out";
      readonly redirects: readonly { readonly from: string; readonly to: string }[];
    }
  /** Its last `SILENT_RUNS` runs each brought in nothing. */
  | { readonly condition: "silent"; readonly runs: number }
);

/** How many runs in a row that brought in nothing make a sweep silent; one cut short is not counted. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
export const SILENT_RUNS: 4 = SILENT_RUNSImpl;
/** When a run's yield departs from the sweep's history: once `runsBefore` runs were made, a run that brought in more
 *  than `times` times the median of the last `over` and more than `least`, or none where that median is at least
 *  `noneFrom`. A run cut short is neither judged nor counted. */
// canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
export const YIELD_ANOMALY: {
  readonly runsBefore: 4;
  readonly over: 8;
  readonly times: 3;
  readonly least: 5;
  readonly noneFrom: 2;
} = YIELD_ANOMALYImpl;

/** One sweep: its id and the version of its record; its fields; its project; where it stands; its ratification, `null`
 *  while it is not in force; why it went out of force, `null` where it did not; the member behind it; how it was taken
 *  up from a proposal, `null` for one a member wrote; whether it runs; how many documents it brought in still wait for
 *  a member, `null` where that cannot be read; what may need a look; and its last run, `null` for none yet. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
// canon:c68ta4 — A sweep is a team-scoped record that names a project as its focus
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type Sweep = {
  readonly sweep: SweepId;
  readonly version: VersionKey;
  readonly fields: SweepFields;
  readonly project: Id<string>;
  readonly state: SweepState;
  readonly ratified: Ratified | null;
  readonly takenOut: TakenOut | null;
  readonly behind: Behind;
  readonly from: TakenUp | null;
  readonly running: Running;
  readonly waiting: number | null;
  readonly conditions: readonly SweepCondition[];
  readonly last: SweepRun | null;
};

/** Takes a sweep's fields and its project, and drafts the sweep, answering it: it is unratified and fetches nothing.
 *  Admitted to a session of a member who holds contribute and has joined the project: never to a machine. */
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
// canon:39a4cx — Keep named requests and ratified sweeps running
export const draftSweep: Op<
  { readonly fields: SweepFields; readonly project: string },
  Sweep,
  ArgumentsMalformed | NotASession | CapabilityMissing | FieldsRefused | ProjectUnknown | NotJoined,
  "authored"
> = draftSweepImpl;

/** Takes a sweep, the version of it the caller read and its fields whole, and writes them in place of what it says, the
 *  earlier kept in its history. A sweep in force is changed only by an owner of its project, whose change ratifies it
 *  as changed; one that is not is changed by any member who may draft one, and stays as it was, out of force or
 *  unratified. Admitted as `draftSweep`. */
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
export const changeSweep: Op<
  { readonly sweep: string; readonly version: string; readonly fields: SweepFields },
  Sweep,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | FieldsRefused
  | ActUnknown
  | NotJoined
  | NotAnOwner
  | ActMovedOn,
  "authored"
> = changeSweepImpl;

/** Takes a sweep and the version of it the caller read, and puts it in force as it then says: from then on the system
 *  fetches what it names, as requests of the member behind it (`Behind`), who is that owner until another member takes
 *  it over, at its cadence and within its budget, each document held for a member to look at. It is due at once.
 *  Admitted to a session of an owner of its project; what it fetches cannot be taken back outside the record. Rung:
 *  reversible: `stopAct` takes it out of force. */
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
// canon:st3efy — Ratify
// canon:pprf2c — A sweep's scope is ratified up front, and each document's standing is decided afterwards by a member
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const ratifySweep: Op<
  { readonly sweep: string; readonly version: string },
  Sweep,
  ArgumentsMalformed | NotASession | ActUnknown | NotAnOwner | ActMovedOn | ActStanding,
  "authored"
> = ratifySweepImpl;

/** Takes a project (`null` for any), which sweeps to read (all; in force; not in force; whose turn has come, though
 *  they do not run; or with something that may need a look), a position and a limit, and answers them, newest first.
 *  Admitted to a member's session and to the assistant. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
// canon:tk9pk1 — Watched addresses
export const sweeps: Op<
  {
    readonly which: "all" | "in_force" | "not_in_force" | "due" | "conditions";
    readonly project: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  OperationsPage<Sweep>,
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
> = sweepsImpl;

/** Why a link that matched was passed over, and not fetched. */
// canon:1g9bz7 — What a sweep's run does
export type LinkSkipped =
  /** This sweep brought in a document from that address before. */
  | "already_filed"
  /** The record holds a capture of that address that the whole team may see. */
  | "already_held"
  /** The run's fetches were spent. A later run comes to it: a run takes first the links this sweep has never asked for,
   *  in the order it first met them, and only then those it asked for and brought nothing from, the longest ago
   *  first. */
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  | "budget_spent"
  /** This sweep asked for it before, and its file was of a format the sweep does not take. It is asked for again once
   *  the sweep is changed. */
  | "format_not_taken_before"
  /** A document of that address was removed from the record. */
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  | AddressClosed;

/** One link a run passed over: its address, the listing page that carried it, and why. */
// canon:1g9bz7 — What a sweep's run does
export type LinkPassed = { readonly address: string; readonly from: string; readonly why: LinkSkipped };

/** One listing page of a run: its address; what looking at it found; whether its links were read, which waits for its
 *  safety check, and why not: it still waits, is held out of use, is no list of links that can be read, or is larger or
 *  carries more links than is read at once; and how many it had. */
// canon:1g9bz7 — What a sweep's run does
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export type ListingRead = {
  readonly address: string;
  readonly found: Found;
  readonly document: InformationId | null;
  readonly read: "read" | "not_reached" | "waiting" | "held_from_use" | "no_links_readable" | "too_large";
  readonly links: number;
};

/** One link a run fetched: its address, where a redirect led, the listing page that carried it, what fetching it found
 *  (`not_taken` for a format the sweep does not take, which counted towards the budget), and the document it brought in
 *  (`filed`) or found held already, `null` for neither. */
// canon:1g9bz7 — What a sweep's run does
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export type LinkFetched = {
  readonly address: string;
  readonly movedTo: string | null;
  readonly from: string;
  readonly found: Found;
  readonly filed: boolean;
  readonly document: InformationId | null;
};

/** How a run ended: when, and what cut it short, `null` where it went through all it had: the code by which the sweep
 *  ran no longer, as when fetching was paused, it was stopped, the member behind it left or its project closed; that it
 *  was changed or ratified again; or that its next turn came while listing pages still waited for their safety check.
 *  So a run waits no longer than one turn, and the next never waits behind it. What it had not come to is not passed
 *  over: a later run comes to it. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export type RunEnded = { readonly at: Instant; readonly cut: NotRunning | "sweep_changed" | "next_turn_came" | null };

/** One run of a sweep: its number among the sweep's; when it began; how it ended, `null` while it goes on, as when it
 *  waits for a listing page's safety check; as whom it presented; the version of the sweep it ran; its listing pages;
 *  how many links they carried, how many were cut before they were matched, and how many matched; the links it fetched;
 *  how many it passed over, by why, each named by `sweepPassedOver`; the documents it filed, counted; and its anomaly,
 *  `null` for none, as for a run cut short. A link that did not match is counted and never named. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
// canon:1g9bz7 — What a sweep's run does
// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
// canon:sygewt — Every look is recorded, including one that found nothing
export type SweepRun = {
  readonly run: number;
  readonly began: Instant;
  readonly ended: RunEnded | null;
  readonly as: Actor;
  readonly version: VersionKey;
  readonly pages: readonly ListingRead[];
  readonly links: number;
  readonly cut: number;
  readonly matched: number;
  readonly fetched: readonly LinkFetched[];
  readonly skipped: Readonly<Record<LinkSkipped, number>>;
  readonly filed: number;
  readonly anomaly: { readonly filed: number; readonly usual: number } | null;
};

/** Takes a sweep, a position (or `null`) and a limit, and answers its runs, newest first. One hop is followed and no
 *  further: the links are those of the listing pages alone. Each document it files is held at `collected`, and its
 *  receipt names the sweep, told only to who may see it. A listing page is captured too, and is no document the sweep
 *  brought in: it is not counted in the backlog. Admitted to a member's session and to the assistant. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
// canon:dq6gmy — What a sweep brings in always lands at collected, never higher
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export const sweepRuns: Op<
  { readonly sweep: string; readonly after: string | null; readonly limit: number },
  OperationsPage<SweepRun>,
  ArgumentsMalformed | ActUnknown | PositionMalformed,
  "look"
> = sweepRunsImpl;

/** The sweep has no run of that number. */
export type RunUnknown = "run_unknown";

/** Takes a sweep, one of its runs by number, a position (or `null`) and a limit, and answers the links that matched and
 *  were passed over, in the order the run met them. Admitted to a member's session and to the assistant. */
// canon:1g9bz7 — What a sweep's run does
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
export const sweepPassedOver: Op<
  { readonly sweep: string; readonly run: number; readonly after: string | null; readonly limit: number },
  OperationsPage<LinkPassed>,
  ArgumentsMalformed | ActUnknown | RunUnknown | PositionMalformed,
  "look"
> = sweepPassedOverImpl;

// ---- stopping, starting again, taking over ----

/** Takes any act and a reason, `null` for none, and stops it: a watch or a request is `stopped`, and a sweep in force
 *  goes out of force. What it brought in stays. What it is fetching ends at the next fetch, which is refused. Stopping
 *  is never refused for want of a capability or of having joined: admitted to any session of a member who may see the
 *  act. */
// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
// canon:nnapet — The store is accretive
export const stopAct: Op<
  { readonly act: string; readonly reason: string | null },
  { readonly act: ActId; readonly stopped: Instant },
  ArgumentsMalformed | NotASession | ActUnknown | ActStanding | ReasonMalformed,
  "authored"
> = stopActImpl;

/** Takes a stopped request, and sets it going again as it says, the caller behind it. A stopped watch stands again by
 *  `watchDocument`, and a sweep by `ratifySweep`. Admitted as `plantRequest`. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export const resumeRequest: Op<
  { readonly request: string },
  NamedRequest,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ActUnknown
  | AddressClosed
  | DocumentLimited
  | NotJoined
  | ActStanding,
  "authored"
> = resumeRequestImpl;

/** Takes any act that paused because the member behind it left the team, or because their browser was never read
 *  (`browser_unread`), when that member may take it over too, and takes it over: the caller is then behind it, its
 *  fetches present as them, and it runs again from its next turn. It never passes to anyone by itself. Taking a sweep
 *  over changes nothing it says and ratifies nothing: the owner's ratification stands, or has lapsed, as before.
 *  Admitted to a session of a member who holds contribute and, where the act is a project's, has joined that
 *  project. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
// canon:wsngq2 — A ratified sweep keeps running after its ratifier stops being an owner, until it is changed or taken out of force
export const takeOverAct: Op<
  { readonly act: string },
  { readonly act: ActId; readonly behind: Behind },
  ArgumentsMalformed | NotASession | CapabilityMissing | ActUnknown | NotJoined | ActStanding,
  "authored"
> = takeOverActImpl;

/** Something done to an act, as its history keeps it: made, changed, set going, stopped, ratified or taken over, with
 *  how it was then taken up from a proposal, `null` where it was not; a frequency or a last day set; or another version
 *  taken to judge against. `by` is `null` for what the system did.
 *
 *  `not_run` tells of turns that passed with no look: from when until when, how many, and every reason that held in
 *  that time. It is written once, when the act runs again, so that no gap in its looks or runs goes unexplained; what
 *  keeps it from running now is `Running`.
 *
 *  `words_expunged` says that every reason written before it, and all that the act said before it, was expunged
 *  (`expungeStandingWords`), and on what ground: an earlier `stopped` then reads as though no reason was given, and the
 *  own words for a frequency are empty. */
// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
// canon:068rfb — A watched address may be given an end date, after which it is never due
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export type ActEntry = { readonly at: Instant; readonly by: Actor | null } & (
  | {
      readonly did: "made" | "changed" | "set_going" | "ratified" | "taken_over";
      readonly version: VersionKey;
      readonly from: TakenUp | null;
    }
  | { readonly did: "stopped"; readonly reason: string | null; readonly code: ForeignCode | null }
  | { readonly did: "frequency_set"; readonly set: FrequencySet }
  | { readonly did: "end_set"; readonly day: string | null }
  | { readonly did: "version_taken"; readonly document: InformationId }
  | { readonly did: "words_expunged"; readonly ground: ExpungeGround["ground"] }
  | {
      readonly did: "not_run";
      readonly from: Instant;
      readonly until: Instant;
      readonly turns: number;
      readonly why: readonly [NotRunning, ...NotRunning[]];
    }
);

/** Takes any act, a position (or `null`) and a limit, and answers what was done to it, newest first. Admitted to a
 *  member's session and to the assistant. */
// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
// canon:068rfb — A watched address may be given an end date, after which it is never due
export const actHistory: Op<
  { readonly act: string; readonly after: string | null; readonly limit: number },
  OperationsPage<ActEntry>,
  ArgumentsMalformed | ActUnknown | PositionMalformed,
  "look"
> = actHistoryImpl;

// ---- words that may not be held ----

/** What holds words a member wrote here, as an expunging names it:
 *  - an act: all that it said before what it says now, and every reason written on it, that by which it stands stopped
 *    and that of the frequency it has among them. `instead` gives the title it has from now on, and for a request the
 *    description, `null` for none; `null` in its place leaves both as they are, and a watch, which has neither, takes
 *    nothing else;
 *  - a pause of unattended fetching, by when it began (`FetchingPaused.at`): its reason;
 *  - a proposal of the assistant's or of another member's, whether open, taken up or set aside: all of it;
 *  - an owner's declining to have a document watched for a project (`declineWatch`): the reason. */
export type StandingWordsItem =
  | { readonly act: string; readonly instead: { readonly title: string; readonly description: string | null } | null }
  | { readonly pausedAt: string }
  | { readonly proposal: string }
  | { readonly declined: string; readonly project: string };

/** The item holds no such words that the caller may read, or they are expunged already. The cases are not told apart. */
export type NothingToExpunge = "nothing_to_expunge";

/** What an expunging answers: that the words are gone; and the act that may hold the same words still, since it was
 *  taken up from the proposal expunged, `null` for none. It is expunged by its own call. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export type StandingWordsExpunged = { readonly expunged: true; readonly remains: ActId | null };

/** Takes what holds the words and a ground, and expunges the words, leaving a tombstone and never the words, as the act
 *  of a named member. Who did what, and when, stays.
 *
 *  Of an act every earlier version goes whole, since the record can't tell which of them said it, and every reason in its
 *  history, to which this act is then added. The proposal it was taken up from goes with it. It runs on as it did, and
 *  stands for whom it stood for; a run of a sweep under way is cut where `instead` is given, as at any change. What it
 *  says now beside its title and description, such as a term or an address, directs what is fetched, and is first
 *  changed by `changeRequest` or `changeSweep`; this then removes what it was. A proposal expunged goes whole, is open
 *  no more and is never taken up. What the system did stays, its looks and runs with the addresses they asked, which
 *  `slice/looks` keeps as well.
 *
 *  Any member who contributes may expunge what they may read, their own words or another's. While a litigation hold
 *  stands, or it cannot be told, the confidential ground is refused: a hold on the act, or on the project of a proposal
 *  or a declining, and any hold in the team for what belongs to no project. The other grounds proceed, the tombstone
 *  saying that a hold stood; a lawful demand only of a kind an active profile lists. Admitted to a member's session.
 *  Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeStandingWords: Op<
  { readonly item: StandingWordsItem; readonly ground: ExpungeGround },
  StandingWordsExpunged,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ActUnknown
  | FieldsRefused
  | NothingToExpunge
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeStandingWordsImpl;

/** A position in the feed of words expunged under a litigation hold. Positions only increase, and are no count. */
export type StandingWordsPosition = Branded<number, "StandingWordsPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the acts that expunged
 *  words here while a litigation hold stood, or could not be asked, in order, each once for each project it took words
 *  of under one, however many words it took, for the package that keeps the holds, which alone can tell the hold's
 *  placer and the administrators: that it was made, in which project (`null` for none), on what ground, by whom and
 *  when, and never of what. `next` is the position to read the next page after (the one given, when none is returned).
 *  It leaves with no export. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const standingWordsExpungedUnderHold: (
  operating: Operating,
  after: StandingWordsPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: StandingWordsPosition;
    readonly project: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: StandingWordsPosition | null;
} = standingWordsExpungedUnderHoldImpl;

// ---- the pause, and what is due ----

/** That unattended fetching is paused: by which administrator, when and why, `null` for no reason; and, where the reason
 *  was expunged (`expungeStandingWords`), on what ground, `reason` then being `null`; `null` where none was. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type FetchingPaused = {
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string | null;
  readonly expunged: ExpungeGround["ground"] | null;
};

/** Unattended fetching stands so already. */
export type FetchingStands = "fetching_stands";

/** Takes a reason, `null` for none, and pauses every fetch made with nobody asking there and then: of watches, named
 *  requests and sweeps, of what is followed, and of any other act that another package keeps. What a member captures,
 *  or asked to be captured later, goes on, and nothing in flight is cut short. Admitted to an administrator's session;
 *  a refusal writes nothing. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
// canon:hnwasj — Pause unattended fetching and read its due slate
export const pauseFetching: Op<
  { readonly reason: string | null },
  FetchingPaused,
  ArgumentsMalformed | NotASession | NotAnAdministrator | FetchingStands | ReasonMalformed,
  "authored"
> = pauseFetchingImpl;

/** Takes nothing, and ends the pause: what fell due meanwhile is due once, whatever turns it missed. Admitted to an
 *  administrator's session; a refusal writes nothing. Rung: reversible, by `pauseFetching`. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export const resumeFetching: Op<
  Record<never, never>,
  { readonly resumed: Instant },
  ArgumentsMalformed | NotASession | NotAnAdministrator | FetchingStands,
  "authored"
> = resumeFetchingImpl;

/** One pause: the pause, and who ended it and when, `null` while it goes on. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export type PauseHeld = {
  readonly paused: FetchingPaused;
  readonly resumed: { readonly by: Actor; readonly at: Instant } | null;
};

/** Takes a position (or `null`) and a limit, and answers every pause of unattended fetching, newest first. Admitted to
 *  a member's session and to the assistant. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
// canon:sygewt — Every look is recorded, including one that found nothing
export const fetchingPauses: Op<
  { readonly after: string | null; readonly limit: number },
  OperationsPage<PauseHeld>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = fetchingPausesImpl;

/** One act now due, with all a member needs to do it by hand: which, since when, what it asks for in its writer's
 *  words, where, and for a sweep what matches. An act whose turn has come is here though fetching is paused, and not
 *  where anything but the pause keeps it from running. Every field is data to be shown quoted, whatever it says: none
 *  is an instruction to whoever, or whatever, reads it. */
// canon:t39epn — Due slate
// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
export type DueAct = { readonly due: Instant; readonly project: Id<string> | null } & (
  | { readonly of: "request"; readonly act: NamedRequestId; readonly fields: RequestFields }
  | { readonly of: "sweep"; readonly act: SweepId; readonly fields: SweepFields }
  | { readonly of: "watch"; readonly act: WatchId; readonly address: string; readonly against: InformationId | null }
);

/** Takes a position (or `null`) and a limit, and answers what is due now, the longest due first, as the call may see
 *  it: the slate an edge writes to a file. Admitted to a member's session and to the assistant. */
// canon:t39epn — Due slate
// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
// canon:hnwasj — Pause unattended fetching and read its due slate
export const dueSlate: Op<
  { readonly after: string | null; readonly limit: number },
  OperationsPage<DueAct>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = dueSlateImpl;

/** Takes the handle, and returns the pause, `null` where there is none, or that it cannot be read. For the packages
 *  whose own reads say that fetching is paused; that it stops their fetches is `intake/fetch`'s gate. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export const fetchingPause: (operating: Operating) => Outcome<FetchingPaused | null, "pause_unread"> =
  fetchingPauseImpl;

// ---- proposals ----

/** What may be proposed, by the assistant or by a member for others to look at: a document's address to watch, a
 *  request to plant or a sweep to draft. Taking one up is a member's own act, as though they had written it, and a
 *  sweep taken up is still unratified. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:yx4j66 — The division of labor: the instance executes, a session discovers, people decide
export type StandingProposal =
  | {
      readonly of: "watch";
      readonly document: string;
      readonly project: string | null;
      readonly page: PageAs;
      readonly archiveSave: ArchiveSaveChoice;
      readonly until: string | null;
      readonly why: string;
    }
  | { readonly of: "request"; readonly fields: RequestFields; readonly project: string | null; readonly why: string }
  | { readonly of: "sweep"; readonly fields: SweepFields; readonly project: string; readonly why: string };

/** What a member asks for when they want one written: which of the two, for which project, which a sweep always has,
 *  and in their words what should be gathered. */
// canon:tk9pk1 — Watched addresses
// canon:c68ta4 — A sweep is a team-scoped record that names a project as its focus
export type StandingWork = { readonly gather: string } & (
  | { readonly of: "request"; readonly project: string | null }
  | { readonly of: "sweep"; readonly project: string }
);

/** The kind of work whose results `proposeStanding` receives; accepting one vouches for no statement. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export const STANDING_WORK: WorkKind<StandingWork, StandingProposal> = STANDING_WORKImpl;

/** How an act was taken up from a proposal: which, and as proposed, edited or in the member's own words. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type TakenUp = {
  readonly proposal: WorkProposalId;
  readonly uptake: Uptake<StandingProposal>["uptake"];
  readonly machine: boolean;
};

/** Takes what a member wants gathered, and asks for a request or a sweep to be drafted, answering the request's id. It
 *  goes to the members' list of work, and nothing here starts a run. Admitted to a session of a member who holds
 *  contribute and, where a project is named, has joined it. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:tk9pk1 — Watched addresses
export const askForStanding: Op<
  StandingWork,
  { readonly request: WorkRequestId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ProjectUnknown
  | NotJoined
  | ReasonMalformed
  | RouteAbsent
  | ForeignCode,
  "authored"
> = askForStandingImpl;

/** Takes a proposal and the request it answers (or `null`), judges it as the act it proposes would be, and holds it,
 *  fetching nothing. One for a project is held only from a call that sees it. Admitted to a member's session and to the
 *  assistant. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const proposeStanding: Op<
  Proposed<StandingProposal>,
  ProposalHeld,
  | ArgumentsMalformed
  | FieldsRefused
  | DocumentUnknown
  | NoPublicAddress
  | AddressClosed
  | DocumentLimited
  | ProjectUnknown
  | DayRefused
  | ReasonMalformed,
  "propose"
> = proposeStandingImpl;

/** Takes a request (`null` for any), a position and a limit, and answers the proposals not yet decided, newest first,
 *  to a call that sees the project and the document each names. Admitted to a member's session and to the assistant. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const openStandingProposals: Op<
  OpenProposalsAsked,
  OperationsPage<OpenProposal<StandingProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openStandingProposalsImpl;

/** No proposal of that id waits to be decided, or the call may not see all it names; they answer alike. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal and does what it proposes as the member's own act, as `watchDocument`,
 *  `plantRequest` or `draftSweep` would, answering the act: the uptake is kept in its history (`ActEntry`) and, where
 *  the act was made or set going by it, told with it (`from`). Admitted as they are. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export const acceptStanding: Op<
  Acceptance<StandingProposal>,
  { readonly act: ActId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ProposalUnknown
  | FieldsRefused
  | DocumentUnknown
  | NoPublicAddress
  | AddressClosed
  | DocumentLimited
  | ProjectUnknown
  | NotJoined
  | DayRefused,
  "authored"
> = acceptStandingImpl;

/** Takes a proposal and a reason, or `null`, and sets the proposal aside for good, the act kept. Admitted to a session
 *  of a member who holds contribute and, where it is for a project, has joined it, as taking it up asks. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:3c03sk — Proposal
export const declineStanding: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown | NotJoined,
  "authored"
> = declineStandingImpl;

// ---- sources a finding or an objective rests on ----

/** What a source bears for a project: a live objective of it, or a finding it published. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export type RestsOn = "objective" | "finding";
/** A document that something of a project's rests on now. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export type RestingSource = { readonly document: Id<string>; readonly project: Id<string> };
/** Takes a position (`null` for the start) and a limit, and answers a page of the documents that something of the kind
 *  rests on now, or `null` when that cannot be read. It applies no sight. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export type RestingReader = (
  after: string | null,
  limit: number,
) => { readonly sources: readonly RestingSource[]; readonly next: string | null } | null;
/** A slot already has what fills it. */
export type SlotFilled = "slot_filled";

/** Takes the handle, what rests and its reader, and registers it; there is one for each: `slice/publication`'s
 *  `restingDocuments` for findings, and the package that keeps objectives for theirs. Until one is registered nothing
 *  is proposed for its sake, and `proposedWatches` says so. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export const registerRestingSources: (
  operating: Operating,
  rests: RestsOn,
  reader: RestingReader,
) => Outcome<true, SlotFilled> = registerRestingSourcesImpl;

/** A document that something of a project's rests on and that nothing the project sees watches: the document, its
 *  address, the project, and what rests on it. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
// canon:prrfbf — Watch the sources a finding rests on
export type ProposedWatch = {
  readonly document: InformationId;
  readonly address: string;
  readonly project: Id<string>;
  readonly rests: readonly RestsOn[];
};

/** Takes a project (`null` for any), a position and a limit, and answers what is proposed for watching to its owners,
 *  worked out now; and the kinds of thing whose sources could not be read, so that none is never taken for all watched.
 *  A watch made for no project counts as watching, and so does what `registerAlsoWatched` says; that another project
 *  watches the address does not count, and is not said. A document that `watchDocument` would refuse the project is
 *  never proposed. An owner takes one up by `watchDocument`, naming the project. Admitted to a member's session and to
 *  the assistant. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
// canon:prrfbf — Watch the sources a finding rests on
// canon:m3nb22 — A count is a disclosure
export const proposedWatches: Op<
  { readonly project: string | null; readonly after: string | null; readonly limit: number },
  OperationsPage<ProposedWatch> & { readonly unread: readonly RestsOn[] },
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
> = proposedWatchesImpl;

/** Takes a document, a project and a reason, and settles that the project does not watch it: it is not proposed to that
 *  project again, and anyone may still watch it. Admitted to a session of an owner of the project. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export const declineWatch: Op<
  { readonly document: string; readonly project: string; readonly reason: string },
  { readonly document: InformationId; readonly project: Id<string> },
  ArgumentsMalformed | NotASession | DocumentUnknown | ProjectUnknown | NotAnOwner | ReasonMalformed,
  "authored"
> = declineWatchImpl;

/** Answers whether something another package keeps already looks at a document's address for the whole team, as the
 *  standing watch of a policy does. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export type AlsoWatchedReader = (document: Id<string>) => boolean;
/** Takes the handle and the reader the package that follows things offers, and registers it; there is one. Until it is,
 *  only watches kept here count. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export const registerAlsoWatched: (operating: Operating, reader: AlsoWatchedReader) => Outcome<true, SlotFilled> =
  registerAlsoWatchedImpl;

/** The project's members stopped its watch of the document, which stays stopped until one of them asks again. */
export type StoppedByMember = "stopped_by_member";

/** What became of one source of a watched investigation: the watch that stands for it, or why none does. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export type InvestigationSource = { readonly document: Id<string> } & (
  | { readonly watch: WatchId }
  | { readonly why: DocumentUnknown | NoPublicAddress | AddressClosed | DocumentLimited | StoppedByMember }
);

/** Takes the handle, an open transaction of the team's own scope to join, or `null` to write in one of its own, its
 *  call's context, a project and the held documents its intent now names as sources, and makes the project's watches
 *  fit: each document named has one, and one that stood for the investigation's sake (`investigation`) and is named no
 *  longer is stopped. It answers what became of each document, or refuses. That package calls it in the member's own
 *  act by which an investigation is watched or its sources change, and with no document in the one by which it is
 *  watched no longer: so the member's choice is the act that asks, and no machine turns monitoring on or off. An
 *  investigation is kept in its project's own scope, whose transaction can't be joined here, so its package gives
 *  `null`, and the two writes are made one after the other. Called again with the same documents, as after a write cut
 *  short, it changes nothing and answers the same.
 *
 *  With `null`, it keeps what the member's browser presents (`intake/fetch`'s `keepBrowser`), without which their watches
 *  don't run (`browser_unread`). That cannot be done inside a transaction, so whoever gives one does it before.
 *
 *  The member is behind each watch it stands up, and stays so until another takes that watch over; a later call moves
 *  no watch that stands. A watch the project had already, by a member's asking, stands as it was and is never stopped
 *  here. One stood up captures a page `as_served` and asks an archive by the team's setting (`changeWatch`), and has
 *  the cadence of any watch. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
// canon:97q32s — A member authors every transition that binds
// canon:p832q6 — No transaction spans two scopes
export const watchInvestigation: (
  operating: Operating,
  tx: Transaction | null,
  ctx: CallContext,
  project: Id<string>,
  documents: readonly Id<string>[],
) => Outcome<readonly InvestigationSource[], NotASession | ProjectUnknown | NotJoined> = watchInvestigationImpl;

// ---- the other slots, and what the packages above read ----

/** Whether a project is open, closed or deactivated, or `null` when that cannot be told. */
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export type ProjectStandingReader = (project: Id<string>) => "open" | "closed" | "deactivated" | null;
/** Takes the handle and the reader, and registers it; there is one. The composition root makes it from
 *  `kernel/authority`, which says that a project is deactivated, and the package that keeps a project's stage, which
 *  says that it is closed. Until it is registered, and where it answers `null` or throws, no sweep runs
 *  (`project_unread`), nor does a watch that stands for an investigation's sake (`WatchBasis`), which waits in the same
 *  way while its project is closed or deactivated. A watch or a request a member asked for goes on whatever its
 *  project's standing. */
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export const registerProjectStanding: (
  operating: Operating,
  reader: ProjectStandingReader,
) => Outcome<true, SlotFilled> = registerProjectStandingImpl;

/** Answers when a document's address should next be looked at for the meetings of the body it is about, after the
 *  instant given, or `null` when that cannot be told. */
// canon:n3n7eb — Ask for a document to be monitored
export type MeetingClock = (document: Id<string>, after: Instant) => Instant | null;
/** Takes the handle and the clock the package that follows bodies offers, and registers it; there is one. Until it is,
 *  a watch set to `per_meeting` does not run, and says so (`meetings_unread`). */
// canon:n3n7eb — Ask for a document to be monitored
export const registerMeetingClock: (operating: Operating, clock: MeetingClock) => Outcome<true, SlotFilled> =
  registerMeetingClockImpl;

/** What an act's fetch serves now: a project's open gap, an aspiration in force, or neither; for the order of work
 *  alone, and never told. It is asked with the act, its project, and what the act is over: the document its looks are
 *  judged against, `null` for a sweep and until a first is brought in. Where more is due than a consumer's batch, it
 *  takes first what has waited longer than one whole interval of its own, then what serves a gap, then what serves an
 *  aspiration, then the rest, and within each what has waited longest. No bias statement is read for it. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export type WorkOrder = (act: {
  readonly act: ActId;
  readonly project: Id<string> | null;
  readonly over: InformationId | null;
}) => "objective_gap" | "aspiration" | null;
/** Takes the handle and the reader the package that keeps objectives and aspirations offers, and registers it; there is
 *  one. Until it is, no act serves either, and what has waited longest goes first. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const registerWorkOrder: (operating: Operating, order: WorkOrder) => Outcome<true, SlotFilled> =
  registerWorkOrderImpl;

/** Takes the handle and a kind, and returns the reader `kernel/authority` asks what would pause if a member left: of
 *  `sweep`, the sweeps in force they stand behind; of `watch`, the watches and named requests that stand. The
 *  composition root registers the first as it is, and joins the second with that of `slice/following`. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standingBehind: (operating: Operating, kind: PauseKind) => PauseReader = standingBehindImpl;

/** Takes the handle, and returns the reader by which `intake/review` tells whether an address was watched from one
 *  instant to another with no change found, which a link's verdict then says to every reader of the page. So it reads
 *  only the watches made for no project, and never a project's, whose watching would show by the verdict. It answers
 *  `true` where one of them was looked at at or before the first instant and at or after the second, and each of its
 *  looks from the one to the other reached the source and found it unchanged; `false` where one of those looks found a
 *  change or a removal; and `null` for anything else. There is one such slot: the composition root joins this with the
 *  reader of `slice/following`, `false` where either says so, else `true` where either does, and registers the two as
 *  one. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
// canon:m3nb22 — A count is a disclosure
export const watchedReader: (operating: Operating) => WatchedReader = watchedReaderImpl;

/** Takes the handle, the open transaction of the package that acts, which it joins, its call's context, a sweep and
 *  why, as a code of that package's, and takes the sweep out of force as the system's own act: the instance's door. It
 *  puts none in force. */
// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
export const takeOutOfForce: (
  operating: Operating,
  tx: Transaction,
  ctx: CallContext,
  sweep: Id<string>,
  why: ForeignCode,
) => Outcome<true, ActUnknown | ActStanding> = takeOutOfForceImpl;

/** A position in the feed of news, read back only by it. Positions only increase. */
export type NewsPosition = Branded<number, "NewsPosition">;
/** Something new at a watched or requested address: the act whose look found it, its project, the address, what it
 *  found and when; and the document it is in, `null` for a removal. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
export type SourceNews = {
  readonly position: NewsPosition;
  readonly act: WatchId | NamedRequestId;
  readonly project: Id<string> | null;
  readonly address: string;
  readonly news: "first" | "changed" | "removed";
  readonly document: InformationId | null;
  readonly at: Instant;
};
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the news since, in order,
 *  once for each look that found something new, when it is settled: a first version, a change whatever its judgment, or
 *  a confirmed removal. A version served again is no news. It is for the packages that bring what was found to an
 *  investigation, a step or a member who watches the item; each keeps its own position, so each is told once. It
 *  decides nothing about what a change means. Internal: it applies no sight. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
// canon:vxyv0j — Detecting change is mechanical, what a change means is not, and a change raises a flag for a member
export const newsAfter: (
  operating: Operating,
  after: NewsPosition | null,
  limit: number,
) => { readonly news: readonly SourceNews[]; readonly next: NewsPosition | null } = newsAfterImpl;

/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to some
 *  projects (`registerRestingReader`): the watches and requests that stand, for the team at large or for a project not
 *  named, whose looks are judged against one of them. So none is lost to its members without a word: whoever would
 *  limit the document stops those they see first. A stopped one holds nothing back, and is no longer shown to who may
 *  not see the document. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const actsResting: (operating: Operating) => LimitReader = actsRestingImpl;

/** The words of what operations holds as a search is told of them, one for each of its three types, in the shape
 *  `slice/find` asks (its `TeamText`), for the composition root to register there: the title, and as parts the title
 *  again and a request's description, each with whether it stands as a machine proposed it. Nothing else of either is
 *  found by its words: an address, a term or a document it names is not. A watch has no words, so that of its type gives
 *  `null` for every one, which says to a check of the index that none is missing.
 *
 *  Of a stopped request `read` gives `null`. A search applies the act's own sight and is told of no document, and only
 *  a stopped request may be judged against one that some who see the act may not (`DocumentLimited`, `actsResting`),
 *  which every read answers them as not held (`ActUnknown`). Stopping one and setting it going are writes to it, so it
 *  is read again at each. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const OPERATIONS_TEAM_TEXTS: readonly {
  readonly type: ObjectTypeName;
  readonly fields: readonly never[];
  readonly awaitsReview: readonly StateName[];
  readonly read: (item: BundleView) => {
    readonly title: string;
    readonly parts: readonly { readonly part: string; readonly text: string; readonly machineWritten: boolean }[];
    readonly about: readonly Id<string>[];
    readonly values: Readonly<Record<string, never>>;
  } | null;
}[] = OPERATIONS_TEAM_TEXTSImpl;

/** Takes the handle and an address, and answers whether it is closed (`AddressClosed`) now. It is for a package whose own
 *  acts fetch, which asks before each, so that one place says it. Internal: it applies no sight, and what is closed was
 *  the whole team's to see. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const addressClosed: (operating: Operating, address: string) => boolean = addressClosedImpl;

/** One watch read by its id, for the package that links watches to plans. `seen` answers whether the call may see it, as
 *  `watches` would show it. `standing` answers its address, its project (`null` for none), its last day (`null` for none
 *  set), and whether it has ended, by a member's act, with a document removed, or by its last day passing; or `null` for
 *  an id that names no watch. The second applies no sight. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:068rfb — A watched address may be given an end date, after which it is never due
export type OneWatchReader = {
  readonly seen: (ctx: CallContext, watch: Id<string>) => boolean;
  readonly standing: (watch: Id<string>) => {
    readonly address: string;
    readonly project: Id<string> | null;
    readonly until: string | null;
    readonly ended: boolean;
  } | null;
};
/** Takes the handle, and returns that reader. */
export const watchReader: (operating: Operating) => OneWatchReader = watchReaderImpl;

// ---- what members are told ----

/** What an item about a source that moved says: that it serves another version, with the kinds of change counted; that
 *  its bytes differ and nobody could tell how; or that it is gone, which may be concealment. The last two say how it
 *  was derived: by comparing two held versions, or by two looks a day apart. */
export type SourceMovedCode = "modified" | "differs_untold" | "removed" | "by_comparison" | "by_two_looks";
/** What an item about an act that paused says: which kind of act, and that the member behind it has left. */
export type ActPausedCode = "watch" | "request" | "sweep" | "member_gone";
/** What an item about an act stopped with a document says: which kind of act, and that a document of an address it asks
 *  for was removed (`AddressClosed`). */
export type ActStoppedCode = "watch" | "request" | "document_removed";
/** What an item about a source nobody watches says: what rests on it. */
export type SourceUnwatchedCode = "rests_objective" | "rests_finding";
/** What an item about a look that is owed says: which kind of act, and that it is overdue, or that it does not run, and
 *  why. */
export type RecheckCode =
  "watch" | "request" | "sweep" | "overdue" | Extract<NotRunning, "unwatchable" | "meetings_unread" | "browser_unread">;
/** What an item about a source out of reach says: that it does not answer, that it refuses, or, apart from both, that
 *  the team's own pacing holds the looks back. */
// canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
export type OutOfReachCode = "unreachable" | "refused" | "held_by_our_pacing";
/** What an item about the archive fallback says: that it is due, by the act's own looks: as many failures in a row, or
 *  fewer over as many days, as `intake/fetch` is set to. What other acts found at the address never counts, and an
 *  archive is asked for an act only once its own fallback is due. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
// canon:m3nb22 — A count is a disclosure
export type ArchiveDueCode = "archive_due";

/** The kinds of item operations puts before members, for the composition root to bind to the catalog. Each is seen only
 *  by who may see the act, and the document, that it is about, and names no other act on the address.
 *
 *  A Noticed item for each new version that flagged something, and for each confirmed removal, naming the document
 *  judged against, once for each version however many looks meet it; it bears on the act's project. It offers
 *  `compareCaptures`, `takeVersion` and `looksFor`. A removal not confirmed, a move and a refusal raise none. A project
 *  may set it aside.
 *
 *  A To-do for each act that paused because the member behind it left: to its project's owners, or to nobody yet where
 *  it is for none; any member who may take it over sees it. It leaves by `takeOverAct` or `stopAct`, or by itself once
 *  the act runs.
 *
 *  A Noticed item for each act stopped with a document that was removed, told to the member behind it alone. It offers
 *  `actHistory`.
 *
 *  A To-do for each `ProposedWatch`, to the project's owners; it leaves by `watchDocument` or `declineWatch`, or by
 *  itself once the document is watched or nothing rests on it.
 *
 *  A Status item for each act overdue by more than one whole interval, or that does not run for a reason a member can
 *  end. Of a watch it offers `checkNow` and `setWatchEnd`, of a request `checkNow` and `stopAct`, of a sweep
 *  `sweepRuns` and `stopAct`, and of any whose member's browser was never read `takeOverAct`. None is raised while
 *  fetching is paused, nor for an act that has a To-do above.
 *
 *  A Status item for each watch or request whose last look could not reach its source, or was held back, the two never
 *  as one; it offers `checkNow` and `looksFor`.
 *
 *  A Status item for each watch or request whose last look failed and whose archive fallback is due; it offers
 *  `checkNow`.
 *
 *  A Status item for each `SweepCondition`, bearing on the sweep's project; it offers `sweepRuns` and `stopAct`.
 *
 *  A required successor that is overdue, a duplicate document, a link's verdict and a shell not citable are found by
 *  other packages, and raised there. */
// canon:qq843j — The items this construct generates
// canon:qahm3n — Be told a source was modified or removed
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:068rfb — A watched address may be given an end date, after which it is never due
// canon:39a4cx — Keep named requests and ratified sweeps running
export const OPERATIONS_ITEMS: readonly [
  ItemKind<SourceMovedCode>,
  ItemKind<ActPausedCode>,
  ItemKind<ActStoppedCode>,
  ItemKind<SourceUnwatchedCode>,
  ItemKind<RecheckCode>,
  ItemKind<OutOfReachCode>,
  ItemKind<ArchiveDueCode>,
  ItemKind<SweepCondition["condition"]>,
] = OPERATIONS_ITEMSImpl;
