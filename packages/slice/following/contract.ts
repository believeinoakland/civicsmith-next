// The contract of `slice/following`: following a thing, and being told what changed in it. A member follows a public
// body, a register, a register's answer for one identifier, a data portal's dataset or a policy portal; the system then
// reads it on its own, as the member behind the follow, keeps every version it is served, and hands what a source's own
// rows state to the packages that hold it. Every policy the team holds from a public address is watched likewise, with
// no member's act. It also holds what a watch has to do with the plan that set it running, each member's private watch
// marks and the team's flags for a second look, and puts before members what changed.
// It says that something changed, never what the change means. Bytes come through `intake/capture`, and nothing in them
// is read before file safety releases them, so a reading that brought new bytes is settled in two steps.
// It lives in the corpus. A follow made for a project is seen only by those who see that project, and every read below
// answers a call that may not see one as though it had never been made. What a reading finds of the source itself is
// evidence and the team's; whose reading found it is not told.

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
import type { Gathering, PageAs } from "@civicsmith/intake-gathering";
import type { ViewReader } from "@civicsmith/intake-interpretation";
import type { Reviewing, WatchedReader } from "@civicsmith/intake-review";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ActiveProjectReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CustodyReader,
  JoinedReader,
  NotASession,
  NotJoined,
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
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { BundleType, BundleView, RecordHold, VersionKey } from "@civicsmith/kernel-record";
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
  Randomness,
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
  WorkHold,
  WorkKind,
  WorkRequestId,
} from "@civicsmith/kernel-work";
import type { DemandKindUnlisted, KnownDemand, Looks } from "@civicsmith/slice-looks";
import type { ActEnded, DayRefused, Found, Operating, WatchEnd } from "@civicsmith/slice-operations";
import type {
  AddressClosed,
  Behind,
  Frequency,
  NotRunning,
  OperationsPage,
  PauseNow,
  PositionMalformed,
  ReasonMalformed,
  StandingActs,
  TakenUp,
} from "@civicsmith/slice-standing-acts";
import type { Calendar } from "@civicsmith/substrate-calendar";
import type { Entities } from "@civicsmith/substrate-entities";
import type { NormId, Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { FollowReader, Time } from "@civicsmith/substrate-time";
import { FOLLOW_TEAM_TEXT as FOLLOW_TEAM_TEXTImpl } from "./src/bundles.ts";
import {
  acceptFollow as acceptFollowImpl,
  answerWatchQuestion as answerWatchQuestionImpl,
  askForFollow as askForFollowImpl,
  changeFollow as changeFollowImpl,
  clearSecondLook as clearSecondLookImpl,
  compareVersions as compareVersionsImpl,
  declineFollow as declineFollowImpl,
  expungeFollowWords as expungeFollowWordsImpl,
  FOLLOW_WORK as FOLLOW_WORKImpl,
  FOLLOWING_PACKAGE as FOLLOWING_PACKAGEImpl,
  flagSecondLook as flagSecondLookImpl,
  followHistory as followHistoryImpl,
  followLooks as followLooksImpl,
  followReadings as followReadingsImpl,
  followSubject as followSubjectImpl,
  follows as followsImpl,
  giveReading as giveReadingImpl,
  linkWatch as linkWatchImpl,
  markWatched as markWatchedImpl,
  meetingsNamed as meetingsNamedImpl,
  nameMeetings as nameMeetingsImpl,
  openFollowProposals as openFollowProposalsImpl,
  planWatches as planWatchesImpl,
  policyVersions as policyVersionsImpl,
  policyWatches as policyWatchesImpl,
  portalEntries as portalEntriesImpl,
  proposeFollow as proposeFollowImpl,
  readFollowNow as readFollowNowImpl,
  rowsLeftOut as rowsLeftOutImpl,
  secondLooks as secondLooksImpl,
  setFollowEnd as setFollowEndImpl,
  stopFollow as stopFollowImpl,
  takeOverFollow as takeOverFollowImpl,
  unlinkWatch as unlinkWatchImpl,
  watchMarks as watchMarksImpl,
} from "./src/declare.ts";
import { followWordsExpungedUnderHold as followWordsExpungedUnderHoldImpl } from "./src/expunge.ts";
import {
  FOLLOW_BUNDLE as FOLLOW_BUNDLEImpl,
  FOLLOW_ID as FOLLOW_IDImpl,
  POLICY_WATCH_ID as POLICY_WATCH_IDImpl,
} from "./src/ids.ts";
import { interestTurns as interestTurnsImpl } from "./src/interests.ts";
import {
  COPY_DUE as COPY_DUEImpl,
  FOLLOW_CHANGED as FOLLOW_CHANGEDImpl,
  FOLLOW_PAUSED as FOLLOW_PAUSEDImpl,
  FOLLOW_UNREAD as FOLLOW_UNREADImpl,
  FOLLOWING_ITEMS as FOLLOWING_ITEMSImpl,
  KEEP_OR_STOP as KEEP_OR_STOPImpl,
  MARKED_CHANGED as MARKED_CHANGEDImpl,
  POLICY_CHANGED as POLICY_CHANGEDImpl,
} from "./src/items.ts";
import { marksReader as marksReaderImpl, registerMarkable as registerMarkableImpl } from "./src/marks.ts";
import { dutyTold as dutyToldImpl } from "./src/plans.ts";
import {
  followReader as followReaderImpl,
  followsResting as followsRestingImpl,
  publisherRoutes as publisherRoutesImpl,
  standingBehind as standingBehindImpl,
  watchedReader as watchedReaderImpl,
} from "./src/readers.ts";
import {
  FOLLOWING_READINGS as FOLLOWING_READINGSImpl,
  followingRebuild as followingRebuildImpl,
} from "./src/readings.ts";
import {
  registerFollowOrder as registerFollowOrderImpl,
  registerInterestSource as registerInterestSourceImpl,
  registerPlanReader as registerPlanReaderImpl,
  registerStandingQuestions as registerStandingQuestionsImpl,
  startFollowing as startFollowingImpl,
} from "./src/start.ts";
import { FOLLOW_LIMITS as FOLLOW_LIMITSImpl, SECOND_LOOK_NOTE_MAX as SECOND_LOOK_NOTE_MAXImpl } from "./src/values.ts";

// ---- binding ----

/** What following declares to the store and to ops: its name, the corpus, its tables, its two id kinds and its
 *  dependencies. Follows, their readings and looks, the watches of policies, which body a document's meetings are, the
 *  links of watches to plans with their answers, and flags for a second look are exported, each follow of a project
 *  marked with it. Watch marks, proposals not yet taken up, claims and what is waiting never are. No table keeps a word
 *  of a captured document: a reading keeps documents, addresses, codes and counts. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:25nyjs — A watch mark is read back only to the member who set it
export const FOLLOWING_PACKAGE: PackageDeclaration<CorpusScope> = FOLLOWING_PACKAGEImpl;

/** A follow's id kind: prefix `FOLLOW`, opaque, so that no gap tells of a follow the reader may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
export const FOLLOW_ID: IdKind<"FOLLOW"> = FOLLOW_IDImpl;
/** The id kind of a policy's standing watch: prefix `PWATCH`, opaque, so that no gap tells of a policy not public. */
// canon:dcw5xt — An id carries no count and is never issued again
export const POLICY_WATCH_ID: IdKind<"PWATCH"> = POLICY_WATCH_IDImpl;

/** A follow's id. */
export type FollowId = Id<"FOLLOW">;
/** A policy's standing watch's id. */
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

/** The one bundle type, `follow`, given by the composition root to `kernel/record`'s `bindRecordPackage`. A follow is
 *  written by a member's own act and its changes are kept in its history. It is `standing` or `stopped`; entering
 *  `standing` binds, so only a member enters it. One made for a project names it as its focus and is created restricted
 *  to it, hidden or discoverable, and is released by nobody. A policy's watch is a row and no bundle, since no member
 *  writes it: it is seen by whoever sees the policy, and by no one else. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:fycvfs — A project's interest in material is a property of the project
// canon:97q32s — A member authors every transition that binds
export const FOLLOW_BUNDLE: BundleType = FOLLOW_BUNDLEImpl;

/** Following's handle, given by the composition root to the packages that fill its slots or read by it. */
export type Following = Branded<object, "Following">;

/** What a search is told of a follow, in the shape `slice/find` asks (its `TeamText`), for the composition root to
 *  register there: the entity it is about, such as the body followed or the one an identifier belongs to, and as its one
 *  part the identifier a register is asked for, marked as a machine's where the follow was taken up from a machine's
 *  proposal. A follow has no title and no fields. Whoever may see the follow may see that. Nothing else of it is found by
 *  its words: an address, a key and the standard a register is about are not. */
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const FOLLOW_TEAM_TEXT: {
  readonly type: ObjectTypeName;
  readonly fields: readonly [];
  readonly awaitsReview: readonly [];
  readonly read: (follow: BundleView) => {
    readonly title: null;
    readonly parts: readonly { readonly part: "identifier"; readonly text: string; readonly machineWritten: boolean }[];
    readonly about: readonly Id<string>[];
    readonly values: Readonly<Record<never, never>>;
  } | null;
} = FOLLOW_TEAM_TEXTImpl;

/** What following's exported rows name, for an export: nothing a check follows. The composition root registers it with
 *  the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const FOLLOWING_READINGS: OwnerReadings = FOLLOWING_READINGSImpl;

/** Takes the handle, and answers what following does over its own rows once a team's copy is put back. None of its
 *  tables is made from another. A capture under way as the copy was taken does not travel, so a look that waited for one
 *  says that nothing was sent, and its address is asked again; every other look that waited is judged again; and the
 *  day's upkeep is done at once, which works out anew when each document is next looked at before a meeting. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const followingRebuild: (following: Following) => OwnerRebuild = followingRebuildImpl;

/** What following is given at startup: its store handle; its holds on ops, the record (with `FOLLOW_BUNDLE`), the
 *  scheduler, work (with `FOLLOW_WORK`) and the catalog of items (with `FOLLOWING_ITEMS`); the handles of fetch,
 *  capture, gathering (what it asks for, and what became of it), review (the documents held, and the newer ones of an
 *  address), withholding (by which it forgets a document expunged), file safety, the text of documents, provenance, the
 *  log of looks, standing acts (which tells whether unattended fetching is paused, and which addresses are closed),
 *  operations, entities, time, calendar, the norms core and obligations; the reader of the active profiles' view, and
 *  of the zone the team's days are read in (`null` while it has stated none, when they are read in UTC); the readers of
 *  the contribute capability, of a caller's position in a project, of whether a member who makes no call has joined
 *  one, of a project's owners and of whether it is active, of who administers and of who is active; whether an active
 *  profile lists a kind of lawful demand, as `slice/looks` is given it; the clock; and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type FollowingStart = {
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
  readonly provenance: Provenance;
  readonly looks: Looks;
  readonly acts: StandingActs;
  readonly operating: Operating;
  readonly entities: Entities;
  readonly time: Time;
  readonly calendar: Calendar;
  readonly norms: Norms;
  readonly obligations: Obligations;
  readonly view: ViewReader;
  readonly zone: () => string | null;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly activeProject: ActiveProjectReader;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package, and carries its code as
 *  `packageCode`. */
export type RegistrationRefused = "registration_refused";

/** What following registers with the scheduler. The first two fetch, and want no wake while fetching is paused; the
 *  others fetch nothing and go on. One with nothing to do wants no wake.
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
 *  where a member chose that. `following-findings`: no request; it reads each new version once. `following-upkeep`: no
 *  request; once a day it reads its own rows, the policies held and the calendars of the bodies named. None asks an AI.
 *  A team that follows nothing and holds no policy from a public address is woken for the last alone, once a day, and
 *  only once it holds a document, since nothing tells of a policy newly declared. */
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
  | "following-findings"
  /** Records as ended, once, each follow whose last day has passed; makes a watch for each policy that has come to need
   *  one and ends those whose policy no longer does, within a day; and works out the coming meetings of the bodies that
   *  documents are watched for (`MeetingsNamed`). */
  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  // canon:v4vvtc — What is followed, and how each is read
  | "following-upkeep";

/** Takes what following is given; registers with fetch what a follow and a policy's watch cover, as acts of the kind
 *  `follow`, and the other public routes of a publisher (`publisherRoutes`); with provenance and the log of looks who
 *  may see each; with the record the focus of a follow, the kind of a policy watch's row and a judge that releases no
 *  follow; with time which bodies are followed over which days (`followReader`); with operations what is looked at for
 *  the whole team already and when a body's meetings come; registers its consumers and the producers of
 *  `FOLLOWING_ITEMS`; with withholding what it does as a document is expunged, for which the root names this package
 *  among `WithholdingStart.forgetters`; provides every op below; and returns the handle, or refuses. Called once by the
 *  composition root, at startup, after those it depends on. The root then fills the slots below, joins `standingBehind`
 *  and `watchedReader` with those of `slice/operations`, and gives withholding `followsResting`. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
export const startFollowing: (
  start: FollowingStart,
) => Outcome<
  Following,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startFollowingImpl;

// ---- shared by the ops ----

/** Nothing followed is held under that id, or the call may not see it; the two answer alike. Every read of several
 *  leaves such a one out in the same way. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type FollowUnknown = "follow_unknown";
/** No project of that id is held, or the call does not see it; the two answer alike. */
export type ProjectUnknown = "project_unknown";
/** The follow was changed since the version the caller read. */
export type FollowMovedOn = "follow_moved_on";
/** The follow is not one this fits as it stands: it is stopped already or has ended, or has not paused. */
export type FollowStanding = "follow_standing";
/** The act does not fit a policy's watch, which no member stops, gives an end date or changes: it ends when the policy
 *  is superseded or withdrawn. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export type PolicyStands = "policy_stands";

/** A page of a read: its items, the opaque position to read the next page after, or `null` when nothing more that the
 *  call may see follows, and how the pause of unattended fetching stands. It says nothing of what it passed over. A
 *  limit is held to operations' `OPERATIONS_PAGE_MAX`, and one that is no positive whole number is read as 1. */
// canon:m3nb22 — A count is a disclosure
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export type FollowingPage<T> = OperationsPage<T>;

// ---- what may be followed ----

/** The days of a body's records that are read, `YYYY-MM-DD` in the body's own zone, both included; `until` is `null`
 *  for a period that goes on. It is not the follow's last day (`WatchEnd`): a past year's records may be followed for
 *  as long as the member likes, since a source corrects them. */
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

/** The body, proceeding or entity is not one the registry holds, or not of the kind asked: a body for a body, a
 *  proceeding for a proceeding. */
export type EntityUnknown = "entity_unknown";
/** The body has no identifier in a legislative system that is read here, or the active profiles do not say how that
 *  system is addressed. A member may add the identifier in the registry, or follow the body's pages as a register. */
export type BodyUnread = "body_unread";
/** The period's days are no calendar days, or end before they begin. */
export type PeriodMalformed = "period_malformed";
/** The address asks by a person's name. Its path and its query, decoded and folded, are read for the names the registry
 *  holds for people: a name of several words is found where all its words stand, in one value or several, in any order;
 *  and one of a single word where it is a whole value or a whole part of the path. A register's answer for one
 *  identifier may carry a name beside that identifier, as `/filer/1234-jane-doe` does, unless the name is a whole value
 *  of its query. This is judged of every kind of subject that has an address, an address that filters a register's or a
 *  dataset's rows included.
 *
 *  Two things cannot be told here, so the screen states the rule before the act: a name the registry does not hold, and
 *  an address at which one site searches several registers. A follow reads one register's address and asks the same
 *  thing of no other. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
// canon:008bcy — There is never an unattended crawl of, or search for, a person
export type AsksByName = "asks_by_name";
/** The identifier is blank, too long, holds no digit, or does not stand in the address: what is asked for is then no
 *  one identifier the member named. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export type IdentifierUnnamed = "identifier_unnamed";
/** The key field is blank or too long. */
export type KeyMalformed = "key_malformed";
/** A portal names no listing page or no prefix, or more than `FOLLOW_LIMITS` allows, or its pages are on several
 *  hosts. */
export type PortalMalformed = "portal_malformed";
/** No standard of that id is held, or the call may not see it; the two answer alike. */
export type StandardUnknown = "standard_unknown";

/** Why a subject may not be followed as given. */
export type SubjectRefused =
  | EntityUnknown
  | BodyUnread
  | PeriodMalformed
  | AddressCode
  | OwnHost
  | AsksByName
  | IdentifierUnnamed
  | KeyMalformed
  | PortalMalformed
  | StandardUnknown;

// ---- a follow, and whether it is being read ----

/** Why something followed is not being read now. More than one may hold. Those of `slice/operations` mean what they
 *  mean there. */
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
  /** Its address is behind an account or a fee, so it is read only by a member's act. */
  // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
  | "act_required"
  /** The body's identifier is held no longer, or the active profiles no longer say how its system is addressed. */
  | "body_unread"
  /** The address is closed (`slice/operations`' `AddressClosed`), until a member captures it again themselves. For a
   *  body or a portal it is told only when every address is. */
  | "address_closed"
  /** The policy was superseded or withdrawn, or its text no longer rests on a capture of a public address. */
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

/** One follow: its id and the version of its record; what is followed and how; its project, `null` for none; how it was
 *  taken up from a proposal, `null` for one a member wrote; the member behind it; whether it is being read, or why not;
 *  its last day, `null` stating that none is set; its last reading, `null` for none yet; when it last reached the
 *  source; how many readings in a row reached nothing that could be read (`FollowUnreadCode`), since when, those
 *  that the team's own pacing held back, or its own browser or copy stopped at, counted apart (`heldBack`); for a body
 *  how far its reading has come; and whether an open plan, or a project other than its own, relies on it, which is said
 *  and never whose. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export type Follow = {
  readonly follow: FollowId;
  readonly version: VersionKey;
  readonly subject: FollowSubject;
  readonly settings: FollowSettings;
  readonly project: Id<string> | null;
  readonly from: TakenUp | null;
  readonly behind: Behind;
  readonly running: FollowRunning;
  readonly until: WatchEnd | null;
  readonly last: FollowReading | null;
  readonly lastReached: Instant | null;
  readonly failing: { readonly times: number; readonly since: Instant; readonly heldBack: number } | null;
  readonly progress: BodyProgress | null;
  readonly reliedOn: boolean;
};

/** Takes what to follow and how, the project it is followed for (`null` for the team at large) and a last day (or
 *  `null`), and follows it. It answers the follow, and whether it `stood` already. Nothing is fetched by this act; it
 *  is due at once.
 *
 *  One subject has one follow in each project, and one of no project. A body is one subject whatever the period; a
 *  register or a dataset is known by its address, compared as `intake/capture` normalizes it; a register's answer by
 *  its address and identifier; and a portal by the first of its listing pages, since many publishers share one host.
 *  Where that follow stood, it is answered as it is and nothing else asked for here was taken: `changeFollow` and
 *  `setFollowEnd` change it. Where it was stopped or has ended, it stands again as now asked, the caller behind it, its
 *  history kept. That another project follows the same thing is not said, and no two follows share a fetch.
 *
 *  Admitted to a session of a member who holds contribute and, where a project is named, has joined it: never to a
 *  machine, which may propose one (`proposeFollow`). */
// canon:j9myxw — Follow
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
// canon:fycvfs — A project's interest in material is a property of the project
// canon:m3nb22 — A count is a disclosure
// canon:9vkpjy — Every act on a project checks the actor's own position
export const followSubject: Op<
  {
    readonly subject: FollowSubject;
    readonly settings: FollowSettings;
    readonly project: string | null;
    readonly until: string | null;
  },
  { readonly follow: Follow; readonly stood: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SubjectRefused
  | AddressClosed
  | ProjectUnknown
  | NotJoined
  | DayRefused,
  "authored"
> = followSubjectImpl;

/** The subject given is another than the one followed, as `followSubject` tells subjects apart, or of another kind. */
export type OtherSubject = "other_subject";

/** Takes a follow, the version of it the caller read, its subject whole and how it reads, and writes them in place of
 *  what it says, the earlier kept in its history. What is followed stays the same: a body's period, what a register is
 *  about, whose an identifier is, a dataset's key, and a portal's prefixes and its listing pages after the first may be
 *  corrected; another address is another follow. A reading of a body under way ends there, not whole, and the next
 *  reads as the follow now says. Rows are matched from then on by the key now given, in earlier versions too, and one
 *  that lacks it is `undetermined`. The caller is then the member behind it. It sets no stopped one going. Admitted to
 *  a session of a member who holds contribute and, where the follow is a project's, has joined it. */
// canon:v4vvtc — What is followed, and how each is read
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
// canon:9vkpjy — Every act on a project checks the actor's own position
export const changeFollow: Op<
  {
    readonly follow: string;
    readonly version: string;
    readonly subject: FollowSubject;
    readonly settings: FollowSettings;
  },
  Follow,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | FollowUnknown
  | PolicyStands
  | NotJoined
  | FollowMovedOn
  | SubjectRefused
  | OtherSubject,
  "authored"
> = changeFollowImpl;

/** Takes a follow and a day, or `null` to state none, and sets the last day it is read. After it the follow ends by
 *  itself, is recorded as ended once, and is never due; it stands again by `followSubject`. Every day set stays in its
 *  history. Admitted to a session of a member who holds contribute and, where the follow is a project's, has joined
 *  it. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export const setFollowEnd: Op<
  { readonly follow: string; readonly until: string | null },
  Follow,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | FollowUnknown
  | PolicyStands
  | NotJoined
  | FollowStanding
  | DayRefused,
  "authored"
> = setFollowEndImpl;

/** Takes a follow and a reason, `null` for none, and stops it. What it brought in stays, and so do the events it led
 *  to. A screen shows one others rely on (`Follow.reliedOn`) without offering this act; it is not refused here, since
 *  the member as whom it is read must always be able to end that, and no plan they cannot see may hold them to it.
 *  Admitted to any session of a member who may see the follow, whatever their capability and whether or not they have
 *  joined its project. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
// canon:nnapet — The store is accretive
export const stopFollow: Op<
  { readonly follow: string; readonly reason: string | null },
  { readonly follow: FollowId; readonly stopped: Instant },
  ArgumentsMalformed | NotASession | FollowUnknown | PolicyStands | FollowStanding | ReasonMalformed,
  "authored"
> = stopFollowImpl;

/** Takes a follow or a policy's watch that paused because the member behind it left the team, or because their browser
 *  was never read, when that member may take it over too, and takes it over: the caller is then behind it, its fetches
 *  present as them, and it is read again from its next turn. It never passes to anyone by itself. Admitted to a session
 *  of a member who holds contribute and, where the follow is a project's, has joined it. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export const takeOverFollow: Op<
  { readonly followed: string },
  { readonly followed: FollowedId; readonly behind: Behind },
  ArgumentsMalformed | NotASession | CapabilityMissing | FollowUnknown | NotJoined | FollowStanding,
  "authored"
> = takeOverFollowImpl;

/** Takes which follows to read (all; those being read; whose turn has come, though they are not read; that are not
 *  being read; whose last whole reading found a change), a kind of subject, a project, and a body, proceeding, standard
 *  or other thing they are about (each `null` for any), a position and a limit, and answers them, those due first, then
 *  by when they are next due, and last those with no turn to come. One that is not being read is listed with why, never
 *  left out. Admitted to a member's session and to the assistant. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:m3nb22 — A count is a disclosure
export const follows: Op<
  {
    readonly which: "all" | "running" | "due" | "not_running" | "changed";
    readonly of: FollowSubject["of"] | null;
    readonly project: string | null;
    readonly about: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  FollowingPage<Follow>,
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
> = followsImpl;

/** Something done to a follow or to a policy's watch, as its history keeps it: by whom, `null` for what the system did;
 *  and when. `taken_up` is the acceptance of a proposal of what was followed already, which changed nothing of it
 *  (`from`). `ended` is its last day passing, or its policy's end. `not_read` tells of turns that passed with no
 *  reading: from when until when, how many, and every reason that held; it is written once, when it is read again.
 *  `words_expunged` says that every reason written before it, and all that the follow said before it, was expunged
 *  (`expungeFollowWords`), and on what ground: an earlier `stopped` then reads as though no reason was given. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export type FollowEntry = { readonly at: Instant; readonly by: Actor | null } & (
  | {
      readonly did: "made" | "changed" | "set_going" | "taken_over" | "taken_up";
      readonly version: VersionKey | null;
      readonly from: TakenUp | null;
    }
  | { readonly did: "stopped"; readonly reason: string | null }
  | { readonly did: "words_expunged"; readonly ground: ExpungeGround["ground"] }
  | { readonly did: "end_set"; readonly day: string | null }
  | { readonly did: "ended"; readonly why: "last_day" | "policy_over" }
  | {
      readonly did: "not_read";
      readonly from: Instant;
      readonly until: Instant;
      readonly turns: number;
      readonly why: readonly [NotRead, ...NotRead[]];
    }
);

/** Takes a follow or a policy's watch, a position (or `null`) and a limit, and answers what was done to it, newest
 *  first. Admitted to a member's session and to the assistant. */
export const followHistory: Op<
  { readonly followed: string; readonly after: string | null; readonly limit: number },
  FollowingPage<FollowEntry>,
  ArgumentsMalformed | FollowUnknown | PositionMalformed,
  "look"
> = followHistoryImpl;

// ---- words that may not be held ----

/** What holds words a member wrote here, as an expunging names it:
 *  - a follow: all that it said before what it says now, and why it was ever stopped;
 *  - an item flagged for a second look: the note of every flag on it, open or cleared;
 *  - a proposal, whether open, taken up or set aside: all of it. */
export type FollowWordsItem =
  { readonly follow: string } | { readonly flagged: MarkedItem } | { readonly proposal: string };

/** The item holds no such words that the caller may read, or they are expunged already. The cases are not told apart. */
export type NothingToExpunge = "nothing_to_expunge";

/** What an expunging answers: that the words are gone; and the follow that may hold the same words still, since it was
 *  taken up from the proposal expunged, `null` for none. It is expunged by its own call. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export type FollowWordsExpunged = { readonly expunged: true; readonly remains: FollowId | null };

/** Takes what holds the words and a ground, and expunges the words, leaving a tombstone and never the words, as the act
 *  of a named member. Who did what, and when, stays, and a flag stays open.
 *
 *  Of a follow every earlier version goes whole, since the record can't tell which of them said it, and every reason in
 *  its history, to which this act is then added; the proposal it was taken up from goes with it. It is read on as it was,
 *  for whom it was. What it says now stays: what may be corrected of that is first corrected by `changeFollow`, and this
 *  then removes what it was. The address and the identifier it reads are what a source was asked, which its looks and
 *  `slice/looks` hold too, and are not reached here. A policy's watch holds no member's words. A proposal expunged goes
 *  whole, is open no more and is never taken up. A note on a document that is itself expunged is gone already.
 *
 *  Any member who contributes may expunge what they may read, their own words or another's. While a litigation hold
 *  stands, or it cannot be told, the confidential ground is refused: a hold on the follow, on the item flagged or on the
 *  project of a proposal, and any hold in the team for a proposal of no project. The other grounds proceed, the
 *  tombstone saying that a hold stood; a lawful demand only of a kind an active profile lists. Admitted to a member's
 *  session. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeFollowWords: Op<
  { readonly item: FollowWordsItem; readonly ground: ExpungeGround },
  FollowWordsExpunged,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | FollowUnknown
  | NothingToExpunge
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeFollowWordsImpl;

/** A position in the feed of words expunged under a litigation hold. Positions only increase, and are no count. */
export type FollowWordsPosition = Branded<number, "FollowWordsPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the acts that expunged
 *  words here while a litigation hold stood, or could not be asked, in order, each once however many words it took, for
 *  the package that keeps the holds, which alone can tell the hold's placer and the administrators: that it was made, in
 *  which project (`null` for none, or for an item flagged), on what ground, by whom and when, and never of what. `next` is the position to
 *  read the next page after (the one given, when none is returned). It leaves with no export. Internal: it applies no
 *  sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const followWordsExpungedUnderHold: (
  following: Following,
  after: FollowWordsPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: FollowWordsPosition;
    readonly project: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: FollowWordsPosition | null;
} = followWordsExpungedUnderHoldImpl;

// ---- what a reading found ----

/** How many rows of a register, a dataset or a portal's listing are new, gone or read otherwise since the reading
 *  before, and how many could not be matched. A row that no key tells from another is counted in none of them where both
 *  versions hold the same words as often. */
export type RowCounts = {
  readonly added: number;
  readonly removed: number;
  readonly changed: number;
  readonly undetermined: number;
};

/** Why the rows of two versions could not be set against each other, though the bytes differ. */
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
  /** One of the two is held out of use, was removed, or was never read to its end. */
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
 *  there and then, or a member gave a copy they brought in; whether every address of the subject was read; how many
 *  addresses were asked, and how many served something new; what its rows show against the last whole reading, or why
 *  that cannot be told, `null` where nothing new was served or nothing was read before; and what it handed on, `null`
 *  for nothing to hand on.
 *
 *  A body's reading may go on for days, and the member behind the follow may change meanwhile: each look says as whom
 *  it was made itself (`FollowLook.as`). It asks for the lists of meetings, matters and seats each time. A meeting's
 *  items, an item's votes and a matter's own record it asks for where the list says otherwise than when they were last
 *  read, where the meeting was in the last thirty days or is to come, and else once in thirty days; what it does not ask
 *  for again is taken as it was read. An item on which nothing was moved, decided or filed has no votes to ask for.
 *  Readings of one thing are settled in the order they began.
 *
 *  Every figure is of the looks the call may see (`followLooks`), and so is every count drawn from readings, an item's
 *  included. A reading none of whose looks the call may see is answered nowhere, the last reading of a follow or a
 *  policy's watch being then the last the call may see. */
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
 *  A judgment never says what a change means, and does not by itself raise an item: which do, each kind of item
 *  says. */
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:v4vvtc — What is followed, and how each is read
export type FollowJudged = "changed" | "routine" | "undetermined";

/** What a look writes of the source on the document (`intake/capture`'s `recordSourceStatus`), on the version served
 *  just before and, for a policy, on the one its text rests on. `modified`: a change judged `changed` or
 *  `undetermined`, of whatever is followed, a dataset and a body's records included; what cites the document is
 *  flagged. `removed`: a confirmed removal, which flags likewise. `unchanged`: a look finds again what one of those was
 *  written for; or an ordinary confirmation, which is written only for a follow of no project and for a policy the
 *  whole team sees, a project's own being kept with its looks.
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
 *  A look is judged against the version served just before, whose bytes may equal it, when nothing new is kept. A
 *  removal is confirmed by a second look a day after the first, as in `slice/operations`. */
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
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
 *  answers the looks made, newest first, leaving out one that names a document the call may not see. Admitted to a
 *  member's session and to the assistant. */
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
/** The policy was superseded or withdrawn, or its text rests on no capture of a public address any longer, so its watch
 *  has ended. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export type PolicyOver = "policy_over";

/** Takes a follow or a policy's watch, and reads it now, in the caller's own call and presenting as them, whether or
 *  not it is due, stopped or paused, and whether or not unattended fetching is. It answers the reading as far as it
 *  came: of a body the first records, the rest going on at the follow's turns if it is being read, as the member behind
 *  it; and how the pause stands. Where a reading of a body is under way this goes on with that one, and begins no
 *  other; and where another call or the follow's own turn is reading it at that moment, it answers that reading as it
 *  stands, so that nothing is asked for twice. New bytes are not settled in this call. Admitted to a session of a member who holds contribute; its effect
 *  outside the record cannot be taken back. */
// canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does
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
/** The copy was not taken after the last one served or given here, being an earlier copy or one given already. It stays
 *  held, and nothing is judged by it. */
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
export type NotLater = "not_later";
/** The document is limited to projects, and those who see the follow are others than those who see it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type DocumentLimited = "document_limited";
/** The subject is read at several addresses, so no one document is a reading of it: a body, or a policy portal. */
export type NotOneDocument = "not_one_document";

/** Takes a follow or a policy's watch, a document the caller brought in from its address, and when that copy was taken,
 *  and counts the document as a reading of it, settled as any other: how a register behind an account or a fee is read.
 *  The instant is the caller's word for a file they gave, and is `null` for the instant they last brought the document
 *  in; one later than that is malformed. The reading's looks stand at that instant, and the next turn is counted from
 *  it. A copy whose bytes equal the last one's is a confirmation, a teammate's document included. The document is the
 *  capture the member's own act made, with the price shown first there (`intake/gathering`'s `captureAddress`), and
 *  nothing is fetched here. Admitted to a session of a member who holds contribute and, where the follow is a
 *  project's, has joined it. */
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

/** One row that differs between two versions: the key the source gives it, or the address a listing links to, `null`
 *  for a row with none, and for what a register says of its proceeding; what became of it; and each field that reads
 *  otherwise, with what it read and reads. An added row has every field with `was` as `null`, a removed one with `now`
 *  as `null`. `undetermined` says why the row was matched to no other: the key is missing, or stands on several rows of
 *  one version. A row is never matched by its place. */
// canon:v4vvtc — What is followed, and how each is read
export type RowChanged = {
  readonly key: string | null;
  readonly became: "added" | "removed" | "changed" | "undetermined";
  readonly why: "key_missing" | "key_repeated" | null;
  readonly fields: readonly { readonly field: string; readonly was: JsonValue; readonly now: JsonValue }[];
};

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
 *  nothing of what that means. Two versions of any other thing followed are compared by
 *  `intake/interpretation`'s `compareCaptures`. Admitted to a member's session and to the assistant. */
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
  FollowingPage<RowChanged> & { readonly counts: RowCounts },
  ArgumentsMalformed | FollowUnknown | NotOfThatKind | VersionsUnknown | RowsUnread | PositionMalformed,
  "look"
> = compareVersionsImpl;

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
 *  document. */
export type RowLeftOut = {
  readonly document: InformationId;
  readonly key: string | null;
  readonly names: string | null;
  readonly why: LeftOut;
};

/** Takes a follow, a position (or `null`) and a limit, and answers the rows its last whole reading left out, those
 *  whose document the call may see, so that a member can register who is missing. Once somebody holds the identifier,
 *  the next whole reading hands the row on. Admitted to a member's session and to the assistant. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
export const rowsLeftOut: Op<
  { readonly follow: string; readonly after: string | null; readonly limit: number },
  FollowingPage<RowLeftOut>,
  ArgumentsMalformed | FollowUnknown | NotOfThatKind | PositionMalformed,
  "look"
> = rowsLeftOutImpl;

/** One policy a followed portal lists: its address; the words of its link, quoted from the listing; the listing that
 *  links to it, and whether it links to it now, which a page that lists nothing at all is not taken to deny; since when
 *  it has been listed, as this follow saw it; and the document
 *  held at that address that the call may see, `null` for none. That says only that the caller sees none. */
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
export type PortalEntry = {
  readonly address: string;
  readonly words: string | null;
  readonly listing: InformationId;
  readonly listed: boolean;
  readonly since: Instant;
  readonly held: InformationId | null;
};

/** Takes a follow of a policy portal, which entries to read (all listed now; those listed now with nothing held; those
 *  listed no longer, or whose listing page was taken out of the portal), a position (or `null`) and a limit, and answers them, the latest listed first. A member brings
 *  one in by capturing it, or drafts a sweep over the listing. Admitted to a member's session and to the assistant. */
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
export const portalEntries: Op<
  {
    readonly follow: string;
    readonly which: "listed" | "not_held" | "gone";
    readonly after: string | null;
    readonly limit: number;
  },
  FollowingPage<PortalEntry>,
  ArgumentsMalformed | FollowUnknown | NotOfThatKind | PositionMalformed,
  "look"
> = portalEntriesImpl;

// ---- the policies the team holds ----

/** The standing watch of one policy: its id; the policy; the public address its text was captured from, and the
 *  document that text rests on; the member behind it, at first the one who declared the policy; whether it is being
 *  read, or why not; how many versions were served there since the watch began, the policy's own copy counted and one
 *  the call may not see left out; its last reading, `null` for none yet; and when it last reached the source. It is
 *  read weekly, whatever the pace of the policy, and has no last day.
 *
 *  Its readings bring public documents, which everyone sees as any other; that a policy's watch brought one is told
 *  only to whoever sees the policy. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
// canon:v4vvtc — What is followed, and how each is read
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type PolicyWatch = {
  readonly watch: PolicyWatchId;
  readonly policy: NormId;
  readonly address: string;
  readonly text: InformationId;
  readonly behind: Behind;
  readonly running: FollowRunning;
  readonly versions: number;
  readonly last: FollowReading | null;
  readonly lastReached: Instant | null;
};

/** Takes which watches to read (as `follows` says), a policy (`null` for any), a position and a limit, and answers the
 *  standing watches of the policies the call sees, those due first; and, with a policy named that has none, why: `null`
 *  where it has one or none was named, else that its text came from no public address, that it is superseded or
 *  withdrawn, or that its watch is still to be made, which takes a day at most. Admitted to a member's session and to
 *  the assistant. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export const policyWatches: Op<
  {
    readonly which: "all" | "running" | "due" | "not_running" | "changed";
    readonly policy: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  FollowingPage<PolicyWatch> & { readonly none: "no_public_address" | "policy_over" | "not_yet_made" | null },
  ArgumentsMalformed | PolicyUnknown | PositionMalformed,
  "look"
> = policyWatchesImpl;
/** No policy of that id is held, or the call may not see it; the two answer alike. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type PolicyUnknown = "policy_unknown";

/** One version of a policy's published copy, beside the one served before it: the two documents and when each was first
 *  served; how the change was judged; and whether a later version of the policy, or an override of part of it, that the
 *  call may see is held in force from a day between the two, `null` where a date needed is not stated. One the call may
 *  not see answers exactly as one not held. Neither text is changed. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
// canon:aqwmm5 — A policy's history is rebuilt from captures and productions, and a changed text between two captures of one address is a version
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
export type PolicyVersion = {
  readonly before: { readonly document: InformationId; readonly at: Instant };
  readonly now: { readonly document: InformationId; readonly at: Instant };
  readonly judged: FollowJudged;
  readonly heldChange: boolean | null;
};

/** Takes a policy, a position (or `null`) and a limit, and answers each version of its published copy that differed
 *  from the one before, newest first. The later copy stands at the policy's address, where the norms core reads that a
 *  newer capture is held; that it amends the policy is a member's to say, by declaring the version. Admitted to a
 *  member's session and to the assistant. */
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:ksnvxc — Each held policy's published copy is watched on a schedule, and a change is shown "Noticed" for a member to review
// canon:k96jgc — Following watches and captures, and never says what a change means
export const policyVersions: Op<
  { readonly policy: string; readonly after: string | null; readonly limit: number },
  FollowingPage<PolicyVersion>,
  ArgumentsMalformed | PolicyUnknown | PositionMalformed,
  "look"
> = policyVersionsImpl;

// ---- documents watched for a body's meetings ----

/** Why the next look before a meeting cannot be told. No time is ever guessed. */
export type MeetingUntold =
  /** No member has said whose meetings the document is about. */
  | "body_unnamed"
  /** No meeting is held or expected of the body within the time looked ahead. */
  // canon:e8d7zz — A recurrence is expanded within bounds: at most 24 months or 500 instances
  | "no_meeting"
  /** The notice rule is no longer in the active profiles, or they disagree on it. */
  | "notice_unread"
  /** The rule could not be counted back from the meeting to a day. */
  // canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
  | "notice_undetermined";

/** Whose meetings a document is about, as a member said: the document; the body; the key of the profiles' rule for the
 *  notice the body owes before a meeting; who said so and when; and the next meeting, whether it is held as an event or
 *  expected from the body's calendar, with the instant a look before it is due, or why that cannot be told. An event
 *  held governs over the day expected for it, and one canceled earns no look.
 *
 *  It is a fact about the document, seen by whoever sees the document, and not about any watch of it: it says of nobody
 *  that they watch. Meetings are counted as the whole team sees them, so none known to one project alone moves a look
 *  that others can read. */
// canon:v4vvtc — What is followed, and how each is read
// canon:9z0z3r — Recurrence
// canon:m3nb22 — A count is a disclosure
export type MeetingsNamed = {
  readonly document: InformationId;
  readonly body: Id<string>;
  readonly notice: string;
  readonly by: Actor;
  readonly at: Instant;
  readonly next:
    | {
        readonly meeting: Instant;
        readonly from: "held" | "expected";
        readonly due: Instant;
      }
    | { readonly why: MeetingUntold };
};

/** No rule of that key is in the active profiles, it does not count back from a meeting or a hearing, or it cites no
 *  primary source. */
export type NoticeUnknown = "notice_unknown";

/** Takes a document, a body and the key of its notice rule, or `null` for both to say nothing any longer, and says
 *  whose meetings the document is about, in place of what was said, the earlier kept. `slice/operations` then looks at
 *  the address before each meeting, wherever a watch of it is set to `per_meeting`. Admitted to a session of a member
 *  who holds contribute. */
// canon:v4vvtc — What is followed, and how each is read
// canon:n3n7eb — Ask for a document to be monitored
export const nameMeetings: Op<
  {
    readonly document: string;
    readonly meetings: { readonly body: string; readonly notice: string } | null;
  },
  MeetingsNamed | null,
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown | EntityUnknown | NoticeUnknown,
  "authored"
> = nameMeetingsImpl;

/** Takes a document, and answers whose meetings it is about, `null` where nobody said. Admitted to a member's session
 *  and to the assistant. */
// canon:v4vvtc — What is followed, and how each is read
export const meetingsNamed: Op<
  { readonly document: string },
  MeetingsNamed | null,
  ArgumentsMalformed | DocumentUnknown,
  "look"
> = meetingsNamedImpl;

// ---- a watch, and the plan that set it running ----

/** Something running that a plan or a member relies on: something followed here, a policy's watch included; an address
 *  watched by `slice/operations`; a duty the team tracks; or a member's standing question. */
// canon:6qdt0r — Watch
export type WatchRef =
  | { readonly of: "follow"; readonly id: string }
  | { readonly of: "address"; readonly id: string }
  | { readonly of: "duty"; readonly id: string }
  | { readonly of: "question"; readonly id: string };

/** The id of one link between a watch and a plan. */
export type WatchLinkId = Branded<string, "WatchLinkId">;

/** What a member answered when asked: keep the watch until a day, or stop it; who and when. It stands on each link
 *  whose question it answered (`answerWatchQuestion`), and on no other. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export type WatchAnswer = {
  readonly answer: { readonly keep: string } | "stop";
  readonly by: Actor;
  readonly at: Instant;
};

/** One link: the plan, the matters of it the watch serves (`null` for all), and the watch; who linked them and when;
 *  the watch's last day, `null` for none set, and whether it has ended (a duty ends as the obligation does, and its day
 *  is the one its own link's answer gives); whether another open plan or another project relies on it, which is said
 *  and never whose; whether the member is asked now whether to keep it, since when and why; and the answer, `null` for
 *  none. */
// canon:d3dtqn — Only a member links a watch to the plan that set it running
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export type WatchLink = {
  readonly link: WatchLinkId;
  readonly plan: Id<string>;
  readonly matters: readonly Id<string>[] | null;
  readonly watch: WatchRef;
  readonly by: Actor;
  readonly at: Instant;
  readonly until: string | null;
  readonly ended: boolean;
  readonly reliedOn: boolean;
  readonly asked: { readonly since: Instant; readonly because: "plan_closed" | "promises_met" } | null;
  readonly answer: WatchAnswer | null;
};

/** No plan of that id is held, or the call may not see it; the two answer alike. Also while no reader of plans is
 *  registered. */
export type PlanUnknown = "plan_unknown";
/** The plan is closed. */
export type PlanClosed = "plan_closed";
/** A matter named is not one of the plan's. */
export type MatterUnknown = "matter_unknown";
/** Nothing of that kind and id is held, or the call may not see it: the cases answer alike. A standing question is seen
 *  by the member who asked it alone. */
export type WatchUnknown = "watch_unknown";
/** The watch has ended. */
export type WatchOver = "watch_over";

/** Takes a plan, the matters of it the watch serves (`null` for all) and a watch, and says that the plan set the watch
 *  running, answering the link, or the one that stood. It sets nothing running, and shows the watch to nobody who may
 *  not see it. Admitted to a session of a member who holds contribute and has joined the plan's project; never to a
 *  machine. */
// canon:d3dtqn — Only a member links a watch to the plan that set it running
// canon:9vkpjy — Every act on a project checks the actor's own position
export const linkWatch: Op<
  { readonly plan: string; readonly matters: readonly string[] | null; readonly watch: WatchRef },
  { readonly link: WatchLink; readonly stood: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | PlanUnknown
  | NotJoined
  | PlanClosed
  | MatterUnknown
  | WatchUnknown
  | WatchOver,
  "authored"
> = linkWatchImpl;

/** No link of that id is held, or the call may not see its plan or its watch; the cases answer alike. */
export type LinkUnknown = "link_unknown";
/** The link's question was answered, so the link stands as it is. */
export type LinkAnswered = "link_answered";

/** Takes a link and takes it back: the plan did not set that watch running. The watch goes on, and the link is kept as
 *  taken back. Admitted to a session of a member who holds contribute and has joined the plan's project. */
// canon:d3dtqn — Only a member links a watch to the plan that set it running
export const unlinkWatch: Op<
  { readonly link: string },
  { readonly link: WatchLinkId },
  ArgumentsMalformed | NotASession | CapabilityMissing | LinkUnknown | NotJoined | LinkAnswered,
  "authored"
> = unlinkWatchImpl;

/** Takes a plan, a position (or `null`) and a limit, and answers the watches linked to it that the call may see, the
 *  latest linked first. Admitted to a member's session and to the assistant. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export const planWatches: Op<
  { readonly plan: string; readonly after: string | null; readonly limit: number },
  FollowingPage<WatchLink>,
  ArgumentsMalformed | PlanUnknown | PositionMalformed,
  "look"
> = planWatchesImpl;

/** The member is not asked about that link now: its plan is open with a promise still to be met, it is of a policy's
 *  watch, the watch has ended, or the caller is not whom the question is put to; the cases are not told apart. */
export type NotAsked = "not_asked";
/** Another open plan or another project relies on the watch: it is not offered for stopping. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export type WatchReliedOn = "watch_relied_on";

/** Takes a link whose question is put to the caller, and the answer: keep the watch until a day, or stop it. Each
 *  link's question is asked once. One answer holds for every link of the watch whose question is then due to the same
 *  caller, so nobody is asked twice at once; every other link has its own question, asked in its turn while the watch
 *  still runs, and shows nothing of an answer given elsewhere.
 *
 *  The question is due once the plan is closed, or every promise the link's matters rest on is met, and while the watch
 *  runs. None is ever due of a policy's watch, which ends with the policy alone. It is put to the member who linked the
 *  watch; once they have left the team or see the plan no longer, to those owners of the plan's project who may see the
 *  watch; and where none active may, to the administrators who see both. While nobody left may see both it waits, and
 *  the watch goes on. A standing question's is put to its own member alone. A watch another relies on is shown and not
 *  asked about, until nobody else does.
 *
 *  Keeping sets the watch's last day, and stopping ends it now, by the owner's own act and in the caller's name: here
 *  for what is followed; by `slice/operations`' `setWatchEnd` and `stopAct` for an address; by its owner for a standing
 *  question. Where that owner refuses, its code is passed on and nothing is answered.
 *
 *  A duty is the team's and stays held with all its occurrences: only the caller's own being told of it ends, after the
 *  day or today (`dutyTold`), and every other member is told of it as before.
 *
 *  Admitted to a member's session. Stopping needs no capability. Keeping what is followed until a day is
 *  `setFollowEnd`, and needs what that does: contribute and, where the follow is a project's, having joined it. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
// canon:m3nb22 — A count is a disclosure
// canon:9vkpjy — Every act on a project checks the actor's own position
export const answerWatchQuestion: Op<
  { readonly link: string; readonly answer: { readonly keep: string } | "stop" },
  WatchLink,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | NotJoined
  | LinkUnknown
  | NotAsked
  | WatchReliedOn
  | DayRefused
  | ForeignCode,
  "authored"
> = answerWatchQuestionImpl;

// ---- a member's watch marks, and the team's flags for a second look ----

/** Something a member marks or the team flags, by its kind and id: a `document`, an `entity` or a `follow`, which are
 *  read here; or a kind another package offers (`registerMarkable`), such as a question, an action or a plan. */
// canon:yjtmcf — Watch mark
export type MarkedItem = { readonly kind: string; readonly id: string };

/** No thing of that kind and id is held, or the call may not see it, or nothing answers for that kind: the cases answer
 *  alike. */
export type ItemUnknown = "item_unknown";

/** Takes an item and whether the caller watches it, and sets or takes off their own private mark, answering whether
 *  that is how it stood already. It sets nothing running: the member is told when something already known of the item
 *  changes (`FOLLOWING_ITEMS`). The mark is read back to that member alone. Admitted to a member's session; it needs no
 *  capability. */
// canon:yjtmcf — Watch mark
// canon:25nyjs — A watch mark is read back only to the member who set it
export const markWatched: Op<
  { readonly item: MarkedItem; readonly on: boolean },
  { readonly item: MarkedItem; readonly on: boolean; readonly stood: boolean },
  ArgumentsMalformed | NotASession | ItemUnknown,
  "authored"
> = markWatchedImpl;

/** Takes a position (or `null`) and a limit, and answers what the caller marked and may still see, with since when, the
 *  latest first. Nobody else's mark is ever answered, counted or exported, to an administrator either. Admitted to a
 *  member's session, and to no assistant. */
// canon:25nyjs — A watch mark is read back only to the member who set it
export const watchMarks: Op<
  { readonly after: string | null; readonly limit: number },
  FollowingPage<{ readonly item: MarkedItem; readonly since: Instant }>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = watchMarksImpl;

/** A flag asking the team to look at an item again: the item; who raised it, when, and their note, empty once that is
 *  expunged; and who cleared it
 *  and when, `null` while it is open. */
// canon:crnvxr — Find
export type SecondLook = {
  readonly item: MarkedItem;
  readonly by: Actor;
  readonly at: Instant;
  readonly note: string;
  readonly cleared: { readonly by: Actor; readonly at: Instant } | null;
};
/** The longest note, in characters; it is one line. */
export const SECOND_LOOK_NOTE_MAX: 500 = SECOND_LOOK_NOTE_MAXImpl;
/** The note is blank, too long, or more than one line. */
export type NoteMalformed = "note_malformed";
/** The item has no open flag. */
export type NotFlagged = "not_flagged";

/** Takes an item and a note, and asks the team to look at the item again. An item has one open flag: where one stood it
 *  is answered as it is, and the note is not taken. The flag and its note are read by everyone who may see the item, so
 *  the screen says so before the act. It changes nothing of the item. Admitted to a session of a member who holds
 *  contribute. */
// canon:crnvxr — Find
export const flagSecondLook: Op<
  { readonly item: MarkedItem; readonly note: string },
  { readonly flag: SecondLook; readonly stood: boolean },
  ArgumentsMalformed | NotASession | CapabilityMissing | ItemUnknown | NoteMalformed,
  "authored"
> = flagSecondLookImpl;

/** Takes an item, and clears its open flag, which is kept with who cleared it. Admitted to a session of any member who
 *  holds contribute and may see the item. */
// canon:crnvxr — Find
export const clearSecondLook: Op<
  { readonly item: MarkedItem },
  SecondLook,
  ArgumentsMalformed | NotASession | CapabilityMissing | ItemUnknown | NotFlagged,
  "authored"
> = clearSecondLookImpl;

/** Takes an item (`null` for any), whether to read open flags alone, a position (or `null`) and a limit, and answers
 *  the flags on items the call may see, the latest first. Admitted to a member's session and to the assistant. */
// canon:crnvxr — Find
export const secondLooks: Op<
  {
    readonly item: MarkedItem | null;
    readonly open: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  FollowingPage<SecondLook>,
  ArgumentsMalformed | ItemUnknown | PositionMalformed,
  "look"
> = secondLooksImpl;

// ---- proposals ----

/** A follow as proposed: all that `followSubject` takes, and why. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export type FollowProposal = {
  readonly subject: FollowSubject;
  readonly settings: FollowSettings;
  readonly project: string | null;
  readonly until: string | null;
  readonly why: string;
};

/** What a member asks for when they want a follow worked out: for which project, `null` for none, and in their words
 *  what they want to be told of. */
export type FollowWork = { readonly want: string; readonly project: string | null };

/** The kind of work whose results `proposeFollow` receives; accepting one vouches for no statement. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export const FOLLOW_WORK: WorkKind<FollowWork, FollowProposal> = FOLLOW_WORKImpl;

/** Takes what a member wants to be told of, and asks for a follow to be worked out, answering the request's id. It goes
 *  to the members' list of work, and nothing here starts a run. Admitted to a session of a member who holds contribute
 *  and, where a project is named, has joined it. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForFollow: Op<
  FollowWork,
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
> = askForFollowImpl;

/** Takes a proposal and the request it answers (or `null`), judges it as `followSubject` would, and holds it, fetching
 *  nothing. One for a project is held only from a call that sees it. Admitted to a member's session and to the
 *  assistant. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const proposeFollow: Op<
  Proposed<FollowProposal>,
  ProposalHeld,
  ArgumentsMalformed | SubjectRefused | AddressClosed | ProjectUnknown | DayRefused | ReasonMalformed,
  "propose"
> = proposeFollowImpl;

/** Takes a request (`null` for any), a position and a limit, and answers the proposals not yet decided, newest first,
 *  to a call that sees the project and the standard each names. Admitted to a member's session and to the assistant. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const openFollowProposals: Op<
  OpenProposalsAsked,
  FollowingPage<OpenProposal<FollowProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openFollowProposalsImpl;

/** No proposal of that id waits to be decided, or the call may not see all it names; they answer alike. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal and follows what it proposes as the member's own act, as `followSubject` would;
 *  the uptake is kept in the follow's history and, where the follow was made or set going by it, told with it. Admitted
 *  as `followSubject` is. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export const acceptFollow: Op<
  Acceptance<FollowProposal>,
  { readonly follow: FollowId; readonly stood: boolean },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ProposalUnknown
  | SubjectRefused
  | AddressClosed
  | ProjectUnknown
  | NotJoined
  | DayRefused,
  "authored"
> = acceptFollowImpl;

/** Takes a proposal and a reason, or `null`, and sets the proposal aside for good, the act kept. Admitted to a session
 *  of a member who holds contribute and, where it is for a project, has joined it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9vkpjy — Every act on a project checks the actor's own position
export const declineFollow: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown | NotJoined,
  "authored"
> = declineFollowImpl;

// ---- the slots ----

/** A slot already has what fills it. */
export type SlotFilled = "slot_filled";

/** What following reads of plans. `seen` answers whether the call may see a plan. `standing` answers a plan's project,
 *  `null` for none, its matters, and when it was closed, `null` while it is open; or `null` for a plan not held or that
 *  cannot be read. `met` answers since when every promise that the matters given rest on (`null` for all of the plan's)
 *  has been met: `null` while one is not, where they rest on none, and where that cannot be told. The last two apply no
 *  sight. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export type PlanReader = {
  readonly seen: (ctx: CallContext, plan: Id<string>) => boolean;
  readonly standing: (plan: Id<string>) => {
    readonly project: Id<string> | null;
    readonly matters: readonly Id<string>[];
    readonly closed: Instant | null;
  } | null;
  readonly met: (plan: Id<string>, matters: readonly Id<string>[] | null) => Instant | null;
};
/** Takes the handle and the reader the package that keeps plans offers, and registers it; there is one. Until it is, no
 *  watch is linked and no question asked. */
// canon:d3dtqn — Only a member links a watch to the plan that set it running
export const registerPlanReader: (following: Following, reader: PlanReader) => Outcome<true, SlotFilled> =
  registerPlanReaderImpl;

/** What following needs of standing questions. `read` answers one to the call of the member who asked it, with its last
 *  day, whether it has ended and whose it is, and `null` to any other call. `keep` sets its last day and `stop` ends
 *  it, each as that member's own act in the call given, or refuses with the owner's code. */
// canon:6qdt0r — Watch
export type StandingQuestions = {
  readonly read: (
    ctx: CallContext,
    question: Id<string>,
  ) => { readonly member: Actor; readonly until: string | null; readonly ended: boolean } | null;
  readonly keep: (ctx: CallContext, question: Id<string>, until: string) => Promise<Outcome<true, ForeignCode>>;
  readonly stop: (ctx: CallContext, question: Id<string>) => Promise<Outcome<true, ForeignCode>>;
};
/** Takes the handle and what the package that keeps standing questions offers, and registers it; there is one. Until it
 *  is, no standing question is linked to a plan. */
// canon:6qdt0r — Watch
export const registerStandingQuestions: (
  following: Following,
  questions: StandingQuestions,
) => Outcome<true, SlotFilled> = registerStandingQuestionsImpl;

/** What became of a marked thing, in the words every kind of thing shares: its state or stage moved; its own words were
 *  changed; or something was added to it or taken from it. What exactly, the thing's own page tells. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type MarkableChange = "state_moved" | "words_changed" | "parts_changed";

/** What following reads of a kind of item that members mark and the team flags. `titled` answers an item's title to a
 *  call that may see it, `null` for one with no title, or refuses. `changes` answers what changed in it that the call
 *  may see after the instant given, the latest last; none where nothing did. */
// canon:yjtmcf — Watch mark
export type MarkableReader = {
  readonly titled: (ctx: CallContext, id: Id<string>) => Outcome<string | null, ItemUnknown>;
  readonly changes: (
    ctx: CallContext,
    id: Id<string>,
    since: Instant,
  ) => readonly { readonly at: Instant; readonly what: MarkableChange }[];
};
/** Another reader answers for that kind, or it is one read here. */
export type MarkableKindTaken = "markable_kind_taken";
/** Takes the handle, a kind of item, as `kernel/notice` writes a kind of thing, and the reader its owner offers, and
 *  registers it; there is one for each kind. */
// canon:yjtmcf — Watch mark
export const registerMarkable: (
  following: Following,
  kind: string,
  reader: MarkableReader,
) => Outcome<true, MarkableKindTaken> = registerMarkableImpl;

/** One import of a public register that a project's stated interest has watched, as the package that brings registers in
 *  keeps it: its id; the project; the member behind it; how often it is read; and its last day, `null` for none. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export type StatedInterest = {
  readonly interest: Id<string>;
  readonly project: Id<string>;
  readonly behind: Behind;
  readonly every: "weekly";
  readonly until: string | null;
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
 *  under way stands: one call asks of the source no more than one stretch. `covers` says whether an address, asked for
 *  itself or reached by a redirect, is one an interest is read at, in the words of `intake/fetch`'s mandates. `rowsOf`
 *  is the look by which a member reads the rows a reading found, which the item telling of them offers.
 *
 *  Following keeps the turns, one a week, asks the pause, orders what is due among its own and tells the project once
 *  for each reading that found a change (`FOLLOW_CHANGED`). Its answers to fetch, to provenance and to the log of looks
 *  hold for an interest's id as for a follow's, so an interest is read under an order of the kind `follow` that names
 *  it. None is a follow, none is listed among them, and who stands behind one is told by the package that keeps it. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export type InterestSource = {
  readonly standing: (after: Id<string> | null, limit: number) => readonly StatedInterest[];
  readonly read: (ctx: CallContext, interest: Id<string>) => Promise<InterestRead>;
  readonly covers: (interest: Id<string>, ...asked: Parameters<Mandate["covers"]>) => boolean;
  readonly rowsOf: AnyOp;
};
/** Takes the handle and what the package that brings registers in offers, and registers it; there is one. Until it is,
 *  none is read by itself. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const registerInterestSource: (following: Following, source: InterestSource) => Outcome<true, SlotFilled> =
  registerInterestSourceImpl;

/** Why a stated interest is not read now, in the words `NotRead` has. `interestTurns` never answers `browser_unread`,
 *  which only a reading meets: the package that keeps the interest reads it, and says so where it lists them. */
export type InterestNotRead = Extract<
  NotRead,
  "fetching_paused" | "pause_unread" | "member_gone" | "browser_unread" | "ended" | "project_deactivated"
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
export const interestTurns: (following: Following) => InterestTurns = interestTurnsImpl;

/** What a reading serves now: a project's open gap, an aspiration in force, or neither; for the order of work alone,
 *  and never told. It is asked with the follow, the policy's watch or the stated interest (`InterestSource`), its
 *  project, and the entry of the registry or the norms core it is over: the body followed; what a register is about; whom or what a followed identifier belongs to;
 *  the policy watched; and `null` where the subject names none. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export type FollowOrder = (followed: {
  readonly followed: FollowedId | Id<string>;
  readonly project: Id<string> | null;
  readonly over: Id<string> | null;
}) => "objective_gap" | "aspiration" | null;
/** Takes the handle and the reader the package that keeps objectives and aspirations offers, and registers it; there is
 *  one. Until it is, what has waited longest goes first. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const registerFollowOrder: (following: Following, order: FollowOrder) => Outcome<true, SlotFilled> =
  registerFollowOrderImpl;

// ---- for the packages below and above ----

/** Takes the handle, and returns the reader by which `substrate/time` asks whether a body is followed for a period,
 *  which is asked of a proceeding too, since a register is followed for one. It answers `true` where follows together
 *  cover every day asked: a body's each for its period, and a proceeding's for every day; one that has ended or was
 *  stopped counts only for the days before it did. In the scheduler's call every follow counts, whoever made it; in any
 *  other only those the call may see. `importSourceRows` writes facts every reader of the documents may see, and never
 *  whose follow led to them; that somebody follows the body can be told from their standing at all. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:m3nb22 — A count is a disclosure
export const followReader: (following: Following) => FollowReader = followReaderImpl;

/** Takes the handle, and returns the reader `kernel/authority` asks what would pause if a member left: the follows and
 *  the policies' watches they stand behind, a watch of a policy limited to projects answered once for each. The root
 *  joins it with that of `slice/operations`. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standingBehind: (following: Following) => PauseReader = standingBehindImpl;

/** Takes the handle, and returns the reader by which `intake/review` tells whether an address was watched from one
 *  instant to another with no change found. It reads only follows of no project and the watches of policies the whole
 *  team sees, since its answer shows in a link's verdict to every reader of the page; and answers as the one of
 *  `slice/operations`, with which the root joins it. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
// canon:m3nb22 — A count is a disclosure
export const watchedReader: (following: Following) => WatchedReader = watchedReaderImpl;

/** Takes the handle, and returns the reader by which `intake/withholding` tells whether something here keeps a document
 *  that is open to the team from being limited to some projects: each follow and each policy's watch that met it or
 *  rests on it, and is seen by somebody who sees none of those projects. The composition root gives it to
 *  `registerRestingReader`, and names this package among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const followsResting: (following: Following) => RestingReader = followsRestingImpl;

/** Takes the handle, a member and a duty, and answers from when that member is no longer told of it, because they
 *  answered so when a plan of theirs ended: the last day they are told on, and since when that has held; or `null`
 *  while they are told as ever, having answered nothing of it, or having linked it since to a plan whose question they
 *  have not answered. It says nothing of any other member, and the duty itself stands whatever this says. It is for the
 *  packages that put a duty's dates before members. Internal: it applies no sight. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:m3nb22 — A count is a disclosure
export const dutyTold: (
  following: Following,
  member: Actor,
  duty: Id<string>,
) => { readonly until: string; readonly since: Instant } | null = dutyToldImpl;

/** What following tells of one thing a search or a browse lists: whether the caller watches it, and its open flag for a
 *  second look, with who raised it, when and their note, `null` for none. */
// canon:25nyjs — A watch mark is read back only to the member who set it
// canon:crnvxr — Find
export type MarksTold = {
  readonly watched: boolean;
  readonly flagged: { readonly by: Actor; readonly at: Instant; readonly note: string } | null;
};
/** What a browse of the record is filtered and marked by, each thing named by its id alone, which says of what kind it
 *  is. `marked` answers a page of what the caller watches, or of what has an open flag, each only of things the call may
 *  see, with the position to read on from; `marksOf` answers the marks of the things given, at most 200, in the order
 *  asked. Both answer `null` where the marks cannot be read, and `marked` where the position is none it made. A thing the
 *  call may not see, and one of a kind nobody marks, has neither mark. To a call that is no member's session nothing is
 *  watched, and what is flagged is told as to any other. */
// canon:crnvxr — Find
// canon:25nyjs — A watch mark is read back only to the member who set it
export type MarksRead = {
  readonly marked: (
    ctx: CallContext,
    which: "watched" | "flagged",
    after: string | null,
    limit: number,
  ) => { readonly ids: readonly Id<string>[]; readonly next: string | null } | null;
  readonly marksOf: (ctx: CallContext, ids: readonly Id<string>[]) => readonly MarksTold[] | null;
};
/** Takes the handle, and returns what `slice/find` browses by, which the composition root gives to its `registerMarks`:
 *  the shape is that slot's own. */
// canon:crnvxr — Find
export const marksReader: (following: Following) => MarksRead = marksReaderImpl;

/** Takes the view of the active profiles, and returns the reader of the other public addresses by which a publisher
 *  serves the same record, as its own systems offer them and the profiles say: the same place on each other host they
 *  name for that one system, and none where they say nothing. Pure, and registered with `intake/fetch` at the start. */
// canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
export const publisherRoutes: (view: ViewReader) => OtherRoutes = publisherRoutesImpl;

// ---- what members are told ----

/** What an item about something followed says: how many rows of a register were added, are gone or read otherwise; that
 *  its bytes differ and nobody could tell how; that the page is gone, which may be concealment; or how many policies a
 *  portal newly lists of which the reader sees no copy. The last two say how it was derived: by comparing two held
 *  versions, or by two looks a day apart. */
export type FollowChangedCode =
  "rows_changed" | "differs_untold" | "removed" | "newly_listed" | "by_comparison" | "by_two_looks";
/** What an item about a policy's published copy says: that it reads otherwise than before; that its bytes differ and
 *  nobody could tell how; or that it is gone. */
export type PolicyChangedCode =
  "policy_reads_otherwise" | "differs_untold" | "removed" | "by_comparison" | "by_two_looks";
/** What an item about something a member marked says: how many things changed in it, and of what kind: a newer copy, a
 *  source changed or gone, documents that name it, a follow that found a change, or what its owner tells
 *  (`MarkableChange`). The last four say how it was derived: by comparing two held versions; by two looks a day apart;
 *  by what the record holds of it; or that it cannot be shown in one way, the day's changes having been found in
 *  several, so that the thing itself shows each. */
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
export type MarkedChangedCode =
  | "marked_changed"
  | "newer_copy"
  | "source_changed"
  | "source_gone"
  | "named_in"
  | "follow_changed"
  | MarkableChange
  | "by_comparison"
  | "by_two_looks"
  | "by_the_record"
  | "found_in_several_ways";
/** What an item about a paused follow says: which of the two, and that the member behind it has left. */
export type FollowPausedCode = "follow" | "policy_watch" | "member_gone";
/** What an item that asks whether to keep a watch says: why it is asked. */
export type KeepOrStopCode = "plan_closed" | "promises_met";
/** What an item about a register behind an account or a fee says: that a new copy is due, by a member's act. */
export type CopyDueCode = "copy_due" | "account" | "fee";
/** What an item about something not read says: that it is overdue; that its source does not answer or refuses; that it
 *  leads to an address the follow does not cover, which is stated; that it serves only an application's shell; that
 *  what it serves is held from use, or could not be taken in; that the team's own pacing holds it back; that the
 *  team's own browser or copy stopped at it each time (`stopped_here`); or why it is not being read, where a member can
 *  end that. */
// canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
export type FollowUnreadCode =
  | "overdue"
  | "unreachable"
  | "refused"
  | "leads_elsewhere"
  | "shell_only"
  | "held_from_use"
  | "not_taken"
  | "held_by_our_pacing"
  | "stopped_here"
  | Extract<NotRead, "browser_unread" | "body_unread" | "address_closed">;

/** Something followed changed: a Noticed item. One for each settled reading of a register or of a register's answer
 *  that found a change, once, with the counts, whatever number of rows changed; for a confirmed removal of any page
 *  followed; and for each reading of a portal that newly lists what the reader sees no copy of, counted for each reader
 *  as `portalEntries` answers them, so that a copy limited to others tells nobody of itself. A portal's first reading
 *  raises one, of all it lists so; a register's first has nothing to compare and raises none. And one for each reading of
 *  a stated interest that found a change (`InterestSource`), told to its project, with its counts: gone as `removed`,
 *  not found as `undetermined`.
 *
 *  It bears on the follow's project and is told to all who see it; one of no project is told to the member behind it
 *  alone. It offers `compareVersions` or `portalEntries`, and for a standard's page the declaring of a norm. A
 *  difference in a dataset raises none, nor does a body's records changing, though either is written on the document
 *  (`FollowWrote`); and none says what a change means. */
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:dnexe7 — The member follows the court's register
// canon:yg0twv — The member asks to be told when a named register changes for them
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
// canon:m3nb22 — A count is a disclosure
export const FOLLOW_CHANGED: ItemKind<FollowChangedCode> = FOLLOW_CHANGEDImpl;

/** A policy's published copy changed: a Noticed item for each version judged `changed` or `undetermined`, and for its
 *  confirmed removal, told to all who see the policy, for a member to review. It offers `compareCaptures`, the
 *  declaring of a new version, and `policyVersions`. */
// canon:ksnvxc — Each held policy's published copy is watched on a schedule, and a change is shown "Noticed" for a member to review
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
export const POLICY_CHANGED: ItemKind<PolicyChangedCode> = POLICY_CHANGEDImpl;

/** Something a member marked changed: a Noticed item told to that member alone, once for each day on which it changed,
 *  with every change of the day that they may see. It leaves out a change that `FOLLOW_CHANGED` or `POLICY_CHANGED`
 *  tells the same member, and is not raised for those alone, so nobody is told of one change twice. A difference
 *  between two versions of a dataset whose follow the member may see is no change here either, whether that follow or a
 *  version of it was marked; that its source is gone is. It is quieted by their mute or by taking the mark off. */
// canon:yjtmcf — Watch mark
// canon:25nyjs — A watch mark is read back only to the member who set it
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
export const MARKED_CHANGED: ItemKind<MarkedChangedCode> = MARKED_CHANGEDImpl;

/** A follow or a policy's watch paused because the member behind it left: a To-do. A project's follow goes to its
 *  owners; a watch of a policy limited to projects, to the owners of each; any other to nobody yet. Whoever may take it
 *  over sees it. It leaves by `takeOverFollow`, for a follow by `stopFollow` too, or by itself once it is read
 *  again. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const FOLLOW_PAUSED: ItemKind<FollowPausedCode> = FOLLOW_PAUSEDImpl;

/** A plan that relied on a watch ended: a To-do for each link whose question is due and whose watch nobody else relies
 *  on, those one answer would settle being one item, addressed as `answerWatchQuestion` says. It leaves by that act, or
 *  by itself once the watch has ended or others rely on it again. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
// canon:yhdy2t — One check across many instances is one item with many instances
export const KEEP_OR_STOP: ItemKind<KeepOrStopCode> = KEEP_OR_STOPImpl;

/** A new copy is due of an address behind an account or a fee: a Status item for each such follow whose turn has come,
 *  told to the member behind it alone. It offers `captureAddress`, `giveReading` and `setFollowEnd`. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const COPY_DUE: ItemKind<CopyDueCode> = COPY_DUEImpl;

/** Something followed is not being read: a Status item for each follow or policy's watch that is overdue by more than
 *  one whole cadence; whose last reading reached nothing it could read, at any address, was held back, or was stopped
 *  by the team's own browser or copy; or that is not read for a reason a member can end. It offers `readFollowNow`,
 *  `followLooks`, for a follow that leads elsewhere `followSubject`, by which a member follows the address it leads to,
 *  and where the browser of the member behind it was never read `takeOverFollow`. None is raised while fetching is
 *  paused, nor beside `FOLLOW_PAUSED`, `KEEP_OR_STOP` or `COPY_DUE`. */
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export const FOLLOW_UNREAD: ItemKind<FollowUnreadCode> = FOLLOW_UNREADImpl;

/** The kinds of item following puts before members, for the composition root to bind to the catalog. Each is seen only
 *  by who may see the follow or policy, and the documents, that it is about, and names no other follow of the same
 *  thing. An open flag for a second look is shown where its item is and among those browsed, and raises none. */
// canon:m3nb22 — A count is a disclosure
// canon:crnvxr — Find
export const FOLLOWING_ITEMS: readonly [
  typeof FOLLOW_CHANGED,
  typeof POLICY_CHANGED,
  typeof MARKED_CHANGED,
  typeof FOLLOW_PAUSED,
  typeof KEEP_OR_STOP,
  typeof COPY_DUE,
  typeof FOLLOW_UNREAD,
] = FOLLOWING_ITEMSImpl;
