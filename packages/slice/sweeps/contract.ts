// The contract of `slice/sweeps`: sweeping listing pages for documents. A member drafts a sweep of them and a
// project's owner puts it in force; the system then reads the pages at its cadence, and fetches what matches within
// its budget, as the member behind it. Each run is kept, with what it read, fetched and passed over. Here too are what
// is proposed for watching, requesting or sweeping, and the slate of all that is due.
// That a sweep stands, whose it is, whether it runs and the pause are `slice/standing-acts`'; watches, named requests
// and what a look found are `slice/operations`'.
// It lives in the corpus. A sweep is seen only by those who see its project, and every read below answers a call that
// may not see one as though it had never been made.
//
// Rule: whose words an AI's are, and who is told them. What an AI writes of its own as it proposes something rests on all
// that its run had read by then (rule: on what a machine's words rest, of `kernel/work`), so it is told only to a call that
// may see all of that. What a request or a sweep says, its addresses among it, is such words, and is what is proposed: to
// any other call there is none, in any list, act or refusal. Of a document to watch such a call is told all but why, a text
// of nothing standing there as where the AI gave none; and `null` for why another member set it aside. What a member took
// as it was proposed, or left as it was, is theirs, to whoever sees the act that came of it; what they weren't told
// isn't. Nobody expunges by itself a proposal of which they are told no word. Once something that the run had read is
// expunged, the words of an AI's that are left go for good, with why one was set aside, by a litigation hold on
// anything in the team: one that was those words goes whole. The act that came of one stays.

import type { FormatKey } from "@civicsmith/found-formats";
import type { Capturing, DocumentUnknown, InformationId } from "@civicsmith/intake-capture";
import type { ArchiveSaveChoice, Fetching } from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { Gathering, HeldLater, PageAs } from "@civicsmith/intake-gathering";
import type { Reviewing } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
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
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { RecordHold, VersionKey } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  FreeWords,
  OpenProposal,
  ProposalHeld,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  RouteAbsent,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type { Looks } from "@civicsmith/slice-looks";
import type {
  DayRefused,
  DocumentLimited,
  Found,
  NoPublicAddress,
  Operating,
  RequestFields,
} from "@civicsmith/slice-operations";
import type {
  ActId,
  ActMovedOn,
  ActStanding,
  ActUnknown,
  AddressClosed,
  Behind,
  FieldFinding,
  FieldsRefused,
  NamedRequestId,
  NotRunning,
  OperationsPage,
  PositionMalformed,
  ProjectUnknown,
  ReasonMalformed,
  Running,
  StandingActs,
  SweepId,
  TakenUp,
  WatchId,
} from "@civicsmith/slice-standing-acts";
import {
  acceptStanding as acceptStandingImpl,
  askForStanding as askForStandingImpl,
  changeSweep as changeSweepImpl,
  checkStanding as checkStandingImpl,
  declineStanding as declineStandingImpl,
  draftSweep as draftSweepImpl,
  dueSlate as dueSlateImpl,
  openStandingProposals as openStandingProposalsImpl,
  proposeStanding as proposeStandingImpl,
  ratifySweep as ratifySweepImpl,
  readSweep as readSweepImpl,
  STANDING_WORK as STANDING_WORKImpl,
  SWEEPS_PACKAGE as SWEEPS_PACKAGEImpl,
  sweepPassedOver as sweepPassedOverImpl,
  sweepRuns as sweepRunsImpl,
  sweeps as sweepsImpl,
} from "./src/declare.ts";
import {
  proposedWordsExpungedUnderHold as proposedWordsExpungedUnderHoldImpl,
  STANDING_FREE_WORDS as STANDING_FREE_WORDSImpl,
} from "./src/free-words.ts";
import { SWEEPS_ITEMS as SWEEPS_ITEMSImpl } from "./src/items.ts";
import { SWEEPS_READINGS as SWEEPS_READINGSImpl, sweepsRebuild as sweepsRebuildImpl } from "./src/readings.ts";
import { startSweeps as startSweepsImpl } from "./src/start.ts";
import { takeOutOfForce as takeOutOfForceImpl } from "./src/sweeping.ts";
import { SILENT_RUNS as SILENT_RUNSImpl, YIELD_ANOMALY as YIELD_ANOMALYImpl } from "./src/values.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus, its tables and its dependencies. The acts
 *  themselves are `slice/standing-acts`'; here is what a sweep adds to its own: its runs with their pages and links,
 *  and what it filed; and the proposals. The runs are exported, marked with their sweep's project; proposals, claims
 *  and what is waiting never are. Of a captured document's words a table keeps the addresses its pages list; those of a
 *  link, until it is fetched or passed over; and those by which a document held says how settled its data is
 *  (`LinkPassed`), which go with that document. None asks who gave the team something, so none is a source's. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const SWEEPS_PACKAGE: PackageDeclaration<CorpusScope> = SWEEPS_PACKAGEImpl;

/** What the exported rows name, for an export: nothing a check follows. The composition root registers it with the
 *  package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const SWEEPS_READINGS: OwnerReadings = SWEEPS_READINGSImpl;

/** This package's handle, given by the composition root to a package that takes a sweep out of force. */
export type Sweeps = Branded<object, "Sweeps">;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back: what was under way as
 *  the copy was taken, which does not travel, is let go of, so a run goes on and asks again for what it waited for.
 *  The rebuild arms no alarm. The composition root registers it with the package that puts a copy back. */
export const sweepsRebuild: (sweeping: Sweeps) => OwnerRebuild = sweepsRebuildImpl;

/** What is given at startup: the handle of standing acts, with which it registers its kind, and that of
 *  `slice/operations`, which asks an address and says what came of it; its store handle; its holds on ops, the record
 *  (with no bundle type), the scheduler, work (with `STANDING_WORK`) and the catalog of items (with `SWEEPS_ITEMS`);
 *  the handles of fetch, capture, gathering, review (what waits for a release), withholding (by which it forgets a
 *  document expunged), text (what of a document is kept inside the team), file safety, provenance and the log of looks;
 *  the readers of the contribute capability, of a caller's position in a project and of a project's owners; and the
 *  clock. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type SweepsStart = {
  readonly acts: StandingActs;
  readonly operating: Operating;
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
  readonly text: TextKeeping;
  readonly safety: FileSafety;
  readonly provenance: Provenance;
  readonly looks: Looks;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly owners: ProjectReader;
  readonly clock: Clock;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What is registered with the scheduler. The first fetches, and wants no wake while fetching is paused; the second
 *  fetches nothing and goes on. One with nothing to do wants no wake.
 *
 *  Each takes a claim, which expires by itself, before it fetches; writes each step of a run as it is done, and that
 *  the run has ended last; and leaves nothing that a second run would double. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:m7q03v — What hangs on the alarm
export type SweepsConsumer =
  /** Runs the sweeps that are due. */
  // canon:39a4cx — Keep named requests and ratified sweeps running
  | "gathering-sweep"
  /** Goes on with runs that waited for a listing page's safety check or for a capture, notes since when a sweep is held
   *  at its ceiling, and asks the hold on the whole team of what an AI wrote of a document expunged since. */
  // canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
  | "sweep-findings";

/** Takes what is given; registers with `slice/standing-acts` the kind `sweep` and the words of a proposal; with fetch
 *  what a sweep covers; with provenance and the log who may see a sweep; with withholding a forgetter
 *  (`registerDocumentForgetter`), by which each run that names a document expunged names it no longer, and keeps no
 *  words of one whose file alone goes, and by which why it was proposed to watch it goes, but for an AI's own words,
 *  with why another member set them aside: expunged as confidential, those stay while any hold stands in the team; with
 *  work what removes an AI's words for good (`WordsForgetter`); registers its consumers (`SweepsConsumer`) and the
 *  producers of `SWEEPS_ITEMS`; provides every op below; and returns the handle, or refuses. Called once by the
 *  composition root, at startup, after `startOperations` of `slice/operations`. Nothing
 *  here fetches, writes or stops anything in a call made for a member who is away.
 *
 *  What it tells of its kind: a sweep's fields are its `SweepFields`; it has a title and no description; it names no
 *  address that must be open, since it passes a closed one over; it is judged against no document; its turns come at
 *  its cadence; it waits with its project; and its backlog holds it. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export const startSweeps: (
  start: SweepsStart,
) => Outcome<
  Sweeps,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startSweepsImpl;

// ---- what is wrong with a request or a sweep ----

/** Takes a request's or a sweep's fields as a member has them so far, and answers everything wrong with them, none
 *  meaning that they would be taken. It writes nothing. Admitted to a member's session and to the assistant. */
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
export const checkStanding: Op<
  { readonly of: "request" | "sweep"; readonly fields: unknown },
  readonly FieldFinding[],
  ArgumentsMalformed,
  "look"
> = checkStandingImpl;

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
 *  reversible: `slice/standing-acts`' `stopAct` takes it out of force. */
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

/** Takes a sweep's id, and answers the sweep as `sweeps` would, or `act_unknown`, alike for one not held and one the
 *  call may not see. Admitted to a member's session and to the assistant. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const readSweep: Op<{ readonly sweep: string }, Sweep, ArgumentsMalformed | ActUnknown, "look"> = readSweepImpl;

/** Why a link that matched was passed over, and not fetched. */
// canon:1g9bz7 — What a sweep's run does
export type LinkSkipped =
  /** This sweep brought in a document from that address before. */
  | "already_filed"
  /** The record holds a capture of that address that the whole team may see. */
  | "already_held"
  /** The team holds the same data in a later or more final state, by the words of the link, in a document that the whole
   *  team may see. Of a link that the run found matching more than once, any of the first 10 wordings may say so. A run that finds the link again asks anew, and fetches it once no such document is held. A member
   *  brings one in all the same by `captureAddress` of `intake/gathering`, with a reason. */
  // canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
  | "later_held"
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

/** One link a run passed over: its address, the listing page that carried it, and why; and for `later_held` the document
 *  held, as it stood when the run came to the link, `null` once the call may not see that document, it was removed, or a
 *  passage was taken out of it and its file gave way.
 *  For every other reason `held` is `null`. The words by which that document says how settled its data is are `null`
 *  where any of its text is kept from the call (`keptFrom` of `intake/text`), since nothing tells where they stand. */
// canon:1g9bz7 — What a sweep's run does
// canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
// canon:m3nb22 — A count is a disclosure
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type LinkPassed = {
  readonly address: string;
  readonly from: string;
  readonly why: LinkSkipped;
  readonly held: HeldLater | null;
};

/** One listing page of a run: its address; what looking at it found, `null` where the run ended before it came to it;
 *  whether its links were read, which waits for its safety check, and why not: it still waits, is held out of use, is no
 *  list of links that can be read, or is larger or carries more links than is read at once; and how many it had. */
// canon:1g9bz7 — What a sweep's run does
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export type ListingRead = {
  readonly address: string;
  readonly found: Found | null;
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

// ---- what is due ----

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

/** Takes a project (`null` for any), a position (or `null`) and a limit, and answers what is due now, the longest due
 *  first, as the call may see it: the slate an edge writes to a file. Admitted to a member's session and to the
 *  assistant. */
// canon:t39epn — Due slate
// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
// canon:hnwasj — Pause unattended fetching and read its due slate
export const dueSlate: Op<
  { readonly project: string | null; readonly after: string | null; readonly limit: number },
  OperationsPage<DueAct>,
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
> = dueSlateImpl;

// ---- proposals ----

/** What may be proposed, by the assistant or by a member for others to look at: a document's address to watch, a
 *  request to plant or a sweep to draft. Taking one up is a member's own act, as though they had written it, and a
 *  sweep taken up is still unratified. An AI may give a text of nothing for why. */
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

/** Where a machine's own words stand in what it proposes (`FreeWords` of `kernel/work`): what a request or a sweep says is
 *  what is proposed, and why stands beside it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const STANDING_FREE_WORDS: FreeWords = STANDING_FREE_WORDSImpl;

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

/** Takes what a member wants gathered, and asks for a request or a sweep to be drafted, answering the request's id. It
 *  concerns the project it names, or nothing; it goes to the member's route (`kernel/work`), and nothing here starts a
 *  run. Admitted to a session of a member who holds contribute and, where a project is named, has joined it. */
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
 *  fetching nothing. One for a project is held only from a call that sees it; the assistant's is for the project its run
 *  is over, or for none, whatever it says. Admitted to a member's session and to the assistant. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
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

/** Takes a request (`null` for any), a position and a limit, and answers the proposals not yet decided, or with
 *  `aside` those set aside, newest first, to a call that sees the project and the document each names, and is told of it; by
 *  `about`, those alone for projects, or of runs over questions, named. Admitted to a member's session and to the assistant. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const openStandingProposals: Op<
  ProposalsAsked,
  OperationsPage<OpenProposal<StandingProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openStandingProposalsImpl;

/** No proposal of that id is held, it is taken up, or set aside where the act would set it aside, or the call may not see
 *  all it names, or isn't told of it (rule: whose words an AI's are); they answer alike. */
export type ProposalUnknown = "proposal_unknown";

/** What is taken up names another project than the proposal's, or one where the proposal names none. It says nothing of
 *  whether that project is held. */
export type OtherProject = "other_project";

/** Takes the acceptance of a proposal, set aside or not, and does what it proposes as the member's own act, as `watchDocument` or
 *  `plantRequest` of `slice/operations`, or `draftSweep`, would, answering the act: the uptake is kept in its history
 *  (`ActEntry` of `slice/standing-acts`) and, where the act was made or set going by it, told with it (`from`).
 *  Admitted as they are. The act is `null` where the project's watch of the address stood already and the caller may
 *  not see it: the proposal is taken up, the address is watched, and no more is told, as by `WatchUnseen`.
 *
 *  What is taken up, edited or in the member's own words too, is of the kind proposed, and for the same project, or
 *  for none as it was: any other project, held or not, is refused `other_project`, and another kind
 *  `arguments_malformed`. Else a proposal that everybody sees could leave their list for an act they may not see. For
 *  another project the member asks by an act of their own. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const acceptStanding: Op<
  Acceptance<StandingProposal>,
  { readonly act: ActId | null },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ProposalUnknown
  | FieldsRefused
  | DocumentUnknown
  | NoPublicAddress
  | AddressClosed
  | DocumentLimited
  | OtherProject
  | NotJoined
  | DayRefused,
  "authored"
> = acceptStandingImpl;

/** Takes a proposal and a reason, or `null`, and sets the proposal aside: it is no longer open, and it is
 *  kept apart with who set it aside, when and why, until a member takes it up. Admitted to a session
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

/** A position in the feed below. Positions only increase, and are no count. */
export type ProposedWordsPosition = Branded<number, "ProposedWordsPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns each time that an AI's words in
 *  what it had proposed went, once something its run had read, or what it proposed to watch, was expunged, while a
 *  litigation hold stood, or could not be asked, in order, once however many it took, for the package that keeps the
 *  holds: what the hold was asked of (`over`, `null`, since any hold in the team covers them), the ground, by whom and
 *  when. What a member expunges of a proposal
 *  `standingWordsExpungedUnderHold` of `slice/standing-acts` tells. `next` is the position to read after: the one given
 *  where nothing followed. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const proposedWordsExpungedUnderHold: (
  sweeping: Sweeps,
  after: ProposedWordsPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ProposedWordsPosition;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ProposedWordsPosition | null;
} = proposedWordsExpungedUnderHoldImpl;

// ---- for the packages above ----

/** Takes the handle, the open transaction of the package that acts, which it joins, its call's context, a sweep and
 *  why, as a code of that package's, and takes the sweep out of force as the system's own act: the instance's door. It
 *  puts none in force. */
// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
export const takeOutOfForce: (
  sweeping: Sweeps,
  tx: Transaction,
  ctx: CallContext,
  sweep: Id<string>,
  why: ForeignCode,
) => Outcome<true, ActUnknown | ActStanding> = takeOutOfForceImpl;

// ---- what members are told ----

/** The kind of item sweeps alone raise, for the composition root to bind to the catalog: a Status item for each
 *  `SweepCondition`, bearing on the sweep's project and seen by who may see the sweep; it offers `sweepRuns` and
 *  `slice/standing-acts`' `stopAct`. That a sweep paused, or is owed a run, is `slice/standing-acts`' to raise, as of
 *  every kind of act; for the second, sweeps names what it offers, which is the same two. */
// canon:qq843j — The items this construct generates
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const SWEEPS_ITEMS: readonly [ItemKind<SweepCondition["condition"]>] = SWEEPS_ITEMSImpl;
