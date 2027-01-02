// The contract of `slice/aspirations`: what the team is trying to achieve. Aspirations and goals are declared here by
// members, with which project's objective serves which goal; what pursuing an aspiration left is kept; and what work
// serves one now is answered, for the order of work alone.
//
// Nothing here is evidence, and nothing here moves a grade, a strength, a leg or a conclusion. An aspiration sets which
// work goes first, and never what is recorded, kept or shown: no read, here or elsewhere, is narrowed or reordered for
// one, but a member's own list by their own, and no answer says that something cuts against a goal. An objective, its
// condition, its progress and its gaps are `slice/projects`', and what the system noticed, with every decision on it,
// `slice/understanding`'s. It lives in the meaning scope.
//
// The team's aspirations, each member's own and every goal are seen by every member. What is a project's thinking, an
// aspiration of its own, a departure from the team's, a dead end it met, what it adopted, is seen only by a call that
// may read that project's thinking, whether the project is hidden or not. That its objective serves a goal is seen by
// whoever may learn of the project. To any other call each answers exactly as what does not exist, and is in no list
// and no count. Whether the caller has joined a project, may read its thinking or may learn of it are three questions,
// each asked anew at every reading, and none answered by another.
//
// Rule: two acts that meet. An act judges all it rests on, and in the transaction that writes, which waits for nothing,
// judges again what is held here and the caller's place in a project. So the second of two acts that meet is refused by
// what the first left: words revised, an aspiration retired, a goal closed, a link made or a project left meanwhile.
//
// Rule: what a refusal tells. What has an id is in the refusal's items, and anything else, such as an act or a
// progression, is told as a fact (`RefusalFact` of `kernel/ops`). What a package beneath told of its refusal is passed
// on whole. Nothing in either tells of a thing hidden from the caller.
//
// The bounds of a page and of a text are `UNDERSTANDING_PAGE_MAX` and `TEXT_MAX` of `slice/understanding`.

import type { AsData } from "@civicsmith/intake-file-safety";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CustodyReader,
  JoinedReader,
  NotAnAdministrator,
  NotAParticipant,
  NotASession,
  NotJoined,
  PositionCode,
  PositionReader,
  ProjectAbsent,
  ProjectFence,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Serves } from "@civicsmith/slice-bias";
import type { Inquiries, PersonUnacknowledged } from "@civicsmith/slice-inquiry";
import type {
  DemandKindReader,
  DemandKindUnlisted,
  Moved,
  NothingThere,
  NoticedKey,
  PositionMalformed,
  Reason,
  SourceTaken,
  TextMalformed,
  Understanding,
  UnderstandingPage,
  Wording,
  Written,
} from "@civicsmith/slice-understanding";
import type { Calendar, ProgressionKey } from "@civicsmith/substrate-calendar";
import type { Entities, EntityId } from "@civicsmith/substrate-entities";
import { AIMS_MAX as AIMS_MAXImpl } from "./src/aspirations.ts";
import {
  ASPIRATION_ID as ASPIRATION_IDImpl,
  ASPIRATIONS_PACKAGE as ASPIRATIONS_PACKAGEImpl,
  aspirations as aspirationsImpl,
  aspirationWords as aspirationWordsImpl,
  closeGoal as closeGoalImpl,
  contacts as contactsImpl,
  declareAspiration as declareAspirationImpl,
  declareGoal as declareGoalImpl,
  departFromAspiration as departFromAspirationImpl,
  expungeFromAspirations as expungeFromAspirationsImpl,
  GOAL_ID as GOAL_IDImpl,
  goals as goalsImpl,
  judgeContact as judgeContactImpl,
  linkObjective as linkObjectiveImpl,
  pursuit as pursuitImpl,
  readAspiration as readAspirationImpl,
  readGoal as readGoalImpl,
  recordDeadEnd as recordDeadEndImpl,
  retireAspiration as retireAspirationImpl,
  reviseAspiration as reviseAspirationImpl,
  reviseGoal as reviseGoalImpl,
} from "./src/declare.ts";
import { goalOf as goalOfImpl } from "./src/goals.ts";
import { registerPursuitSource as registerPursuitSourceImpl } from "./src/pursuit.ts";
import {
  ASPIRATIONS_READINGS as ASPIRATIONS_READINGSImpl,
  aspirationsRebuild as aspirationsRebuildImpl,
} from "./src/readings.ts";
import {
  registerOpenGaps as registerOpenGapsImpl,
  servesMine as servesMineImpl,
  workServes as workServesImpl,
} from "./src/serves.ts";
import { startAspirations as startAspirationsImpl } from "./src/start.ts";
import {
  aspirationsChangedAfter as aspirationsChangedAfterImpl,
  aspirationsExpungedUnderHold as aspirationsExpungedUnderHoldImpl,
} from "./src/words.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its two id kinds and
 *  its dependencies. Everything here is rows and no bundle, only ever added to. A purge of a project clears what was
 *  declared in it. */
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export const ASPIRATIONS_PACKAGE: PackageDeclaration<MeaningScope> = ASPIRATIONS_PACKAGEImpl;

/** What this package's rows name, for an export. Aspirations, departures, judgments of contacts, goals, what serves
 *  them and dead ends go with a copy of either kind, a project's marked with it. The feeds and how far the consumer has
 *  read never leave. None is a source's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ASPIRATIONS_READINGS: OwnerReadings = ASPIRATIONS_READINGSImpl;
/** An aspiration's id kind: prefix `ASP`, opaque, registered with the record as a kind of row. */
// canon:dcw5xt — An id carries no count and is never issued again
export const ASPIRATION_ID: IdKind<"ASP"> = ASPIRATION_IDImpl;
/** An aspiration's id. */
export type AspirationId = Id<"ASP">;
/** A goal's id kind: prefix `GOAL`, opaque, registered with the record as a kind of row. */
// canon:dcw5xt — An id carries no count and is never issued again
export const GOAL_ID: IdKind<"GOAL"> = GOAL_IDImpl;
/** A goal's id. */
export type GoalId = Id<"GOAL">;

/** The handle, given by the composition root to the packages that depend on this one. */
export type Aspiring = Branded<object, "Aspiring">;

/** What this package is given at startup: its store handle; its holds on ops, the record and the scheduler; the handles
 *  of the packages it reads; authority's readers, by which it is told who may declare for the team and in which
 *  projects a member's own aspirations count; the kinds of lawful demand; the clock and the randomness; and the
 *  scheduler's own context, admitted by the composition root once the whole Durable Object is started, under which
 *  `workServes` reads what a question is about, and nothing is shown. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type AspirationsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly understanding: Understanding;
  readonly inquiries: Inquiries;
  readonly entities: Entities;
  readonly calendar: Calendar;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly fence: ProjectFence;
  readonly custody: CustodyReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
  readonly whole: () => CallContext;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers with the record the resolvers of its two kinds of row; registers its
 *  consumer; provides every op below; and returns the handle, or refuses. Called once by the composition root, at
 *  startup, which then gives `workServes` to each package that orders work. Every op that looks admits a member's
 *  session and the assistant. Every authored op admits a session of a member who holds contribute, but for those on a
 *  member's own aspirations, which any member's session may call. None admits a caller with no credential.
 *
 *  **`aspirations-orphans`,** its consumer, removes what members said of a contact with an aspiration of a project
 *  since purged, and a dead end met on it in another project, of which nobody is answered anything from the purge on,
 *  and takes that aspiration off the goals under it. While a project's aspiration has a contact judged, a goal under it
 *  or such a dead end, it looks once a day; otherwise it wants no wake, having nothing to do. It takes a bounded batch
 *  a firing, the oldest first, and does its work before it marks it done. It asks no outside host and no AI, so it
 *  costs a team no more than the reading of its own rows. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:aqe6nw — What a consumer costs a team
export const startAspirations: (
  start: AspirationsStart,
) => Outcome<
  Aspiring,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startAspirationsImpl;

/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: both feeds
 *  below go on past the last position given. The composition root registers it with the package that puts a copy back.
 */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const aspirationsRebuild: (aspiring: Aspiring) => OwnerRebuild = aspirationsRebuildImpl;

/** What a refusal of a member's own act begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing;

// ---- aspirations ----

/** Whose an aspiration is: the team's; a project's; or one member's own. */
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
export type AspirationScope =
  | { readonly of: "team" }
  | { readonly of: "project"; readonly project: Id<string> }
  | { readonly of: "member"; readonly member: Actor };
/** Where an aspiration stands. It moves once, and is never finished. */
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
// canon:p2w4va — Aspiration
export type AspirationState = "held" | "retired";
/** An aspiration: whose it is; what it says; the persons, bodies, places and other entries, and the progressions, it
 *  directs work at; where it stands; who declared it and when; when it last changed; and, once retired, what it taught,
 *  by whom and when. It has no progress, no rank and no end date. A project's is seen by whoever may read the project's
 *  thinking; the team's and each member's own by every member. */
// canon:p2w4va — Aspiration
// canon:9f1kdg — There is no arbiter and no precedence among aspirations
// canon:20q875 — A member's aspiration is not a declared bias
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
export type Aspiration = {
  readonly aspiration: AspirationId;
  readonly scope: AspirationScope;
  readonly statement: Written;
  readonly entities: readonly EntityId[];
  readonly progressions: readonly ProgressionKey[];
  readonly state: AspirationState;
  readonly by: Actor;
  readonly at: Instant;
  readonly changedAt: Instant;
  readonly retired: { readonly taught: Written; readonly by: Actor; readonly at: Instant } | null;
};
/** No aspiration has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type AspirationUnknown = "aspiration_unknown";
/** The aspiration was retired. */
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
export type AspirationRetired = "aspiration_retired";
/** The aspiration is another member's own. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
export type NotYourAspiration = "not_your_aspiration";
/** An entry or a progression named is not held; the items name each entry, and a fact each `progression`. */
export type AimUnknown = "aim_unknown";
/** The most entries, and the most progressions, one aspiration names. */
export const AIMS_MAX: 50 = AIMS_MAXImpl;
/** More are named than `AIMS_MAX`; facts give which of the two (`field`), the `size` and the `bound`. */
export type AimsOver = "aims_over";

/** Why a member may not declare, revise or retire an aspiration: the team's is an administrator's; a project's, a
 *  contributing member's who has joined it; a member's own, theirs alone. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export type NotTheirsToDeclare = NotAnAdministrator | CapabilityMissing | PositionCode | NotYourAspiration;

/** Takes whose it is, what it says, the entries and progressions it directs work at, and the persons in no public
 *  role the member means to name; and declares it. A member declares
 *  their own for themself alone, and every other member can read it. It sets which work goes first, and never what is
 *  recorded, kept or shown. Rung: reversible. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
// canon:vzyb13 — Aspirations set priority and never filter evidence
export const declareAspiration: Op<
  {
    readonly scope:
      | { readonly of: "team" }
      | { readonly of: "project"; readonly project: string }
      | { readonly of: "me" };
    readonly statement: Wording;
    readonly entities: readonly string[];
    readonly progressions: readonly string[];
    readonly acknowledged: readonly string[];
  },
  { readonly aspiration: Aspiration },
  ArgumentsMalformed | NotASession | NotTheirsToDeclare | AimUnknown | AimsOver | PersonUnacknowledged | TextMalformed,
  "authored"
> = declareAspirationImpl;
/** Takes an aspiration, what it says and directs work at now, why, the persons they mean to name, and the act that wrote
 *  the words they read, or `null` where they read that its words were expunged; and revises it, the earlier ones staying
 *  in the pursuit record. Rung: reversible. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export const reviseAspiration: Op<
  {
    readonly aspiration: string;
    readonly statement: Wording;
    readonly entities: readonly string[];
    readonly progressions: readonly string[];
    readonly reason: Reason;
    readonly acknowledged: readonly string[];
    readonly was: string | null;
  },
  { readonly aspiration: Aspiration },
  | ArgumentsMalformed
  | NotASession
  | NotTheirsToDeclare
  | AspirationUnknown
  | AspirationRetired
  | Moved
  | AimUnknown
  | AimsOver
  | PersonUnacknowledged
  | TextMalformed,
  "authored"
> = reviseAspirationImpl;
/** Takes an aspiration and what pursuing it taught, and retires it for good. It and its pursuit record stay readable,
 *  and its goals stay as they are; no goal is declared under it any more, and a dead end is still recorded on it. Rung:
 *  terminal. */
// canon:3dvba9 — Retiring an aspiration states what it taught; a dead end carries the member's note
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export const retireAspiration: Op<
  { readonly aspiration: string; readonly taught: Wording },
  { readonly aspiration: Aspiration },
  ArgumentsMalformed | NotASession | NotTheirsToDeclare | AspirationUnknown | AspirationRetired | TextMalformed,
  "authored"
> = retireAspirationImpl;

/** A project's departure from an aspiration of the team's: which; why; by whom and when. It is a statement about the
 *  project's work, shown wherever its aspirations are, and to nobody else. */
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
export type Departure = {
  readonly aspiration: Aspiration;
  readonly why: Written;
  readonly by: Actor;
  readonly at: Instant;
};
/** The aspiration is not the team's, so no project holds it unasked. */
export type NotTheTeams = "not_the_teams";
/** The project already departs from it, or, for its return, does not. */
export type DepartureUnchanged = "departure_unchanged";
/** Takes a project the member has joined, an aspiration of the team's that is held, whether the project departs from it
 *  or holds it again, and why; and records it. A departure is told only to whoever may read the project's thinking.
 *  Rung: reasoned. */
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
export const departFromAspiration: Op<
  { readonly project: string; readonly aspiration: string; readonly departs: boolean; readonly reason: Reason },
  { readonly departs: boolean },
  ActRefused | PositionCode | AspirationUnknown | AspirationRetired | NotTheTeams | DepartureUnchanged | TextMalformed,
  "authored"
> = departFromAspirationImpl;

/** Takes a project whose thinking the call may read, or `null`, whether those retired are asked for too, a position (or
 *  `null`) and a limit, and answers what is in force: the team's, less what the project departs from; the project's
 *  own; and the caller's own; with the project's departures. With `members`, those of every member are answered too.
 *  They come in the order declared, which says nothing of precedence: none overrides another. */
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
// canon:9f1kdg — There is no arbiter and no precedence among aspirations
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
export const aspirations: Op<
  {
    readonly project: string | null;
    readonly members: boolean;
    readonly retired: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  UnderstandingPage<Aspiration> & { readonly departures: readonly Departure[] },
  ArgumentsMalformed | ProjectAbsent | NotAParticipant | NotJoined | PositionMalformed,
  "look"
> = aspirationsImpl;

/** Takes an aspiration, held or retired, and answers it. What it said before is in its pursuit record. */
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export const readAspiration: Op<
  { readonly aspiration: string },
  { readonly aspiration: Aspiration },
  ArgumentsMalformed | AspirationUnknown,
  "look"
> = readAspirationImpl;

/** Two aspirations in force that meet: which; what they share, that is, the entries and the progressions both direct
 *  work at, and the projects, of those the call may see, in which they put different questions first, a member's own
 *  counting where that member has joined; and each member's judgment, where one gave any that the call may see, of
 *  whether the two contradict. Meeting is all the system says. */
// canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
// canon:9f1kdg — There is no arbiter and no precedence among aspirations
export type Contact = {
  readonly a: Aspiration;
  readonly b: Aspiration;
  readonly entities: readonly EntityId[];
  readonly progressions: readonly ProgressionKey[];
  readonly orderedDifferently: readonly Id<string>[];
  readonly judged: readonly {
    readonly contradict: boolean;
    readonly by: Actor;
    readonly at: Instant;
    readonly why: Written | null;
  }[];
};
/** Takes an aspiration or `null` for any, a position (or `null`) and a limit, and answers the pairs that meet and
 *  that the call may see both of. */
// canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
export const contacts: Op<
  { readonly aspiration: string | null; readonly after: string | null; readonly limit: number },
  UnderstandingPage<Contact>,
  ArgumentsMalformed | AspirationUnknown | PositionMalformed,
  "look"
> = contactsImpl;
/** The two do not meet, or not any more. */
export type NoContact = "no_contact";
/** Takes two aspirations that meet, in either order, whether they contradict, or `null` to take the member's own
 *  judgment back, and why, or `null`; and records it as theirs, beside any other member's. It changes neither. Of
 *  two that share no entry and no progression, it is done in each project the call may see in which they put different
 *  questions first, and is part of its thinking: to whoever may not read that, it is not there, and what was judged
 *  before stands. Rung: reversible. */
// canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
// canon:yhmvfc — A contradiction between aspirations is a different construct, and its rule is never carried over to claims
export const judgeContact: Op<
  { readonly a: string; readonly b: string; readonly contradict: boolean | null; readonly why: Reason | null },
  { readonly contact: Contact },
  ActRefused | AspirationUnknown | NoContact | TextMalformed,
  "authored"
> = judgeContactImpl;

// ---- goals ----

/** Where a goal stands. It moves once. */
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
// canon:2ymgp9 — Goal
export type GoalState = "open" | "closed";
/** A goal: what it says; what bounds it, in the member's words, by which it will be known to be over; the aspiration
 *  it is pursued under, or `null` for none and for one the call may not see alike; the projects whose objectives a
 *  member said it breaks into, of those the call may learn of, with who said so, when and why; who declared it and
 *  when; when its own words last changed or it was closed; and, once closed, why, by whom and when. An objective
 *  linked or taken off moves no date of the goal's and has its own, so that one of a hidden project leaves every
 *  answer to an outsider as it was. It has no progress of its own: its objectives do. Every member sees every goal. */
// canon:m3nb22 — A count is a disclosure
// canon:2ymgp9 — Goal
// canon:rzh4br — A member declares a goal
// canon:aq8yn5 — Breaking a goal into objectives is a member's claim, authored and dated
export type Goal = {
  readonly goal: GoalId;
  readonly statement: Written;
  readonly bounds: Written;
  readonly under: AspirationId | null;
  readonly objectives: readonly {
    readonly project: Id<string>;
    readonly by: Actor;
    readonly at: Instant;
    readonly why: Written | null;
  }[];
  readonly state: GoalState;
  readonly by: Actor;
  readonly at: Instant;
  readonly changedAt: Instant;
  readonly closed: { readonly why: Written; readonly by: Actor; readonly at: Instant } | null;
};
/** No goal has the id. */
export type GoalUnknown = "goal_unknown";
/** The goal was closed. */
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
export type GoalClosed = "goal_closed";
/** Takes what the goal is, what bounds it, the aspiration it is pursued under, or `null`, and the persons in no
 *  public role the member means to name; and declares it, for every member to see. Rung: reversible. */
// canon:rzh4br — A member declares a goal
// canon:jhz2m3 — Aspirations, goals and objectives are three different things, never conflated
export const declareGoal: Op<
  {
    readonly statement: Wording;
    readonly bounds: Wording;
    readonly under: string | null;
    readonly acknowledged: readonly string[];
  },
  { readonly goal: Goal },
  ActRefused | AspirationUnknown | AspirationRetired | PersonUnacknowledged | TextMalformed,
  "authored"
> = declareGoalImpl;
/** Takes a goal, what it is and what bounds it now, why, the persons they mean to name, and the act that wrote the
 *  statement they read, or `null` where they read that its words were expunged; and revises it, the earlier words
 *  staying in the record (`aspirationWords`). Any contributing member may. Rung: reversible. */
export const reviseGoal: Op<
  {
    readonly goal: string;
    readonly statement: Wording;
    readonly bounds: Wording;
    readonly reason: Reason;
    readonly acknowledged: readonly string[];
    readonly was: string | null;
  },
  { readonly goal: Goal },
  ActRefused | GoalUnknown | GoalClosed | Moved | PersonUnacknowledged | TextMalformed,
  "authored"
> = reviseGoalImpl;
/** The project's objective already serves the goal, or, to take it off, does not. */
export type LinkUnchanged = "link_unchanged";
/** Takes an open goal, a project the member has joined, whether its objective serves the goal or no longer does, and
 *  why, or `null`; and records it as their claim, with the date. A project that is hidden is named on the goal only
 *  to those who may learn of it. Rung: reversible. */
// canon:aq8yn5 — Breaking a goal into objectives is a member's claim, authored and dated
export const linkObjective: Op<
  { readonly goal: string; readonly project: string; readonly serves: boolean; readonly why: Reason | null },
  { readonly goal: Goal },
  ActRefused | PositionCode | GoalUnknown | GoalClosed | LinkUnchanged | TextMalformed,
  "authored"
> = linkObjectiveImpl;
/** Takes a goal and why, and closes it for good. It stays readable, with its objectives. Any contributing member may.
 *  Rung: terminal. */
// canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
export const closeGoal: Op<
  { readonly goal: string; readonly reason: Reason },
  { readonly goal: Goal },
  ActRefused | GoalUnknown | GoalClosed | TextMalformed,
  "authored"
> = closeGoalImpl;
/** Takes a goal, open or closed, and answers it. What it said before is in `aspirationWords`. */
// canon:2ymgp9 — Goal
export const readGoal: Op<
  { readonly goal: string },
  { readonly goal: Goal },
  ArgumentsMalformed | GoalUnknown,
  "look"
> = readGoalImpl;
/** Takes an aspiration they are pursued under or `null` for any, a state or `null` for either, a position (or `null`)
 *  and a limit, and answers the goals, newest first. */
export const goals: Op<
  {
    readonly under: string | null;
    readonly state: GoalState | null;
    readonly after: string | null;
    readonly limit: number;
  },
  UnderstandingPage<Goal>,
  ArgumentsMalformed | AspirationUnknown | PositionMalformed,
  "look"
> = goalsImpl;

// ---- what pursuing an aspiration left ----

/** Takes an aspiration, held or retired, the project it was pursued in, or `null`, which for a project's own aspiration
 *  is that project, and what was tried and why it went
 *  nowhere; and keeps it as a dead end, dated and by name, never to be removed but by expunging. One met in a project
 *  is seen by those who may read its thinking. A dead end of a member's own aspiration is that member's to record,
 *  whether or not they hold contribute. Rung: reversible. */
// canon:3dvba9 — Retiring an aspiration states what it taught; a dead end carries the member's note
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
export const recordDeadEnd: Op<
  { readonly aspiration: string; readonly project: string | null; readonly note: Wording },
  { readonly entry: PursuitEntry },
  ActRefused | PositionCode | AspirationUnknown | NotYourAspiration | TextMalformed,
  "authored"
> = recordDeadEndImpl;
/** One thing an aspiration's pursuit left: what; when; by whom, `null` for the system; in which project, `null` for
 *  one done outside any and never for one that is withheld; and the words or the thing it is about. The first kinds
 *  are this package's; the rest are told by the packages that keep them (`registerPursuitSource`). */
// canon:z0917b — Pursuit record
export type PursuitEntry = {
  readonly at: Instant;
  readonly by: Actor | null;
  readonly project: Id<string> | null;
} & (
  | { readonly what: "declared" | "revised" | "retired"; readonly said: Written; readonly why: Written | null }
  | { readonly what: "dead_end"; readonly note: Written }
  | { readonly what: "goal_opened" | "goal_closed"; readonly goal: GoalId }
  | { readonly what: "objective_linked" | "objective_unlinked"; readonly goal: GoalId }
  | { readonly what: "finding_adopted" | "finding_deferred" | "finding_set_aside"; readonly finding: NoticedKey }
  | { readonly what: "request_made" | "measured"; readonly of: Id<string>; readonly source: string }
);
/** Takes an aspiration, a position (or `null`) and a limit, and answers what its pursuit left, newest first, and which
 *  of the packages that tell of it could not be read. What was adopted, deferred, set aside, requested or measured is
 *  in it where the project's objective serves a goal under the aspiration, or has served one: decisions as
 *  `decisionsBy` of `slice/understanding` gives them, requests and measurements as their packages do. It gives no
 *  figure of how far anything has come.
 *
 *  An entry is given whole or left out whole, unsaid. What a project adopted, deferred or set aside, and a dead end it
 *  met, is given only to those who may read that project's thinking, whether it is hidden or not; that its objective
 *  was linked or taken off, to those who may learn of it. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:m3nb22 — A count is a disclosure
// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
// canon:z0917b — Pursuit record
export const pursuit: Op<
  { readonly aspiration: string; readonly after: string | null; readonly limit: number },
  UnderstandingPage<PursuitEntry> & { readonly unread: readonly string[] },
  ArgumentsMalformed | AspirationUnknown | PositionMalformed,
  "look"
> = pursuitImpl;
/** Answers what a package keeps of the pursuit of an aspiration: requests made or measurements taken, by projects whose
 *  objectives serve its goals, or have served one, under the call's own sight, newest first; or `null` where it cannot
 *  be read. Those of one instant are never parted: the last of them come too, though they pass the limit, so that
 *  whoever reads on before the last instant given misses none. */
// canon:z0917b — Pursuit record
export type PursuitSource = (
  ctx: CallContext,
  asked: {
    readonly aspiration: AspirationId;
    readonly projects: readonly Id<string>[];
    readonly before: Instant | null;
    readonly limit: number;
  },
) => Promise<readonly Extract<PursuitEntry, { readonly what: "request_made" | "measured" }>[] | null>;
/** Takes the handle, a name and a source, and registers it: `slice/action` for the requests, `slice/projects` for the
 *  measurements. Until one is, its entries are absent, and `pursuit` names it nowhere. */
// canon:z0917b — Pursuit record
export const registerPursuitSource: (
  aspiring: Aspiring,
  name: string,
  source: PursuitSource,
) => Outcome<true, SourceTaken> = registerPursuitSourceImpl;

// ---- what work serves ----

/** Answers whether work on a question, a document or anything else serves an open gap of a project's objective: of the
 *  project named, or, for `null`, of any. An act or a follow named by its own id is over nothing it can judge, and
 *  serves a gap only where the project named has one open that it was made for. */
export type OpenGapReader = (over: Id<string>, project: Id<string> | null) => boolean;
/** A reader of open gaps is already registered. */
export type OpenGapsRegistered = "open_gaps_registered";
/** Takes the handle and the reader the package that keeps objectives offers (`slice/projects`), and registers it;
 *  there is one. Until it is, no work serves a gap. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const registerOpenGaps: (aspiring: Aspiring, reader: OpenGapReader) => Outcome<true, OpenGapsRegistered> =
  registerOpenGapsImpl;
/** Takes the handle, what work is over and the project it is for, or `null` where the asker names none, and returns
 *  what it serves now: an open gap first; else an aspiration in force, where the work is over an entry it names, a
 *  question about one, or a document placed in a progression it names; else neither. With a project, the gaps are that
 *  project's, and the aspirations the team's, less those it departed from, and its own. With `null`, they are the
 *  team's and any project's, of those that draw on it where the work is over a question. Which one is not said, since
 *  none ranks above another; a member's own never counts.
 *
 *  The composition root gives it, in each one's own shape, to every package that asks for an order of work: over a
 *  question to inquiry and steps, over a document to acquisition, over a watch's or a request's document to
 *  `slice/standing-acts` and over the body, standard, entity or policy followed to `slice/follow-readings`, for each as
 *  well as over the act itself, the stronger answer standing, and as asked to bias and `slice/standing`. It waits for
 *  nothing. Internal: it applies no sight, orders work alone, and is told to nobody. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:vzyb13 — Aspirations set priority and never filter evidence
// canon:9f1kdg — There is no arbiter and no precedence among aspirations
export const workServes: (aspiring: Aspiring, over: Id<string>, project: Id<string> | null) => Serves = workServesImpl;
/** Takes the handle, the call's context and ids, and returns those over which work serves the caller's own
 *  aspirations, for whoever orders that member's own list. It moves things up and leaves nothing out. */
// canon:vzyb13 — Aspirations set priority and never filter evidence
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
export const servesMine: (
  aspiring: Aspiring,
  ctx: CallContext,
  over: readonly Id<string>[],
) => ReadonlySet<Id<string>> = servesMineImpl;

// ---- every text kept, and removing what may not be held ----

/** One text a member wrote here: on what kind of act; which of its texts; the words, with the act that wrote them; by
 *  whom and when; and whether it still stands, or was replaced or taken back since. */
export type AspirationWordsKept = {
  readonly on: "aspiration" | "departure" | "contact" | "dead_end" | "goal" | "objective_link";
  readonly text: "statement" | "bounds" | "why" | "taught" | "note";
  readonly written: Written;
  readonly by: Actor;
  readonly at: Instant;
  readonly stands: boolean;
};
/** No aspiration or goal has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ThingUnknown = "thing_unknown";

/** Takes the id of an aspiration or a goal, a position (or `null`) and a limit, and answers every text members wrote on
 *  it here, the replaced and the taken back among them, newest first: on an aspiration, its own, the departures from
 *  it, the judgments of its contacts and its dead ends; on a goal, its own and its links. By it whoever finds words
 *  that may not be held names the act to expunge. A text is given only where the call would see the act it belongs to,
 *  and is left out unsaid otherwise. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const aspirationWords: Op<
  { readonly of: string; readonly after: string | null; readonly limit: number },
  UnderstandingPage<AspirationWordsKept>,
  ArgumentsMalformed | ThingUnknown | PositionMalformed,
  "look"
> = aspirationWordsImpl;

/** Takes the acts whose words are to go, the ground and why; and removes those words for good wherever they show,
 *  leaving that the act was done, by whom and when, and a tombstone. An aspiration or a goal whose present words went
 *  has none until it is revised. What a litigation hold does to the confidential ground `slice/litigation-holds` says
 *  ("what is covered, and what is locked"); the other three go on. It is asked of the project, where all that is named
 *  was done for one project, and otherwise of any in the team. It asks
 *  for the password. The reason is kept where nothing can cut it later, so one that begins with a web address is
 *  `text_malformed`. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const expungeFromAspirations: Op<
  { readonly acts: readonly string[]; readonly ground: AsData<ExpungeGround>; readonly reason: string },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown | TextMalformed,
  "authored"
> = expungeFromAspirationsImpl;

// ---- for the packages above ----

/** Takes the handle, the call's context and an id from outside, and returns the goal, or refuses. */
export const goalOf: (aspiring: Aspiring, ctx: CallContext, id: unknown) => Outcome<Goal, GoalUnknown> = goalOfImpl;

/** A position in the feeds below. Positions only increase. */
export type AspirationPosition = Branded<number, "AspirationPosition">;

/** Something that a member did here on an aspiration or a goal: what, a departure and a dead end among the changes of
 *  an aspiration and a link among those of a goal; by whom; when; the project it was done in, hidden or not, or `null`;
 *  and which aspiration or goal, the first of the two for a contact. */
export type AspirationChanged = {
  readonly position: AspirationPosition;
  readonly did: "aspiration_changed" | "contact_judged" | "goal_changed";
  readonly by: Actor;
  readonly at: Instant;
  readonly project: Id<string> | null;
  readonly of: AspirationId | GoalId;
};

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what members did since,
 *  in order: for whoever counts the weeks in which a project's members worked. Internal: it applies no sight, and names
 *  hidden projects. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const aspirationsChangedAfter: (
  aspiring: Aspiring,
  after: AspirationPosition | null,
  limit: number,
) => { readonly changes: readonly AspirationChanged[]; readonly next: AspirationPosition | null } =
  aspirationsChangedAfterImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings here that
 *  went on while a litigation hold stood, or could not be asked, in order, for the package that keeps the holds, which
 *  tells the hold's placer and the administrators. `over` is what the hold was asked of, by which its placers are
 *  found: the project for which all that went was done, or `null` for any hold in the team. Internal: it applies no
 *  sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const aspirationsExpungedUnderHold: (
  aspiring: Aspiring,
  after: AspirationPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: AspirationPosition;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: AspirationPosition | null;
} = aspirationsExpungedUnderHoldImpl;
