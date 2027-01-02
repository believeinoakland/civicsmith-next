// The contract of `slice/following`: what members follow. A member follows a public body, a register, a register's
// answer for one identifier, a data portal's dataset or a policy portal; every policy the team holds from a public
// address is watched likewise, with no member's act. It keeps what is followed and how, for which project, who is
// behind it, its last day and its history; what is proposed for following; and the act by which words that may not be
// held are taken out. It says which bodies are followed over which days, and tells members what changed.
// When a thing is read, whether it is or why not, and what a reading found are `slice/follow-readings`', which it asks
// and never judges for itself. Who relies on a follow is `slice/watches`', which it asks through one slot
// (`registerReliers`).
// It says that something changed, never what the change means.
// It lives in the corpus. A follow made for a project is seen only by those who see that project, and every read below
// answers a call that may not see one as though it had never been made.
//
// Rule: whose words an AI's are, and who is told them. What an AI writes of its own as it proposes a follow rests on
// all that its run had read by then (rule: on what a machine's words rest, of `kernel/work`), so it is told only to a
// call that may see all of that. An address, an identifier and the field that tells rows apart are such words, and are
// what is proposed: to any other call a proposal that holds one isn't there, in any list, act or refusal. Of any other,
// as of a body, such a call is told all but why, a text of nothing standing there as where the AI gave none; and `null`
// for why another member set it aside, and for why they did themself once another removed the rest. What a member took
// as it was proposed, or left as it was, is theirs; what they weren't told isn't. Nobody expunges by itself a proposal
// of which they are told no word. Once something that the run had read is expunged, the words of an AI's that are left
// go the way that it went, for good or into a locked copy, with why one was set aside: one that was those words goes
// whole. What is followed stays.

import type { Capturing, InformationId } from "@civicsmith/intake-capture";
import type { AddressCode, Fetching, OwnHost } from "@civicsmith/intake-fetch";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  NotJoined,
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
import type { RemovedNote } from "@civicsmith/kernel-passages";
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
import type {
  BodyProgress,
  BodyUnread,
  FollowedId,
  FollowId,
  FollowingPage,
  FollowJudged,
  FollowReading,
  FollowReadings,
  FollowRunning,
  FollowSettings,
  FollowSubject,
  FollowUnknown,
  NotRead,
  PolicyWatchId,
  ReadingsTold,
  RegistrationRefused,
  SlotFilled,
} from "@civicsmith/slice-follow-readings";
import type { DemandKindUnlisted, KnownDemand } from "@civicsmith/slice-looks";
import type { DayRefused, WatchEnd } from "@civicsmith/slice-operations";
import type {
  AddressClosed,
  Behind,
  PositionMalformed,
  ReasonMalformed,
  StandingActs,
  TakenUp,
} from "@civicsmith/slice-standing-acts";
import type { Entities } from "@civicsmith/substrate-entities";
import type { NormId, Norms } from "@civicsmith/substrate-norms";
import type { FollowReader, Time } from "@civicsmith/substrate-time";
import { FOLLOW_BUNDLE as FOLLOW_BUNDLEImpl, FOLLOW_TEAM_TEXT as FOLLOW_TEAM_TEXTImpl } from "./src/bundle.ts";
import {
  acceptFollow as acceptFollowImpl,
  askForFollow as askForFollowImpl,
  changeFollow as changeFollowImpl,
  declineFollow as declineFollowImpl,
  expungeFollowWords as expungeFollowWordsImpl,
  FOLLOW_ID as FOLLOW_IDImpl,
  FOLLOWING_PACKAGE as FOLLOWING_PACKAGEImpl,
  followHistory as followHistoryImpl,
  followSubject as followSubjectImpl,
  follows as followsImpl,
  openFollowProposals as openFollowProposalsImpl,
  POLICY_WATCH_ID as POLICY_WATCH_IDImpl,
  policyVersions as policyVersionsImpl,
  policyWatches as policyWatchesImpl,
  proposeFollow as proposeFollowImpl,
  setFollowEnd as setFollowEndImpl,
  stopFollow as stopFollowImpl,
  takeOverFollow as takeOverFollowImpl,
} from "./src/declare.ts";
import { followWordsExpungedUnderHold as followWordsExpungedUnderHoldImpl } from "./src/expunging.ts";
import { FOLLOW_FREE_WORDS as FOLLOW_FREE_WORDSImpl } from "./src/free-words.ts";
import {
  COPY_DUE as COPY_DUEImpl,
  FOLLOW_CHANGED as FOLLOW_CHANGEDImpl,
  FOLLOW_PAUSED as FOLLOW_PAUSEDImpl,
  FOLLOW_UNREAD as FOLLOW_UNREADImpl,
  FOLLOWING_ITEMS as FOLLOWING_ITEMSImpl,
  POLICY_CHANGED as POLICY_CHANGEDImpl,
} from "./src/items.ts";
import {
  followReader as followReaderImpl,
  followSeen as followSeenImpl,
  registerReliers as registerReliersImpl,
  standingBehind as standingBehindImpl,
  stopOrKeep as stopOrKeepImpl,
  watchStands as watchStandsImpl,
} from "./src/offered.ts";
import { FOLLOW_WORK as FOLLOW_WORKImpl } from "./src/proposals.ts";
import {
  FOLLOWING_READINGS as FOLLOWING_READINGSImpl,
  followingRebuild as followingRebuildImpl,
} from "./src/readings.ts";
import { armFollowing as armFollowingImpl, startFollowing as startFollowingImpl } from "./src/start.ts";
import { changesUntold as changesUntoldImpl, toldOtherwise as toldOtherwiseImpl } from "./src/tellings.ts";

// ---- binding ----

/** What following declares to the store and to ops: its name, the corpus, its tables, its two id kinds and its
 *  dependencies. Follows with their history, the watches of policies and the proposals set aside or taken up are
 *  exported, each follow and proposal of a project marked with it. Proposals still open, claims and what
 *  `followWordsExpungedUnderHold` tells never are. No table keeps a word of a captured document, nor when a thing was
 *  last read: that is `slice/follow-readings`'. None asks who gave the team something, so none is a source's. A reason,
 *  a proposal or an identifier may still name anybody, as any words of a member's may: `expungeFollowWords` takes out
 *  every reason and proposal, and what a follow said before. What is followed now stays, as its address does. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const FOLLOWING_PACKAGE: PackageDeclaration<CorpusScope> = FOLLOWING_PACKAGEImpl;

/** A follow's id kind: prefix `FOLLOW`, opaque, so that no gap tells of a follow the reader may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
export const FOLLOW_ID: IdKind<"FOLLOW"> = FOLLOW_IDImpl;

/** The id kind of a policy's standing watch: prefix `PWATCH`, opaque, so that no gap tells of a policy not public. */
// canon:dcw5xt — An id carries no count and is never issued again
export const POLICY_WATCH_ID: IdKind<"PWATCH"> = POLICY_WATCH_IDImpl;

/** The one bundle type, `follow`, given by the composition root to `kernel/record`'s `bindRecordPackage`. A follow is
 *  written by a member's own act and its changes are kept in its history. It is `standing` or `stopped`; entering
 *  `standing` binds, so only a member enters it. One made for a project names it as its focus and is created restricted
 *  to it, hidden or discoverable, and is released by nobody. A policy's watch is a row and no bundle, since no member
 *  writes it: it is seen by whoever sees the policy, and by no one else. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:fycvfs — A project's interest in material is a property of the project
// canon:97q32s — A member authors every transition that binds
export const FOLLOW_BUNDLE: BundleType = FOLLOW_BUNDLEImpl;

/** Following's handle, given by the composition root to `slice/watches`, which fills its slot, and to those that read
 *  by it. */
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

/** Takes the handle, and returns what following does over its own rows once a team's copy is put back: the feed of
 *  words expunged under a hold goes on past the last position given, and the day's upkeep is done at once. None of its
 *  tables is made from another, so every follow stands as `FollowState` says. Put back before `slice/follow-readings`,
 *  which works out every turn from it. It arms no alarm. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const followingRebuild: (following: Following) => OwnerRebuild = followingRebuildImpl;

/** What following is given at startup: the handle of follow-readings, whose slot it fills; its store handle; its holds
 *  on ops, the record (with `FOLLOW_BUNDLE`), the scheduler, work (with `FOLLOW_WORK`) and the catalog of items (with
 *  `FOLLOWING_ITEMS`); the handles of fetch (by which the browser of a member who puts themselves behind a follow is
 *  kept), capture (from which address a policy's text came), standing acts (the pause), entities, time and the norms
 *  core; the reader of the zone the team's days are read in (`null` while it has stated none, when they are read in UTC); the readers of the contribute capability, of a caller's position in a project, of
 *  a project's owners and of who is active; whether an active profile lists a kind of lawful demand, as `slice/looks`
 *  is given it; the clock; and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type FollowingStart = {
  readonly readings: FollowReadings;
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly fetching: Fetching;
  readonly capturing: Capturing;
  readonly acts: StandingActs;
  readonly entities: Entities;
  readonly time: Time;
  readonly norms: Norms;
  readonly zone: () => string | null;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly owners: ProjectReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What following registers with the scheduler: one consumer, which fetches nothing and goes on while fetching is
 *  paused. Within a day it records as ended, once, each follow whose last day has passed, makes a watch for each policy
 *  that has come to need one, and ends those whose policy no longer does, or sets one going again whose policy does
 *  again (`FollowState`). What a member did to a policy it learns from the norms core's feed (`normsChangedAfter`);
 *  that a stated end has come is nobody's act and in no feed, so whether a policy is in force is asked for the day
 *  itself, each time a watch's turn is judged. It makes no request and asks no AI, and what a stop left undone it finds
 *  again from the rows. A team that follows nothing and holds no policy from a public address is woken for it once a
 *  day, and only once it holds a document, since nothing wakes it for a policy newly declared. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:aqe6nw — What a consumer costs a team
export type FollowUpkeepConsumer = "following-upkeep";

/** Takes what following is given; fills `registerFollowed` of `slice/follow-readings`; registers with the record the
 *  focus of a follow, the kind of a policy watch's row and a judge that releases no follow; with time which bodies are
 *  followed over which days (`followReader`); with work what removes an AI's words for good
 *  (`WordsForgetter`); its consumer and the producers of `FOLLOWING_ITEMS`; provides every op below; and returns the
 *  handle, or refuses. Called once by the composition root, at startup, after `startFollowReadings` and before `slice/watches` starts, which fills `registerReliers`. The root then joins
 *  `standingBehind` with that of `slice/standing-acts`. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
export const startFollowing: (
  start: FollowingStart,
) => Outcome<
  Following,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startFollowingImpl;

/** Takes the handle, and has the alarm set for what following and `slice/follow-readings` now owe (`armReadings`).
 *  Called, in no transaction, once one has committed in which `stopOrKeep` was. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armFollowing: (following: Following) => Promise<void> = armFollowingImpl;

// ---- shared by the ops ----

/** No project of that id is held, or the call does not see it; the two answer alike. */
export type ProjectUnknown = "project_unknown";

/** The follow was changed since the version the caller read. */
export type FollowMovedOn = "follow_moved_on";

/** The follow is not one this fits as it stands: it is stopped already or has ended, or has not paused. */
export type FollowStanding = "follow_standing";

/** The act does not fit a policy's watch, which no member stops, gives an end date or changes: it ends when the policy
 *  is withdrawn, or superseded by one that everybody who sees it may see. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export type PolicyStands = "policy_stands";

// ---- what may be followed ----

/** The body, proceeding or entity is not one the registry holds, or not of the kind asked: a body for a body, a
 *  proceeding for a proceeding. */
export type EntityUnknown = "entity_unknown";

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

/** The identifier is blank, too long, holds no digit, or does not stand whole in the address's path or query: what is
 *  asked for is then no one identifier the member named. Of one too long the refusal tells the `size` and the `bound`
 *  as facts (`RefusalFact`). */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export type IdentifierUnnamed = "identifier_unnamed";

/** The key field is blank or too long; of one too long the refusal tells the `size` and the `bound` as facts
 *  (`RefusalFact`). */
export type KeyMalformed = "key_malformed";

/** A portal names no listing page or no prefix, or more than `FOLLOW_LIMITS` allows, or its pages are on several hosts.
 *  The refusal tells which list as the fact `field` (`RefusalFact`), `listings` or `under`, and of one that is too long
 *  its `size` and the `bound`. */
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

// ---- a follow ----

/** Where a follow or a policy's watch stands: all that is kept of it as a state, and the one table of what moves it. A
 *  follow is `standing`, `stopped` or `ended`; a policy's watch `standing` or `over`. Each move is told to
 *  `slice/follow-readings` in its own transaction (`followMoved`), by the name in the last column.
 *
 *  | From | By | To | In its history | Told as |
 *  |---|---|---|---|---|
 *  | none | `followSubject`, `acceptFollow`; for a policy the upkeep | `standing` | `made` | `made` |
 *  | `standing` | `stopFollow`, or "stop" to a question (`stopOrKeep`) | `stopped` | `stopped` | `stopped` |
 *  | `standing`, its last day passed | the upkeep, or the act that comes first | `ended` | `ended`, once | `ended` |
 *  | `stopped`, `ended` | `followSubject`, `acceptFollow` | `standing` | `set_going` | `set_going` |
 *  | `standing`, `stopped`, `ended` | `changeFollow` | the same | `changed` | `changed` |
 *  | `standing` | `setFollowEnd`, "keep" to a question | the same | `end_set` | `end_set` |
 *  | `standing` | `takeOverFollow` | the same | `taken_over` | `taken_over` |
 *  | `standing`, a policy's | its policy superseded or withdrawn, or its text on no public address | `over` | `ended` | `over` |
 *  | `over` | the same policy to be watched again, as when what superseded it is withdrawn | `standing` | `set_going` | `set_going` |
 *
 *  A follow whose last day has passed counts as ended at once, and a policy's watch as over, before either is recorded.
 *  That one waits for its turn, is paused with all the rest, or has nobody active behind it is no state, but worked out
 *  at each reading (`FollowRunning`). A copy put back brings each as it stood. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export type FollowState = "standing" | "stopped" | "ended" | "over";

/** One follow: its id and the version of its record; what is followed and how; its project, `null` for none; how it was
 *  taken up from a proposal, `null` for one a member wrote; the member behind it; whether it is being read, or why not;
 *  its last day, `null` stating that none is set; its last reading, `null` for none yet; when it last reached the
 *  source; how many readings in a row reached nothing that could be read, since when, those that the team's own pacing
 *  held back, or its own browser or copy stopped at, counted apart (`heldBack`), why the last one did and where it led
 *  (`ReadingsTold` of `slice/follow-readings`); for a body how far its reading has come; and whether an open plan, or a
 *  project other than its own, that the call may see relies on it, which is said and never whose. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:m3nb22 — A count is a disclosure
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
  readonly failing: ReadingsTold["failing"];
  readonly progress: BodyProgress | null;
  readonly reliedOn: boolean;
};

/** Takes what to follow and how, the project it is followed for (`null` for the team at large) and a last day (or
 *  `null`), and follows it. It answers the follow, and whether it `stood` already. Nothing is fetched by this act; it
 *  is due at once.
 *
 *  One subject, as `subjectKey` of `slice/follow-readings` tells subjects apart, has one follow in each project, and
 *  one of no project. Where that follow stood, it is answered as it is and nothing else asked for here was taken:
 *  `changeFollow` and `setFollowEnd` change it. Where it was stopped or has ended, it stands again as now asked, the
 *  caller behind it, its history kept. That another project follows the same thing is not said, and no two follows
 *  share a fetch.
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
 *  by when they are next due, and last those with no turn to come, as `dueAmong` of `slice/follow-readings` orders them
 *  and holds a position. One that is not being read is listed with why, never left out. Admitted to a member's session
 *  and to the assistant. */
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
 *  `words_expunged` says that every reason written before it, and every version of the follow before the one that then
 *  stood, was expunged (`expungeFollowWords`), and on what ground: an earlier `stopped` then reads as though no reason
 *  was given. */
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
 *  - a proposal, whether open, taken up or set aside: all of it.
 *
 *  The note of a flag for a second look is `slice/watches`' (`expungeSecondLookNotes`). */
export type FollowWordsItem = { readonly follow: string } | { readonly proposal: string };

/** The item holds no such words that the caller may read and is told (rule: whose words an AI's are), or they are expunged
 *  already. The cases are not told apart. */
export type NothingToExpunge = "nothing_to_expunge";

/** What an expunging answers: that the words are gone; and the follow that may hold the same words still, since it was
 *  taken up from the proposal expunged, `null` for none. It is expunged by its own call. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export type FollowWordsExpunged = { readonly expunged: true; readonly remains: FollowId | null };

/** Takes what holds the words and a ground, and expunges the words, leaving a tombstone and never the words, as the act
 *  of a named member. Who did what, and when, stays.
 *
 *  Of a follow every earlier version goes whole, since the record can't tell which of them said it, and every reason in
 *  its history, to which this act is then added; the proposal it was taken up from goes with it, but is never all that
 *  there is to take where the caller is told no word of it. Where all that went was an AI's words in that, which not
 *  everybody is told, the history says nothing, since it would tell of them. It is read on as it was, for whom it was. What it says now stays: what may be corrected of that is first corrected by `changeFollow`,
 *  and this then removes what it was. No act takes out the address or the identifier that is followed: the follow is
 *  stopped, and they stay. What a source was asked stays too, in its looks and in `slice/looks`. A policy's
 *  watch holds no member's words. A proposal expunged goes whole, is open no more and is never taken up.
 *  But of one of an AI's all of whose words the caller may not be told, the words alone go, and the rest stands, hold or
 *  none, since that it went would tell them what else stood there.
 *
 *  Any member who contributes may expunge what they may read, their own words or another's. What a litigation hold does
 *  to the confidential ground `slice/litigation-holds` says ("what is covered, and what is locked"). It is asked of the
 *  follow, or of the project of a proposal; and of any in the team for what belongs to no project, a follow for the
 *  team at large among it, and for an AI's own words that no member made theirs, with why such a proposal was set
 *  aside, whether they are named or lie beneath a follow. Where the caller isn't told all of that and the holds can't
 *  be read, it stays by itself, and nothing says so; it goes for good once no hold stands (`LeftWordsTaker` of
 *  `kernel/work`). The other grounds proceed; a lawful demand only of a kind an active profile lists. Admitted to a
 *  member's session. Rung: terminal; it
 *  can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:jarf3z — A follow, a watch, a request, a sweep or a register's import is stopped, never removed whole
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
 *  the package that keeps the holds, which alone can tell the hold's placer and the administrators: that it was made,
 *  in which project (`null` for none), what the hold was asked of (`over`: the follow, or a proposal's project; `null`
 *  where any hold in the team covers it), by which its placers are found, on what ground, by whom and when, and never
 *  of what. `next` is the position to read the next page after (the one given, when none is returned). It leaves with
 *  no export. An AI's words that went once something it had read was expunged are told so too, as one act of no project,
 *  whatever they were proposed for. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const followWordsExpungedUnderHold: (
  following: Following,
  after: FollowWordsPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: FollowWordsPosition;
    readonly project: Id<string> | null;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: FollowWordsPosition | null;
} = followWordsExpungedUnderHoldImpl;

// ---- the policies the team holds ----

/** The standing watch of one policy: its id; the policy; the public address its text was captured from, and the
 *  document that text rests on; the member behind it, at first the one who declared the policy; whether it is being
 *  read, or why not; how many versions were served there since the watch began, the policy's own copy counted and one
 *  the call may not see left out; its last reading, `null` for none yet; when it last reached the source; and its
 *  failing readings, as `Follow` has them. It is read weekly, whatever the pace of the policy, and has no last day.
 *
 *  Its readings bring public documents, which everyone sees as any other; that a policy's watch brought one is told
 *  only to whoever sees the policy. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
// canon:v4vvtc — What is followed, and how each is read
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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
  readonly failing: ReadingsTold["failing"];
};

/** Takes which watches to read (as `follows` says), a policy (`null` for any), a position and a limit, and answers the
 *  standing watches of the policies the call sees, those due first; and, with a policy named that has none, why: `null`
 *  where it has one or none was named, else that its text came from no public address, that it is withdrawn, or
 *  superseded by one that everybody who sees it may see, or that its watch is still to be made, which takes a day at
 *  most. Admitted to a member's session and to the assistant. */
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
 *  not see answers exactly as one not held. Neither text is changed.
 *
 *  `removed` names each document from which something read was removed that bore on `heldChange`, as `Norm` and
 *  `InForceAnswer` of `substrate/norms` tell it: where no change is held, what said of one may have gone. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
// canon:aqwmm5 — A policy's history is rebuilt from captures and productions, and a changed text between two captures of one address is a version
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
// canon:tnxf4b — The removal of cited material is never silent
export type PolicyVersion = {
  readonly before: { readonly document: InformationId; readonly at: Instant };
  readonly now: { readonly document: InformationId; readonly at: Instant };
  readonly judged: FollowJudged;
  readonly heldChange: boolean | null;
  readonly removed: readonly RemovedNote[];
};

/** Takes a policy, a position (or `null`) and a limit, and answers each version of its published copy that differed
 *  from the one before, newest first, as `versionsServed` of `slice/follow-readings` has them. The later copy stands at
 *  the policy's address, where the norms core reads that a newer capture is held; that it amends the policy is a
 *  member's to say, by declaring the version. Admitted to a member's session and to the assistant. */
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:ksnvxc — Each held policy's published copy is watched on a schedule, and a change is shown "Noticed" for a member to review
// canon:k96jgc — Following watches and captures, and never says what a change means
export const policyVersions: Op<
  { readonly policy: string; readonly after: string | null; readonly limit: number },
  FollowingPage<PolicyVersion>,
  ArgumentsMalformed | PolicyUnknown | PositionMalformed,
  "look"
> = policyVersionsImpl;

// ---- proposals ----

/** A follow as proposed: all that `followSubject` takes, and why, for which an AI may give a text of nothing. It is
 *  open until a member takes it up or sets it aside, and one set aside may be taken up later; neither puts it back among the open, and expunged in any of the three it is gone for good. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export type FollowProposal = {
  readonly subject: FollowSubject;
  readonly settings: FollowSettings;
  readonly project: string | null;
  readonly until: string | null;
  readonly why: string;
};

/** Where a machine's own words stand in what it proposes (`FreeWords` of `kernel/work`): what is read, as an address, is what
 *  is proposed, and why stands beside it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const FOLLOW_FREE_WORDS: FreeWords = FOLLOW_FREE_WORDSImpl;

/** What a member asks for when they want a follow worked out: for which project, `null` for none, and in their words
 *  what they want to be told of. */
export type FollowWork = { readonly want: string; readonly project: string | null };

/** The kind of work whose results `proposeFollow` receives; accepting one vouches for no statement. */
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export const FOLLOW_WORK: WorkKind<FollowWork, FollowProposal> = FOLLOW_WORKImpl;

/** Takes what a member wants to be told of, and asks for a follow to be worked out, answering the request's id. It goes
 *  to the member's route (`kernel/work`), and nothing here starts a run. Admitted to a session of a member who holds contribute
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
 *  nothing. One for a project is held only from a call that sees it; the assistant's is for the project its run is over,
 *  or for none, whatever it says. Admitted to a member's session and to the assistant. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export const proposeFollow: Op<
  Proposed<FollowProposal>,
  ProposalHeld,
  ArgumentsMalformed | SubjectRefused | AddressClosed | ProjectUnknown | DayRefused | ReasonMalformed,
  "propose"
> = proposeFollowImpl;

/** Takes a request (`null` for any), a position and a limit, and answers the proposals not yet decided, or with
 *  `aside` those set aside, newest first, to a call that sees the project and the standard each names, and is told of it;
 *  by `about`, those alone for projects, or of runs over questions, named. Admitted to a member's session and to the assistant. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const openFollowProposals: Op<
  ProposalsAsked,
  FollowingPage<OpenProposal<FollowProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openFollowProposalsImpl;

/** No proposal of that id is held, it is taken up, or set aside where the act would set it aside, or the call may not see
 *  all it names, or isn't told of it (rule: whose words an AI's are); they answer alike. */
export type ProposalUnknown = "proposal_unknown";

/** What is taken up names another project than the proposal's, or one where the proposal names none. It says nothing of
 *  whether that project is held. */
export type OtherProject = "other_project";

/** Takes the acceptance of a proposal, set aside or not, and follows what it proposes as the member's own act, as `followSubject` would;
 *  the uptake is kept in the follow's history and, where the follow was made or set going by it, told with it. Admitted
 *  as `followSubject` is.
 *
 *  What is taken up, edited or in the member's own words too, is for the same project as proposed, or for none as it
 *  was: any other project, held or not, is refused `other_project`. Else a proposal that everybody sees could leave
 *  their list for a follow they may not see. For another project the member follows it by an act of their own. */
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
  | OtherProject
  | NotJoined
  | DayRefused,
  "authored"
> = acceptFollowImpl;

/** Takes a proposal and a reason, or `null`, and sets the proposal aside: it is no longer open, and it is
 *  kept apart with who set it aside, when and why, until a member takes it up. Admitted to a session
 *  of a member who holds contribute and, where it is for a project, has joined it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9vkpjy — Every act on a project checks the actor's own position
export const declineFollow: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProposalUnknown | NotJoined,
  "authored"
> = declineFollowImpl;

// ---- who relies on what is followed, and what they read of it ----

/** What following asks of the package that knows who relies on something followed, each of a call. `relied`: whether an
 *  open plan, or a project other than its own, that the call may see relies on each, in the order asked: by a link that
 *  stands, or by an answer to keep it whose day has not passed. `asked`: whether the caller is asked now whether to
 *  keep each.
 *
 *  Each waits for nothing and reads its owner's durable state as it is asked, inside whatever transaction of the corpus
 *  is open. Until it is filled nothing relies on anything and nobody is asked. Where `relied` throws, a thing is shown
 *  as relied on, so that none is offered for stopping by mistake; where `asked` does, as not asked about. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
// canon:m3nb22 — A count is a disclosure
export type FollowReliers = {
  readonly relied: (ctx: CallContext, followed: readonly FollowedId[]) => readonly boolean[];
  readonly asked: (ctx: CallContext, followed: readonly FollowedId[]) => readonly boolean[];
};

/** Takes the handle and what `slice/watches` offers, and registers it, or refuses once it is filled: the first then
 *  stays. Called at startup. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export const registerReliers: (following: Following, reliers: FollowReliers) => Outcome<true, SlotFilled> =
  registerReliersImpl;

/** How something followed stands, for the package that links it to plans: its state, a last day that has passed or a
 *  policy that is over told at once; its project, and the projects by which it is seen (`Followed.seenBy`), each `null`
 *  for none or the whole team; its last day, `null` for none; and whether it is a policy's watch. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export type WatchStands = {
  readonly state: FollowState;
  readonly project: Id<string> | null;
  readonly seenBy: readonly Id<string>[] | null;
  readonly until: string | null;
  readonly policy: boolean;
};

/** Takes the handle and an id, and answers how what is followed under it stands, `null` for an id that names neither.
 *  Internal: it applies no sight (`followSeen`). */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export const watchStands: (following: Following, id: Id<string>) => WatchStands | null = watchStandsImpl;

/** Takes the handle, the call's context and an id, and answers whether the call may see what is followed under it;
 *  `false` for an id that names neither. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const followSeen: (following: Following, ctx: CallContext, id: Id<string>) => boolean = followSeenImpl;

/** Takes the handle, the open transaction, which it joins, the call's context, a follow and an answer, and stops it as
 *  `stopFollow` does, with no reason, or keeps it until the day as `setFollowEnd` does, by the caller's own act and in
 *  their name; or refuses, writing nothing, and its caller then writes nothing either. Each asks of the caller what
 *  that act asks. Once the transaction has committed its opener calls `armFollowing`. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export const stopOrKeep: (
  following: Following,
  tx: Transaction,
  ctx: CallContext,
  follow: Id<string>,
  answer: { readonly keep: string } | "stop",
) => Outcome<
  true,
  NotASession | CapabilityMissing | FollowUnknown | PolicyStands | NotJoined | FollowStanding | DayRefused
> = stopOrKeepImpl;

/** Takes the handle, the call's context, something followed and an instant, and answers when, after it, its readings
 *  found a change that the call may see and that `FOLLOW_CHANGED` and `POLICY_CHANGED` do not tell the caller, each
 *  once, with how it was found: by comparing two held versions, or by two looks a day apart. A difference between two
 *  versions of a dataset is none; one in a body's records is among them, since neither item tells it. It says nothing
 *  of why one is left out. */
// canon:yjtmcf — Watch mark
// canon:m3nb22 — A count is a disclosure
export const changesUntold: (
  following: Following,
  ctx: CallContext,
  followed: Id<string>,
  since: Instant,
) => readonly { readonly at: Instant; readonly by: "by_comparison" | "by_two_looks" }[] = changesUntoldImpl;

/** Takes the handle, the call's context and a change of a document, from one version to another, or to `null` as its
 *  source is gone, and answers whether the caller is told of it already, by `FOLLOW_CHANGED` or `POLICY_CHANGED`; or,
 *  but for a removal, whether it is a difference between two versions of a dataset whose follow they may see, which is
 *  told to nobody. What they may not see changes no answer. */
// canon:yjtmcf — Watch mark
// canon:m3nb22 — A count is a disclosure
export const toldOtherwise: (
  following: Following,
  ctx: CallContext,
  change: { readonly from: InformationId; readonly to: InformationId | null },
) => boolean = toldOtherwiseImpl;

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
 *  joins it with that of `slice/standing-acts`. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standingBehind: (following: Following) => PauseReader = standingBehindImpl;

// ---- what members are told ----

/** What an item about something followed says: how many rows of a register were added, are gone or read otherwise; that
 *  its text reads otherwise, of a page of which no rows are read here; that its bytes differ and nobody could tell how; that the page is gone, which may be concealment; or how many policies a
 *  portal newly lists of which the reader sees no copy. The last two say how it was derived: by comparing two held
 *  versions, or by two looks a day apart. */
export type FollowChangedCode =
  "rows_changed" | "reads_otherwise" | "differs_untold" | "removed" | "newly_listed" | "by_comparison" | "by_two_looks";

/** What an item about a policy's published copy says: that it reads otherwise than before; that its bytes differ and
 *  nobody could tell how; or that it is gone. */
export type PolicyChangedCode =
  "policy_reads_otherwise" | "differs_untold" | "removed" | "by_comparison" | "by_two_looks";

/** What an item about a paused follow says: which of the two, and that the member behind it has left. */
export type FollowPausedCode = "follow" | "policy_watch" | "member_gone";

/** What an item about a register behind an account or a fee says: that a new copy is due, by a member's act. */
export type CopyDueCode = "copy_due" | "account" | "fee";

/** What an item about something not read says: that it is overdue; that its source does not answer or refuses; that it
 *  leads to an address the follow does not cover, which is stated; that it serves only an application's shell; that
 *  what it serves is held from use, or could not be taken in; that the team's own pacing holds it back; that the team's
 *  own browser or copy stopped at it each time, or sent nothing (`stopped_here`); or why it is not being read, where a
 *  member can end that. */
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
 *  as `portalEntries` of `slice/follow-readings` answers them, so that a copy limited to others tells nobody of itself.
 *  A portal's first reading raises one, of all it lists so; a register's first has nothing to compare and raises none.
 *  And one for each reading of a stated interest that found a change (`InterestSource` of `slice/follow-readings`),
 *  told to its project, with its counts: gone as `removed`, not found as `undetermined`.
 *
 *  It bears on the follow's project and is told to all who see it; one of no project is told to the member behind it
 *  alone. It offers `compareVersions` or `portalEntries` of `slice/follow-readings`, and for a standard's page the
 *  declaring of a norm. A difference in a dataset raises none, nor does a body's records changing, though either is
 *  written on the document (`FollowWrote` of `slice/follow-readings`); and none says what a change means. */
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
 *  confirmed removal, told to all who see the policy, for a member to review. It offers `compareCaptures` of
 *  `intake/interpretation`, the declaring of a new version, and `policyVersions`. */
// canon:ksnvxc — Each held policy's published copy is watched on a schedule, and a change is shown "Noticed" for a member to review
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
export const POLICY_CHANGED: ItemKind<PolicyChangedCode> = POLICY_CHANGEDImpl;

/** A follow or a policy's watch paused because the member behind it left: a To-do. A project's follow goes to its
 *  owners; a watch of a policy limited to projects, to the owners of each; any other to nobody yet. Whoever may take it
 *  over sees it. It leaves by `takeOverFollow`, for a follow by `stopFollow` too, or by itself once it is read
 *  again. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const FOLLOW_PAUSED: ItemKind<FollowPausedCode> = FOLLOW_PAUSEDImpl;

/** A new copy is due of an address behind an account or a fee: a Status item for each such follow whose turn has come,
 *  told to the member behind it alone. It offers `captureAddress` of `intake/gathering`, `giveReading` of
 *  `slice/follow-readings`, and `setFollowEnd`. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const COPY_DUE: ItemKind<CopyDueCode> = COPY_DUEImpl;

/** Something followed is not being read: a Status item for each follow or policy's watch that is overdue by more than
 *  one whole cadence; whose last reading reached nothing it could read, at any address (`ReadingsTold.failing` of
 *  `slice/follow-readings`, so not for an answer that it is gone), was held back, or was stopped by the team's own
 *  browser or copy; or that is not read for a reason a member can end. It offers `readFollowNow` and `followLooks` of
 *  `slice/follow-readings`, for a follow that leads elsewhere `followSubject`, by which a member follows the address it
 *  leads to, and where the browser of the member behind it was never read `takeOverFollow`. None is raised while
 *  fetching is paused, nor beside `FOLLOW_PAUSED`, `COPY_DUE` or, for a caller asked whether to keep it, `KEEP_OR_STOP`
 *  of `slice/watches`. */
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export const FOLLOW_UNREAD: ItemKind<FollowUnreadCode> = FOLLOW_UNREADImpl;

/** The kinds of item following puts before members, for the composition root to bind to the catalog. Each is seen only
 *  by who may see the follow or policy, and the documents, that it is about, and names no other follow of the same
 *  thing. */
// canon:m3nb22 — A count is a disclosure
export const FOLLOWING_ITEMS: readonly [
  typeof FOLLOW_CHANGED,
  typeof POLICY_CHANGED,
  typeof FOLLOW_PAUSED,
  typeof COPY_DUE,
  typeof FOLLOW_UNREAD,
] = FOLLOWING_ITEMSImpl;
