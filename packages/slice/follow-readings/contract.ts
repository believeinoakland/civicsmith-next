// The contract of `slice/follow-readings`: what the sources of what is followed are asked, when, and what came. It
// takes the turns of everything followed, of every policy watched and of projects' stated interests; asks each source
// as the member behind; judges what came against the version served just before; hands what a source's own rows state
// to the packages that hold it; and answers what each reading found, which versions were served, which rows were left
// out and what a portal lists.
// What is followed, for which project, by whom, until when and who may see it are `slice/following`'s, which it asks
// each time through one slot (`registerFollowed`). It alone says when a turn comes, and every reason a thing isn't read
// (`runningOf`).
// It says that something changed, never what the change means. Bytes come through `intake/gathering`, and nothing in
// them is read before file safety releases them, so a reading that brought new bytes is settled in two steps. It lives
// in the corpus. Every op below, and every function that takes a call's context, answers a call that may not see what
// is followed as though nothing were. What a reading finds of the source itself is evidence and the team's; whose
// reading found it is not told.

import type { RowChanged, RowCounts } from "@civicsmith/found-row-changes";
import type { Acquiring } from "@civicsmith/intake-acquisition";
import type { Capturing, DocumentUnknown, InformationId } from "@civicsmith/intake-capture";
import type {
  AddressCode,
  ArchiveSaveChoice,
  Fetching,
  Mandate,
  OtherRoutes,
  OwnHost,
  Through,
} from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { Gathering, HeldLater, PageAs } from "@civicsmith/intake-gathering";
import type { ViewReader } from "@civicsmith/intake-interpretation";
import type { Reviewing, WatchedReader } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ActiveProjectReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  NotJoined,
  PositionReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { AnyOp } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { Looks } from "@civicsmith/slice-looks";
import type { ActEnded, Found, Operating } from "@civicsmith/slice-operations";
import type {
  AddressClosed,
  Behind,
  Frequency,
  NotRunning,
  OperationsPage,
  PauseNow,
  PositionMalformed,
  StandingActs,
} from "@civicsmith/slice-standing-acts";
import type { Entities } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import type { Time } from "@civicsmith/substrate-time";
import { registerFollowOrder as registerFollowOrderImpl } from "./src/consumers.ts";
import {
  compareVersions as compareVersionsImpl,
  FOLLOW_LIMITS as FOLLOW_LIMITSImpl,
  FOLLOW_READINGS_PACKAGE as FOLLOW_READINGS_PACKAGEImpl,
  followLooks as followLooksImpl,
  followReadings as followReadingsImpl,
  giveReading as giveReadingImpl,
  portalEntries as portalEntriesImpl,
  readFollowNow as readFollowNowImpl,
  rowsLeftOut as rowsLeftOutImpl,
} from "./src/declare.ts";
import { followsResting as followsRestingImpl } from "./src/forgetting.ts";
import {
  interestRowsOf as interestRowsOfImpl,
  interestTurns as interestTurnsImpl,
  registerInterestSource as registerInterestSourceImpl,
} from "./src/interests.ts";
import {
  FOLLOW_READINGS_READINGS as FOLLOW_READINGS_READINGSImpl,
  followReadingsRebuild as followReadingsRebuildImpl,
} from "./src/readings.ts";
import { versionsServed as versionsServedImpl } from "./src/reads.ts";
import { publisherRoutes as publisherRoutesImpl } from "./src/routes.ts";
import { readingsSettledAfter as readingsSettledAfterImpl } from "./src/settled.ts";
import { armReadings as armReadingsImpl, startFollowReadings as startFollowReadingsImpl } from "./src/start.ts";
import { covers as coversImpl, subjectKey as subjectKeyImpl } from "./src/subjects.ts";
import { dueAmong as dueAmongImpl, toldOf as toldOfImpl } from "./src/told.ts";
import {
  followMoved as followMovedImpl,
  registerFollowed as registerFollowedImpl,
  runningOf as runningOfImpl,
} from "./src/turns.ts";
import { watchedReader as watchedReaderImpl } from "./src/watched.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus, its tables and its dependencies. Its rows
 *  name what was read by its id, a follow's as their bundle, and nothing else of it. Exported are each reading with its
 *  looks, the turns taken, what a portal and a body's lists said before, the rows left out, by their place in their
 *  document, and when each stated interest was last read. Claims and what is waiting never are; when each next turn
 *  comes is worked out again and travels as that rule. No table keeps a word of a captured document: a reading keeps
 *  documents, addresses, codes and counts. None asks who gave the team something, so none is a source's. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const FOLLOW_READINGS_PACKAGE: PackageDeclaration<CorpusScope> = FOLLOW_READINGS_PACKAGEImpl;

/** What the exported rows name, for an export: nothing a check follows. The composition root registers it with the
 *  package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const FOLLOW_READINGS_READINGS: OwnerReadings = FOLLOW_READINGS_READINGSImpl;

/** The handle, given by the composition root to `slice/following` and to the packages that read by it. */
export type FollowReadings = Branded<object, "FollowReadings">;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back. A capture under way as
 *  the copy was taken does not travel, so a look that waited for one says that nothing was sent, and its address is
 *  asked again; every other look that waited is judged again. When each turn comes is worked out anew from
 *  `FollowedSource.kept`, for which `slice/following`'s rows are back by then; and the feed of settled readings goes on
 *  past the last position given. Nothing is told or handed on twice by it, and it arms no alarm. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const followReadingsRebuild: (readings: FollowReadings) => OwnerRebuild = followReadingsRebuildImpl;

/** What is given at startup: the store handle; the holds on ops, the record (with no bundle type) and the scheduler;
 *  the handles of fetch, capture, gathering (what it asks for, and what became of it), review (the documents held, and
 *  the newer ones of an address), withholding (by which it forgets a document expunged), file safety, text (that it was
 *  read), acquisition (where a text that is waited for stands), provenance, the log of looks, standing acts (the pause,
 *  and the addresses closed), operations, entities and time; the reader of the active profiles' view, and of the zone
 *  the team's days are read in (`null` while it has stated none, when they are read in UTC); the readers of the
 *  contribute capability, of a caller's position in a project and of whether one is active; the clock; and the
 *  randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type FollowReadingsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly fetching: Fetching;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly acquiring: Acquiring;
  readonly provenance: Provenance;
  readonly looks: Looks;
  readonly acts: StandingActs;
  readonly operating: Operating;
  readonly entities: Entities;
  readonly time: Time;
  readonly view: ViewReader;
  readonly zone: () => string | null;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly activeProject: ActiveProjectReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package, and carries its code as
 *  `packageCode`. */
export type RegistrationRefused = "registration_refused";

/** What this package registers with the scheduler. The first two fetch, and want no wake while fetching is paused; the
 *  third fetches nothing and goes on. One with nothing to do wants no wake.
 *
 *  Each takes a claim, which expires by itself, before it creates anything; writes what a reading set off before the
 *  reading is marked settled, and marks it settled last; and leaves nothing that a second run would double. Where more
 *  is due than a batch, what has waited longer than one whole cadence of its own goes first, then what serves a
 *  project's open gap, then an aspiration (`FollowOrder`), then what has waited longest.
 *
 *  **What each costs a team.** `following`: at each follow's turn, daily at most, one request for a register or a
 *  dataset, one for each listing page of a portal, and for a body as many as its records take, a first reading several
 *  for each meeting and matter of its period; two projects that follow one thing pay twice. `policy-watch`: one request
 *  a week for each policy it watches. Both also keep the bytes of each new version, and ask an archive once for each
 *  where a member chose that. `following-findings`: no request; it reads each new version once. None asks an AI, and a
 *  team that follows nothing and holds no policy from a public address is woken for none. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type FollowingConsumer =
  /** Reads what is followed and due, goes on with a body whose reading is not whole (`BodyProgress`), and has each
   *  stated interest whose turn has come read by whoever keeps it (`InterestSource`). */
  // canon:m7q03v — What hangs on the alarm
  | "following"
  /** Reads the policies' addresses that are due. */
  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  | "policy-watch"
  /** Settles readings that waited for a safety check, and hands what they state to the packages that hold it. */
  // canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
  // canon:e7asd4 — How a follow's reads are taken and handed on
  | "following-findings";

/** Takes what is given; registers with fetch what a follow and a policy's watch cover, as acts of the kind `follow`,
 *  and the other public routes of a publisher (`publisherRoutes`); with provenance and the log of looks who may see
 *  each; with operations what is looked at for the whole team already; its consumers with the scheduler; with
 *  withholding what it does as a document is expunged, for which the root names this package among
 *  `WithholdingStart.forgetters`; provides every op below; and returns the handle, or refuses. Called once by the
 *  composition root, at startup, after those it depends on and before `slice/following` starts, which fills
 *  `registerFollowed`. The root then fills the other slots, joins `watchedReader` with that of `slice/operations`, and
 *  gives withholding `followsResting`. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
export const startFollowReadings: (
  start: FollowReadingsStart,
) => Outcome<
  FollowReadings,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startFollowReadingsImpl;

/** Takes the handle, and has the alarm set for what the consumers here now owe. Called, in no transaction, once one has
 *  committed in which `followMoved` was. Work never armed for is still found at the next firing or start. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armReadings: (readings: FollowReadings) => Promise<void> = armReadingsImpl;

/** A follow's id (`FOLLOW_ID` of `slice/following`). */
export type FollowId = Id<"FOLLOW">;

/** A policy's standing watch's id (`POLICY_WATCH_ID` of `slice/following`). */
export type PolicyWatchId = Id<"PWATCH">;

/** An act kept here by which the system fetches on its own, and what each may fetch. In the scheduler's call it directs
 *  a fetch only while it runs (`FollowRunning`), and in a member's own as `readFollowNow` says. None is signed in. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export type FollowedId =
  /** A follow covers the addresses its subject names (`FollowSubject`) and, by a redirect, only those on their hosts. A
   *  body's are made from its identifier in the legislative system that the jurisdiction's profiles name. */
  | FollowId
  /** A policy's watch covers the one public address the policy's text was captured from, and whatever public address
   *  that leads to, which is then said. */
  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  | PolicyWatchId;

// ---- shared by the ops ----

/** Nothing followed is held under that id, or the call may not see it; the two answer alike. Every read of several
 *  leaves such a one out in the same way. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type FollowUnknown = "follow_unknown";

/** A page of a read: its items, the opaque position to read the next page after, or `null` when nothing more that the
 *  call may see follows, and how the pause of unattended fetching stands. It says nothing of what it passed over. A
 *  limit is held to `OPERATIONS_PAGE_MAX` of `slice/standing-acts`, and one that is no positive whole number is read as
 *  1. */
// canon:m3nb22 — A count is a disclosure
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export type FollowingPage<T> = OperationsPage<T>;

// ---- what may be followed ----

/** The days of a body's records that are read, `YYYY-MM-DD` in the body's own zone, both included; `until` is `null`
 *  for a period that goes on. It is not the follow's last day (`WatchEnd` of `slice/operations`): a past year's records
 *  may be followed for as long as the member likes, since a source corrects them. */
export type FollowPeriod = { readonly from: string; readonly until: string | null };

/** What a register is followed for, so that what its rows state reaches it: a proceeding whose register it is; a
 *  standard, the page being where its issuer lists its editions; or any other thing the registry holds. */
export type RegisterAbout =
  /** Each row that carries the register's own number is written as an event of the proceeding. */
  // canon:dnexe7 — The member follows the court's register
  // canon:xpkmpa — Register, of a proceeding
  | { readonly of: "proceeding"; readonly id: string }
  /** Its new editions are looked for on that page. The text of one enters only by a member's act. */
  // canon:xars2h — How far standards reach: the rungs of their ladder
  | { readonly of: "standard"; readonly id: string }
  | { readonly of: "entity"; readonly id: string };

/** What kind of number an identifier is. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export type IdentifierIs = "filer" | "license" | "docket" | "registration" | "other";

/** What is followed. */
// canon:j9myxw — Follow
// canon:v4vvtc — What is followed, and how each is read
export type FollowSubject =
  /** A public body: its meetings, their items and votes, its matters, and its seats with who holds them, from the
   *  records its legislative system publishes, for the days given. */
  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  // canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
  | { readonly of: "body"; readonly body: string; readonly period: FollowPeriod }
  /** A public register at one address, read as a whole; what it is about, or `null`. */
  | { readonly of: "register"; readonly address: string; readonly about: RegisterAbout | null }
  /** A register's own answer for one identifier the member names: the address the register gives that answer at; the
   *  identifier as the register writes it, and what kind it is; and whom or what it belongs to, `null` where the
   *  registry does not hold them. A reading takes that answer alone, follows no link out of it, and looks for the
   *  person nowhere else. */
  // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
  // canon:008bcy — There is never an unattended crawl of, or search for, a person
  | {
      readonly of: "register_query";
      readonly address: string;
      readonly identifier: string;
      readonly is: IdentifierIs;
      readonly entity: string | null;
    }
  /** A data portal's dataset, as its answer in rows, and the field that tells one row from another. Any text is read,
   *  of whatever size: JSON, a value to a line included; XML; a web page's longest table; fields parted by commas, tabs,
   *  semicolons or bars, or set in columns of a fixed width; records of a name and a value to a line; and of any other
   *  text each line is a row of its own, which nothing but its words tells from another. An address that filters the
   *  rows is a dataset of its own. Each version is kept, with the instant from which it is the one served. */
  // canon:f3zmz5 — Vintage, of a table
  | { readonly of: "dataset"; readonly address: string; readonly key: string }
  /** A policy portal: the pages on which it lists its policies, and the address prefixes its policies lie under. A
   *  reading takes the listing pages and nothing they link to: what the team does not hold is told, and a member brings
   *  it in. */
  // canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
  // canon:q9qeww — Fetching follows from the research being a person's
  | { readonly of: "policy_portal"; readonly listings: readonly string[]; readonly under: readonly string[] };

/** The bounds on a subject: the longest identifier and the longest key field, in characters, and the most listing pages
 *  and prefixes of a policy portal. */
export const FOLLOW_LIMITS: {
  readonly identifierChars: 100;
  readonly keyChars: 200;
  readonly listings: 10;
  readonly prefixes: 20;
} = FOLLOW_LIMITSImpl;

/** How often a subject is read. Without a member's choice it is `daily`; nothing is read more often. */
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
export type FollowCadence = Extract<Frequency, "daily" | "weekly" | "monthly">;

/** Who may read the address: anyone; or only whoever has an account there, or pays. What is not open is never read
 *  unattended: the follow says that a member's act is required, and `giveReading` takes what that act brought. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
// canon:7zxj55 — No background process uses a paid account of the team's, and a paid officeholder feed is never a dependency
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
export type FollowAccess = "open" | "account" | "fee";

/** How a follow reads: how often, which for an address not open is how often a member is asked for a new copy; how a
 *  page is captured; who may read the address; and whether a public archive is asked to save what is new. For a body
 *  only the first and the last bear, since its records are public data. */
export type FollowSettings = {
  readonly every: FollowCadence;
  readonly page: PageAs;
  readonly access: FollowAccess;
  readonly archiveSave: ArchiveSaveChoice;
};

/** The body has no identifier in a legislative system that is read here, or the active profiles do not say how that
 *  system is addressed. A member may add the identifier in the registry, or follow the body's pages as a register. */
export type BodyUnread = "body_unread";

/** Takes a subject, and answers the key it is known by, the same for two exactly where they are one subject, for the
 *  package that keeps one follow of each in a project: its kind; with it a body's id, whatever the period; the address
 *  of a register or a dataset, and of a register's answer that with the identifier; and the first listing page of a
 *  portal, since many publishers share one host. Addresses are compared by `addressKey` of `slice/standing-acts`, so
 *  alike in either scheme, and an identifier trimmed, unescaped and with its letters folded. Pure. */
// canon:e7asd4 — How a follow's reads are taken and handed on
export const subjectKey: (subject: FollowSubject) => string = subjectKeyImpl;

/** The addresses a subject is read at: those it names, or of a body those its reading begins at, made from its
 *  identifier; and whether every one of them is closed (`AddressClosed` of `slice/standing-acts`), so that it can't be
 *  read. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type SubjectCovered = { readonly addresses: readonly [string, ...string[]]; readonly closed: boolean };

/** Takes the handle and a subject, followed or not yet, and answers which addresses it covers, by the same table by
 *  which fetch is told what a follow may ask; or that the body is not read here; or, of the first address that
 *  `intake/fetch` would not ask now, why: it is none that is fetched, or one of the team's own hosts, or those cannot
 *  be read (`fenceOf`). Internal: it applies no sight. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const covers: (
  readings: FollowReadings,
  subject: FollowSubject,
) => Outcome<SubjectCovered, BodyUnread | AddressCode | OwnHost> = coversImpl;

// ---- whether a thing is being read ----

/** Why something followed is not being read now. More than one may hold. Those of `NotRunning` of `slice/standing-acts`
 *  mean what they mean there. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export type NotRead =
  | Extract<
      NotRunning,
      | "fetching_paused"
      | "pause_unread"
      | "member_gone"
      | "browser_unread"
      | "stopped"
      | "ended"
      | "project_deactivated"
    >
  /** Its address is behind an account or a fee, so it is read only by a member's act. It stands without
   *  `fetching_paused` beside it, since a pause stops nothing that a member does. */
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  | "act_required"
  /** The body's identifier is held no longer, or the active profiles no longer say how its system is addressed. */
  | "body_unread"
  /** The address is closed (`AddressClosed` of `slice/standing-acts`), until a member captures it again themselves. For
   *  a body or a portal it is told only when every address is. */
  | "address_closed"
  /** The policy was superseded, by a policy that everybody who sees this one may see, or withdrawn, or its text no
   *  longer rests on a capture of a public address. */
  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  | "policy_over";

/** When the next reading is due, whether that has come, and whether it has waited longer than one whole cadence; and
 *  whether it is read, or why not. The turn is told though it is not read; `next` is `null`, and it is neither due nor
 *  overdue, where there is no turn to come: stopped, ended, or its policy over. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export type FollowRunning = { readonly next: Instant | null; readonly due: boolean; readonly overdue: boolean } & (
  | { readonly runs: true }
  | { readonly runs: false; readonly why: readonly [NotRead, ...NotRead[]] }
);

/** How far the reading of a body has come: which of its records are being read; how many meetings were read of those
 *  listed so far; whether more are listed than that count holds, when the whole is not known; and whether every record
 *  of the period was read. A reading keeps the pace of a person at the source, so a first one may take days; it goes on
 *  at each firing, and nothing of it counts as the last whole reading until it is whole. */
// canon:padczr — Fetches keep no faster than a person's own pace per host, as a courtesy, and learn another party's capacity only by being refused
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export type BodyProgress = {
  readonly at: "meetings" | "matters" | "seats" | "done";
  readonly read: number;
  readonly listed: number;
  readonly more: boolean;
  readonly whole: boolean;
};

// ---- what stands under an id, as the package that keeps it answers ----

/** A slot already has what fills it. */
export type SlotFilled = "slot_filled";

/** What a policy's watch reads: the policy, the public address its text was captured from, and the document that text
 *  rests on. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export type PolicyFollowed = {
  readonly of: "policy";
  readonly policy: NormId;
  readonly address: string;
  readonly text: InformationId;
};

/** What stands under an id, as `slice/following` answers it: what is read and how, a policy's watch being open and read
 *  weekly; whether it stands, was stopped, has ended with its last day, or is over, as its policy is; its last day,
 *  `null` for none; who is behind it; its project, `null` for none; and `seenBy`: the projects by which it is seen, or
 *  `null` where the whole team sees it, so that a policy limited to several names each. A last day that has passed ends
 *  it here at once, whether or not that is recorded yet. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type Followed = {
  readonly followed: FollowedId;
  readonly reads: FollowSubject | PolicyFollowed;
  readonly settings: FollowSettings;
  readonly stands: "standing" | "stopped" | "ended" | "over";
  readonly until: string | null;
  readonly behind: Behind;
  readonly project: Id<string> | null;
  readonly seenBy: readonly Id<string>[] | null;
};

/** Turns that passed with no reading: from when until when, how many, and every reason that held as one of them came, or
 *  still as they are told. One that began and ended between two turns kept none. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export type TurnsPassed = {
  readonly from: Instant;
  readonly until: Instant;
  readonly turns: number;
  readonly why: readonly [NotRead, ...NotRead[]];
};

/** What this package asks of the one that keeps what is followed, which alone holds these facts. Nothing told by it is
 *  kept here: it is asked again each time, and all that is kept beside a reading is when the next turn comes and after
 *  which instant none does, worked out anew in the transaction of each change (`followMoved`).
 *
 *  - `standing`: what stands under each id, in the order asked; `null` for one that is no follow's and no policy's
 *    watch, or that is not held. It applies no sight. Nothing is fetched under one it answers `null`.
 *  - `seen`: whether the call may see each; `false` for one that `standing` answers `null`.
 *  - `joined`: whether the caller has joined the project it is of; `true` where it is of none.
 *  - `kept`: the next ids after the one given, of all it keeps, those that stand no longer included: the next ones to
 *    consider as every turn is worked out anew.
 *  - `passed`: writes in its history that turns passed with no reading, in the transaction in which the next reading
 *    begins, whoever makes it. It is the one thing written there, and may refuse nothing.
 *
 *  Each waits for nothing and reads its owner's durable state as it is asked, inside whatever transaction of the corpus
 *  is open, whose writes it then sees. `standing` and `seen` are asked of at most 200 at a time, which cost one
 *  question.
 *
 *  Until it is filled nothing is followed: every op answers `follow_unknown`, no follow or policy directs a fetch or
 *  wants a wake, and stated interests are read as ever. Where one throws in a write, the whole transaction is undone
 *  and the error goes on to the caller. In a list, a reader or a consumer it never lets a thing be seen or fetched:
 *  that thing counts there as not held, the others go on, and it is asked again at the next firing. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export type FollowedSource = {
  readonly standing: (ids: readonly Id<string>[]) => readonly (Followed | null)[];
  readonly seen: (ctx: CallContext, ids: readonly Id<string>[]) => readonly boolean[];
  readonly joined: (ctx: CallContext, followed: FollowedId) => boolean;
  readonly kept: (after: FollowedId | null, limit: number) => readonly FollowedId[];
  readonly passed: (tx: Transaction, followed: FollowedId, turns: TurnsPassed) => void;
};

/** The hold by which the package that keeps what is followed tells of its changes. Given once, to the one that filled
 *  the slot, and held by it alone. By it nothing is read or fetched: it reaches turns and readings only, and what
 *  stands is asked of the slot each time. */
export type FollowedHold = Branded<object, "FollowedHold">;

/** Takes the handle and what `slice/following` offers, registers it, and answers its hold, or refuses once it is
 *  filled: the first then stays. Called at startup. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
export const registerFollowed: (readings: FollowReadings, source: FollowedSource) => Outcome<FollowedHold, SlotFilled> =
  registerFollowedImpl;

/** What was done to a follow or a policy's watch, and what follows from it here:
 *
 *  | Move | Its next turn | A reading under way |
 *  |---|---|---|
 *  | `made` | due at once | there is none |
 *  | `set_going` | due at once | one begun while it was stopped, by a member: as at `changed` |
 *  | `changed` | where it stands, counted from its last reading by what it now says, or at once where it has none; else none | a body's is cut; any other goes on by what the follow now says |
 *  | `end_set` | as it was, and none after the last day | goes on |
 *  | `taken_over` | as it was, whatever kept the browser of the member before from being read | goes on, its next looks as the new member |
 *  | `stopped`, `ended`, `over` | none | is cut |
 *
 *  At `changed` and `set_going`, what a listing page lists that the portal names no longer is listed no longer
 *  (`PortalEntry`). A reading that goes on asks from then only what the follow now names and lets be asked
 *  (`FollowAccess`), and what is not yet judged is judged and handed on by what it now says, its key and what it is
 *  about among it. A look not yet judged at an address it names no longer is gone, as of a reading that is cut, and
 *  lists nothing. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export type FollowMove = "made" | "set_going" | "changed" | "end_set" | "taken_over" | "stopped" | "ended" | "over";

/** Takes the hold, the open transaction, which it joins, what was moved and how, once that is written there, and does
 *  what `FollowMove` says. A reading that is cut is settled then, not whole: what was judged stays, what was not is
 *  gone, and an answer that comes for it later writes nothing here, the document it brings being the team's all the
 *  same. Once the transaction has committed its opener calls `armReadings`. It judges nobody. */
// canon:e7asd4 — How a follow's reads are taken and handed on
export const followMoved: (hold: FollowedHold, tx: Transaction, followed: FollowedId, move: FollowMove) => void =
  followMovedImpl;

// ---- when a thing is read, and what is told of it ----

/** Takes the handle and at most 200 follows or policies' watches, and answers how the turn of each stands, in the order
 *  asked, `null` for one that `FollowedSource.standing` doesn't answer. It is the one place where a turn is judged:
 *  every list, item, consumer and mandate goes by it. It waits for nothing, and in an open transaction sees what that
 *  wrote. Internal: it applies no sight. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export const runningOf: (
  readings: FollowReadings,
  followed: readonly FollowedId[],
) => readonly (FollowRunning | null)[] = runningOfImpl;

/** Why the last settled reading read nothing at any address, as `Found` of `slice/operations` tells the looks apart:
 *  the source does not answer, or refuses; it leads to an address not covered; it serves only an application's shell,
 *  or a page that no browser could show; what it serves is held from use, or could not be taken in; the team's own
 *  pacing held it back; or the team's own browser or copy stopped at it, or sent nothing (`not_sent`). Where the looks
 *  differ, the first of these that is the source's or the file's. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type WhyNothingRead =
  | "unreachable"
  | "refused"
  | "leads_elsewhere"
  | "shell_only"
  | "held_from_use"
  | "not_taken"
  | "held_by_our_pacing"
  | "stopped_here";

/** Why a reading read nothing at any address, and the address it led to, `null` for none. */
export type NothingRead = { readonly why: WhyNothingRead; readonly leadsTo: string | null };

/** What is told a call of the readings of one thing followed: how its turn stands; its last reading, `null` for none;
 *  when it last reached the source; whether its last whole reading found a change; how many versions were served there,
 *  a policy's own copy counted; for a body how far its reading has come; and `failing`, `null` while none is settled,
 *  or the last read any address.
 *
 *  `failing` counts readings in a row that read nothing at any address: `times` for the source's reasons or the file's,
 *  since when, and `heldBack` for the team's own pacing, browser or copy; with why the last did (`NothingRead`), and in
 *  `other` why the latest of the other of the two sorts did, `null` where all were of one. Both counts go back to none with any reading that read one address, one a
 *  member made or gave included. An address counts as read here where the source served what may be used, whatever it
 *  was judged; where it answered that the address is gone (`removed`), which is an answer, and is told as a removal;
 *  and where what it served was expunged before it was judged (`version_removed`). A reading cut before any look of it
 *  was judged counts for nothing in this.
 *
 *  All but the turn is of the looks the call may see (`FollowReading`). */
// canon:m3nb22 — A count is a disclosure
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type ReadingsTold = {
  readonly running: FollowRunning;
  readonly last: FollowReading | null;
  readonly lastReached: Instant | null;
  readonly foundChange: boolean;
  readonly versions: number;
  readonly progress: BodyProgress | null;
  readonly failing: {
    readonly times: number;
    readonly since: Instant;
    readonly heldBack: number;
    readonly why: WhyNothingRead;
    readonly leadsTo: string | null;
    readonly other: NothingRead | null;
  } | null;
};

/** Takes the handle, the call's context and at most 200 follows or policies' watches, and answers what is told of each,
 *  in the order asked, `null` alike for one not held and one the call may not see. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const toldOf: (
  readings: FollowReadings,
  ctx: CallContext,
  followed: readonly FollowedId[],
) => readonly (ReadingsTold | null)[] = toldOfImpl;

/** Which things a list asks for: follows or policies' watches; all, those being read, those whose turn has come though
 *  they are not read, those not being read, or those whose last whole reading found a change; only those among the ids
 *  given, or any (`null`); after a position, and at most how many. */
export type DueAsked = {
  readonly of: "follows" | "policies";
  readonly which: "all" | "running" | "due" | "not_running" | "changed";
  readonly among: readonly FollowedId[] | null;
  readonly after: string | null;
  readonly limit: number;
};

/** Takes the handle, the call's context, which things are asked for, and a function that tells one, `null` for one not
 *  asked for after all, and answers a page of those the call may see, those due first, then by when they are next due,
 *  and last those with no turn to come. The function waits for nothing, and is given only what the call may see.
 *
 *  The order is this package's, kept beside each turn, so that a list of many thousands is read a page at a time and
 *  never sorted whole: what stands and who sees it are asked a batch at a time (`FollowedSource`) until the page is
 *  full or nothing is left.
 *
 *  A position is the place of the last thing told, by its turn and its id, never a number: neither it, the page's
 *  length nor its end says that something was passed over. It holds while turns move: the next page goes on after that
 *  place in the order as it is by then. Whatever kept its turn meanwhile is told once. What was read meanwhile has a
 *  later turn, and may be told again further on, never left out for it; what was made or brought forward meanwhile is
 *  told when the list is read from its start. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:m3nb22 — A count is a disclosure
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const dueAmong: <T>(
  readings: FollowReadings,
  ctx: CallContext,
  asked: DueAsked,
  tell: (followed: FollowedId, told: ReadingsTold) => T | null,
) => Outcome<FollowingPage<T>, PositionMalformed> = dueAmongImpl;

// ---- what a reading found ----

/** What the rows of two versions differ in, as `found/row-changes` tells it: how many, and which. */
export type { RowChanged, RowCounts } from "@civicsmith/found-row-changes";

/** Why the rows of two versions could not be set against each other, though the bytes differ. A refusal by `over_limit`
 *  tells the `size` and the `bound` as facts (`RefusalFact`). */
export type RowsUnread =
  /** The page is no register of a kind read here, or the answer holds no rows. Where the other version does hold them
   *  the two are not compared at all, and the change is `undetermined`: an outage may be served in the rows' place. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  | "no_rows"
  /** A register or a listing is over the bound its reader reads within, or one row of a dataset is longer than is read
   *  (8 million characters). A dataset itself may be of any size. Every byte is held. */
  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  | "over_limit"
  /** The active profiles lack the words its reader reads by. */
  | "words_lacking"
  /** One of the two is held out of use, was removed, or will never be read to its end. */
  | "not_readable"
  /** One of the two holds part of the register alone, or the two are of different lists. */
  | "not_the_same_list";

/** What a settled reading handed on: the events it wrote; those it moved, whose date, or a vote, a mover or a seconder,
 *  the source now states otherwise; the lines of seats it wrote, one that corrects an earlier line among them; and the
 *  rows it left out (`rowsLeftOut`), which are handed on again at the next whole reading. */
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
export type HandedOn = {
  readonly written: number;
  readonly moved: number;
  readonly lines: number;
  readonly leftOut: number;
};

/** The id of one reading of one thing followed: opaque, so that no gap tells of a reading the call may not see. */
// canon:m3nb22 — A count is a disclosure
export type FollowReadingId = Branded<string, "FollowReadingId">;

/** One reading of what is followed: its id; when it began and when it was settled, `null` while it goes on or waits for
 *  a safety check; as whom it began to present, or who gave it, and why it was begun: its turn came, a member asked
 *  there and then, or a member gave a copy they brought in; whether every address of the subject, as the follow named
 *  them when it was settled, was read; how many addresses were asked, and how many served something new; what its rows
 *  show against the last whole reading, or why that cannot be told, `null` where nothing new was served or nothing was
 *  read before; and what it handed on, `null` for nothing to hand on.
 *
 *  A body's reading may go on for days, and the member behind the follow may change meanwhile: each look says as whom
 *  it was made itself (`FollowLook.as`). It asks for the lists of meetings, matters and seats each time. A meeting's
 *  items, an item's votes and a matter's own record it asks for where the list says otherwise than when they were last
 *  read, where the meeting was in the last thirty days or is to come, and else once in thirty days; what it does not
 *  ask for again is taken as it was read. An item on which nothing was moved, decided or filed has no votes to ask for.
 *  Readings of one thing are settled in the order they began, a copy that was given standing in it by when it was
 *  taken.
 *
 *  A reading is under way, then waits for what is not yet judged, then is settled; or it is cut, as its follow is
 *  stopped, changed or set going again (a body's) or ends (`FollowMove`), when it is settled as not whole. Settled or
 *  cut, it stays so. A turn is taken though an earlier reading still waits.
 *
 *  Every figure is of the looks the call may see (`followLooks`), and so is every count drawn from readings, an item's
 *  included. A document expunged since counts as seen by whoever could see it, and is named by its id alone, so that
 *  the look, and that anybody looked, stays told. A reading none of whose looks the call may see is answered nowhere,
 *  the last reading of a follow or a policy's watch being then the last the call may see. */
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
// canon:m3nb22 — A count is a disclosure
export type FollowReading = {
  readonly reading: FollowReadingId;
  readonly began: Instant;
  readonly settled: Instant | null;
  readonly as: Actor;
  readonly because: "due" | "member_asked" | "member_gave";
  readonly whole: boolean;
  readonly asked: number;
  readonly brought: number;
  readonly rows: RowCounts | { readonly why: RowsUnread } | null;
  readonly handed: HandedOn | null;
};

/** How another version is judged (`FoundChanged.judged` of a look here).
 *
 *  **Where rows are read** (a register, its answer, a dataset, a portal's listing): `routine` where rows were only
 *  added, `changed` where one is gone or reads otherwise, and `undetermined` where they could not be compared.
 *
 *  **A body's records**: likewise, field by field, a field filled in that was empty being an addition. Of a matter's
 *  own record only the number, date and status of its enactment count, since the rest moves with its normal business;
 *  and a page that does no more than list records is always `routine`.
 *
 *  **A policy, and a page with no rows read here**: as `intake/interpretation`'s `compareCaptures` judges.
 *
 *  `undetermined`: the bytes differ, and whether what they say does cannot be told, so the difference is reported as
 *  one: as where text is missing from either version, since what was not read may differ, or where one lists nothing or
 *  its rows lost their key, since an outage looks the same. It is never a confirmation, and never "unchanged". Met
 *  again, such a version is compared anew, for more of it may be read by then, and flags what cites the document no
 *  second time.
 *
 *  A judgment never says what a change means, and does not by itself raise an item: which do, each kind of item
 *  says. */
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:vv9nz7 — When uncertain, monitoring is noisy
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:v4vvtc — What is followed, and how each is read
export type FollowJudged = "changed" | "routine" | "undetermined";

/** What a look writes of the source on the document (`intake/capture`'s `recordSourceStatus`), on the version served
 *  just before and, for a policy, on the one its text rests on. `modified`: a change judged `changed` or
 *  `undetermined`, of whatever is followed, a dataset and a body's records included; what cites the document is
 *  flagged, once for each such version however many looks meet it; but where a policy's address answers again after its
 *  removal was told, with another version than the text, that is an event of its own, and the text is written so though
 *  the version was told before. `removed`: a confirmed removal, which flags likewise. `unchanged`: a look finds again
 *  what one of those was written for; or an ordinary confirmation, which is written only for a follow of no project and
 *  for a policy the whole team sees, a project's own being kept with its looks.
 *
 *  These are facts of the source, told to everyone who sees the document, never by whose look. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:m3nb22 — A count is a disclosure
export type FollowWrote = "modified" | "removed" | "unchanged";

/** One look at one address, made in a reading: when; as whom it presented, or who gave the copy, and why it was made,
 *  each true of this look whatever began the reading; the address asked, and where a redirect led, `null` for nowhere
 *  else; by which route what was found came, `null` where nothing did; what it found, as `slice/operations` says it, a
 *  change being judged as `FollowJudged` says; the version served just before and the one it brought or met, each
 *  `null` where there is none; whether that one was new to the record; and what it wrote on the document, `null` for
 *  nothing.
 *
 *  A look is judged against the version served just before it, by when each was made or taken and never by the order in
 *  which they came, whose bytes may equal it, when nothing new is kept. A source gone back to an earlier text is a
 *  change like any other, though no document is new.
 *
 *  | A look | With | Then |
 *  |---|---|---|
 *  | asked | the bytes served before | judged at once, `unchanged` |
 *  | asked | the bytes served before, still held from use | judged at once, `held_from_use`, as that version was |
 *  | asked | other bytes | waits: for the capture, then its safety check, then, for a policy or a page, its reading |
 *  | waits | its file released | judged, as `FollowJudged` says |
 *  | waits | a threat found, or no scanner able to clear it | judged, `held_from_use` |
 *  | judged `held_from_use` | its file released later | judged then, against the version served just before it, and told |
 *  | waits | its document expunged | judged, `version_removed` |
 *  | judged | a version met or taken before it is judged only later | judged again, against that one, and told where it comes to something else |
 *  | waits | a text that will never come (`textStatesOf` of `intake/acquisition`) | judged, `undetermined`, `not_readable` |
 *  | asked or waits | its reading cut | gone; a document that still comes is the team's, and no look here |
 *
 *  **An archive's copy** (`route`) is none of the source's own word. One that the archive took no later than the source
 *  last served the version before (`CopyServed` of `intake/capture`) changes nothing and tells nothing; one taken since
 *  shows a change, a return to an earlier text among them. It confirms no removal and undoes none. An archive is asked
 *  for an address only once the looks made there for this one thing have failed for as long as `archiveDueFrom` of
 *  `slice/operations` says: what anybody else's found there never counts, since the route would tell of it.
 *
 *  **A removal** is stated at the first answer that the address is gone, and confirmed by another at least 24 hours
 *  later (`REMOVAL_WINDOW_HOURS` of `slice/operations`), with no look and no given copy between the two that found it
 *  there. Found there again it is undone, and `unchanged` is written.
 *
 *  Where the team's own browser or copy stopped, that is said, and is no failure of the source. */
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
// canon:vxyv0j — Detecting change is mechanical, what a change means is not, and a change raises a flag for a member
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
// canon:m3nb22 — A count is a disclosure
export type FollowLook = {
  readonly at: Instant;
  readonly as: Actor;
  readonly because: FollowReading["because"];
  readonly address: string;
  readonly movedTo: string | null;
  readonly route: Through["route"] | null;
  readonly found: Found;
  readonly before: InformationId | null;
  readonly document: InformationId | null;
  readonly isNew: boolean;
  readonly wrote: FollowWrote | null;
};

/** Takes a follow or a policy's watch, a position (or `null`) and a limit, and answers its readings, newest first, one
 *  that found nothing new included. Admitted to a member's session and to the assistant. */
// canon:sygewt — Every look is recorded, including one that found nothing
export const followReadings: Op<
  { readonly followed: string; readonly after: string | null; readonly limit: number },
  FollowingPage<FollowReading>,
  ArgumentsMalformed | FollowUnknown | PositionMalformed,
  "look"
> = followReadingsImpl;

/** What is followed has no reading of that id, or none the call may see; the two answer alike. */
export type ReadingUnknown = "reading_unknown";

/** Takes a follow or a policy's watch, one of its readings (`null` for all), a position (or `null`) and a limit, and
 *  answers the looks made, newest first, leaving out one that names a document the call may not see, though not for a
 *  document expunged since that it could see (`FollowReading`). Admitted to a member's session and to the assistant. */
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const followLooks: Op<
  {
    readonly followed: string;
    readonly reading: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  FollowingPage<FollowLook>,
  ArgumentsMalformed | FollowUnknown | ReadingUnknown | PositionMalformed,
  "look"
> = followLooksImpl;

/** What is followed is behind an account or a fee: the caller captures it themselves, signed in, and gives the document
 *  by `giveReading`. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export type ActRequired = "act_required";

/** The policy was superseded, by a policy that everybody who sees this one may see, or withdrawn, or its text rests on
 *  no capture of a public address any longer, so its watch has ended. */
// canon:m3nb22 — A count is a disclosure
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export type PolicyOver = "policy_over";

/** Takes a follow or a policy's watch, and reads it now, in the caller's own call and presenting as them, whether or
 *  not it is due, stopped or paused, and whether or not unattended fetching is. It answers the reading as far as it
 *  came: of a body the first records, the rest going on at the follow's turns if it is being read, as the member behind
 *  it; and how the pause stands. Where a reading of a body is under way this goes on with that one, and begins no
 *  other; and where another call or the follow's own turn is reading it at that moment, it answers that reading as it
 *  stands, so that nothing is asked for twice. New bytes are not settled in this call. Admitted to a session of a
 *  member who holds contribute; its effect outside the record cannot be taken back. */
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export const readFollowNow: Op<
  { readonly followed: string },
  { readonly reading: FollowReading; readonly paused: PauseNow },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | FollowUnknown
  | ActEnded
  | PolicyOver
  | ActRequired
  | AddressClosed
  | BodyUnread,
  "authored"
> = readFollowNowImpl;

/** The caller never brought the document in, by a signed-in capture, their own browser or a file they gave: bringing in
 *  again what the record holds counts, whoever brought it in first. Or it states another address than the one followed.
 *  One whose address was cut back, as a paid result's is, is taken on the caller's word, and compared by its rows
 *  alone. */
export type NotAReading = "not_a_reading";

/** The copy was not taken after the last one judged here, whether served or given, being an earlier copy or one given
 *  already. A look still waiting to be judged counts for nothing in this: it is judged after the copy, and against it.
 *  The copy stays held, and nothing is judged by it. */
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
export type NotLater = "not_later";

/** The document is limited to projects, and those who see the follow are others than those who see it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type DocumentLimited = "document_limited";

/** The subject is read at several addresses, so no one document is a reading of it: a body, or a policy portal. */
export type NotOneDocument = "not_one_document";

/** Takes a follow or a policy's watch, a document the caller brought in from its address, and when that copy was taken,
 *  and counts the document as a reading of it, settled as any other: how a register behind an account or a fee is read.
 *  The instant is the caller's word for a file they gave, and is `null` for the instant they last brought the document
 *  in; one later than that is malformed. The reading's looks stand at that instant, and the next turn is counted from
 *  it, or from a later look. Given while a reading goes on it is taken at once, in its place by when it was taken,
 *  before a look that is not yet judged and was made later. A copy whose bytes equal the last one's is a confirmation,
 *  a teammate's document included. The document is the capture the member's own act made, with the price shown first
 *  there (`intake/gathering`'s `captureAddress`), and nothing is fetched here. Admitted to a session of a member who
 *  holds contribute and, where the follow is a project's, has joined it. */
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:047g5p — Re-capturing a held document creates an observation, not a new document
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
export const giveReading: Op<
  { readonly followed: string; readonly document: string; readonly taken: string | null },
  FollowReading,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | FollowUnknown
  | ActEnded
  | PolicyOver
  | NotOneDocument
  | DocumentUnknown
  | NotAReading
  | NotLater
  | DocumentLimited
  | NotJoined,
  "authored"
> = giveReadingImpl;

/** What that read answers is not kept of this kind of subject, which is told so that an empty page always means that
 *  there is nothing: rows are compared of a register, its answer, a dataset and a portal's listing; rows are handed on
 *  of a body and of a register about a proceeding; and entries are listed by a portal. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type NotOfThatKind = "not_of_that_kind";

/** The two documents are not two versions this follow was served, or the call may not see one of them. */
export type VersionsUnknown = "versions_unknown";

/** Takes a follow of a register, a register's answer, a dataset or a policy portal's listing, two documents its looks
 *  brought or met at one address, the earlier first, a position (or `null`) and a limit, and answers what differs row
 *  by row, with the counts over all of them, worked out now and kept nowhere. It says what each version reads and
 *  nothing of what that means. Two versions of any other thing followed are compared by `intake/interpretation`'s
 *  `compareCaptures`. Where any text of either is kept from the call (`keptFrom` of `intake/text`), the counts are given
 *  and no row, and `membersOnly` says so. Admitted to a member's session and to the assistant. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:v4vvtc — What is followed, and how each is read
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export const compareVersions: Op<
  {
    readonly follow: string;
    readonly before: string;
    readonly after: string;
    readonly position: string | null;
    readonly limit: number;
  },
  FollowingPage<RowChanged> & { readonly counts: RowCounts; readonly membersOnly?: true },
  ArgumentsMalformed | FollowUnknown | NotOfThatKind | VersionsUnknown | RowsUnread | PositionMalformed,
  "look"
> = compareVersionsImpl;

/** One version served, beside the one served before it at that address: the two documents and when each was first
 *  served, and how the change was judged. */
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
export type VersionServed = {
  readonly before: { readonly document: InformationId; readonly at: Instant };
  readonly now: { readonly document: InformationId; readonly at: Instant };
  readonly judged: FollowJudged;
};

/** Takes the handle, the call's context, a follow or a policy's watch, a position (or `null`) and a limit, and answers
 *  each version it was served that differed from the one before, newest first, a source gone back to an earlier text
 *  among them; leaving out one that names a document the call may not see. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
export const versionsServed: (
  readings: FollowReadings,
  ctx: CallContext,
  followed: Id<string>,
  after: string | null,
  limit: number,
) => Outcome<FollowingPage<VersionServed>, FollowUnknown | PositionMalformed> = versionsServedImpl;

/** Why a source's row was not handed on, whole or in part. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
export type LeftOut =
  /** The row carries no identifier of the source's own. */
  | "no_identifier"
  /** It names a person or body by an identifier no entity holds: the event is written without them. */
  | "nobody_registered"
  /** It names someone with no identifier, and the machine writes nobody by name alone. */
  | "name_alone"
  /** Its date, status, vote or kind is written in a way the active profiles do not tell. */
  | "word_unread"
  /** The package that holds such facts refused it, or the source lists it twice, saying two things. */
  | "refused"
  /** None of the document's rows could be read as they were to be handed on: it was over the bound or held from use for
   *  the moment, it is no register read here, the profiles lacked the words, or the body's number was withdrawn. It is
   *  left out whole, as one row of no key. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  | "document_unread";

/** One row not handed on: the document it stands in, the row's own key there (`null` for none), the source's identifier
 *  of whom it names, `null` where that is not the reason, and why. No name is kept: a screen reads it from the
 *  document. The key and the identifier are `null` too where any of the document's text is kept from the call. */
export type RowLeftOut = {
  readonly document: InformationId;
  readonly key: string | null;
  readonly names: string | null;
  readonly why: LeftOut;
};

/** Takes a follow, a position (or `null`) and a limit, and answers the rows its last whole reading left out, those
 *  whose document the call may see, so that a member can register who is missing. Once somebody holds the identifier,
 *  the next whole reading hands the row on. `membersOnly` says that what a row of a text kept inside the team reads was
 *  left out (`RowLeftOut`). Admitted to a member's session and to the assistant. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
export const rowsLeftOut: Op<
  { readonly follow: string; readonly after: string | null; readonly limit: number },
  FollowingPage<RowLeftOut> & { readonly membersOnly?: true },
  ArgumentsMalformed | FollowUnknown | NotOfThatKind | PositionMalformed,
  "look"
> = rowsLeftOutImpl;

/** One policy a followed portal lists: its address; the words of its link, quoted from the listing; the listing that
 *  links to it, and whether it links to it now, which a page that lists nothing at all is not taken to deny; since when
 *  it has been listed, as this follow saw it; and the document held at that address that the call may see, `null` for
 *  none. That says only that the caller sees none. An entry not listed that is listed again is newly listed then,
 *  `since` counted from that day.
 *
 *  `later` is asked only where `held` is `null` and the link has words: a document that the call may see and that holds
 *  the data those words name in a later or more final state (`heldLater` of `intake/gathering`), as that document says
 *  it; else `null`. It is worked out at each call and kept nowhere, so it is told to nobody who may not see that
 *  document. `null` never says that none is held.
 *
 *  `words` and `later` are `null` too where any text of the listing is kept from the call (`keptFrom` of
 *  `intake/text`). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
// canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
export type PortalEntry = {
  readonly address: string;
  readonly words: string | null;
  readonly listing: InformationId;
  readonly listed: boolean;
  readonly since: Instant;
  readonly held: InformationId | null;
  readonly later: HeldLater | null;
};

/** Takes a follow of a policy portal, which entries to read (all listed now; those listed now with nothing held; those
 *  listed no longer, or whose listing page was taken out of the portal), a position (or `null`) and a limit, and
 *  answers them, the latest listed first. A member brings one in by capturing it (`captureAddress` of
 *  `intake/gathering`), with a reason where the team holds its data in a later or more final state (`later`), or drafts
 *  a sweep over the listing. `membersOnly` says that the words of a listing kept inside the team were left out.
 *  Admitted to a member's session and to the assistant. */
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
export const portalEntries: Op<
  {
    readonly follow: string;
    readonly which: "listed" | "not_held" | "gone";
    readonly after: string | null;
    readonly limit: number;
  },
  FollowingPage<PortalEntry> & { readonly membersOnly?: true },
  ArgumentsMalformed | FollowUnknown | NotOfThatKind | PositionMalformed,
  "look"
> = portalEntriesImpl;

// ---- what follows from a reading ----

/** A position in the feed of settled readings. Positions only increase, are no count, and are shown to nobody. */
export type SettledPosition = Branded<number, "SettledPosition">;

/** One thing a settled reading found that a member may be told of. `changed`: another version at an address, with the
 *  two documents, how the change was judged and what its rows show, `null` where none are read. `removed`: a confirmed
 *  removal, with the first and the second look that found it, and the document last served, `null` for none. `listed`:
 *  a portal newly lists so many entries of which the call sees no copy, as `portalEntries` answers them; all of them at
 *  its first reading. `rows`: what a reading of a stated interest found, gone from the source as `removed` and not
 *  found as `undetermined`. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
export type ReadingFound =
  | {
      readonly found: "changed";
      readonly address: string;
      readonly before: InformationId;
      readonly now: InformationId;
      readonly judged: FollowJudged;
      readonly rows: RowCounts | { readonly why: RowsUnread } | null;
    }
  | {
      readonly found: "removed";
      readonly address: string;
      readonly document: InformationId | null;
      readonly looks: readonly [Instant, Instant];
    }
  | { readonly found: "listed"; readonly entries: number }
  | { readonly found: "rows"; readonly rows: RowCounts };

/** What one settled reading comes to for a call: its position; what was read, a stated interest among it, and of whose
 *  project, `null` for none; the reading, by the id its own package answers it by; when it was settled; and what it
 *  found. A file released after it was held from use is told as it is judged then, as an entry of its own. */
// canon:vxyv0j — Detecting change is mechanical, what a change means is not, and a change raises a flag for a member
export type ReadingSettled = {
  readonly position: SettledPosition;
  readonly of: FollowedId | Id<string>;
  readonly project: Id<string> | null;
  readonly reading: string;
  readonly at: Instant;
  readonly found: readonly [ReadingFound, ...ReadingFound[]];
};

/** Takes the handle, the call's context, what the readings are of (one thing followed or one interest; whatever met a
 *  document, before or after; or `null` for all), a position to read after (`null` for the start) and a limit, and
 *  returns the settled readings that found something, in the order they were settled, each with what the call may see
 *  of it; and the position to read on after (the one given, when none is returned). One that the call may not see, or
 *  none of whose findings it may, is left out, and nothing says so. It tells every difference, a dataset's and a body's
 *  records' too: which are put before a member, and before whom, is `slice/following`'s to say. */
// canon:m3nb22 — A count is a disclosure
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const readingsSettledAfter: (
  readings: FollowReadings,
  ctx: CallContext,
  of: { readonly id: Id<string> } | { readonly document: Id<string> } | null,
  after: SettledPosition | null,
  limit: number,
) => { readonly settled: readonly ReadingSettled[]; readonly next: SettledPosition | null } = readingsSettledAfterImpl;

// ---- stated interests, and the order of work ----

/** One import of a public register that a project's stated interest has watched, as the package that brings registers in
 *  keeps it: its id; the project; the member behind it; how often it is read; its last day, `null` for none; and the addresses it is
 *  read at, left out where its package doesn't tell them: where every one is closed it isn't read, and that is told. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export type StatedInterest = {
  readonly interest: Id<string>;
  readonly project: Id<string>;
  readonly behind: Behind;
  readonly every: "weekly";
  readonly until: string | null;
  readonly addresses?: readonly string[];
};

/** What reading an interest came to: it goes on, and is asked of again; it was read whole, with how many rows were
 *  added, read otherwise, are gone from the source or were not found; the source served nothing new; or it was cut. */
export type InterestRead =
  | { readonly came: "going_on" }
  | {
      readonly came: "read";
      readonly reading: string;
      readonly rows: {
        readonly added: number;
        readonly changed: number;
        readonly gone: number;
        readonly notFound: number;
      };
    }
  | { readonly came: "unchanged" }
  | { readonly came: "cut" };

/** The interests that projects have stated, and how each is read. `standing` answers a page of those watched whose last
 *  day has not passed, in the order of their ids. `read` begins a reading in the scheduler's call, or says how the one
 *  under way stands: one call asks of the source no more than one stretch. It is given the instant from which this
 *  package counts the reading, which stays the same until what that came to is kept here: a reading was begun under it at
 *  most once, and one that has ended is answered alike however often it is asked of, so that a call stopped before its
 *  answer was kept loses nothing. `covers` says whether an address, asked for
 *  itself or reached by a redirect, is one an interest is read at, in the words of `intake/fetch`'s mandates. `rowsOf`
 *  is the look by which a member reads the rows a reading found, which the item telling of them offers (`interestRowsOf`).
 *
 *  This package keeps the turns, one a week, asks the pause and orders what is due among its own; `slice/following`
 *  tells the project once for each reading that found a change (`FOLLOW_CHANGED`). Its answers to fetch, to provenance
 *  and to the log of looks hold for an interest's id as for a follow's, so an interest is read under an order of the
 *  kind `follow` that names it. None is a follow, none is listed among them, and who stands behind one is told by the
 *  package that keeps it. In a call, one is seen by whoever sees its project. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export type InterestSource = {
  readonly standing: (after: Id<string> | null, limit: number) => readonly StatedInterest[];
  readonly read: (ctx: CallContext, interest: Id<string>, counted: Instant) => Promise<InterestRead>;
  readonly covers: (interest: Id<string>, ...asked: Parameters<Mandate["covers"]>) => boolean;
  readonly rowsOf: AnyOp;
};

/** Takes the handle and what the package that brings registers in offers, and registers it; there is one. Until it is,
 *  none is read by itself. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const registerInterestSource: (readings: FollowReadings, source: InterestSource) => Outcome<true, SlotFilled> =
  registerInterestSourceImpl;

/** Takes the handle, and answers the look by which a member reads the rows that a reading of a stated interest found
 *  (`InterestSource.rowsOf`), for the item that tells of them; `null` until that source is registered. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const interestRowsOf: (readings: FollowReadings) => AnyOp | null = interestRowsOfImpl;

/** Why a stated interest is not read now, in the words `NotRead` has. `interestTurns` never answers `browser_unread`,
 *  which only a reading meets: the package that keeps the interest reads it, and says so where it lists them. */
export type InterestNotRead = Extract<
  NotRead,
  | "fetching_paused"
  | "pause_unread"
  | "member_gone"
  | "browser_unread"
  | "ended"
  | "project_deactivated"
  | "address_closed"
>;

/** How the turns of an interest stand: when it is next read, `null` where no turn is to come; and whether it is read,
 *  or why not. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export type InterestTurn = { readonly next: Instant | null } & (
  | { readonly runs: true }
  | { readonly runs: false; readonly why: readonly [InterestNotRead, ...InterestNotRead[]] }
);

/** Answers how an interest's turns stand; for an id that is none stated now, that it has ended. */
export type InterestTurns = (interest: Id<string>) => InterestTurn;

/** Takes the handle, and returns that reader, for the package that keeps the interests. Internal: it applies no
 *  sight. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export const interestTurns: (readings: FollowReadings) => InterestTurns = interestTurnsImpl;

/** What a reading serves now: a project's open gap, an aspiration in force, or neither; for the order of work alone,
 *  and never told. It is asked with the follow, the policy's watch or the stated interest (`InterestSource`), its
 *  project, and the entry of the registry or the norms core it is over: the body followed; what a register is about;
 *  whom or what a followed identifier belongs to; the policy watched; and `null` where the subject names none. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export type FollowOrder = (followed: {
  readonly followed: FollowedId | Id<string>;
  readonly project: Id<string> | null;
  readonly over: Id<string> | null;
}) => "objective_gap" | "aspiration" | null;

/** Takes the handle and the reader the package that keeps objectives and aspirations offers, and registers it; there is
 *  one. Until it is, what has waited longest goes first. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const registerFollowOrder: (readings: FollowReadings, order: FollowOrder) => Outcome<true, SlotFilled> =
  registerFollowOrderImpl;

// ---- for the packages below and above ----

/** Takes the handle, and returns the reader by which `intake/review` tells whether an address was watched from one
 *  instant to another with no change found. It reads only follows of no project and the watches of policies the whole
 *  team sees, since its answer shows in a link's verdict to every reader of the page; and answers as the one of
 *  `slice/operations`, with which the root joins it: `true` only where each look of the span, its first included,
 *  reached the source itself, never an archive's copy, and found it unchanged. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
// canon:m3nb22 — A count is a disclosure
export const watchedReader: (readings: FollowReadings) => WatchedReader = watchedReaderImpl;

/** Takes the handle, and returns the reader by which `intake/withholding` tells whether something here keeps a document
 *  that is open to the team from being limited to some projects: each follow and each policy's watch that met it or
 *  rests on it, and is seen by somebody who sees none of those projects. The composition root gives it to
 *  `registerRestingReader`, and names this package among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const followsResting: (readings: FollowReadings) => RestingReader = followsRestingImpl;

/** Takes the view of the active profiles, and returns the reader of the other public addresses by which a publisher
 *  serves the same record, as its own systems offer them and the profiles say: the same place on each other host they
 *  name for that one system, and none where they say nothing. Pure, and registered with `intake/fetch` at the start. */
// canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
export const publisherRoutes: (view: ViewReader) => OtherRoutes = publisherRoutesImpl;
