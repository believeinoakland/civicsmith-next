// The contract of `slice/standing-acts`: what a watch, a named request and a sweep have in common as acts by which the
// system fetches on its own. It keeps the one table of them, and answers alone, of all three kinds, who may see an
// act, who is behind it, whether its turn has come, and whether it runs or why not. Here an act is stopped and taken
// over, and its history read; here are the one pause of unattended fetching, the addresses that are closed, and the
// act by which words that may not be held are taken out.
// It knows no address asked, no look and no page of a list. What a watch or a named request is, and what a look found,
// are `slice/operations`'; sweeps, what is proposed and the slate of what is due are `slice/sweeps`'. The two write an
// act only through this contract, by the hold each gets for the kinds it registers (`registerActKind`), in a
// transaction it gives, and no hold makes an act that a member could not have made.
// It lives in the corpus. An act made for a project is seen only by those who see that project, and every read below
// answers a call that may not see an act as though it had never been made.

import type { Capturing, InformationId } from "@civicsmith/intake-capture";
import type { AddressCode, Fetching } from "@civicsmith/intake-fetch";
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
import type { Branded, Id, IdKind, Instant, JsonValue, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type { AnyOp, ItemHold, ItemKind } from "@civicsmith/kernel-notice";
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
import type { BundleType, BundleView, RecordHold, StateName, VersionKey } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Transaction,
} from "@civicsmith/kernel-store";
import type { Uptake, WorkProposalId } from "@civicsmith/kernel-work";
import type { DemandKindUnlisted, KnownDemand } from "@civicsmith/slice-looks";
import {
  actHeld as actHeldImpl,
  haltAct as haltActImpl,
  makeAct as makeActImpl,
  noteOn as noteOnImpl,
  reviseAct as reviseActImpl,
  reviseActUnseen as reviseActUnseenImpl,
  setGoing as setGoingImpl,
} from "./src/acting.ts";
import {
  addressClosed as addressClosedImpl,
  addressKey as addressKeyImpl,
  closeAddress as closeAddressImpl,
} from "./src/address.ts";
import { OPERATIONS_TEAM_TEXTS as OPERATIONS_TEAM_TEXTSImpl } from "./src/bundles.ts";
import {
  actHistory as actHistoryImpl,
  expungeStandingWords as expungeStandingWordsImpl,
  fetchingPauses as fetchingPausesImpl,
  pauseFetching as pauseFetchingImpl,
  resumeFetching as resumeFetchingImpl,
  STANDING_ACTS_PACKAGE as STANDING_ACTS_PACKAGEImpl,
  stopAct as stopActImpl,
  takeOverAct as takeOverActImpl,
} from "./src/declare.ts";
import { standingWordsExpungedUnderHold as standingWordsExpungedUnderHoldImpl } from "./src/expunge.ts";
import { wordsExpungedBy as wordsExpungedByImpl } from "./src/history.ts";
import {
  NAMED_REQUEST_ID as NAMED_REQUEST_IDImpl,
  OPERATIONS_BUNDLES as OPERATIONS_BUNDLESImpl,
  SWEEP_ID as SWEEP_IDImpl,
  WATCH_ID as WATCH_IDImpl,
} from "./src/ids.ts";
import { STANDING_ACTS_ITEMS as STANDING_ACTS_ITEMSImpl } from "./src/items.ts";
import { actsInOrder as actsInOrderImpl } from "./src/listing.ts";
import { fetchingPause as fetchingPauseImpl } from "./src/pausing.ts";
import {
  STANDING_ACTS_READINGS as STANDING_ACTS_READINGSImpl,
  standingActsRebuild as standingActsRebuildImpl,
} from "./src/readings.ts";
import { actRunning as actRunningImpl } from "./src/schedule.ts";
import {
  actSeen as actSeenImpl,
  armActs as armActsImpl,
  fieldFaults as fieldFaultsImpl,
  projectJoined as projectJoinedImpl,
  registerActKind as registerActKindImpl,
  registerProjectStanding as registerProjectStandingImpl,
  registerWords as registerWordsImpl,
  registerWorkOrder as registerWorkOrderImpl,
  standingBehind as standingBehindImpl,
  startStandingActs as startStandingActsImpl,
} from "./src/start.ts";
import { actFetches as actFetchesImpl, dueActs as dueActsImpl, noteTurn as noteTurnImpl } from "./src/turns.ts";
import {
  FREQUENCIES as FREQUENCIESImpl,
  INTERVAL_HOURS as INTERVAL_HOURSImpl,
  OPERATIONS_PAGE_MAX as OPERATIONS_PAGE_MAXImpl,
  REASON_MAX as REASON_MAXImpl,
  STANDING_LIMITS as STANDING_LIMITSImpl,
} from "./src/values.ts";

// ---- ids, and the bundles of the three acts ----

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
 *  directs a fetch only while it runs (`Running`), and in a member's own as `slice/operations`' `checkNow` says. No
 *  fetch is signed in, and none is directed by anything a caller passes. */
// canon:q719ej — Standing intent
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:f5meeh — Fetching is governed by policy, never by the caller
export type ActId =
  /** A watch covers its one address, and whatever public address that leads to, which is then said (`Look.movedTo` of
   *  `slice/operations`). */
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
 *  its history. The three belong to this package, since the record lets a type's owner alone write its bundles, and
 *  judges by what that owner registers: so every write of an act is made here. Each moves as `ActState` says. Entering
 *  `standing` or `in_force` binds, so only a member enters them.
 *
 *  One made for a project names it as its focus and is created restricted to it (`Creation.restrictedTo`), whether the
 *  project is hidden or discoverable, and is released by nobody: to a call that does not see that project in full the
 *  record answers it as an id not held. The record judges nothing of an act that only its kind knows. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:c68ta4 — A sweep is a team-scoped record that names a project as its focus
// canon:fycvfs — A project's interest in material is a property of the project
// canon:97q32s — A member authors every transition that binds
export const OPERATIONS_BUNDLES: readonly [BundleType, BundleType, BundleType] = OPERATIONS_BUNDLESImpl;

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus, its tables, the three id kinds and its
 *  dependencies. Every act as it stands, its history and every pause are exported, each act of a project marked with
 *  it; the addresses closed leave for administrators alone, as digests; who expunged words under a hold never leaves.
 *  No table asks who gave the team something, so none is a source's; a reason or a title may still name anybody, as
 *  any words of a member's may, and `expungeStandingWords` takes them out. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const STANDING_ACTS_PACKAGE: PackageDeclaration<CorpusScope> = STANDING_ACTS_PACKAGEImpl;

/** What the exported rows name, for an export: nothing a check follows. The composition root registers it with the
 *  package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const STANDING_ACTS_READINGS: OwnerReadings = STANDING_ACTS_READINGSImpl;

/** This package's handle, given by the composition root to the two packages that register their kinds of act with it
 *  and to those that ask whether fetching is paused, whether an address is closed or what stands behind a member. */
export type StandingActs = Branded<object, "StandingActs">;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back: the feed of words
 *  expunged under a hold goes on past the last position given. Every act stands as `ActState` says of a copy. The
 *  rebuild arms no alarm. The composition root registers it with the package that puts a copy back. */
export const standingActsRebuild: (acts: StandingActs) => OwnerRebuild = standingActsRebuildImpl;

/** What is given at startup: the store handle; the holds on ops, the record (with `OPERATIONS_BUNDLES`), the scheduler
 *  and the catalog of items (with `STANDING_ACTS_ITEMS`); the handles of fetch, whose gate the pause is, and of
 *  capture, which says what a member's own act brought in; the readers of the contribute capability, of a caller's
 *  position in a project, of a project's owners, of who administers and of who is active; whether an active profile
 *  lists a kind of lawful demand, as `slice/looks` is given it; and the clock. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type StandingActsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly fetching: Fetching;
  readonly capturing: Capturing;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly owners: ProjectReader;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What is registered with the scheduler. It fetches nothing and goes on while fetching is paused: it writes to an
 *  act's bundle a stop that was made in a call that could not see the act; notes, as a turn passes with no look, why
 *  the act did not run, since nothing tells of a member who leaves and comes back; and works out each act's next turn
 *  anew once a day. With nothing to do it wants no wake. */
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:m7q03v — What hangs on the alarm
export type StandingActsConsumer = "standing-acts-upkeep";

/** Takes what is given; registers with fetch the gate of unattended fetching; with the record the focus of each bundle
 *  type, which is the act's project, a judge that releases none, and that no file of theirs names anything; registers
 *  its consumer and the producers of `STANDING_ACTS_ITEMS`; provides every op below; and returns the handle, or
 *  refuses. Called once by the composition root, at startup, before `slice/operations` and `slice/sweeps` start, which
 *  then register their kinds. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
export const startStandingActs: (
  start: StandingActsStart,
) => Outcome<
  StandingActs,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startStandingActsImpl;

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
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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
 *  (`registerMeetingClock` of `slice/operations`). A word that is none of these, met in a damaged record, is read as
 *  `monthly`. */
// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
// canon:n3n7eb — Ask for a document to be monitored
export type Frequency = "hourly" | "daily" | "weekly" | "monthly" | "per_meeting";

/** The words, in the order above. */
export const FREQUENCIES: readonly Frequency[] = FREQUENCIESImpl;

/** How long each lasts, in hours: 1, 24, 168 and 720. */
export const INTERVAL_HOURS: Readonly<Record<Exclude<Frequency, "per_meeting">, number>> = INTERVAL_HOURSImpl;

/** The member behind an act: whoever last made it, changed what it fetches, ratified it or took it over, since when,
 *  and whether they are an active member now, `null` where that cannot be told. Every fetch of the act in the
 *  scheduler's call presents as them, and one in a member's own (`checkNow` of `slice/operations`) as that member. No
 *  two acts share a fetch, though they ask for one address, so what is said of a look is true of the act it is told
 *  under and of no other. */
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

// ---- an address's own frequency ----

/** The team's reasons for setting a frequency, or the member's own words, at most `REASON_MAX` characters, and none
 *  once they are expunged. */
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

/** At least one field is wrong; `slice/sweeps`' `checkStanding` says which. Nothing was written. */
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
export type FieldsRefused = "fields_refused";

// ---- where an act stands ----

/** The three kinds of standing act. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
export type ActKind = "watch" | "request" | "sweep";

/** Where an act stands: all that is kept of it, and the one table of what moves it. A watch or a request moves between
 *  the first two; a sweep between the three after them.
 *
 *  | From | By | To | With it |
 *  |---|---|---|---|
 *  | none | `makeAct`: `slice/operations` for a watch or a request, `slice/sweeps` for a sweep | `standing`; a sweep `unratified` | `made`; the first turn of what stands is due at once |
 *  | `stopped`; `standing`, its last day passed | `setGoing`, by `slice/operations` | `standing` | `set_going`; its turns counted anew, the first due at once |
 *  | `unratified`, `out_of_force` | `setGoing`, by `slice/sweeps`, for an owner | `in_force` | `ratified`; the same |
 *  | `standing`, `in_force` | `stopAct`; `haltAct`, by either | `stopped`, `out_of_force` | `stopped`; no turn to come |
 *  | any | `reviseAct`, `reviseActUnseen`, by either | the same | `changed`, and of a sweep in force `ratified` |
 *  | `standing`, `in_force`, `unratified`, the member behind it gone; the first two, their browser never read | `takeOverAct` | the same | `taken_over` |
 *
 *  Nothing else is a state, and an act is stopped, never removed. That an act waits for its turn, is paused with all
 *  the rest, does not run and why, or has ended with its last day, is worked out at each reading (`Running`), so none
 *  of it can be left standing by mistake.
 *
 *  Counted: how often it was set going, which tells one standing from the next, and when last; its last turn since,
 *  from which the next is told; until when a turn is put off; and why turns passed with none taken, until that is told
 *  in its history (`not_run`). Setting it going counts all but the first anew. A copy put back brings every one, so an
 *  act stands as it stood; it runs once whoever is behind it is a member there whose browser was read. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
// canon:jarf3z — A follow, a watch, a request, a sweep or a register's import is stopped, never removed whole
export type ActState = "standing" | "stopped" | "unratified" | "in_force" | "out_of_force";

/** How an act was taken up from a proposal: which, and as proposed, edited or in the member's own words. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type TakenUp = {
  readonly proposal: WorkProposalId;
  readonly uptake: Uptake<JsonValue>["uptake"];
  readonly machine: boolean;
};

/** An act as the package of its kind is told it: its id, kind and state; the version of its record; what a member
 *  wrote in it, as that package gave it; its project, `null` for the team at large; what it is called: its title, or
 *  for a watch its address; the document its looks are judged against, as its kind answers (`ActKindSpec.over`); who
 *  is behind it; how it was last made or set going from a proposal, `null` for a member's own; since when it stands,
 *  by whose act, for a sweep its last ratification, `null` while it does not; how it was stopped: by whom, `null` for
 *  the system, when, and the member's reason or the system's code, `null` unless it stands stopped; its last turn
 *  since it was set going, `null` for none; and `standing`, which of its standings this is: how often it was set
 *  going, its making among them where it stood from then. */
// canon:wsngq2 — A ratified sweep keeps running after its ratifier stops being an owner, until it is changed or taken out of force
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type StandingAct = {
  readonly act: ActId;
  readonly kind: ActKind;
  readonly state: ActState;
  readonly version: VersionKey;
  readonly fields: JsonValue;
  readonly project: Id<string> | null;
  readonly called: string;
  readonly over: InformationId | null;
  readonly behind: Behind;
  readonly from: TakenUp | null;
  readonly set: { readonly by: Actor; readonly at: Instant } | null;
  readonly stopped: {
    readonly by: Actor | null;
    readonly at: Instant;
    readonly reason: string | null;
    readonly code: ForeignCode | null;
  } | null;
  readonly turned: Instant | null;
  readonly standing: number;
};

// ---- what each kind of act supplies ----

/** How an act's turns come, as its kind answers. `every`: so many hours after the last. `at`: at that instant, and as
 *  many hours apart as is known, `null` where it is not. `untold`: when the next is cannot be told, which stops it
 *  (`meetings_unread`). `never`: it has none to come, and why. And `ends`: the instant its last day ends, `null` for
 *  none set. An act just set going, or made to stand, waits out no interval: at `every` and `at` its first turn is due
 *  at once. At the other two it has none. */
// canon:j323sj — Frequency is scheduled per address, once in each project that watches it and once for the team, never per captured version
// canon:068rfb — A watched address may be given an end date, after which it is never due
export type ActPace = { readonly ends: Instant | null } & (
  | { readonly turns: "every"; readonly hours: number }
  | { readonly turns: "at"; readonly next: Instant; readonly hours: number | null }
  | { readonly turns: "untold" }
  | { readonly turns: "never"; readonly why: Extract<NotRunning, "done" | "unwatchable"> }
);

/** What has just been done to an act. */
export type ActMove = "changed" | "set_going" | "stopped" | "taken_over";

/** What a kind of act supplies, which this package can't know. Each function but `arm` waits for nothing, and is given
 *  no call's sight: what it answers is shown to nobody but as this package's own reads fence it. Each reads its
 *  owner's durable state as it is asked, and keeps nothing between two askings.
 *
 *  - `words`: which texts of a member's its `fields` hold under the names `title` and `description`, by which it is
 *    called, searched and expunged.
 *  - `offers`: the acts that an item about a look that is owed leads to.
 *  - `faults`: what is wrong with fields, each named as `FieldFinding` has it. Pure. Asked before every write of
 *    fields, by `fieldFaults`, and by `expungeStandingWords` of the act's fields with the title and description given
 *    in `instead`, when only what it says of those two counts.
 *  - `addresses`: the addresses that fields name one by one, each of which must be open; none for a kind that passes a
 *    closed one over. Pure.
 *  - `fetched`: what of the fields says what is fetched, and how, which nobody changes without standing behind the act
 *    from then on (`ActChange`). Pure.
 *  - `over`: the document the act's looks are judged against, `null` for none. A call that may not see it may not see
 *    the act.
 *  - `pace`: how its turns come. Asked in the open transaction, once whatever moved the act is written, `moved`'s part
 *    too, and what follows from it is kept.
 *  - `withProject`: whether it waits while its project is closed or deactivated.
 *  - `holds`: what else keeps it from running, which is a backlog that is full or can't be read, `null` for nothing.
 *    It may be dear, so where acts are chosen to run it is asked only of one whose turn has come.
 *  - `moved`: does in the owner's tables what follows from a move, in the transaction that makes it, once the act and
 *    its history are written. It joins that transaction, as `forget` does, may write nothing else, nor refuse.
 *  - `forget`: takes out of the owner's tables the reasons that a member wrote on the act, in the transaction of the
 *    expunging, with the hold's answer as it was asked of the act; or answers the refusal, and all is undone. What else
 *    is kept there of the act stays.
 *  - `arm`: has the alarm set for what the owner's consumers now owe. The one that is waited for: `armActs` calls it,
 *    and where it fails what was done stands, since every wake is asked for again at the next firing.
 *
 *  Where one throws in a write, the whole transaction is undone and the error goes on to the caller. At a reading it
 *  never lets an act be seen or run: one whose `over` throws answers as not held, and one whose `withProject` or
 *  `holds` does doesn't run (`project_unread`, `backlog_unread`). */
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export type ActKindSpec = {
  readonly kind: ActKind;
  readonly words: readonly ("title" | "description")[];
  readonly offers: readonly AnyOp[];
  readonly faults: (fields: unknown) => readonly FieldFinding[];
  readonly addresses: (fields: JsonValue) => readonly string[];
  readonly fetched: (fields: JsonValue) => JsonValue;
  readonly over: (act: ActId) => InformationId | null;
  readonly pace: (act: StandingAct) => ActPace;
  readonly withProject: (act: StandingAct) => boolean;
  readonly holds: (act: StandingAct) => Extract<NotRunning, "backlog_full" | "backlog_unread"> | null;
  readonly moved: (tx: Transaction, act: StandingAct, move: ActMove) => void;
  readonly forget: (
    tx: Transaction,
    act: StandingAct,
    ground: ExpungeGround,
    by: Actor,
    hold: HoldAnswer,
  ) => GroundIncomplete | HoldInPlace | HoldUnknown | null;
  readonly arm: () => Promise<void>;
};

/** A slot already has what fills it. */
export type SlotFilled = "slot_filled";

/** The hold by which acts of one kind are written. Given once, to the package that registered the kind, and held by it
 *  alone. By it nothing is written that a member could not have done by an act of their own: each write judges the
 *  call, the member, the project and the fields itself, and none reaches an act of another kind, which answers as one
 *  not held. */
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
export type ActKindHold = Branded<object, "ActKindHold">;

/** Takes the handle and what a kind supplies, registers it, and answers the hold on acts of that kind, or refuses a
 *  kind that is registered already. Called at startup: `slice/operations` registers `watch` and `request`,
 *  `slice/sweeps` `sweep`. A kind that none supplies has no act: none can be made, and one that the record holds, as
 *  in a program started without that package, is in no list, count or item, answers as one not held, and never runs;
 *  nor is it in a search, since its texts are registered only with its package (`OPERATIONS_TEAM_TEXTS`). */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const registerActKind: (acts: StandingActs, kind: ActKindSpec) => Outcome<ActKindHold, SlotFilled> =
  registerActKindImpl;

// ---- writing an act, for the package of its kind ----

/** How an act is taken up from a proposal: what is told of it, and which of its texts, by their names in
 *  `ActKindSpec.words`, stand as a machine wrote them. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type ActUptake = { readonly from: TakenUp; readonly machine: readonly ("title" | "description")[] };

/** Takes a kind's hold, the open transaction of its package, which this joins, the call's context, a project (`null`
 *  for the team at large, which a sweep can't have), fields and how they were taken up (or `null`), and makes the act
 *  as the caller's own, the caller behind it: its record, restricted to its project, its row and its history. It
 *  answers the act, standing or `unratified`. The package writes what it keeps of the act beside it, in the same
 *  transaction, and then has the turn worked out by `noteTurn`.
 *
 *  Refused, with nothing written, as a member would be: no session of a member who is there; no contribute; fields
 *  that `faults` finds wrong; an address among `addresses` that is closed; a project not seen, or not joined. So no
 *  act runs that no member asked for. That the caller's browser was kept (`intake/fetch`'s `keepBrowser`) is the
 *  package's to see to before it opens the transaction, here, in `reviseAct` and in `setGoing`; without it the act
 *  waits (`browser_unread`). */
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:9vkpjy — Every act on a project checks the actor's own position
export const makeAct: (
  hold: ActKindHold,
  tx: Transaction,
  ctx: CallContext,
  made: { readonly project: Id<string> | null; readonly fields: JsonValue; readonly from: ActUptake | null },
) => Outcome<
  StandingAct,
  NotASession | CapabilityMissing | FieldsRefused | AddressClosed | ProjectUnknown | NotJoined
> = makeActImpl;

/** What an act is to say from now on: its fields whole; the version the caller read, `null` where their act read none;
 *  how it was taken up, or `null`; and whether the caller stands behind it from now on, or whoever did goes on, which
 *  is only for a change of nothing that is fetched, nor how: `ActKindSpec.fetched` must answer the same, or it throws. */
export type ActChange = {
  readonly fields: JsonValue;
  readonly version: string | null;
  readonly from: ActUptake | null;
  readonly behind: "caller" | "as_it_was";
};

/** Takes a kind's hold, the open transaction, which it joins, the call's context, an act and a change, and writes it
 *  in place of what the act says, the earlier kept in its history, with an entry though nothing differs. It sets no
 *  stopped act going. A sweep in force is changed only for an owner of its project, whose change ratifies it as
 *  changed, with an entry of its own. Refused as `makeAct` is, and besides: an act not held, not of the kind or not
 *  the caller's to see; a version moved on; and `not_an_owner`. A closed address is refused only where
 *  the act did not name it before, since a change sets nothing going. */
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
// canon:nnapet — The store is accretive
export const reviseAct: (
  hold: ActKindHold,
  tx: Transaction,
  ctx: CallContext,
  act: string,
  change: ActChange,
) => Outcome<
  StandingAct,
  NotASession | CapabilityMissing | FieldsRefused | AddressClosed | ActUnknown | NotJoined | NotAnOwner | ActMovedOn
> = reviseActImpl;

/** Takes a kind's hold, the open transaction, which it joins, the context of a member's own call, an act, the fields it
 *  is to say whole and how they were taken up, or `null`, and does what `reviseAct` does with `as_it_was` and no
 *  version, though the caller may not see the document that the act's looks are judged against. It is for a member who
 *  asks for what an act does already, and it answers nothing of that act: its package tells the member no more than
 *  that what they asked for is done. Whoever is behind the act goes on, and fields by which anything else would be
 *  fetched throw. Refused as `reviseAct` is, `act_unknown` where the caller doesn't see the act's project. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
// canon:9vkpjy — Every act on a project checks the actor's own position
export const reviseActUnseen: (
  hold: ActKindHold,
  tx: Transaction,
  ctx: CallContext,
  act: string,
  change: Pick<ActChange, "fields" | "from">,
) => Outcome<
  true,
  NotASession | CapabilityMissing | FieldsRefused | AddressClosed | ActUnknown | NotJoined | NotAnOwner
> = reviseActUnseenImpl;

/** What an act is set going with: its fields whole, or `null` for what it says; the version the caller read, `null`
 *  where their act read none; and how it was taken up, or `null`. With `null` for both the first and the last, the act
 *  is still told as it was last taken up from a proposal (`StandingAct.from`), since it says what it said. */
export type ActGoing = {
  readonly fields: JsonValue | null;
  readonly version: string | null;
  readonly from: ActUptake | null;
};

/** Takes a kind's hold, the open transaction, which it joins, the call's context, an act and what it is set going
 *  with, and sets it going as the caller's own act, the caller behind it: a watch or a request stands, and a sweep is
 *  in force. It writes one entry for both, and has all that is counted begin anew. Refused as `reviseAct` is, a
 *  version that moved on included, and with `act_standing` where it stands already and its last day has not passed.
 *  But a sweep asks for an owner alone, and not for contribute besides; what an act says already is not judged again
 *  as fields, so with `null` for them it is never `fields_refused`; and every address must be open, one it named
 *  before too.
 *
 *  Whether the caller may see the act goes by the document its looks are judged against as the transaction holds it by
 *  now (`ActKindSpec.over`). So a package that sets an act going against another document writes that first, and what
 *  the act was judged against while it was stopped keeps nobody from it. A package that wrote something and is refused
 *  here undoes the transaction. */
// canon:st3efy — Ratify
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
export const setGoing: (
  hold: ActKindHold,
  tx: Transaction,
  ctx: CallContext,
  act: string,
  going: ActGoing,
) => Outcome<
  StandingAct,
  | NotASession
  | CapabilityMissing
  | FieldsRefused
  | AddressClosed
  | ActUnknown
  | NotJoined
  | NotAnOwner
  | ActMovedOn
  | ActStanding
> = setGoingImpl;

/** Takes a kind's hold, the open transaction, which it joins, the context of a call that may see the act, or `null`,
 *  an act and why, as a code of the package that acts, and stops it as the system's own act: the instance's door, by
 *  which nothing is ever set going. With `null`, as where a document is expunged in a call that may not see every act
 *  on its address, the act is stopped now, and its bundle is written by the next run. A context of a member who is
 *  away stops nothing, and throws. */
// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
export const haltAct: (
  hold: ActKindHold,
  tx: Transaction,
  ctx: CallContext | null,
  act: Id<string>,
  why: ForeignCode,
) => Outcome<StandingAct, ActUnknown | ActStanding> = haltActImpl;

/** The lines a kind writes itself. */
export type ActLine =
  | { readonly did: "frequency_set"; readonly set: FrequencySet }
  | { readonly did: "end_set"; readonly day: string | null }
  | { readonly did: "version_taken"; readonly document: InformationId };

/** Takes a kind's hold, the open transaction, which it joins, the context of a member's own call, an act they may see
 *  and one line for its history that only its kind can write, and adds it, now and by them. What it tells of, the
 *  package keeps itself and has judged. Every other line is written here with the act it tells of. An act not of the
 *  kind is a defect and throws. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const noteOn: (hold: ActKindHold, tx: Transaction, ctx: CallContext, act: ActId, line: ActLine) => void =
  noteOnImpl;

/** What became of an act's turn. `taken`: it was looked at, in its turn or at a member's word, as the member `by`, and
 *  its next turn is counted from now, or comes at the instant given, as once the team's own pacing ends. A look as the
 *  member behind it had their browser read, so the act is `browser_unread` no more; another's leaves that as it was.
 *  `put_off`: it was not, and comes at that instant, as while another run has it in hand. `unsent`: nothing could be
 *  sent, since the browser of the member behind it was never read. `anew`: nothing was done, and what its kind answers
 *  of its pace may have changed. */
export type ActTurn =
  | { readonly turn: "taken"; readonly next: Instant | null; readonly by: Actor }
  | { readonly turn: "put_off"; readonly next: Instant }
  | { readonly turn: "unsent" }
  | { readonly turn: "anew" };

/** Whose turn it was: the act as it was answered when the turn began, of which the standing and the member behind it
 *  count. A package that goes on with a turn in a later call keeps these with it. */
export type TurnOf = Pick<StandingAct, "act" | "standing" | "behind">;

/** Takes a kind's hold, the open transaction, which it joins, whose turn it was and what became of it, and works out
 *  the act's next turn from what the transaction holds by then. At `taken` it writes to the act's history the turns
 *  that passed meanwhile with no look, with every reason that held (`not_run`), whoever looked. It is called in the
 *  scheduler's call too, moves no act and puts nobody behind one.
 *
 *  What became of a turn is noted only of the standing it was of: where the act doesn't stand by then, or was stopped
 *  and set going again meanwhile, `taken`, `put_off` and `unsent` change nothing, and the new standing's first turn
 *  stays due. `unsent` is noted only while the same member stands behind it since the same instant, so nothing is said
 *  of the browser of whoever took it over or changed it. A turn taken before another took the act over is one of the
 *  act's all the same. */
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:5x3e2t — Check a source now
export const noteTurn: (hold: ActKindHold, tx: Transaction, of: TurnOf, turn: ActTurn) => void = noteTurnImpl;

/** Takes a kind's hold, the open transaction in which a document that the whole team could see is expunged, which it
 *  joins, and its address, and closes the address from now on (`AddressClosed`), keeping a digest alone. It stops no
 *  act: the package that knows which acts ask the address does, by `haltAct`, in the same transaction. No act opens an
 *  address again: it is open once `intake/capture` answers that a member's own act has since brought a document in
 *  there (`broughtByMember`), which is asked at each use. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const closeAddress: (hold: ActKindHold, tx: Transaction, address: string) => void = closeAddressImpl;

/** Takes the handle, and has the alarm set for what this package's consumer and those of every kind now owe. Each
 *  package that wrote an act in a transaction calls it once that has committed, and so do the ops here. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armActs: (acts: StandingActs) => Promise<void> = armActsImpl;

// ---- reading acts, for the packages of their kinds ----

/** Takes the handle, the call's context and an id, and answers the act as the call may see it, or `null`, alike for
 *  one not held and one not seen. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const actSeen: (acts: StandingActs, ctx: CallContext, act: string) => StandingAct | null = actSeenImpl;

/** Takes a kind's hold and an id, and answers the act of that kind, or `null` for one not held or not of the kind.
 *  Internal: it applies no sight, for work that no member's call asked for. */
export const actHeld: (hold: ActKindHold, act: string) => StandingAct | null = actHeldImpl;

/** Takes the handle and an act as it was answered, and answers its turn, and whether it runs, or every reason why not:
 *  the one place that says so, which every list, item and screen asks. */
// canon:hnwasj — Pause unattended fetching and read its due slate
export const actRunning: (acts: StandingActs, act: StandingAct) => Running = actRunningImpl;

/** Which acts a list asks for: of which kinds; of a project, or any (`null`); only those among the ids given, or any
 *  (`null`); in which order: `turn`, those due first, then by when they are next due, and last those with no turn to
 *  come; or `newest` first; after a position, and at most how many. */
export type ActsAsked = {
  readonly kinds: readonly ActKind[];
  readonly project: string | null;
  readonly among: readonly ActId[] | null;
  readonly order: "turn" | "newest";
  readonly after: string | null;
  readonly limit: number;
};

/** Takes the handle, the call's context, which acts are asked for, and a function that tells one, `null` for one not
 *  asked for after all, and answers a page of those the call may see, as `OperationsPage` says. The function waits for
 *  nothing. That more were passed over, the page doesn't say, nor its position. */
// canon:m3nb22 — A count is a disclosure
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const actsInOrder: <T>(
  acts: StandingActs,
  ctx: CallContext,
  asked: ActsAsked,
  tell: (act: StandingAct) => T | null,
) => Outcome<OperationsPage<T>, ProjectUnknown | PositionMalformed> = actsInOrderImpl;

/** Takes a kind's hold and the most acts a consumer takes up at once, and answers those of the kind whose turn has
 *  come and that run, in the one order of work (`WorkOrder`), which weighs every one that is due; and `next`, when the
 *  consumer next wants a wake: now where any is due, else the earliest turn to come of one that runs, `null` for none
 *  and while fetching is paused. One that does not run wants none; whatever sets it going has the alarm armed. Asked
 *  for none (0), as for a wake, it answers `next` alone and weighs nothing. Internal: it applies no sight. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const dueActs: (
  hold: ActKindHold,
  most: number,
) => { readonly due: readonly StandingAct[]; readonly next: Instant | null } = dueActsImpl;

/** Takes a kind's hold and an act, and answers the member as whom the act may fetch now in the scheduler's call, or
 *  `null` where it may not: the member behind it, while it runs; and still for a fetch under way, where all that keeps
 *  it from another turn came with the document, as a backlog now full, or is `intake/fetch`'s to ask for itself: the
 *  pause, the member and their browser. Internal: it applies no sight. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export const actFetches: (hold: ActKindHold, act: Id<string>) => Actor | null = actFetchesImpl;

/** Takes the handle, the call's context and a project (`null` for none), and answers `null` where the caller takes
 *  part in it, `not_joined` where they only see it, and `project_unknown` for one not held or not seen. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:9vkpjy — Every act on a project checks the actor's own position
export const projectJoined: (
  acts: StandingActs,
  ctx: CallContext,
  project: string | null,
) => ProjectUnknown | NotJoined | null = projectJoinedImpl;

/** Takes the handle, a kind and fields, and answers what is wrong with them, by that kind's `faults`. It writes
 *  nothing. A kind that none supplies is a defect and throws. */
// canon:tc3xdf — Every field of a request or sweep has a bounded grammar, and a field a member reads is shown only as quoted data
export const fieldFaults: (acts: StandingActs, kind: ActKind, fields: unknown) => readonly FieldFinding[] =
  fieldFaultsImpl;

/** The form two addresses are compared in: normalized, and the same whether given in http or in https. Whatever
 *  compares addresses of standing acts compares these. Pure. */
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
export const addressKey: (address: string) => string = addressKeyImpl;

// ---- stopping, taking over, history ----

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
 *  how it was then taken up from a proposal, `null` where it was not; a frequency or a last day set; or another
 *  version taken to judge against. `by` is `null` for what the system did.
 *
 *  `not_run` tells of turns that passed with no look: from when until when, how many, and every reason that held in
 *  that time. It is written once: when the act runs again or a member looks there and then, since its turns are
 *  counted from that look; and before it is stopped, or set going after its last day. So no gap in its looks or runs
 *  goes unexplained; what keeps it from running now is `Running`.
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
 *  - a proposal (`slice/sweeps`) of the assistant's or of another member's, whether open, taken up or set aside: all
 *    of it;
 *  - an owner's declining to have a document watched for a project (`declineWatch` of `slice/operations`): the reason. */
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

/** Takes what holds the words and a ground, and expunges the words, leaving a tombstone and never the words, as the
 *  act of a named member. Who did what, and when, stays.
 *
 *  Of an act every earlier version goes whole, since the record can't tell which of them said it, and every reason in
 *  its history, to which this act is then added. The proposal it was taken up from goes with it. It runs on as it did,
 *  and stands for whom it stood for; a run of a sweep under way is cut where `instead` is given, as at any change.
 *  A proposal of which the caller is told no word, since it is an AI's whose run had read what they may not see, is never
 *  all that there is to take; and where it goes with other words, but the holds can't be read, it stays until no hold
 *  stands in the team, and nothing says so.
 *  Where all that went was a proposal's words that not everybody is told, the act's history says nothing, since it would
 *  tell of them.
 *  Whether `instead` may stand is judged by the act's kind, as any title or description of its is
 *  (`ActKindSpec.faults`), and is refused where the kind has no such text. What it says now beside its title and
 *  description, such as a term or an address, directs what is fetched, and is first changed by `changeRequest` of
 *  `slice/operations` or `changeSweep` of `slice/sweeps`; this then removes what it was. What the system did stays,
 *  its looks and runs with the addresses they asked, which `slice/looks` keeps as well. A proposal expunged goes
 *  whole, is open no more and is never taken up.
 *
 *  Nothing removes all of an act: it is stopped, and what it says now, the addresses it reads and its looks stay.
 *
 *  What an act was taken up from goes in a transaction of its own, so a call cut short may leave it: the same asked
 *  again takes what is left. A title or description that may not stand is refused with the field and what is wrong with
 *  it (`FieldFault`).
 *
 *  Any member who contributes may expunge what they may read, their own words or another's. What a litigation hold does
 *  to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"). It is asked of the
 *  act, or of the project of a proposal or a declining; and of any in the team for what belongs to no project, a watch
 *  or a request for the team at large among it, and for an AI's own words in a proposal that no member made theirs,
 *  with why it was set aside. The other grounds proceed; a lawful demand only of a kind an active profile lists.
 *  Admitted to a member's session. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:jarf3z — A follow, a watch, a request, a sweep or a register's import is stopped, never removed whole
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
 *  words of an act of any kind, a pause, a proposal or a declining while a litigation hold stood, or could not be
 *  asked, in order, each once for each project it took words of under one, however many words it took, for the package
 *  that keeps the holds, which alone can tell the hold's placer and the administrators: that it was made, in which
 *  project (`null` for none), what the hold was asked of (`over`: the act, or a proposal's or a declining's project;
 *  `null` where any hold in the team covers it), by which its placers are found, on what ground, by whom and when, and
 *  never of what. `next` is the position to read the next page after (the one given, when none is returned). It leaves
 *  with no export. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const standingWordsExpungedUnderHold: (
  acts: StandingActs,
  after: StandingWordsPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: StandingWordsPosition;
    readonly project: Id<string> | null;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: StandingWordsPosition | null;
} = standingWordsExpungedUnderHoldImpl;

/** Takes the handle, an act and an instant, and returns the member who first had its words expunged as confidential from
 *  then on (`words_expunged` of its history), or `null` for none, for the package that holds what the act was taken up
 *  from: by that it finds what a hold kept there. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const wordsExpungedBy: (acts: StandingActs, act: ActId, since: Instant) => Actor | null = wordsExpungedByImpl;

/** Words that another package holds, as an expunging finds them: the project whose hold covers them, `null` for none,
 *  when any hold in the team does; the act taken up from them, `null` for none; and `take`, which takes them out of
 *  that package's tables in the transaction given, leaving a tombstone, or answers the refusal, and all is undone.
 *  With `rests` they rest on what an AI's run had read, so any hold in the team covers them, whatever project is given.
 *  With `left`, such words lie beneath these that the call isn't told: it finds them once these went, `null` for none, and
 *  they go by themselves, or stay where the holds can't be read, which nothing says. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type WordsHeld = {
  readonly rests?: true;
  readonly left?: () => WordsHeld | null;
  readonly project: Id<string> | null;
  readonly act: ActId | null;
  readonly take: (
    tx: Transaction,
    ground: ExpungeGround,
    by: Actor,
    hold: HoldAnswer,
  ) => GroundIncomplete | HoldInPlace | HoldUnknown | null;
};

/** The same of what an act was taken up from, with who is told any word of it, as an AI's own words are told by all that
 *  its run had read: everybody who sees what it names (`to_all`); not everybody, but the call (`to_call`); or not the
 *  call (`to_others`), as where it says nothing. */
export type WordsBeneath = WordsHeld & { readonly told: "to_all" | "to_call" | "to_others" };

/** A package's words of one sort. `find` answers what it holds of an item that the call may see and is told a word of,
 *  `null` alike for none, none left and none such. `under` answers all that an act was taken up from, which goes with the
 *  act's own words, whether or not the call sees it. Each waits for nothing, and is asked again in the transaction that
 *  takes the words, since the hold was asked in between; one that throws undoes it. */
export type WordsSource<Item> = {
  readonly find: (ctx: CallContext, item: Item) => WordsHeld | null;
  readonly under: (ctx: CallContext, act: ActId) => readonly WordsBeneath[];
};

/** Takes the hold of a kind and a source of words, and registers it, or refuses where the sort has one: `proposal`, by
 *  `slice/sweeps`, and `declined`, by `slice/operations`. So `expungeStandingWords` is one act for them all. Until a
 *  sort has one, an item of it answers `nothing_to_expunge`. Called at startup. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const registerWords: (
  hold: ActKindHold,
  source:
    | ({ readonly of: "proposal" } & WordsSource<{ readonly proposal: string }>)
    | ({ readonly of: "declined" } & WordsSource<{ readonly declined: string; readonly project: string }>),
) => Outcome<true, SlotFilled> = registerWordsImpl;

// ---- the pause ----

/** That unattended fetching is paused: by which administrator, when and why, `null` for no reason; and, where the
 *  reason was expunged (`expungeStandingWords`), on what ground, `reason` then being `null`; `null` where none was. */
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

/** Takes the handle, and returns the pause, `null` where there is none, or that it cannot be read. For the packages
 *  whose own reads say that fetching is paused; that it stops their fetches is `intake/fetch`'s gate. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export const fetchingPause: (acts: StandingActs) => Outcome<FetchingPaused | null, "pause_unread"> = fetchingPauseImpl;

// ---- the slots, and what the other packages read ----

/** Whether a project is open, closed or deactivated, or `null` when that cannot be told. */
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export type ProjectStandingReader = (project: Id<string>) => "open" | "closed" | "deactivated" | null;

/** Takes the handle and the reader, and registers it; there is one. The composition root makes it from
 *  `kernel/authority`, which says that a project is deactivated, and the package that keeps a project's stage, which
 *  says that it is closed. Until it is registered, and where it answers `null` or throws, no sweep runs
 *  (`project_unread`), nor does a watch that stands for an investigation's sake (`WatchBasis` of `slice/operations`),
 *  which waits in the same way while its project is closed or deactivated. A watch or a request a member asked for
 *  goes on whatever its project's standing. */
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export const registerProjectStanding: (acts: StandingActs, reader: ProjectStandingReader) => Outcome<true, SlotFilled> =
  registerProjectStandingImpl;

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
export const registerWorkOrder: (acts: StandingActs, order: WorkOrder) => Outcome<true, SlotFilled> =
  registerWorkOrderImpl;

/** Takes the handle and a kind, and returns the reader `kernel/authority` asks what would pause if a member left: of
 *  `sweep`, the sweeps in force they stand behind; of `watch`, the watches and named requests that stand. The
 *  composition root registers the first as it is, and joins the second with that of `slice/following`. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standingBehind: (acts: StandingActs, kind: PauseKind) => PauseReader = standingBehindImpl;

/** The words of what a standing act holds as a search is told of them, one for each of its three types, in the shape
 *  `slice/find` asks (its `TeamText`), for the composition root to register there, each only where the package of its
 *  kind is started: the title, and as parts the title again and a request's description, each with whether it stands
 *  as a machine proposed it. Nothing else of either is found by its words: an address, a term or a document it names
 *  is not. A watch has no words, so that of its type gives `null` for every one, which says to a check of the index
 *  that none is missing.
 *
 *  Of a stopped request `read` gives `null`. A search applies the act's own sight and is told of no document, and only
 *  a stopped request may be judged against one that some who see the act may not (`DocumentLimited` and `actsResting`
 *  of `slice/operations`), which every read answers them as not held (`ActUnknown`). Stopping one and setting it going
 *  are writes to it, so it is read again at each. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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

/** Takes the handle and an address, and answers whether it is closed (`AddressClosed`) now. It is for a package whose
 *  own acts fetch, which asks before each, so that one place says it. Internal: it applies no sight, and what is
 *  closed was the whole team's to see. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const addressClosed: (acts: StandingActs, address: string) => boolean = addressClosedImpl;

// ---- what members are told ----

/** What an item about an act that paused says: which kind of act, and that the member behind it has left. */
export type ActPausedCode = "watch" | "request" | "sweep" | "member_gone";

/** What an item about an act stopped with a document says: which kind of act, and that a document of an address it asks
 *  for was removed (`AddressClosed`). */
export type ActStoppedCode = "watch" | "request" | "document_removed";

/** What an item about a look that is owed says: which kind of act, and that it is overdue, or that it does not run, and
 *  why. */
export type RecheckCode =
  "watch" | "request" | "sweep" | "overdue" | Extract<NotRunning, "unwatchable" | "meetings_unread" | "browser_unread">;

/** The kinds of item about an act itself, whatever it fetches, for the composition root to bind to the catalog. Each
 *  is raised here alone, for all three kinds of act, so that nobody is told of one act twice; and is seen only by who
 *  may see the act.
 *
 *  A To-do for each act that paused because the member behind it left: to its project's owners, or to nobody yet where
 *  it is for none; any member who may take it over sees it. It leaves by `takeOverAct` or `stopAct`, or by itself once
 *  the act runs.
 *
 *  A Noticed item for each act stopped with a document that was removed, told to the member behind it alone. It offers
 *  `actHistory`.
 *
 *  A Status item for each act overdue by more than one whole interval, or that does not run for a reason a member can
 *  end. It offers what the act's kind names (`ActKindSpec.offers`), and `takeOverAct` of any whose member's browser
 *  was never read. None is raised while fetching is paused, nor for an act that has a To-do above. */
// canon:qq843j — The items this construct generates
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
// canon:068rfb — A watched address may be given an end date, after which it is never due
// canon:39a4cx — Keep named requests and ratified sweeps running
export const STANDING_ACTS_ITEMS: readonly [ItemKind<ActPausedCode>, ItemKind<ActStoppedCode>, ItemKind<RecheckCode>] =
  STANDING_ACTS_ITEMSImpl;
