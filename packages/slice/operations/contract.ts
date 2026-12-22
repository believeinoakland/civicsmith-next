// The contract of `slice/operations`: standing intake. A member asks that a document's address be watched, names a
// document to be fetched, or drafts a sweep of listing pages that a project's owner puts in force; the system then
// fetches on its own what those acts name and nothing else, as the member behind each. What a look found is recorded:
// the same, changed, gone, moved, or what could not be told and why. It also holds the one pause of unattended
// fetching, and lists what is due.
// Finding a change is mechanical, and what it means is never said here. Bytes come through `intake/capture`, and
// nothing in them is read before file safety releases them, so a look that brought new bytes is settled in two steps.
// It lives in the corpus. An act made for a project is seen only by those who see that project, and every read below
// answers a call that may not see an act as though it had never been made.

import type { FormatKey } from "@civicsmith/found-formats";
import type { ChangeKind, Significance } from "@civicsmith/found-recognisers";
import type { Acquiring } from "@civicsmith/intake-acquisition";
import type {
  Capturing,
  DocumentUnknown,
  FilesUnavailable,
  InformationId,
  OverLimit,
  PageAs,
  Weighing,
} from "@civicsmith/intake-capture";
import type {
  AddressCode,
  AllowanceSpent,
  ArchiveSaveChoice,
  CoolingOff,
  FailureReason,
  Fetching,
  OrderCode,
  SourceReason,
  Through,
} from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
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
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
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
import type { BundleType, RecordHold, VersionKey } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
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
import type { Looks } from "@civicsmith/slice-looks";

// ---- binding ----

/** What operations declares to the store and to ops: its name, the corpus, its tables, its three id kinds and its
 *  dependencies. Watches, named requests and sweeps, what each look found, the sweeps' runs and every pause are
 *  exported, each act of a project marked with it; proposals not yet taken up, claims and what is waiting never are. No
 *  table keeps a word of a captured document: a finding names documents, addresses, codes and counts. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:gnj4dd — The log is not a transcript, a measure of the system's cost, a capture, or a record of a member's browsing
export declare const OPERATIONS_PACKAGE: PackageDeclaration<CorpusScope>;

/** A watch's id kind: prefix `WATCH`, opaque, so that no gap tells of an act made for a project the reader may not
 *  see. So are the two below. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const WATCH_ID: IdKind<"WATCH">;
/** A named request's id kind: prefix `NREQ`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const NAMED_REQUEST_ID: IdKind<"NREQ">;
/** A sweep's id kind: prefix `SWEEP`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const SWEEP_ID: IdKind<"SWEEP">;

/** A watch's id. */
export type WatchId = Id<"WATCH">;
/** A named request's id. */
export type NamedRequestId = Id<"NREQ">;
/** A sweep's id. */
export type SweepId = Id<"SWEEP">;
/** Any act kept here by which the system fetches on its own. */
// canon:q719ej — Standing intent
export type ActId = WatchId | NamedRequestId | SweepId;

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
export declare const OPERATIONS_BUNDLES: readonly [BundleType, BundleType, BundleType];

/** Operations' handle, given by the composition root to the packages that fill its slots or read its feed. */
export type Operating = Branded<object, "Operating">;

/** What operations is given at startup: its store handle; its holds on ops, the record (with `OPERATIONS_BUNDLES`),
 *  the scheduler, work (with `STANDING_WORK`) and the catalog of items (with `OPERATIONS_ITEMS`); the handles of
 *  fetch, capture, file safety, acquisition, provenance and the log of looks; the readers of the contribute capability,
 *  of a caller's position in a project, of a project's owners, of who administers and of who is active; and the
 *  clock. */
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
  readonly safety: FileSafety;
  readonly acquiring: Acquiring;
  readonly provenance: Provenance;
  readonly looks: Looks;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly owners: ProjectReader;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly clock: Clock;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what operations is given; registers with fetch what a sweep covers and the gate of unattended fetching; with
 *  capture what a named request and a watch cover and who may see them (`registerNamedRequests`: both direct a fetch as
 *  acts of the kind `request`), the reader of watched addresses (`registerWatchedReader`) and a forgetter
 *  (`registerDocumentForgetter`); with provenance and the log who may see a sweep, and with the log who may see a
 *  watch; with the record the focus of each bundle type and a judge that releases none; registers its consumers and
 *  the producers of `OPERATIONS_ITEMS`; provides every op below; and returns the handle, or refuses. Called once by the
 *  composition root, at startup, which then fills the slots below.
 *
 *  **What may be fetched.** In the scheduler's call an act directs a fetch only while it runs (`Running`), and in a
 *  member's own at any time. A watch covers its one address, and
 *  whatever public address that leads to, which is then said (`Look.movedTo`). A named request covers the addresses it
 *  lists, and by a redirect only those on their hosts. A sweep covers its listing pages and what lies in its scope, and
 *  a redirect out of it is recorded with its target and not followed. No fetch is signed in, and none is directed by
 *  anything a caller passes. What is brought in enters at `collected`. In a member's own call (`checkNow`) the fetch
 *  presents as that member, and in the scheduler's as the member behind the act (`Behind`).
 *
 *  **The consumers.** `monitoring-cadence` looks at the watched addresses that are due, `named-requests` at the named
 *  requests, `gathering-sweep` runs the sweeps, and `archive-fallback` asks once more, without waiting for its turn,
 *  for an address whose archive fallback has fallen due, once in each run of failures. `standing-findings` fetches
 *  nothing: it settles looks that waited for a safety check or a reading, goes on with runs that waited for a listing
 *  page, and keeps the watches of `registerWatchedInvestigations`. While fetching is paused the first four want no wake,
 *  and the fifth goes on. Watches of one address that fall due together are served by one fetch, directed by one made
 *  for no project where there is one, and each has its own look in the log, in the same commit or that of its finding.
 *
 *  Each takes a claim, which expires by itself, before it fetches; writes what a look set off before the look is marked
 *  settled, and marks it settled last; and leaves nothing that a second run would double. Where more is due than a
 *  batch, each takes what serves an objective's open gap first, then an aspiration in force (`registerWorkOrder`), then
 *  what has waited longest; what has waited longer than one whole interval of its own goes before all three. One with
 *  nothing to do wants no wake. No bias statement is read here, and none changes what is watched.
 *
 *  **Expunging.** In the transaction that expunges a document, every watch of its address and every named request that
 *  brought it in is stopped, whoever made it, so that nothing fetches it again, and a sweep that filed it never fetches
 *  that address again. The member behind each stopped act is told that it was. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:f5meeh — Fetching is governed by policy, never by the caller
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
// canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:srf5fe — What a named request fetches enters at collected, and the instance never verifies
// canon:dq6gmy — What a sweep brings in always lands at collected, never higher
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:m7q03v — What hangs on the alarm
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
// canon:tk9pk1 — Watched addresses
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export declare const startOperations: (
  start: OperationsStart,
) => Outcome<
  Operating,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly code?: string }
>;

// ---- shared by the ops ----

/** No act of that id is held, or the call may not see it; the two answer alike. */
export type ActUnknown = "act_unknown";
/** No project of that id is held, or the call does not see it; the two answer alike. */
export type ProjectUnknown = "project_unknown";
/** The act was changed since the version the caller read. */
export type ActMovedOn = "act_moved_on";
/** The act is not one this fits as it stands: it is stopped already, or stands already, or has not paused. */
export type ActStanding = "act_standing";
/** The position given is not one this read made. */
export type PositionMalformed = "position_malformed";
/** A reason is blank, or longer than `REASON_MAX`. */
export type ReasonMalformed = "reason_malformed";
/** The longest reason a member gives, in characters. */
export declare const REASON_MAX: 2000;
/** The most items one page holds. A larger limit is read as this one, and one that is no positive whole number as 1. */
export declare const OPERATIONS_PAGE_MAX: 200;

/** A page of a read: its items; the opaque position to read the next page after, or `null` when nothing more that the
 *  call may see follows; and the pause of unattended fetching, `null` while there is none, which every answer states.
 *  It is filled with what the call may see, and says nothing of what it passed over. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
// canon:m3nb22 — A count is a disclosure
export type OperationsPage<T> = {
  readonly items: readonly T[];
  readonly next: string | null;
  readonly paused: FetchingPaused | null;
};

/** The most often, or least, that something is looked at. `per_meeting` follows a body's meetings
 *  (`registerMeetingClock`). A word that is none of these, met in a damaged record, is read as `monthly`. */
// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
// canon:n3n7eb — Ask for a document to be monitored
export type Frequency = "hourly" | "daily" | "weekly" | "monthly" | "per_meeting";
/** The words, in the order above. */
export declare const FREQUENCIES: readonly Frequency[];
/** How long each lasts, in hours: 1, 24, 168 and 720. */
export declare const INTERVAL_HOURS: Readonly<Record<Exclude<Frequency, "per_meeting">, number>>;

/** The member behind an act: whoever last made it, changed what it fetches, ratified it or took it over, since when,
 *  and whether they are an active member now, `null` where that cannot be told. Every fetch of the act presents as
 *  them. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export type Behind = { readonly member: Actor; readonly since: Instant; readonly active: boolean | null };

/** Why an act does not run now. More than one may hold. */
export type NotRunning =
  /** An administrator paused unattended fetching. */
  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  | "fetching_paused"
  /** Whether it is paused cannot be read, which stops it too. */
  | "pause_unread"
  /** The member behind it has left the team, or that cannot be told. It runs again once another member takes it over, or
   *  that member is active again. */
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  | "member_gone"
  /** The browser of the member behind it has never been read, so there is nothing true to present as. It is read at
   *  that member's next act on the act. */
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  | "browser_unread"
  /** A member stopped it, or it was stopped with a document that was expunged. */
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
  /** Its project is closed. */
  // canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
  | "project_closed"
  /** Its project is deactivated. */
  | "project_deactivated"
  /** Whether its project is open cannot be told. */
  | "project_unread"
  /** As many of the documents it brought in as its ceiling allows still wait for a member. */
  // canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
  | "backlog_full"
  /** How many wait cannot be read, which counts as over the ceiling. */
  // canon:4r17eb — A sweep at or over its backlog ceiling is held, and an unreadable backlog counts as over it
  | "backlog_unread";

/** Whether an act runs, and if so when it is next due, whether that is now, and whether it has waited longer than one
 *  whole interval of its own; else why it does not. */
// canon:8z4wzz — See every watched address, including unscheduled ones
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export type Running =
  | { readonly runs: true; readonly next: Instant; readonly due: boolean; readonly overdue: boolean }
  | { readonly runs: false; readonly why: readonly [NotRunning, ...NotRunning[]] };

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
 *  `changed`: a member should look. `undetermined`: the bytes differ, and whether what they say does cannot be told, so
 *  the difference is reported as one. The kinds of change are counted here; what moved is worked out on asking, by
 *  `intake/acquisition`'s `compareCaptures`. */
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
/** A redirect led out of what the act covers: it was not followed, and nothing at its target was fetched
 *  (`Look.movedTo` names it). */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
export type FoundOutOfScope = { readonly found: "out_of_scope" };
/** The source refused, by its reason and status, or could not be reached. Neither is a change, and neither is flagged.
 *  Each counts towards the archive fallback, as `intake/fetch` counts. */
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
 *  that is no document, or could not be kept. */
export type FoundNotTaken = {
  readonly found: "not_taken";
  readonly why: OverLimit | FilesUnavailable | "drive_not_a_document" | "drive_shell";
};
/** Nothing was sent, by fetch's own judgment of the order. */
export type FoundNotSent = { readonly found: "not_sent"; readonly why: OrderCode | AddressCode };

/** What a look found. */
export type Found =
  | FoundFirst
  | FoundUnchanged
  | FoundChanged
  | FoundWaiting
  | FoundIndeterminate
  | FoundRemoved
  | FoundOutOfScope
  | FoundUnreachable
  | FoundHeldBack
  | FoundNotTaken
  | FoundNotSent;

/** How long after a first "not found" or "gone" a second confirms the removal, in hours. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
export declare const REMOVAL_WINDOW_HOURS: 24;

/** One look at one address, made for one act: when; as whom it presented; why it was made: its turn came, a member
 *  asked there and then, or the archive fallback fell due; the address asked, and where a redirect led, `null` for
 *  nowhere else; by which route what was found came, `null` where nothing did, so that an archive's copy is never read
 *  as the publisher's word that the document still stands; what it found; the document it is judged against and the one
 *  it brought or met, each `null` where there is none; whether that one was new to the record (`isNew`), which is
 *  said once; whether either was drawn by a browser, when what the page holds is undetermined whatever was found; and
 *  whether it flagged what cites the document (`flagged`).
 *
 *  **What is flagged**: a change judged `changed` or `undetermined`, and a confirmed removal, which may be concealment.
 *  Each sets how the source stands (`intake/capture`'s `recordSourceStatus`) on the version judged against and on the
 *  one served just before, so that everything citing either is looked at again; a later look that finds the first
 *  served again sets it back. The version judged against is never moved by a look (`takeVersion`), so a changed source
 *  goes on reading as changed, and raises nothing more until it serves something new. */
// canon:5hsemp — Each monitored document is checked at its own cadence, and what was seen is recorded as a look
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:agpbh2 — How change is detected, by kind of source
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:e395cv — An information item's source status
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
 *  another act too is not said. A sweep's looks are in its runs. Admitted to a member's session and to the assistant. */
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export declare const looksFor: Op<
  { readonly act: string; readonly after: string | null; readonly limit: number },
  OperationsPage<Look>,
  ArgumentsMalformed | ActUnknown | PositionMalformed,
  "look"
>;

/** Takes a watch or a named request, and looks now, in the caller's own call and presenting as them, whether or not it
 *  is due, stopped, ended or paused, and whether or not unattended fetching is: it answers the look. New bytes answer
 *  `waiting`, and settle by themselves. The look counts as the act's last, so its next turn is counted from it. Admitted
 *  to a session of a member who holds contribute; its effect outside the record cannot be taken back. */
// canon:5x3e2t — Check a source now
// canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export declare const checkNow: Op<
  { readonly act: string },
  Look,
  ArgumentsMalformed | NotASession | CapabilityMissing | ActUnknown,
  "authored"
>;

/** Takes a watch or a named request, a document of the same address that a look of it brought or met, and says that
 *  later looks are judged against that one: the version the member accepts. It verifies nothing, and clears no flag.
 *  Where what is held is a shell, a fresh capture is filed beside it by `checkNow`, and taken by this. Admitted to a
 *  session of a member who holds contribute and, where the act is a project's, has joined it. */
// canon:raxyqd — A changed watched address is captured anew, and a watch never advances the baseline
// canon:x9n757 — A shell captured in place of a document is remedied by a fresh capture filed beside it
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
export declare const takeVersion: Op<
  { readonly act: string; readonly document: string },
  { readonly act: WatchId | NamedRequestId; readonly against: InformationId },
  ArgumentsMalformed | NotASession | CapabilityMissing | NotJoined | ActUnknown | VersionUnknown,
  "authored"
>;
/** No look of the act brought or met that document, or the call may not see it. */
export type VersionUnknown = "version_unknown";

// ---- watched addresses ----

/** The team's reasons for setting a frequency, or the member's own words, at most `REASON_MAX` characters. */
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

/** How many looks in a row that find nothing moved lengthen the interval of a contract by one step. */
// canon:79x0sj — A quiet source earns a longer interval step by step, never past monthly, and only from a contract default
export declare const QUIET_LOOKS: 10;

/** What governs how often a watched address is looked at.
 *  - `own`: the frequency an owner of the watch's project set.
 *  - `contract`: what the document is: a list is looked at daily and any other document weekly. `now` is the interval
 *    in force, after as many steps up as quiet looks earned, never past monthly; a change, or a look that could not
 *    tell or reach the source, returns it to `starts`.
 *  - `unread`: what the document is has not been told, as before its first reading, and it is looked at weekly.
 *  `degraded` says that the document is a list whose entries could not be read, watched for its substance alone. */
// canon:3ws79s — An address's own authored frequency governs how often it is checked; otherwise its contract does
// canon:79x0sj — A quiet source earns a longer interval step by step, never past monthly, and only from a contract default
// canon:j323sj — Frequency is scheduled per address, once, against its current version
// canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
// canon:cjsybp — The contracts are substance, membership and unmonitorable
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
  | { readonly governs: "unread"; readonly now: Frequency };

/** How a watch came to be: a member asked for it; an owner took up a proposal (`ProposedWatch`); or it stands because
 *  the project's investigation is watched (`registerWatchedInvestigations`), for as long as it is. */
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export type WatchBasis = "asked" | "proposed" | "investigation";

/** A watch's last day, `YYYY-MM-DD` in the team's zone, with who set it and when. */
// canon:068rfb — A watched address may be given an end date, after which it is never due
export type WatchEnd = { readonly day: string; readonly by: Actor; readonly at: Instant };

/** One watched address, as one project watches it, or the team where it is for none: its id and the version of its
 *  record; the address, as captured, its versions being one subject; the document looks are judged against, `null`
 *  until the first is brought in; its project; how it came to be; the member behind it; how a page is captured; how
 *  often it is looked at; whether it runs; its last day, `null` stating that none is set; its last look, `null` for
 *  none yet; the last that reached the source; and how many in a row have not, since when, the team's own holds counted
 *  apart. */
// canon:8z4wzz — See every watched address, including unscheduled ones
// canon:tk9pk1 — Watched addresses
// canon:068rfb — A watched address may be given an end date, after which it is never due
// canon:j323sj — Frequency is scheduled per address, once, against its current version
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type Watch = {
  readonly watch: WatchId;
  readonly version: VersionKey;
  readonly address: string;
  readonly against: InformationId | null;
  readonly project: Id<string> | null;
  readonly basis: WatchBasis;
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

/** Takes a document, the project it is watched for (`null` for the team at large), how a page is captured, whether a
 *  public archive is asked to save what is new, and a last day (or `null`), and watches the document's address,
 *  answering the watch: its looks are judged against that document. Nothing is fetched by this act; it is due at once.
 *
 *  An address has one watch in each project, and one of no project. Where that watch stands already it is answered as it
 *  is, and nothing is changed; where it was stopped or has ended, it stands again, the caller behind it. That another
 *  project watches the address is not said, and nothing one project does with its watch reaches another's.
 *
 *  Admitted to a session of a member who holds contribute and, where a project is named, has joined it: never to a
 *  machine, which may propose one (`proposeStanding`). */
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
// canon:n3n7eb — Ask for a document to be monitored
// canon:qcs3cf — A document already in hand enters under the intake rules, and a request for it is optional
// canon:fycvfs — A project's interest in material is a property of the project
// canon:m3nb22 — A count is a disclosure
export declare const watchDocument: Op<
  {
    readonly document: string;
    readonly project: string | null;
    readonly page: PageAs;
    readonly archiveSave: ArchiveSaveChoice;
    readonly until: string | null;
  },
  Watch,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | NoPublicAddress
  | ProjectUnknown
  | NotJoined
  | DayRefused,
  "authored"
>;

/** Takes a watch and a day, or `null` to state none, and sets the last day it is looked at. After it the watch is never
 *  due, no look is written for it and no item raised. Every day set stays on its history. Admitted to a session of a
 *  member who holds contribute and, where the watch is a project's, has joined it. */
// canon:068rfb — A watched address may be given an end date, after which it is never due
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export declare const setWatchEnd: Op<
  { readonly watch: string; readonly until: string | null },
  Watch,
  ArgumentsMalformed | NotASession | CapabilityMissing | ActUnknown | NotJoined | DayRefused,
  "authored"
>;

/** The watch is for no project, so nobody owns the project it is for: what the document is governs it. */
// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
export type NoProject = "no_project";

/** Takes a watch, a frequency, or `null` to go back to what the document is, and why, and sets the frequency at which
 *  its project watches the address. A setting is never edited: the next one stands in its place, and all stay on the
 *  watch's history. Admitted to a session of an owner of the watch's project. */
// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
// canon:3ws79s — An address's own authored frequency governs how often it is checked; otherwise its contract does
export declare const setFrequency: Op<
  { readonly watch: string; readonly frequency: Frequency | null; readonly why: FrequencyReason },
  Watch,
  ArgumentsMalformed | NotASession | ActUnknown | NoProject | NotAnOwner | ReasonMalformed,
  "authored"
>;

/** Takes which watches to read (all; those that run; due now; that do not run; or whose last look flagged something), a
 *  project, an address or a document whose address they watch (each `null` for any), a position and a limit, and
 *  answers them, those due first and then by when they are next due. A watch that is not looked at is listed with why,
 *  never left out. One whose document the call may not see is absent. Admitted to a member's session and to the
 *  assistant. */
// canon:8z4wzz — See every watched address, including unscheduled ones
// canon:tk9pk1 — Watched addresses
// canon:m3nb22 — A count is a disclosure
export declare const watches: Op<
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
>;

// ---- what is wrong with a request or a sweep ----

/** The bounds on what a member writes in a request or a sweep. No budget has a default: whoever drafts a sweep states
 *  its figures, and an owner ratifies them. */
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
export declare const STANDING_LIMITS: {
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
};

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
  /** The address is not https, or names no public host, or is no address. */
  // canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
  // canon:f79d4s — Fetches are of public hosts over https only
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
  | "format_unknown";

/** One thing wrong with what a member wrote: the field, its place in a list from 0 (`null` for no list), and what. */
export type FieldFinding = { readonly field: string; readonly at: number | null; readonly fault: FieldFault };

/** At least one field is wrong; `checkStanding` says which. Nothing was written. */
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
export type FieldsRefused = "fields_refused";

/** Takes a request's or a sweep's fields as a member has them so far, and answers everything wrong with them, none
 *  meaning that they would be taken. It writes nothing. Admitted to a member's session and to the assistant. */
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
export declare const checkStanding: Op<
  { readonly of: "request" | "sweep"; readonly fields: unknown },
  readonly FieldFinding[],
  ArgumentsMalformed,
  "look"
>;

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
 *  (`takeVersion`), `null` while the record does not have it; and its last look, `null` for none yet. */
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
export declare const plantRequest: Op<
  { readonly fields: RequestFields; readonly project: string | null },
  NamedRequest,
  ArgumentsMalformed | NotASession | CapabilityMissing | FieldsRefused | ProjectUnknown | NotJoined,
  "authored"
>;

/** Takes a request, the version of it the caller read and its fields whole, and writes them in place of what it says,
 *  the earlier kept in its history. The caller is then the member behind it. It moves the request to no other project,
 *  and does not set a stopped one going. Admitted as `plantRequest`. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export declare const changeRequest: Op<
  { readonly request: string; readonly version: string; readonly fields: RequestFields },
  NamedRequest,
  ArgumentsMalformed | NotASession | CapabilityMissing | FieldsRefused | ActUnknown | NotJoined | ActMovedOn,
  "authored"
>;

/** Takes which requests to read (all; those that run; due now; that do not run; or whose document the record does not
 *  have), a project (`null` for any), a position and a limit, and answers them, those due first and then by when they
 *  are next due. Admitted to a member's session and to the assistant. */
// canon:tk9pk1 — Watched addresses
// canon:65jd3f — Capturing several documents takes one request for each
export declare const namedRequests: Op<
  {
    readonly which: "all" | "running" | "due" | "not_running" | "not_held";
    readonly project: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  OperationsPage<NamedRequest>,
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
>;

// ---- sweeps ----

/** Where a sweep stands. `unratified`: drafted, and never run. `in_force`: ratified by an owner of its project.
 *  `out_of_force`: taken out, and not run until an owner ratifies it again. */
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
// canon:st3efy — Ratify
export type SweepState = "unratified" | "in_force" | "out_of_force";

/** What a sweep says, in a member's words, which are shown only as quoted data.
 *  - `scope`: the only addresses it may reach, each an https host with an optional path. An address is in scope when it
 *    equals one, or goes on from it at a `/`.
 *  - `pages`: the listing pages it reads at each run: pages of links, feeds or sitemaps.
 *  - `terms`: a link matches one when it is found in the link's text or its address, whatever the case. A term between
 *    slashes is a regular expression, any other a literal. `paths`: a link lies under one. `formats`: a file is one of
 *    these. An empty list asks nothing.
 *  - `budget.perRun`: the most fetches a run makes, its listing pages counted. `budget.backlog`: how many documents it
 *    brought in may wait for a member before it is held.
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
  /** Listing pages its last run could not read. */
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

/** How many runs in a row that brought in nothing make a sweep silent. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
export declare const SILENT_RUNS: 4;
/** When a run's yield departs from the sweep's history: once `runsBefore` runs were made, a run that brought in more
 *  than `times` times the median of the last `over` and more than `least`, or none where that median is at least
 *  `noneFrom`. */
// canon:53wxrc — A sweep's breadth budget is part of its ratified definition and has three parts
export declare const YIELD_ANOMALY: {
  readonly runsBefore: 4;
  readonly over: 8;
  readonly times: 3;
  readonly least: 5;
  readonly noneFrom: 2;
};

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
export declare const draftSweep: Op<
  { readonly fields: SweepFields; readonly project: string },
  Sweep,
  ArgumentsMalformed | NotASession | CapabilityMissing | FieldsRefused | ProjectUnknown | NotJoined,
  "authored"
>;

/** Takes a sweep, the version of it the caller read and its fields whole, and writes them in place of what it says, the
 *  earlier kept in its history. A sweep in force is changed only by an owner of its project, whose change ratifies it
 *  as changed; one that is not is changed by any member who may draft one, and stays as it was, out of force or
 *  unratified. Admitted as `draftSweep`. */
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
export declare const changeSweep: Op<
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
>;

/** Takes a sweep and the version of it the caller read, and puts it in force as it then says: from then on the system
 *  fetches what it names, as that owner's own requests, at its cadence and within its budget, each document held for a
 *  member to look at. It is due at once. Admitted to a session of an owner of its project; what it fetches cannot be
 *  taken back outside the record. */
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
// canon:st3efy — Ratify
// canon:pprf2c — A sweep's scope is ratified up front, and each document's standing is decided afterwards by a member
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export declare const ratifySweep: Op<
  { readonly sweep: string; readonly version: string },
  Sweep,
  ArgumentsMalformed | NotASession | ActUnknown | NotAnOwner | ActMovedOn | ActStanding,
  "authored"
>;

/** Takes a project (`null` for any), which sweeps to read (all; in force; not in force; due now; or with something that
 *  may need a look), a position and a limit, and answers them, newest first. Admitted to a member's session and to the
 *  assistant. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
// canon:tk9pk1 — Watched addresses
export declare const sweeps: Op<
  {
    readonly which: "all" | "in_force" | "not_in_force" | "due" | "conditions";
    readonly project: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  OperationsPage<Sweep>,
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
>;

/** Why a link that matched was not fetched, or was fetched and not filed. */
// canon:1g9bz7 — What a sweep's run does
export type LinkSkipped =
  /** This sweep brought in a document from that address before. */
  | "already_filed"
  /** The record holds a capture of that address that the whole team may see. */
  | "already_held"
  /** The run's fetches were spent. The next run comes to it. */
  | "budget_spent"
  /** The file is of a format the sweep does not take. It counted towards the budget. */
  | "format_not_taken";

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

/** One link a run fetched: its address, where a redirect led, the listing page that carried it, what fetching it found,
 *  and the document it brought in (`filed`) or found held already, `null` for neither. */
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

/** One run of a sweep: its number among the sweep's; when it began and ended, `null` while it goes on, as when it waits
 *  for a listing page's safety check; as whom it presented; the version of the sweep it ran; its listing pages; how
 *  many links they carried, how many were cut before they were matched, and how many matched; the links it fetched;
 *  how many it passed over, by why; the documents it filed, counted; and its anomaly, `null` for none. A link that
 *  did not match is counted and never named. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
// canon:1g9bz7 — What a sweep's run does
// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
// canon:sygewt — Every look is recorded, including one that found nothing
export type SweepRun = {
  readonly run: number;
  readonly began: Instant;
  readonly ended: Instant | null;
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
export declare const sweepRuns: Op<
  { readonly sweep: string; readonly after: string | null; readonly limit: number },
  OperationsPage<SweepRun>,
  ArgumentsMalformed | ActUnknown | PositionMalformed,
  "look"
>;

// ---- stopping, starting again, taking over ----

/** Takes any act and a reason, `null` for none, and stops it: a watch or a request is `stopped`, and a sweep in force
 *  goes out of force. What it brought in stays. What it is fetching ends at the next fetch, which is refused. Stopping
 *  is never refused for want of a capability or of having joined: admitted to any session of a member who may see the
 *  act. */
// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
// canon:nnapet — The store is accretive
export declare const stopAct: Op<
  { readonly act: string; readonly reason: string | null },
  { readonly act: ActId; readonly stopped: Instant },
  ArgumentsMalformed | NotASession | ActUnknown | ActStanding | ReasonMalformed,
  "authored"
>;

/** Takes a stopped request, and sets it going again as it says, the caller behind it. A stopped watch stands again by
 *  `watchDocument`, and a sweep by `ratifySweep`. Admitted as `plantRequest`. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export declare const resumeRequest: Op<
  { readonly request: string },
  NamedRequest,
  ArgumentsMalformed | NotASession | CapabilityMissing | ActUnknown | NotJoined | ActStanding,
  "authored"
>;

/** Takes any act that paused because the member behind it left the team, and takes it over: the caller is then behind
 *  it, its fetches present as them, and it runs again from its next turn. It never passes to anyone by itself. For a
 *  sweep, admitted to a session of an owner of its project, whose act ratifies it as it stands; for a watch or a
 *  request, of a member who holds contribute and, where it is a project's, has joined that project. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export declare const takeOverAct: Op<
  { readonly act: string },
  { readonly act: ActId; readonly behind: Behind },
  ArgumentsMalformed | NotASession | CapabilityMissing | ActUnknown | NotJoined | NotAnOwner | ActStanding,
  "authored"
>;

/** Something done to an act, as its history keeps it: made, changed, set going, stopped, ratified or taken over; a
 *  frequency or a last day set; or another version taken to judge against. `by` is `null` for what the system did. */
// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
// canon:068rfb — A watched address may be given an end date, after which it is never due
export type ActEntry = { readonly at: Instant; readonly by: Actor | null } & (
  | { readonly did: "made" | "changed" | "set_going" | "ratified" | "taken_over"; readonly version: VersionKey }
  | { readonly did: "stopped"; readonly reason: string | null; readonly code: ForeignCode | null }
  | { readonly did: "frequency_set"; readonly set: FrequencySet }
  | { readonly did: "end_set"; readonly day: string | null }
  | { readonly did: "version_taken"; readonly document: InformationId }
);

/** Takes any act, a position (or `null`) and a limit, and answers what was done to it, newest first. Admitted to a
 *  member's session and to the assistant. */
// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
// canon:068rfb — A watched address may be given an end date, after which it is never due
export declare const actHistory: Op<
  { readonly act: string; readonly after: string | null; readonly limit: number },
  OperationsPage<ActEntry>,
  ArgumentsMalformed | ActUnknown | PositionMalformed,
  "look"
>;

// ---- the pause, and what is due ----

/** That unattended fetching is paused: by which administrator, when and why, `null` for no reason. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export type FetchingPaused = { readonly by: Actor; readonly at: Instant; readonly reason: string | null };

/** Unattended fetching stands so already. */
export type FetchingStands = "fetching_stands";

/** Takes a reason, `null` for none, and pauses every fetch made with nobody asking there and then: of watches, named
 *  requests and sweeps, of what is followed, and of any other act that another package keeps. What a member captures,
 *  or asked to be captured later, goes on, and nothing in flight is cut short. Admitted to an administrator's session;
 *  a refusal writes nothing. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
// canon:hnwasj — Pause unattended fetching and read its due slate
export declare const pauseFetching: Op<
  { readonly reason: string | null },
  FetchingPaused,
  ArgumentsMalformed | NotASession | NotAnAdministrator | FetchingStands | ReasonMalformed,
  "authored"
>;

/** Takes nothing, and ends the pause: what fell due meanwhile is due once, whatever turns it missed. Admitted to an
 *  administrator's session; a refusal writes nothing. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export declare const resumeFetching: Op<
  Record<never, never>,
  { readonly resumed: Instant },
  ArgumentsMalformed | NotASession | NotAnAdministrator | FetchingStands,
  "authored"
>;

/** One act now due, with all a member needs to do it by hand: which, since when, what it asks for in its writer's
 *  words, where, and for a sweep what matches. An act is due though fetching is paused, and not where anything else
 *  keeps it from running. Every field is data to be shown quoted, whatever it says: none is an instruction to whoever,
 *  or whatever, reads it. */
// canon:t39epn — Due slate
// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
export type DueAct = { readonly due: Instant; readonly project: Id<string> | null } & (
  | { readonly of: "request"; readonly act: NamedRequestId; readonly fields: RequestFields }
  | { readonly of: "sweep"; readonly act: SweepId; readonly fields: SweepFields }
  | { readonly of: "watch"; readonly act: WatchId; readonly address: string; readonly against: InformationId | null }
);

/** Takes a position (or `null`) and a limit, and answers what is due now, the longest due first, as the call may see it:
 *  the slate an edge writes to a file. Admitted to a member's session and to the assistant. */
// canon:t39epn — Due slate
// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
// canon:hnwasj — Pause unattended fetching and read its due slate
export declare const dueSlate: Op<
  { readonly after: string | null; readonly limit: number },
  OperationsPage<DueAct>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;

/** Takes the handle, and returns the pause, `null` where there is none, or that it cannot be read. For the packages
 *  whose own reads say that fetching is paused; that it stops their fetches is `intake/fetch`'s gate. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export declare const fetchingPause: (operating: Operating) => Outcome<FetchingPaused | null, "pause_unread">;

// ---- proposals ----

/** What may be proposed, by the assistant or by a member for others to look at: a document's address to watch, a
 *  request to plant or a sweep to draft. Taking one up is a member's own act, as though they had written it, and a
 *  sweep taken up is still unratified. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:yx4j66 — The division of labor: the instance executes, a session discovers, people decide
export type StandingProposal =
  | { readonly of: "watch"; readonly document: string; readonly project: string | null; readonly why: string }
  | { readonly of: "request"; readonly fields: RequestFields; readonly project: string | null; readonly why: string }
  | { readonly of: "sweep"; readonly fields: SweepFields; readonly project: string; readonly why: string };

/** What a member asks for when they want one written: which of the two, for which project, and in their words what
 *  should be gathered. */
// canon:tk9pk1 — Watched addresses
export type StandingWork = {
  readonly of: "request" | "sweep";
  readonly project: string | null;
  readonly gather: string;
};

/** The kind of work whose results `proposeStanding` receives; accepting one vouches for no statement. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export declare const STANDING_WORK: WorkKind<StandingWork, StandingProposal>;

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
export declare const askForStanding: Op<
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
>;

/** Takes a proposal and the request it answers (or `null`), judges it as the act it proposes would be, and holds it,
 *  fetching nothing. One for a project is held only from a call that sees it. Admitted to a member's session and to the
 *  assistant. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export declare const proposeStanding: Op<
  Proposed<StandingProposal>,
  ProposalHeld,
  ArgumentsMalformed | FieldsRefused | DocumentUnknown | NoPublicAddress | ProjectUnknown | ReasonMalformed,
  "propose"
>;

/** Takes a request (`null` for any), a position and a limit, and answers the proposals not yet decided, newest first,
 *  to a call that sees the project and the document each names. Admitted to a member's session and to the assistant. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export declare const openStandingProposals: Op<
  OpenProposalsAsked,
  OperationsPage<OpenProposal<StandingProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;

/** No proposal of that id waits to be decided, or the call may not see all it names; they answer alike. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal and does what it proposes as the member's own act, as `watchDocument`,
 *  `plantRequest` or `draftSweep` would, the uptake kept, answering the act made. Admitted as they are. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export declare const acceptStanding: Op<
  Acceptance<StandingProposal>,
  { readonly act: ActId },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ProposalUnknown
  | FieldsRefused
  | DocumentUnknown
  | NoPublicAddress
  | ProjectUnknown
  | NotJoined,
  "authored"
>;

/** Takes a proposal and a reason, or `null`, and sets the proposal aside, the act kept. Admitted to a session of a
 *  member who holds contribute. */
// canon:3c03sk — Proposal
export declare const declineStanding: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown,
  "authored"
>;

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
 *  `restingDocuments` for findings, and the package that keeps objectives for theirs. Until one is registered nothing is
 *  proposed for its sake, and `proposedWatches` says so. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export declare const registerRestingSources: (
  operating: Operating,
  rests: RestsOn,
  reader: RestingReader,
) => Outcome<true, SlotFilled>;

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
 *  watches the address does not count, and is not said. A document of no public address is never proposed. An owner takes
 *  one up by `watchDocument`, naming the project. Admitted to a member's session and to the assistant. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
// canon:prrfbf — Watch the sources a finding rests on
// canon:m3nb22 — A count is a disclosure
export declare const proposedWatches: Op<
  { readonly project: string | null; readonly after: string | null; readonly limit: number },
  OperationsPage<ProposedWatch> & { readonly unread: readonly RestsOn[] },
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
>;

/** Takes a document, a project and a reason, and settles that the project does not watch it: it is not proposed to that
 *  project again, and anyone may still watch it. Admitted to a session of an owner of the project. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export declare const declineWatch: Op<
  { readonly document: string; readonly project: string; readonly reason: string },
  { readonly document: InformationId; readonly project: Id<string> },
  ArgumentsMalformed | NotASession | DocumentUnknown | ProjectUnknown | NotAnOwner | ReasonMalformed,
  "authored"
>;

/** Answers whether something another package keeps already looks at a document's address for the whole team, as the
 *  standing watch of a policy does. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export type AlsoWatchedReader = (document: Id<string>) => boolean;
/** Takes the handle and the reader the package that follows things offers, and registers it; there is one. Until it is,
 *  only watches kept here count. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export declare const registerAlsoWatched: (
  operating: Operating,
  reader: AlsoWatchedReader,
) => Outcome<true, SlotFilled>;

/** A project whose members chose to watch its investigation: the project, the member whose choice it was, and the held
 *  documents its intent names as sources. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
export type WatchedInvestigation = {
  readonly project: Id<string>;
  readonly member: Actor;
  readonly documents: readonly Id<string>[];
};
/** Answers every investigation watched now, or `null` when that cannot be read, which changes no watch. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export type InvestigationsReader = () => readonly WatchedInvestigation[] | null;
/** Takes the handle and the reader the package that keeps investigations offers, and registers it; there is one. For
 *  each document it names, the project has a watch, with that member behind it, for as long as it is named: their choice
 *  is the member's act that asks for it. A watch the project had already stands as it was, and one a member stopped
 *  stays stopped. Each has the cadence of any watch. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
export declare const registerWatchedInvestigations: (
  operating: Operating,
  reader: InvestigationsReader,
) => Outcome<true, SlotFilled>;

// ---- the other slots, and what the packages above read ----

/** Whether a project is open, closed or deactivated, or `null` when that cannot be told. */
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export type ProjectStandingReader = (project: Id<string>) => "open" | "closed" | "deactivated" | null;
/** Takes the handle and the reader, and registers it; there is one. The composition root makes it from
 *  `kernel/authority`, which says that a project is deactivated, and the package that keeps a project's stage, which
 *  says that it is closed. Until it is registered, and where it answers `null` or throws, no sweep runs
 *  (`project_unread`). A watch or a request goes on whatever its project's standing. */
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export declare const registerProjectStanding: (
  operating: Operating,
  reader: ProjectStandingReader,
) => Outcome<true, SlotFilled>;

/** Answers when a document's address should next be looked at for the meetings of the body it is about, after the instant
 *  given, or `null` when that cannot be told. */
// canon:n3n7eb — Ask for a document to be monitored
export type MeetingClock = (document: Id<string>, after: Instant) => Instant | null;
/** Takes the handle and the clock the package that follows bodies offers, and registers it; there is one. Until it is, a
 *  watch set to `per_meeting` does not run, and says so (`meetings_unread`). */
// canon:n3n7eb — Ask for a document to be monitored
export declare const registerMeetingClock: (operating: Operating, clock: MeetingClock) => Outcome<true, SlotFilled>;

/** What an act's fetch serves now: a project's open gap, an aspiration in force, or neither; for the order of work
 *  alone, and never told. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export type WorkOrder = (act: {
  readonly act: ActId;
  readonly project: Id<string> | null;
}) => "objective_gap" | "aspiration" | null;
/** Takes the handle and the reader the package that keeps objectives and aspirations offers, and registers it; there is
 *  one. Until it is, no act serves either, and what has waited longest goes first. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export declare const registerWorkOrder: (operating: Operating, order: WorkOrder) => Outcome<true, SlotFilled>;

/** Takes the handle and a kind, and returns the reader `kernel/authority` asks what would pause if a member left: of
 *  `sweep`, the sweeps in force they stand behind; of `watch`, the watches and named requests that stand. The
 *  composition root registers the first as it is, and joins the second with that of `slice/following`. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export declare const standingBehind: (operating: Operating, kind: PauseKind) => PauseReader;

/** Takes the handle, the open transaction of the package that acts, which it joins, its call's context, a sweep and why,
 *  as a code of that package's, and takes the sweep out of force as the system's own act: the instance's door. It puts
 *  none in force. */
// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
export declare const takeOutOfForce: (
  operating: Operating,
  tx: Transaction,
  ctx: CallContext,
  sweep: Id<string>,
  why: ForeignCode,
) => Outcome<true, ActUnknown | ActStanding>;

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
 *  once for each look that found something new, when it is settled: a first version, a change whatever its judgment, or a
 *  confirmed removal. A version served again is no news. It is for the packages that bring what was found to an
 *  investigation, a step or a member who watches the item; each keeps its own position, so each is told once. It decides
 *  nothing about what a change means. Internal: it applies no sight. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
// canon:vxyv0j — Detecting change is mechanical, what a change means is not, and a change raises a flag for a member
export declare const newsAfter: (
  operating: Operating,
  after: NewsPosition | null,
  limit: number,
) => { readonly news: readonly SourceNews[]; readonly next: NewsPosition | null };

// ---- what members are told ----

/** What an item about a source that moved says: that it serves another version, with the kinds of change counted; that
 *  its bytes differ and nobody could tell how; or that it is gone, which may be concealment. The last two say how it was
 *  derived: by comparing two held versions, or by two looks a day apart. */
export type SourceMovedCode = "modified" | "differs_untold" | "removed" | "by_comparison" | "by_two_looks";
/** What an item about an act that paused says: which kind of act, and that the member behind it has left. */
export type ActPausedCode = "watch" | "request" | "sweep" | "member_gone";
/** What an item about an act stopped by an expunging says: which kind of act, and that a document it fetched was
 *  removed. */
export type ActStoppedCode = "watch" | "request" | "document_expunged";
/** What an item about a source nobody watches says: what rests on it. */
export type SourceUnwatchedCode = "rests_objective" | "rests_finding";
/** What an item about a look that is owed says: that it is overdue, or that the address is not looked at, and why. */
export type RecheckCode = "overdue" | Extract<NotRunning, "unwatchable" | "meetings_unread" | "browser_unread">;
/** What an item about a source out of reach says: that it does not answer, that it refuses, or, apart from both, that
 *  the team's own pacing holds the looks back. */
// canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
export type OutOfReachCode = "unreachable" | "refused" | "held_by_our_pacing";
/** What an item about the archive fallback says: that it is due. */
export type ArchiveDueCode = "archive_due";

/** The kinds of item operations puts before members, for the composition root to bind to the catalog. Each is seen only
 *  by who may see the act, and the document, that it is about, and names no other act on the address.
 *
 *  A Noticed item for each new version that flagged something, and for each confirmed removal, naming the document
 *  judged against, once for each version however many looks meet it; it bears on the act's project. It offers
 *  `compareCaptures`, `takeVersion` and `looksFor`. A removal not confirmed, a move and a refusal raise none. A project
 *  may set it aside.
 *
 *  A To-do for each act that paused because the member behind it left: a sweep's to its project's owners, any other's
 *  to nobody yet. It leaves by `takeOverAct` or `stopAct`, or by itself once the act runs.
 *
 *  A Noticed item for each act stopped by an expunging, told to the member behind it alone. It offers `actHistory`.
 *
 *  A To-do for each `ProposedWatch`, to the project's owners; it leaves by `watchDocument` or `declineWatch`, or by
 *  itself once the document is watched or nothing rests on it.
 *
 *  A Status item for each watch overdue by more than one whole interval, or that is not looked at for a reason a member
 *  can end; it offers `checkNow` and `setWatchEnd`. None is raised while fetching is paused.
 *
 *  A Status item for each watch or request whose last look could not reach its source, or was held back, the two never
 *  as one; it offers `checkNow` and `looksFor`.
 *
 *  A Status item for each watch or request whose last look failed and whose archive fallback is due; it offers
 *  `checkNow`.
 *
 *  A Status item for each `SweepCondition`, bearing on the sweep's project; it offers `sweepRuns` and `stopAct`. */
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
export declare const OPERATIONS_ITEMS: readonly [
  ItemKind<SourceMovedCode>,
  ItemKind<ActPausedCode>,
  ItemKind<ActStoppedCode>,
  ItemKind<SourceUnwatchedCode>,
  ItemKind<RecheckCode>,
  ItemKind<OutOfReachCode>,
  ItemKind<ArchiveDueCode>,
  ItemKind<SweepCondition["condition"]>,
];
