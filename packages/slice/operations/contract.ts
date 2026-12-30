// The contract of `slice/operations`: watched addresses and named requests. A member asks that a document's address be
// watched, or names a document to be fetched; the system then asks those addresses on its own and nothing else, as the
// member behind each. What a look found is recorded: the same, changed, gone, moved, or what could not be told and
// why.
// It also stands a watch up for each source of an investigation, and says which sources nobody watches.
// That an act stands, whose it is, whether it runs, the pause and the addresses closed are `slice/standing-acts`';
// sweeps and proposals are `slice/sweeps`'.
// Finding a change is mechanical, and what it means is never said here. Bytes come through `intake/gathering`, and
// nothing in them is read before file safety releases them, so a look that brought new bytes is settled in two steps.
// It lives in the corpus. An act made for a project is seen only by those who see that project, and every read below
// answers a call that may not see an act as though it had never been made. One thing alone is told of a watch that stands
// for their own project and that they may not see: that the address of a document they do see is watched. It is told to
// a member who asks for that (`WatchUnseen`, `InvestigationSource`), and `proposedWatches` doesn't propose the document.
// What a look finds of the source itself, such as another version or a removal, is evidence and the team's (`Look`);
// whose look found it is not told.

import type { ChangeKind, Significance } from "@civicsmith/found-recognisers";
import type {
  Capturing,
  CopyServed,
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
import type {
  BrowserStopped,
  CaptureRequest,
  CaptureRequestId,
  CaptureStopped,
  FormatNotTaken,
  Gathering,
  PageAs,
  StandingOrder,
} from "@civicsmith/intake-gathering";
import type { Interpreting } from "@civicsmith/intake-interpretation";
import type { Reviewing, WatchedReader } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { RestingReader as LimitReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotAnOwner,
  NotASession,
  NotJoined,
  PositionReader,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold, VersionKey } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Transaction,
} from "@civicsmith/kernel-store";
import type { Looks } from "@civicsmith/slice-looks";
import type {
  ActMovedOn,
  ActStanding,
  ActUnknown,
  ActUptake,
  AddressClosed,
  Behind,
  FieldsRefused,
  Frequency,
  FrequencyReason,
  FrequencySet,
  NamedRequestId,
  OperationsPage,
  PauseNow,
  PositionMalformed,
  ProjectUnknown,
  ReasonMalformed,
  Running,
  SlotFilled,
  StandingActs,
  TakenUp,
  WatchId,
} from "@civicsmith/slice-standing-acts";
import {
  changeRequest as changeRequestImpl,
  changeWatch as changeWatchImpl,
  checkNow as checkNowImpl,
  declineWatch as declineWatchImpl,
  looksFor as looksForImpl,
  namedRequests as namedRequestsImpl,
  OPERATIONS_PACKAGE as OPERATIONS_PACKAGEImpl,
  plantRequest as plantRequestImpl,
  proposedWatches as proposedWatchesImpl,
  readNamedRequest as readNamedRequestImpl,
  readWatch as readWatchImpl,
  resumeRequest as resumeRequestImpl,
  setFrequency as setFrequencyImpl,
  setWatchEnd as setWatchEndImpl,
  takeVersion as takeVersionImpl,
  watchDocument as watchDocumentImpl,
  watches as watchesImpl,
} from "./src/declare.ts";
import {
  archiveDueFrom as archiveDueFromImpl,
  askAddress as askAddressImpl,
  captureCame as captureCameImpl,
  documentWaits as documentWaitsImpl,
  judgeStanding as judgeStandingImpl,
  standAsked as standAskedImpl,
} from "./src/for-sweeps.ts";
import { OPERATIONS_ITEMS as OPERATIONS_ITEMSImpl } from "./src/items.ts";
import { foundCounts as foundCountsImpl } from "./src/looks.ts";
import {
  actsResting as actsRestingImpl,
  newsAfter as newsAfterImpl,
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
  meetingsChanged as meetingsChangedImpl,
  registerMeetingClock as registerMeetingClockImpl,
  registerWatchReliers as registerWatchReliersImpl,
  startOperations as startOperationsImpl,
} from "./src/start.ts";
import { QUIET_LOOKS as QUIET_LOOKSImpl, REMOVAL_WINDOW_HOURS as REMOVAL_WINDOW_HOURSImpl } from "./src/values.ts";

// ---- binding ----

/** What operations declares to the store and to ops: its name, the corpus, its tables and its dependencies. The acts
 *  themselves are `slice/standing-acts`'; here is what a watch or a named request adds to its own: the addresses
 *  asked, the document it is judged against, its frequency and last day, what each look found, the news, and what an
 *  owner declined to have watched. All of that is exported, each act of a project marked with it; claims and what is
 *  waiting never are. No table keeps a word of a captured document: a finding names documents, addresses, codes and
 *  counts. None asks who gave the team something, so none is a source's. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:gnj4dd — The log is not a transcript, a measure of the system's cost, a capture, or a record of a member's browsing
export const OPERATIONS_PACKAGE: PackageDeclaration<CorpusScope> = OPERATIONS_PACKAGEImpl;

/** What operations' exported rows name, for an export: nothing a check follows. The composition root registers it with
 *  the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const OPERATIONS_READINGS: OwnerReadings = OPERATIONS_READINGSImpl;

/** Operations' handle, given by the composition root to the packages that fill its slots or read its feed, and to
 *  `slice/sweeps`. */
export type Operating = Branded<object, "Operating">;

/** Takes the handle, and returns what operations does over its own tables once a team's copy is put back: the feed of
 *  news goes on past the last position given, and what was under way as the copy was taken, which does not travel, is
 *  let go of. A look that waited for its capture then says that nothing was sent (`act_not_in_force`), and its act
 *  looks again at once. The rebuild arms no alarm. The composition root registers it with the package that puts a copy
 *  back. */
export const operationsRebuild: (operating: Operating) => OwnerRebuild = operationsRebuildImpl;

/** What operations is given at startup: the handle of standing acts, with which it registers its two kinds; its store
 *  handle; its holds on ops, the record (with no bundle type: the acts' are `slice/standing-acts`'), the scheduler and
 *  the catalog of items (with `OPERATIONS_ITEMS`); the handles of fetch, capture, gathering (what it asks for, and
 *  what became of it), review (the documents held), withholding (by which it forgets a document expunged), file
 *  safety, text (what was read, and that it was), interpretation (what a document is, and what changed) and the log of
 *  looks; the readers of the contribute capability, of a caller's position in a project and of a project's owners; the
 *  zone the team's days are read in, `null` while it has stated none, when they are read in UTC; and the clock. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type OperationsStart = {
  readonly acts: StandingActs;
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly fetching: Fetching;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly interpreting: Interpreting;
  readonly looks: Looks;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly owners: ProjectReader;
  readonly zone: () => string | null;
  readonly clock: Clock;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What operations registers with the scheduler. The first three fetch, and want no wake while fetching is paused; the
 *  fourth fetches nothing and goes on. One with nothing to do wants no wake.
 *
 *  Each takes a claim, which expires by itself, before it fetches; writes what a look set off before the look is
 *  marked settled, and marks it settled last; and leaves nothing that a second run would double. */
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
  /** Asks once more, without waiting for its turn, for an address whose archive fallback has fallen due by the act's
   *  own looks (`ArchiveDueCode`), once in each run of failures. */
  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  | "archive-fallback"
  /** Settles looks that waited for a capture, a safety check or a reading, and asks anew once a day what the document
   *  a watch is judged against is. */
  // canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
  | "standing-findings";

/** Takes what operations is given; registers with `slice/standing-acts` the kinds `watch` and `request` and an owner's
 *  words in declining a watch; with gathering what a named request and a watch cover and who may see them
 *  (`registerNamedRequests`: both direct a fetch as acts of the kind `request`); with withholding a forgetter
 *  (`registerDocumentForgetter`), which does what `AddressClosed` of `slice/standing-acts` says and has each look that
 *  names the document name it no longer; with the log who may see a watch; registers its consumers
 *  (`OperationsConsumer`) and the producers of `OPERATIONS_ITEMS`; provides every op below; and returns the handle, or
 *  refuses. Called once by the composition root, at startup, after `startStandingActs` of `slice/standing-acts`; the
 *  slots below are then filled. Nothing here fetches, writes or stops anything in a call made for a member who is
 *  away.
 *
 *  What it tells of a kind: a watch's fields are its address, how a page is captured, whether an archive is asked, and
 *  how it came to be (`WatchBasis`); a request's are its `RequestFields`. Each address of either must be open. Its
 *  turns come as `Schedule` or its cadence says, and a watch's until its last day; one whose document is held and was
 *  asked for `once` is done. Only a watch that stands for an investigation waits with its project. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
export const startOperations: (
  start: OperationsStart,
) => Outcome<
  Operating,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startOperationsImpl;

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
 *  whether it flagged what it found (`flagged`), which is this act's own, whatever another act's look flagged.
 *
 *  **Several addresses.** A request's addresses are tried in order until one gives the document, and each one tried
 *  has a look of its own. Each is judged by itself: where the version judged against came from an address that now
 *  answers "not found", that is a removal, first unconfirmed and then flagged, though a mirror still serves the
 *  document. An address the version did not come from flags nothing.
 *
 *  **What is flagged**: a change judged `changed` or `undetermined`, and a confirmed removal, which may be concealment.
 *  The version judged against is never moved by a look (`takeVersion`), so a changed source goes on reading as changed,
 *  and raises nothing more until it serves something new, or goes back to that version and changes again, or serves a
 *  changed version after its removal was flagged. What cannot be told of a version is flagged once: another of which it
 *  can't be told either flags nothing more, while a change was flagged and the source has since neither been found to
 *  serve the version judged against nor had its removal flagged. One flagged so and then judged `changed` is flagged as
 *  that. An archive's copy no newer than the version judged against is no change of the source: it is kept, and flags
 *  and tells nothing. One that the archive took since the source last served another version, and that holds the
 *  version judged against, shows that the source went back to it (`CopyServed` of `intake/capture`), as the source's
 *  own answer would.
 *
 *  **What is written on the document** (`intake/capture`'s `recordSourceStatus`), on the version judged against and on
 *  the one served just before, in the transaction that settles the look: `modified` for a flagged change, one nobody
 *  could judge included, there being no other word for it, and for one served again after a shell, which flags nobody
 *  anew; `removed` for a confirmed removal; `unwatchable` where only an application's shell is served or held; and
 *  `unchanged` where a look finds again what one of those three had been written for, or another copy that says the
 *  same; an archive's copy writes it only on the version judged against, taken since the other was written and since
 *  the source last answered otherwise. What cites either is flagged at the first two, once for one change or removal,
 *  whichever watches' and requests' looks at that address find it: a document that such a look told of one is told of
 *  it again only after its source was found since to serve that document again; of a change also after a removal told
 *  since, and of a removal after anything was served there since. A look that settles after another that found the
 *  source later flags what is new, and leaves the status that one gave. These are facts of the source, and everyone who
 *  sees the document is told them, with their instant and never by whose look. An ordinary confirmation is written as
 *  `unchanged` only by an act made for no project: a project's own is kept with its looks, since a fresh date beside a
 *  document would tell others that someone watches it. No other finding writes anything there. */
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
 *  another act too is not said. A sweep's looks are in its runs (`slice/sweeps`' `sweepRuns`). Admitted to a member's
 *  session and to the assistant. */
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
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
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
 *  day, `null` stating that none is set; its last look, `null` for none yet; the last that reached the source; how
 *  many in a row have not, since when, the team's own holds counted apart; and whether an open plan, or a project other
 *  than its own, that the call may see relies on it (`WatchReliers`), which is said and never whose. A screen shows one
 *  that is relied on without offering `stopAct` of `slice/standing-acts` for it, which itself refuses nobody for that. */
// canon:8z4wzz — See every watched address, including unscheduled ones
// canon:tk9pk1 — Watched addresses
// canon:068rfb — A watched address may be given an end date, after which it is never due
// canon:j323sj — Frequency is scheduled per address, once in each project that watches it and once for the team, never per captured version
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
// canon:m3nb22 — A count is a disclosure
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
  readonly reliedOn: boolean;
};

/** The document was never at a public address: it has none, or the one stated is not public. */
export type NoPublicAddress = "no_public_address";

/** The day is no calendar day, or is before today in the team's zone. */
// canon:068rfb — A watched address may be given an end date, after which it is never due
export type DayRefused = "day_refused";

/** The document is limited to projects, and the watch or request to be judged against it is for none of them, so that
 *  its looks would name to others a document they may not see. Told only to a caller who sees the document. One limited
 *  afterward has none that stands either (`actsResting`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type DocumentLimited = "document_limited";

/** What is said of a watch that stands and that the caller may not see, since its looks are judged against a document
 *  withheld from them: that the address they named is watched. It has no id here, since `readWatch` answers them
 *  `act_unknown` for it; `against` names no document; and neither who is behind it nor anything done to it is told. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type WatchUnseen = { readonly watch: null; readonly address: string; readonly against: null };

/** Takes a document, the project it is watched for (`null` for the team at large), how a page is captured, whether a
 *  public archive is asked to save what is new, and a last day (or `null`), and watches the document's address: its
 *  looks are judged against that document. It answers the watch, and whether it `stood` already. Nothing is fetched by
 *  this act; it is due at once, unless what is held is an application's shell (`Schedule`).
 *
 *  An address has one watch in each project, and one of no project. Where that watch stood, it is answered as it is
 *  and nothing else asked for here was taken: `changeWatch`, `setWatchEnd` and `takeVersion` change it; but one that
 *  stood for an investigation's sake stands from now on because a member asked. Where it was stopped or has ended, it
 *  stands again as now asked, judged against the document now given and the caller behind it; a frequency its owner
 *  set stays, and so does its history. It does so though it was judged, while it was stopped, against a document the
 *  caller may not see: which that was is not said. That another project watches the address is not said, and nothing
 *  one project does with its watch reaches another's.
 *
 *  The project's watch that stood may be judged against another document at the address, one the caller may not see.
 *  Then it is answered as `WatchUnseen`: it stands from now on because a member asked, as any would, still judged
 *  against that document and with the same member behind it, and the caller can neither read it, change it nor stop it.
 *
 *  Admitted to a session of a member who holds contribute and, where a project is named, has joined it: never to a
 *  machine, which may propose one (`proposeStanding` of `slice/sweeps`). */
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
  { readonly watch: Watch | WatchUnseen; readonly stood: boolean },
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

/** Takes a watch's id, and answers the watch as `watches` would, or `act_unknown`, alike for one not held and one the
 *  call may not see. Admitted to a member's session and to the assistant. */
// canon:8z4wzz — See every watched address, including unscheduled ones
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const readWatch: Op<{ readonly watch: string }, Watch, ArgumentsMalformed | ActUnknown, "look"> = readWatchImpl;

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

/** Takes a stopped request, and sets it going again as it says, the caller behind it. A stopped watch stands again by
 *  `watchDocument`, and a sweep by `ratifySweep` of `slice/sweeps`. Admitted as `plantRequest`. */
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

/** Takes a named request's id, and answers the request as `namedRequests` would, or `act_unknown`, alike for one not
 *  held and one the call may not see. Admitted to a member's session and to the assistant. */
// canon:tk9pk1 — Watched addresses
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const readNamedRequest: Op<{ readonly request: string }, NamedRequest, ArgumentsMalformed | ActUnknown, "look"> =
  readNamedRequestImpl;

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

/** Takes the handle, what rests and its reader, and registers it; there is one for each: `slice/publication`'s
 *  `restingDocuments` for findings, and the package that keeps objectives for theirs. Until one is registered nothing
 *  is proposed for its sake, and `proposedWatches` says so. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export const registerRestingSources: (
  operating: Operating,
  rests: RestsOn,
  reader: RestingReader,
) => Outcome<true, SlotFilled> = registerRestingSourcesImpl;

/** A document that something of a project's rests on and that no watch of the project's own or of the team's watches,
 *  nor anything else for everyone: the document, its address, the project, and what rests on it. Of one that an owner
 *  declined, `declined` says who, when and why, `reason` `null` once it was expunged; what rests on it now, maybe
 *  nothing; and `taken`, where the project watches the address, who asked for that and when. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
// canon:prrfbf — Watch the sources a finding rests on
export type ProposedWatch = {
  readonly document: InformationId;
  readonly address: string;
  readonly project: Id<string>;
  readonly rests: readonly RestsOn[];
  readonly declined?: { readonly by: Actor; readonly at: Instant; readonly reason: string | null };
  readonly taken?: { readonly by: Actor; readonly at: Instant };
};

/** Takes a project (`null` for any), a position and a limit, and answers what is proposed for watching to its owners,
 *  worked out now; or, with `aside`, in place of it what an owner declined, whether or not anything still
 *  rests on it, to whoever sees the project and the document: one that the project watches by now with `taken`, to a
 *  call that may see the watch, and to any other not at all; and one whose watch ended again as declined still. With
 *  either come the kinds of thing whose sources could not be read, so that none is never taken for all watched.
 *  A watch made for no project counts as watching, and so does what `registerAlsoWatched` says; that another project
 *  watches the address does not count, and is not said. The project's own watch counts for every caller, one who may
 *  not see it too, since its source is watched: that it is not proposed tells them so much, as asking for the watch
 *  would (`WatchUnseen`). A document that `watchDocument` would refuse the project is
 *  never proposed. An owner takes one up by `watchDocument`, naming the project; of what was declined
 *  any member there may. Admitted to a member's session and to the assistant. */
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
// canon:prrfbf — Watch the sources a finding rests on
// canon:m3nb22 — A count is a disclosure
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const proposedWatches: Op<
  {
    readonly project: string | null;
    readonly aside?: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  OperationsPage<ProposedWatch> & { readonly unread: readonly RestsOn[] },
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
> = proposedWatchesImpl;

/** Takes a document, a project and a reason, and settles that the project does not watch it: it is not proposed to that
 *  project again, stands apart with who declined it, when and why (`proposedWatches`), and may still be watched. The
 *  reason goes once the document is expunged. Admitted to a session of an owner of the project. */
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

/** The project's members stopped its watch of the document, or its last day, which one of them gave, has passed; it
 *  stays so until one of them asks again. It is said only to a caller who may see that watch. */
export type StoppedByMember = "stopped_by_member";

/** What became of one source of a watched investigation: the watch that stands for it, `null` for one that the caller
 *  may not see (`WatchUnseen`); or why none does, but `document_unknown` never says whether one stands. It is so for
 *  that caller alone: whoever keeps it for others asks anew, by each reader's own call, whether they may see the
 *  document and the watch (`readWatch`), and tells a reader neither the id of one they may not see nor why. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export type InvestigationSource = { readonly document: Id<string> } & (
  | { readonly watch: WatchId | null }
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
 *  The member must take part in the project. Contribute is asked only where a watch would have to be stood up, and then
 *  a refusal writes nothing; a call that stops watches and stands none up, as with no document, is never refused for
 *  want of it.
 *
 *  A document named that the caller may not see keeps the watch that stands for it, and gets none where none does; it is
 *  answered `document_unknown` either way, as one not held is, and nothing is refused on its account. One limited to
 *  other projects than this has no watch to keep, whoever calls (`DocumentLimited`). One named no longer has its watch
 *  stopped, seen or not.
 *
 *  What is answered for a document they may not see says nothing of the watch it keeps, which goes on as any does:
 *  `watches`, its looks and its items show it to whoever may see the document it is judged against, and `newsAfter` tells
 *  what it finds. A project has one watch of an address, so where that watch is judged against another document there,
 *  which the caller does see, they see it go on, and can tell from it that something they may not see is still named at
 *  that address. Where it is judged against one the caller may not see, a document of that address which they do see is
 *  answered with `watch: null`, and the watch goes on as it is. Where that watch was stopped or has ended, this is
 *  not said, and it stands again, judged against the document they see, as by `watchDocument`.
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
) => Outcome<readonly InvestigationSource[], NotASession | CapabilityMissing | ProjectUnknown | NotJoined> =
  watchInvestigationImpl;

// ---- for the package that sweeps, and keeps proposals ----

/** A watch or a named request as a proposal asks for it: what `watchDocument` takes, or `plantRequest`. */
export type WatchOrRequest =
  | {
      readonly of: "watch";
      readonly document: string;
      readonly project: string | null;
      readonly page: PageAs;
      readonly archiveSave: ArchiveSaveChoice;
      readonly until: string | null;
    }
  | { readonly of: "request"; readonly fields: RequestFields; readonly project: string | null };

/** Why a watch or a request can't be had as asked, whoever asks. */
export type StandingRefused =
  FieldsRefused | DocumentUnknown | NoPublicAddress | AddressClosed | DocumentLimited | ProjectUnknown | DayRefused;

/** Takes the handle, the call's context and what is asked for, and refuses what can't be had, by the judgment of
 *  `watchDocument` and `plantRequest` themselves and with what they tell beside the code. That the caller hasn't joined
 *  the project is not said, since whoever takes a proposal up is asked that. It writes nothing. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export const judgeStanding: (
  operating: Operating,
  ctx: CallContext,
  asked: WatchOrRequest,
) => Outcome<true, StandingRefused> = judgeStandingImpl;

/** Takes the handle, the open transaction of the package that keeps the proposal, which it joins, the member's own
 *  call's context, what is asked for and how it was taken up, and does what `watchDocument` or `plantRequest` would,
 *  as the caller's own act, judged as theirs and refused as they are; answering the act. The uptake is kept in the
 *  act's history, where a watch stood already too. That watch may be one the member may not see, whose id is for the
 *  calling package to keep and never to tell them: `watchDocument` answers `WatchUnseen` there. The caller calls
 *  `intake/fetch`'s `keepBrowser` before it opens the transaction, and `slice/standing-acts`' `armActs` once it has
 *  committed. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
export const standAsked: (
  operating: Operating,
  tx: Transaction,
  ctx: CallContext,
  asked: WatchOrRequest,
  uptake: ActUptake,
) => Outcome<WatchId | NamedRequestId, StandingRefused | NotASession | CapabilityMissing | NotJoined> = standAskedImpl;

/** What asking one address under a standing act came to. `refused`: nothing was sent, by the judgment of the order.
 *  `document`: a version was met, and whether it is new to the record. `found`: none was, and what was found instead.
 *  `open`: the capture goes on by itself, under that request; until when it is held back, and what is known meanwhile.
 *  Of the last three, where a redirect led, and by which route what was found came. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type AddressCame =
  | { readonly came: "refused"; readonly code: OrderCode | AddressCode }
  | ({ readonly movedTo: string | null; readonly route: Through["route"] | null } & (
      | { readonly came: "document"; readonly document: InformationId; readonly isNew: boolean }
      | { readonly came: "found"; readonly found: Found }
      | {
          readonly came: "open";
          readonly found: Found;
          readonly request: CaptureRequestId;
          readonly until: Instant | null;
        }
    ));

/** Takes the handle, the call's context and an order, and asks its address through `intake/gathering`, answering what
 *  came of it in the words of `Found`, so that a sweep's page or link and a watch's look say one thing by one word. It
 *  directs nothing: `intake/fetch` lets the order out only by what the package that keeps the act answers of it. A
 *  removal it finds is unconfirmed, as whoever keeps the looks before it knows. */
// canon:f5meeh — Fetching is governed by policy, never by the caller
// canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
export const askAddress: (operating: Operating, ctx: CallContext, order: StandingOrder) => Promise<AddressCame> =
  askAddressImpl;

/** Takes the handle, the call's context, a request that an act's order made, and how its copy came as its end told it
 *  (`requestsEnded` of `intake/gathering`), `null` where that was not read; and answers what its capture came to, in the
 *  same words, or `null` while it goes on. With `null` the last fetch noted of the document tells how it came. */
export const captureCame: (
  operating: Operating,
  ctx: CallContext,
  request: CaptureRequest,
  served: CopyServed | null,
) => Exclude<AddressCame, { readonly came: "refused" }> | null = captureCameImpl;

/** Takes the handle, the call's context and a document, and answers what a look that met it says until it may be read:
 *  that it waits for its safety check, or can't be told, held out of use or removed; or `null` where it may be read. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export const documentWaits: (
  operating: Operating,
  ctx: CallContext,
  document: Id<string>,
) => FoundWaiting | FoundIndeterminate | null = documentWaitsImpl;

/** How a finding counts in a run of failures: the source `failed`; it was `reached`, which ends the run; the team's
 *  own pacing `held` it; or it says nothing of the source (`silent`), as what was not sent, what still goes on, and a
 *  stop of our own browser or copy. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
export type FoundCounts = "failed" | "reached" | "held" | "silent";

/** Takes a finding and the route it came by, and answers how it counts. An archive's copy is `silent`. Pure. */
export const foundCounts: (found: Found, route: Through["route"] | null) => FoundCounts = foundCountsImpl;

/** Takes the handle and a run of failures at one address: how many, when the first was and when the last; and answers
 *  from when an archive may be asked, by the figures of `intake/fetch`, or `null` while it may not. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export const archiveDueFrom: (
  operating: Operating,
  failures: { readonly times: number; readonly first: Instant; readonly last: Instant },
) => Instant | null = archiveDueFromImpl;

// ---- the other slots, and what the packages above read ----

/** Answers when a document's address should next be looked at for the meetings of the body it is about, after the
 *  instant given, or `null` when that cannot be told. */
// canon:n3n7eb — Ask for a document to be monitored
export type MeetingClock = (document: Id<string>, after: Instant) => Instant | null;

/** Takes the handle and the clock the package that follows bodies offers, and registers it; there is one. Until it is,
 *  a watch set to `per_meeting` does not run, and says so (`meetings_unread`). */
// canon:n3n7eb — Ask for a document to be monitored
export const registerMeetingClock: (operating: Operating, clock: MeetingClock) => Outcome<true, SlotFilled> =
  registerMeetingClockImpl;

/** Answers, of a call, whether an open plan, or a project other than its own, that the call may see relies on each of
 *  the watches given, in the order given: by a link that stands, or by an answer to keep it whose day has not passed.
 *  It is asked outside any transaction, and may wait. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
// canon:m3nb22 — A count is a disclosure
export type WatchReliers = (ctx: CallContext, watches: readonly WatchId[]) => Promise<readonly boolean[]>;

/** Takes the handle and what `slice/watches` answers, and registers it, or refuses once it is filled: the first then
 *  stays. Called at startup. Until it is, nothing relies on any watch (`Watch.reliedOn`); where it throws, each watch
 *  asked about is shown as relied on, so that none is offered for stopping by mistake. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export const registerWatchReliers: (operating: Operating, reliers: WatchReliers) => Outcome<true, SlotFilled> =
  registerWatchReliersImpl;

/** Takes the handle, an open transaction, which it joins, and a document of which the clock may now answer otherwise, as
 *  when a member names its body or a meeting is moved. The next turn of each act judged against that document, whoever
 *  may see the act, is worked out anew from what the transaction holds by then, so the caller writes first what its
 *  clock answers by. An act that isn't at `per_meeting`, or doesn't stand, keeps the turn it had. Nobody is put behind
 *  an act, and its history gets no line but the turns missed. It answers nothing, and it arms nothing: once the
 *  transaction has committed the caller calls `armActs` of `slice/standing-acts`. Internal: it applies no sight. */
// canon:n3n7eb — Ask for a document to be monitored
export const meetingsChanged: (operating: Operating, tx: Transaction, document: Id<string>) => void =
  meetingsChangedImpl;

/** Takes the handle, and returns the reader by which `intake/review` tells whether an address was watched from one
 *  instant to another with no change found, which a link's verdict then says to every reader of the page. So it reads
 *  only the watches made for no project, and never a project's, whose watching would show by the verdict. It answers
 *  `true` where one of them was looked at at or before the first instant and at or after the second, and each of its
 *  looks from the one to the other reached the source itself, never an archive's copy, and found it unchanged; `false`
 *  where one of those looks found a change or a removal; and `null` for anything else. There is one such slot: the
 *  composition root joins this with the reader of `slice/follow-readings`, `false` where either says so, else `true` where
 *  either does, and registers the two as one. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
// canon:m3nb22 — A count is a disclosure
export const watchedReader: (operating: Operating) => WatchedReader = watchedReaderImpl;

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
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const actsResting: (operating: Operating) => LimitReader = actsRestingImpl;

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

/** What an item about a source nobody watches says: what rests on it. */
export type SourceUnwatchedCode = "rests_objective" | "rests_finding";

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

/** The kinds of item operations puts before members, for the composition root to bind to the catalog. Each is seen
 *  only by who may see the act, and the document, that it is about, and names no other act on the address.
 *
 *  A Noticed item for each new version that flagged something, and for each confirmed removal, naming the document
 *  judged against, once for each version however many looks meet it; it bears on the act's project. It offers
 *  `compareCaptures` of `intake/interpretation`, `takeVersion` and `looksFor`. A removal not confirmed, a move and a
 *  refusal raise none. A project may set it aside.
 *
 *  A To-do for each `ProposedWatch`, to the project's owners; it leaves by `watchDocument` or `declineWatch`, or by
 *  itself once the document is watched or nothing rests on it.
 *
 *  A Status item for each watch or request whose last look could not reach its source, or was held back, the two never
 *  as one; it offers `checkNow` and `looksFor`.
 *
 *  A Status item for each watch or request whose last look failed and whose archive fallback is due; it offers
 *  `checkNow`.
 *
 *  That an act paused, was stopped with a document, or is owed a look is `slice/standing-acts`' to raise, of every
 *  kind of act; for the last, operations names what it offers: of a watch `checkNow` and `setWatchEnd`, of a request
 *  `checkNow` and `slice/standing-acts`' `stopAct`. A sweep's conditions are `slice/sweeps`'. A required successor
 *  that is overdue, a duplicate document, a link's verdict and a shell not citable are found by other packages, and
 *  raised there. */
// canon:qq843j — The items this construct generates
// canon:qahm3n — Be told a source was modified or removed
// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export const OPERATIONS_ITEMS: readonly [
  ItemKind<SourceMovedCode>,
  ItemKind<SourceUnwatchedCode>,
  ItemKind<OutOfReachCode>,
  ItemKind<ArchiveDueCode>,
] = OPERATIONS_ITEMSImpl;
