// The contract of `ui/feed`: each member's one feed, and the task inbox. Every package raises its own items through
// `kernel/notice`; here they are read together, put under the questions and projects they bear on, ordered, and shown
// less whatever the member has quieted or a project set aside. The inbox holds what the system routes to somebody: a
// document whose issuer nobody has determined, and a check a project's owner asked for. And it is the member's route of
// `kernel/work`: the work that a member asks for is kept here, and stands in the list of whoever has it until they mark
// it done: that member, or a member of the project it concerns who took it.
//
// It runs beside the record and not in the browser, for it keeps what members did with items. The queue's screen is a
// screen package's. Only the composition root starts it, and imports what runs; a package of screens imports the types of
// its ops, as it does those of any package whose ops it asks.

import type {
  ActiveMemberReader,
  AdministratorBallotsReader,
  Capability,
  CapabilityMissing,
  ContributeReader,
  CustodyReader,
  Decline,
  Grant,
  HiddenReader,
  InvitationsWaitingReader,
  JoinedReader,
  LastJoinedReader,
  NotAnOwner,
  NotASession,
  NotJoined,
  OwnerAdditionBallotsReader,
  OwnerlessProjectsReader,
  OwnerRemovalBallotsReader,
  PositionReader,
  ProjectReader,
  RequestsAnsweredReader,
  RequestsWaitingReader,
  UnconfirmedExpertiseReader,
} from "@civicsmith/kernel-authority";
import type { ArgumentsMalformed, PendingKeysReader } from "@civicsmith/kernel-credentials";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { DemandKindUnlisted } from "@civicsmith/kernel-members";
import type {
  Addressed,
  ClassNotSetAside,
  ClassReading,
  GeneralResolve,
  ItemBasis,
  ItemCase,
  ItemClass,
  ItemDeadline,
  ItemHold,
  ItemId,
  ItemKind,
  ItemKindName,
  ItemReader,
  ItemRef,
  ItemSubject,
  ItemsFailure,
  ItemWords,
  KindNotSetAside,
  NoProjectHome,
  ToldToOneMember,
} from "@civicsmith/kernel-notice";
import type {
  DryRunMismatch,
  ForeignCode,
  ItemOutcome,
  Op,
  OpDescription,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { DespiteHold } from "@civicsmith/kernel-passages";
import type { Provenance } from "@civicsmith/kernel-provenance";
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
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Route, WorkRequest } from "@civicsmith/kernel-work";
import { TEXT_MAX as FEED_TEXT_MAXImpl } from "./src/aside.ts";
import {
  askedExpungedUnderHold as askedExpungedUnderHoldImpl,
  askerOf as askerOfImpl,
  memberRoute as memberRouteImpl,
} from "./src/asked.ts";
import {
  askedOfThing as askedOfThingImpl,
  askForCheck as askForCheckImpl,
  checksOf as checksOfImpl,
  endMute as endMuteImpl,
  endSnooze as endSnoozeImpl,
  expungeAskedWords as expungeAskedWordsImpl,
  FEED_PACKAGE as FEED_PACKAGEImpl,
  forwardAsked as forwardAskedImpl,
  forwardTask as forwardTaskImpl,
  letGoAsked as letGoAskedImpl,
  lookedAtCase as lookedAtCaseImpl,
  markItemsDone as markItemsDoneImpl,
  muteItem as muteItemImpl,
  muteKinds as muteKindsImpl,
  openItems as openItemsImpl,
  putTaskAside as putTaskAsideImpl,
  readFeed as readFeedImpl,
  readTask as readTaskImpl,
  recentlyResolved as recentlyResolvedImpl,
  recordCheck as recordCheckImpl,
  setItemsAside as setItemsAsideImpl,
  snoozeCase as snoozeCaseImpl,
  startAssistantOn as startAssistantOnImpl,
  takeAsked as takeAskedImpl,
  takeBackDone as takeBackDoneImpl,
  takeBackSettingAside as takeBackSettingAsideImpl,
  takeCheck as takeCheckImpl,
  whatIAnswered as whatIAnsweredImpl,
  whatIQuieted as whatIQuietedImpl,
} from "./src/declare.ts";
import { FEED_ITEMS as FEED_ITEMSImpl } from "./src/items.ts";
import { FEED_READINGS as FEED_READINGSImpl } from "./src/readings.ts";
import { PAGE_MAX as FEED_PAGE_MAXImpl, RESOLVED as RESOLVED_WITHINImpl } from "./src/reads.ts";
import { startFeed as startFeedImpl } from "./src/start.ts";

// ---- binding ----

/** What the feed declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. A mute,
 *  a snooze and what a member last looked at are that member's alone: they are never exported, and nobody else reads
 *  them. A project's settings aside, to-dos marked done, tasks, checks and work asked for are exported, a project's own marked with it.
 *  A purge of a project, a question or a document clears what names it. No table here is read from the published record. */
// canon:yzrmck — The task inbox is held in the working record only, and never crosses into publication
export const FEED_PACKAGE: PackageDeclaration<MeaningScope> = FEED_PACKAGEImpl;
/** What the rows of the feed name, for an export. */
export const FEED_READINGS: OwnerReadings = FEED_READINGSImpl;

/** The feed's handle. */
export type Feed = Branded<object, "Feed">;

/** Begins to wait a time, in milliseconds: how long the feed waits for the producers. `over` settles once it has passed;
 *  the feed calls `stop` when it waits no more, and nothing of the wait may outlast that. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type Patience = (milliseconds: number) => { readonly over: Promise<unknown>; readonly stop: () => void };

/** Answers the questions and projects one step above a question or a project, or above anything a question may rest on:
 *  the questions whose legs rest on it and the projects that cite it, a citation withdrawn being no step; and, in a
 *  member's call, the projects that a document is limited to, as far as the call sees them; with whether
 *  some were left out because the call may not see them. The composition root makes it of `slice/inquiry`'s `restingOn`
 *  and `kernel/record`'s `dependentsOf`, so that the feed names neither's tables. */
// canon:vm9by6 — The ancestors: every question and project reached upward by basis legs and citations, to a depth of six
export type AboveReader = (
  ctx: Parameters<ContributeReader>[0],
  of: ItemRef,
) => Promise<{ readonly above: readonly CaseShown[]; readonly leftOut: boolean }>;

/** Where a project stands, for the cases an item is under: `undisclosed` where the caller may know its name alone. */
export type ProjectState = "active" | "deactivated" | "undisclosed";
/** What a question, a project or a document is called, and of a question or a project where it stands (`CaseShown`): a
 *  question's state as the package that keeps questions names it. A document's title is `null` where it has none. */
export type Named =
  | {
      readonly kind: "question";
      readonly title: string;
      readonly state: string;
      readonly final: boolean | null;
    }
  | {
      readonly kind: "project";
      readonly title: string;
      readonly state: ProjectState;
      readonly final: boolean | null;
    }
  | { readonly kind: "document"; readonly title: string | null };
/** Answers what the question, the project or the document of an id is called, or `null` for any other id, and for one
 *  the call may not see. The composition root
 *  makes it, since the packages that keep questions and documents stand above the kernel. */
export type NameReader = (ctx: Parameters<ContributeReader>[0], id: string) => Promise<Named | null>;

/** What waits for a member in packages below `kernel/notice`, which can raise no item: `kernel/authority`'s readers of
 *  the requests to join, the invitations, the ballots, the expertise nobody confirmed and the projects with no active
 *  owner, and `kernel/credentials`' of the keys pending. Each answers for the caller of a call. */
export type FeedWaiting = {
  readonly requests: RequestsWaitingReader;
  readonly invitations: InvitationsWaitingReader;
  readonly administrators: AdministratorBallotsReader;
  readonly ownerAdditions: OwnerAdditionBallotsReader;
  readonly ownerRemovals: OwnerRemovalBallotsReader;
  readonly expertise: UnconfirmedExpertiseReader;
  readonly ownerless: OwnerlessProjectsReader;
  readonly keys: PendingKeysReader;
};

/** Of a request for work, what the composition root tells, which alone knows what each kind of work names: which sentence
 *  says it (`says`); what it is about, whose page it leads to, and the question or project it bears on; the member's own
 *  words in it, `null` where it holds none; every thing it names, and each document behind one, by its id; and why it
 *  can't be done any more, `null` where it can. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export type AskedOf = {
  readonly says: AskedSays;
  readonly subject: ItemSubject;
  readonly case: ItemCase;
  readonly words: string | null;
  readonly names: readonly string[];
  readonly over: AskedOver | null;
};
/** Answers a request, for a call, or `null` where the call may not see every thing it names: one thing hidden hides all
 *  of it, and nothing says that there is more. It is asked at each look and act, and no answer is kept. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type AskedReader = (
  ctx: Parameters<ContributeReader>[0],
  request: Pick<WorkRequest, "kind" | "ask" | "subject">,
) => Promise<AskedOf | null>;

/** Answers with whom a request is shared: `null` for one that stays with whoever asked, else each project it concerns,
 *  hidden ones included, none where it concerns none. Of a request on a question those are the projects that draw on it,
 *  or that it is limited to. It is asked of every open request at each look, so it looks up no more than that, and judges
 *  nothing: of one that the call may not see (`AskedReader`) the answer means nothing. It is shown to nobody. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export type SharedWithReader = (
  ctx: Parameters<ContributeReader>[0],
  request: Pick<WorkRequest, "kind" | "ask" | "subject">,
) => Promise<readonly Id<string>[] | null>;

/** Answers whether a member, who need not be calling, may see every thing that a request names which the call sees: asked
 *  of whoever has it, and of whoever is to have it, each time, and kept nowhere. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export type MayBeAskedReader = (
  ctx: Parameters<ContributeReader>[0],
  member: Actor,
  request: Pick<WorkRequest, "kind" | "ask" | "subject">,
) => Promise<boolean>;

/** How the assistant's run for a request stands, as its own member is told: which run, and
 *
 *  - `works`: it is at work, or goes on by itself, so there is nothing for the member to do;
 *  - `waits`: for the member's yes to what it would take (`run_estimate`), or for something else of theirs (`run_waits`);
 *  - `ended`: with how many things it proposed that they may see now, having done all it was to do (`run_finished`, or
 *    `run_nothing` where none is to be seen), or before that: since the member stopped it, at a bound, since no account
 *    served it or something was withdrawn that it rests on, since its AI declined, or for a fault of its AI's or of the way to it.
 *
 *  A request that has none, or whose run is only being opened or was cut short as it was, has `null`. */
export type AskedRun = { readonly run: string } & (
  | { readonly stands: "works"; readonly says: null }
  | { readonly stands: "waits"; readonly says: "run_estimate" | "run_waits" }
  | {
      readonly stands: "ended";
      readonly says: Exclude<AskedRunSays, "run_estimate" | "run_waits">;
      readonly proposed: number;
    }
);
/** What the item of a request says of the assistant's run for it (`AskedRun`). */
export type AskedRunSays =
  | "run_estimate"
  | "run_waits"
  | "run_finished"
  | "run_nothing"
  | "run_stopped"
  | "run_bound"
  | "run_refused"
  | "run_declined"
  | "run_broke_off";
/** Answers how the run stands that a request of the caller's has, read of the run itself each time and kept nowhere. */
export type AskedRunReader = (
  ctx: Parameters<ContributeReader>[0],
  request: WorkRequest["id"],
) => Promise<AskedRun | null>;
/** For one call, answers of each request whether the assistant could take it: it does that kind of work, and an account
 *  serves this member for it. Where the team has no assistant it says so of none. What one call asks twice is worked out
 *  once. */
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
export type AssistsReader = (ctx: Parameters<ContributeReader>[0]) => (request: WorkRequest) => Promise<boolean>;

/** What the feed is given at startup: its store handle; its holds on ops, the record, the scheduler and items, bound
 *  with `FEED_ITEMS`; the catalog's reader; provenance's handle; authority's readers; what waits in the packages below;
 *  the requests to join a caller answered; what a thing is called, and what stands above it; what a request for work
 *  is of, with whom it is shared, whether a member may see all of it, how the assistant's run for one stands, and whether it could take one; which kinds of lawful demand the profiles list; how long to wait for a producer; the team's zone, in which a day
 *  begins; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type FeedStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly reader: ItemReader;
  readonly provenance: Provenance;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly owners: ProjectReader;
  readonly joined: JoinedReader;
  readonly lastJoined: LastJoinedReader;
  readonly hidden: HiddenReader;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly waiting: FeedWaiting;
  readonly answered: RequestsAnsweredReader;
  readonly named: NameReader;
  readonly above: AboveReader;
  readonly asked: AskedReader;
  readonly sharedWith: SharedWithReader;
  readonly mayBeAsked: MayBeAskedReader;
  readonly run: AskedRunReader;
  readonly assists: AssistsReader;
  readonly demandKnown: (kind: string) => boolean;
  readonly patience: Patience;
  readonly zone: () => string;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What the feed registers with the scheduler. Each takes a bounded batch, keeps its own position and leaves nothing a
 *  second run would double. */
export type FeedConsumer =
  /** Makes a task of each undetermined authority provenance raised, but by a receipt of what a member made or obtained in
   *  person, which nobody issued, and routes it; a document raised again while its
   *  task is open adds a line to that task's history, and one whose task was resolved gets another. Adds to a task's
   *  history who determined the authority, also where the document came in again before that was heard. What can't be
   *  made stays to be tried again, at longest after an hour, and is never dropped. */
  // canon:q9dbj2 — A capture whose authority is undetermined creates a task automatically, at the moment of capture, through a queue
  // canon:02530w — The capture path only queues a message; a separate consumer is the only writer of tasks
  // canon:1f3vh2 — Queueing is idempotent on the document and the kind of task
  // canon:pbbh3w — No queued message is dropped by a count of attempts
  | "feed-authority"
  /** Routes again each task whose assignee is no longer an active member, naming whom it was taken from. */
  // canon:03rh50 — A task is never silently dropped
  | "feed-routing"
  /** Removes each request for work that names a document since expunged, on the same ground and by the same member. */
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  | "feed-asked-expunged"
  /** Removes what is left of a request once a purge took a thing it names; while a litigation hold stands, it waits. */
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  | "feed-asked";

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what the feed is given, registers its consumers, its own producers of items and, with provenance, the judge of
 *  whose a document's authority task is, provides every op below, and returns the handle, or refuses. Called once by the composition root, at startup, after every package that raises
 *  items. Every op admits a member's session alone: an assistant neither reads a member's feed nor handles an item. */
// canon:7azdpz — A machine never forwards, resolves or decides a task
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
export const startFeed: (
  start: FeedStart,
) => Outcome<
  Feed,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startFeedImpl;

// ---- an item as a member meets it ----

/** A question or a project an item is under: its title and where it stands, and how many steps above the item it is, 0
 *  for the case the item itself names. `final` is whether its state has no way out, `null` where that isn't known. */
export type CaseShown = {
  readonly kind: "question" | "project";
  readonly id: Id<string>;
  readonly title: string;
  readonly state: string;
  readonly final: boolean | null;
  readonly depth: number;
};

/** Why the cases above an item are not all known: one is out of the member's sight, and nothing more is said of it; or
 *  the walk stopped at six steps with more above. */
// canon:kv0wer — An ancestor walk that cannot be completed is stated as undetermined, never silently shortened
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export type CasesUnknown = "out_of_sight" | "depth_reached";

/** The cases an item is under, the nearest first; `installation` for the team's own Civicsmith; and why there may be
 *  others. An item with none, and nothing unknown, is under no case. */
// canon:09f9kk — A queue change reaches every ancestor question, and one member's resolution settles it for all
// canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
export type ItemHomes = {
  readonly cases: readonly CaseShown[];
  readonly installation: boolean;
  readonly unknown: readonly CasesUnknown[];
};

/** Whose a to-do is, for the member who reads it: their own; one of several it is addressed to, or a role they hold; or
 *  nobody's yet. */
export type Whose = "mine" | "shared" | "nobody_yet";

/** Whether the item may be set aside, and for which of the projects the member may decide for; or why not. */
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
export type SetAsideShown =
  | { readonly may: true; readonly projects: readonly Id<string>[] }
  | {
      readonly may: false;
      readonly why:
        | ClassNotSetAside
        | KindNotSetAside
        | ToldToOneMember
        | NoProjectHome
        | CapabilityMissing
        | NotJoined;
    };

/** An act an item leads to: the op, as its owner describes it, and what it acts on. Whether the member may take it now
 *  is asked of ops. */
// canon:mfwwz0 — The options on an item come from the part of the system that raised it, never from the screen
export type FeedAct = { readonly op: OpDescription; readonly on: ItemRef | null };

/** An item as the feed answers it. `new` says that it was raised after the member last looked at its case; `snoozed`,
 *  until when they put its case off. */
// canon:mx7hf5 — Every item carries a kind, class, subject, case, summary, detail, basis, options, when raised and any deadline
export type FeedItem = {
  readonly id: ItemId;
  readonly kind: ItemKindName;
  readonly class: ItemClass;
  readonly machineWork: boolean;
  readonly subject: ItemSubject;
  readonly instances: readonly ItemSubject[];
  readonly case: ItemCase;
  readonly homes: ItemHomes;
  readonly summary: ItemWords<string>;
  readonly detail: ItemWords<string>;
  readonly basis: ItemBasis<string>;
  readonly door: readonly FeedAct[] | GeneralResolve | null;
  readonly options: readonly FeedAct[];
  readonly raised: Instant | null;
  readonly raisedUnknown: string | null;
  readonly deadline: ItemDeadline | null;
  readonly addressed: Addressed;
  readonly whose: Whose | null;
  readonly setAside: SetAsideShown;
  readonly new: boolean;
  readonly snoozed: Instant | null;
};

// ---- reading the feed ----

/** The order: the usual, by case, and in each its to-dos, then what was noticed, then status; or by when each was
 *  raised, newest first; when it is due, soonest first; case; or kind. What has no value to be ordered by comes last,
 *  and equals keep the usual order. */
// canon:cdawe7 — The queue's default order, re-sorting and folding
export type FeedOrder = "usual" | "raised" | "due" | "case" | "kind";

/** The most items a page holds. */
export const FEED_PAGE_MAX: 200 = FEED_PAGE_MAXImpl;
/** The position is not one the feed gave, or what it was read from has changed: the feed is read again from its
 *  start. */
export type PositionMalformed = "position_malformed";

/** One part of the system that raises items, and whether it answered. */
export type SourceAnswered = {
  readonly producer: string;
  readonly owner: OpDescription["owner"];
  readonly kinds: readonly ItemKindName[];
  readonly failure: ItemsFailure | null;
};

/** A page of the feed: its items; the position after them; every source, with whether it answered; and how far each
 *  class was read, where only `read` with no item of the class says that there are none. `quieted` is how many of the
 *  member's own mutes keep something out of it now, which `whatIQuieted` lists. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
// canon:6mh4f1 — A member's own feed states what it suppresses, and a mute is undone from there
export type FeedPage = {
  readonly items: readonly FeedItem[];
  readonly next: string | null;
  readonly sources: readonly SourceAnswered[];
  readonly classes: Readonly<Record<ItemClass, ClassReading>>;
  readonly quieted: number;
};

/** `read_feed`. Takes an order, a class to read alone or `null`, a position or `null`, and a limit, and answers the
 *  caller's feed as it stands now, at the program's own time. A to-do is in it where it is addressed to them, to a role
 *  they hold, or to nobody yet, until it is done (`markItemsDone`); any other item where they may see it. What they muted
 *  is left out, and so is what every project it is under set aside. A snoozed case's items are in it, and say so: the
 *  screen holds them back. */
// canon:h6zan6 — Anything can reach a member through the one queue; a member does not learn three inboxes
// canon:41geq4 — The feed is judged at the server's own time
export const readFeed: Op<
  {
    readonly order: FeedOrder;
    readonly class: ItemClass | null;
    readonly after: string | null;
    readonly limit: number;
  },
  FeedPage,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = readFeedImpl;

/** `open_items`. Takes nothing, and answers how many items `read_feed` holds for the caller, those of a snoozed case
 *  left out, and whether every source answered. What the masthead shows. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export const openItems: Op<
  Record<never, never>,
  { readonly count: number; readonly whole: boolean },
  NotASession,
  "look"
> = openItemsImpl;

/** A to-do that was resolved: what it was, who resolved it and when; `undecided` for one put aside with nobody having
 *  decided it. `item` is what was marked done, by which `takeBackDone` brings it back, and `null` for a task. */
// canon:pzk1wd — Resolution is attributed and visible, never a deletion
export type ResolvedShown = {
  readonly item: ItemId | null;
  readonly kind: ItemKindName;
  readonly subject: ItemSubject;
  readonly by: Actor;
  readonly at: Instant;
  readonly undecided: boolean;
};
/** How many days back `recentlyResolved` looks, and the most it answers. */
export const RESOLVED_WITHIN: { readonly days: 14; readonly most: 50 } = RESOLVED_WITHINImpl;
/** `recently_resolved`. Takes nothing, and answers what was resolved lately, the newest first, and whether there may be
 *  more, as where a source did not answer: the tasks on subjects the caller may see; and the to-dos marked done
 *  (`markItemsDone`) that would else be in the caller's feed, or that they see as an administrator, and the work they
 *  asked for that another did, but where that would name a member of a hidden project that the caller isn't in, for as long as what each is of lasts. Of one that several members marked, each of whom saw a part, `by` and `at` are of the mark by which
 *  what the caller sees of it was done. Of a to-do that names its act, what was done with it is that act's package's to
 *  tell. */
// canon:jgjdb8 — The feed carries a bounded list of to-dos recently resolved, each naming who and when
export const recentlyResolved: Op<
  Record<never, never>,
  { readonly resolved: readonly ResolvedShown[]; readonly more: boolean },
  NotASession,
  "look"
> = recentlyResolvedImpl;

/** Something the caller did with an item: answered a request to join, resolved or forwarded a task, passed on work asked
 *  for, which reads `forwarded` too, marked a to-do done,
 *  which reads `resolved` too, put a case off, or set something noticed aside for a project. Whom a task was forwarded to
 *  is told where it is known, and is else `null`. */
export type AnsweredShown =
  /** `subject` is the project, `member` who asked to join it, `asked` when they did, and `at` when it was answered. */
  | {
      readonly did: "answered_request";
      readonly subject: ItemSubject;
      readonly member: Actor;
      readonly answer: Grant | Decline;
      readonly asked: Instant;
      readonly at: Instant;
    }
  | { readonly did: "resolved"; readonly subject: ItemSubject; readonly at: Instant }
  | { readonly did: "forwarded"; readonly subject: ItemSubject; readonly to: Actor | null; readonly at: Instant }
  | { readonly did: "snoozed"; readonly case: Omit<CaseShown, "depth">; readonly until: Instant; readonly at: Instant }
  | {
      readonly did: "set_aside";
      readonly item: ItemId;
      readonly subject: ItemSubject | null;
      readonly project: Id<string>;
      readonly as: SetAsideAs;
      readonly reason: string;
      readonly at: Instant;
    };
/** `what_i_answered`. Takes a position or `null`, and a limit, and answers what the caller did, the newest first, every
 *  setting aside included. What was about something the caller may no longer see is left out, and a setting aside then
 *  names no subject; so is a mark that was taken back, and one on what is no question, project or document once nobody
 *  raises it any more, for nothing tells then what it was about. A request to join they answered is told whatever part
 *  they have in the project since. It is answered to them alone. */
// canon:802szw — A member can ask what they answered; their own forwards, snoozes and set-asides are listed to them alone
export const whatIAnswered: Op<
  { readonly after: string | null; readonly limit: number },
  { readonly answered: readonly AnsweredShown[]; readonly next: string | null },
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = whatIAnsweredImpl;

// ---- a member's own quiet ----

/** There is no such question or project that the caller may see. */
export type CaseUnknown = "case_unknown";
/** There is no such item in the caller's feed. An item they may not see answers alike. */
// canon:gh4jxr — No answer about tasks names a document the viewer may not see, and no count reveals one
export type ItemUnknown = "item_unknown";
/** The item was not found, and may be there all the same: a source that raises its kind did not answer, or has more than
 *  was read. It may be asked again. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
export type SourceUnanswered = "source_unanswered";
/** A kind named is none in the catalog, or none was named. */
export type KindUnknown = "kind_unknown";
/** A to-do is somebody's to do, so it is never muted; the detail names the kinds. */
// canon:x3vv2s — A mute is personal, per item or per kind within a case, and a To-do cannot be muted
export type ToDoNotMuted = "to_do_not_muted";

/** `mute_item`. Takes an item, and leaves it out of the caller's feed from now on, for them alone. */
// canon:x3vv2s — A mute is personal, per item or per kind within a case, and a To-do cannot be muted
// canon:67vq6c — A Status item with no case is muted per item, never by kind
export const muteItem: Op<
  { readonly item: string },
  { readonly item: ItemId },
  ArgumentsMalformed | NotASession | ItemUnknown | SourceUnanswered | ToDoNotMuted,
  "authored"
> = muteItemImpl;
/** `mute_kinds`. Takes a case and one or more kinds, and leaves items of those kinds under that case out of the caller's
 *  feed. A kind not named still reaches them. */
export const muteKinds: Op<
  { readonly case: string; readonly kinds: readonly string[] },
  { readonly case: Id<string>; readonly kinds: readonly ItemKindName[] },
  ArgumentsMalformed | NotASession | CaseUnknown | KindUnknown | ToDoNotMuted,
  "authored"
> = muteKindsImpl;
/** `end_mute`. Takes an item, or a case and one of its muted kinds, and ends that mute. One the caller does not have
 *  changes nothing. */
export const endMute: Op<
  { readonly item: string } | { readonly case: string; readonly kind: string },
  { readonly ended: boolean },
  ArgumentsMalformed | NotASession,
  "authored"
> = endMuteImpl;

/** The time to put the case off until is neither a local day nor an instant. */
export type UntilMalformed = "until_malformed";
/** It has passed. */
export type UntilPassed = "until_passed";
/** `snooze_case`. Takes a case and until when: a local day, meaning its beginning in the team's zone, or an instant. It
 *  changes no item: they say that they are put off, and the screen holds them back until then. */
// canon:xmg6pv — A member may snooze a case until a local date or an instant; a snooze changes no item
export const snoozeCase: Op<
  { readonly case: string; readonly until: string },
  { readonly case: Id<string>; readonly until: Instant },
  ArgumentsMalformed | NotASession | CaseUnknown | UntilMalformed | UntilPassed,
  "authored"
> = snoozeCaseImpl;
/** `end_snooze`. Takes a case, and ends the caller's snooze of it. */
export const endSnooze: Op<
  { readonly case: string },
  { readonly ended: boolean },
  ArgumentsMalformed | NotASession,
  "authored"
> = endSnoozeImpl;
/** `looked_at_case`. Takes a case, or `null` for what has none, and keeps that the caller looked at it now, by which its
 *  items are new or not. */
// canon:34498y — The entry is standing and accumulating; it notifies again only on a snooze increment or something new
export const lookedAtCase: Op<
  { readonly case: string | null },
  { readonly at: Instant },
  ArgumentsMalformed | NotASession | CaseUnknown,
  "authored"
> = lookedAtCaseImpl;

/** What the caller quieted: an item, with its kind and what it was about while they may still see that; some kinds under
 *  a case; or a case put off. `keeps` is how many items a mute keeps out now, `null` where a source of its kind could not
 *  be read to its end. */
export type QuietShown =
  | {
      readonly quiet: "item";
      readonly item: ItemId;
      readonly kind: ItemKindName;
      readonly subject: ItemSubject | null;
      readonly since: Instant;
      readonly keeps: number | null;
    }
  | {
      readonly quiet: "kind";
      readonly case: Omit<CaseShown, "depth">;
      readonly kind: ItemKindName;
      readonly since: Instant;
      readonly keeps: number | null;
    }
  | { readonly quiet: "case"; readonly case: Omit<CaseShown, "depth">; readonly until: Instant };
/** `what_i_quieted`. Takes nothing, and answers each mute with how many items it keeps out now, and each snooze. */
export const whatIQuieted: Op<
  Record<never, never>,
  { readonly quiet: readonly QuietShown[] },
  NotASession,
  "look"
> = whatIQuietedImpl;

// ---- marking done ----

/** The item is no to-do that a member marks done: it names the act by which it is resolved, or is nobody's to do. */
// canon:aaf77f — A surface never infers a To-do's resolving act from its class
export type NotMarkedDone = "not_marked_done";
/** It is marked done already; `recentlyResolved` says by whom. */
export type ItemDone = "item_done";
/** The item is with somebody else, who is told in the refusal's facts, each named `with`: a member by name, a field of
 *  knowledge by its label, or a role by its code (`ItemWith`). */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export type ItemAnothers = "item_anothers";
/** The role an item is with: a project's owners, or the administrators. */
export type ItemWith = "owners" | "administrators";
/** `mark_items_done`. Takes items whose door is `general_resolve`, and marks each done, item by item, with who did it and
 *  when: it leaves the feed of everybody it stood in. It stands there again once it is raised anew, or comes to hold an
 *  instance that nobody marked: each member marks what they see of it, and a mark tells another nothing of what it was
 *  over. Nothing else changes, in what the item is about or anywhere. Admitted to whoever has the item in their feed,
 *  one of several as it may be, and to an administrator who may see it. Rung: reversible, by `takeBackDone`. */
// canon:z23afj — An item's door belongs to its producer
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
// canon:09f9kk — A queue change reaches every ancestor question, and one member's resolution settles it for all
// canon:cdr31y — When one act is applied to a selection, each item succeeds or stays in the list with its reason
export const markItemsDone: Op<
  { readonly items: readonly string[] },
  readonly ItemOutcome<
    { readonly at: Instant },
    ItemUnknown | ItemAnothers | SourceUnanswered | NotMarkedDone | ItemDone
  >[],
  ArgumentsMalformed | NotASession,
  "authored"
> = markItemsDoneImpl;
/** `take_back_done`. Takes an item marked done, and brings it back to every feed it stood in; that it was marked stays
 *  held, and is told no more. Admitted to whoever could mark it. One that is not done, or that nobody raises any more,
 *  is `item_unknown`. */
export const takeBackDone: Op<
  { readonly item: string },
  { readonly item: ItemId },
  ArgumentsMalformed | NotASession | ItemUnknown | ItemAnothers | SourceUnanswered,
  "authored"
> = takeBackDoneImpl;

// ---- setting aside, for a project ----

/** Put off, to be looked at another time; or dismissed. */
export type SetAsideAs = "deferred" | "dismissed";
/** A text is blank, or longer than its bound. */
export type TextMalformed = "text_malformed";
/** The most characters of a reason, a note or a concern. */
export const FEED_TEXT_MAX: 2000 = FEED_TEXT_MAXImpl;
/** The item is under that project no more, or never was. */
export type NotUnderProject = "not_under_project";

/** `set_items_aside`. Takes a project, items of the caller's feed, whether they are put off or dismissed, and why, and
 *  sets each aside for that project, item by item: it leaves that project's list and stays under any other it is under.
 *  Nothing noticed is deleted, and no question's own state moves. Of a kind raised by a check over many things, each
 *  instance is an item; and one that comes to hold an instance nobody had decided is on the list again. Admitted to a
 *  joined member who holds contribute. */
// canon:v9v6gc — Nothing is taken up automatically, and setting a Noticed item aside is one project's decision
// canon:cdr31y — When one act is applied to a selection, each item succeeds or stays in the list with its reason
// canon:nqwfa8 — A Noticed item marking a stage of a declared flow is decided instance by instance, keeping the flow's version
export const setItemsAside: Op<
  { readonly project: string; readonly items: readonly string[]; readonly as: string; readonly reason: string },
  readonly ItemOutcome<
    { readonly project: Id<string>; readonly as: SetAsideAs },
    | ItemUnknown
    | SourceUnanswered
    | NotUnderProject
    | ClassNotSetAside
    | KindNotSetAside
    | ToldToOneMember
    | NoProjectHome
  >[],
  ArgumentsMalformed | NotASession | CapabilityMissing | CaseUnknown | NotJoined | TextMalformed,
  "authored"
> = setItemsAsideImpl;
/** `take_back_setting_aside`. Takes a project, an item set aside for it and why, and brings the item back to that
 *  project's list, the earlier decision staying in its history. */
export const takeBackSettingAside: Op<
  { readonly project: string; readonly item: string; readonly reason: string },
  { readonly item: ItemId },
  ArgumentsMalformed | NotASession | CapabilityMissing | CaseUnknown | NotJoined | ItemUnknown | TextMalformed,
  "authored"
> = takeBackSettingAsideImpl;

// ---- tasks ----

/** A task's id, opaque. */
export type TaskId = Branded<string, "TaskId">;
/** What a task asks: who issued a document; or a check of something, by somebody who knows such things. */
// canon:6v6y1f — Kinds of task, and how members see them
export type TaskKind = "authority_undetermined" | "check_asked";
/** By what a task went to whom it went: an owner of the project the document is itself, is recorded under, is cited by
 *  first, or is limited to; an administrator, for want of an owner; nobody, for want of either who may see it; a member
 *  who forwarded or took it. */
// canon:6jk15z — A task goes to an active owner of a project the document bears on, else to an administrator, else it is unassigned
// canon:2jcqrs — The founder is never a routing target; the administrator fallback picks only an administrator who may see the subject
export type RoutedBy =
  "project_itself" | "project_filed" | "project_citing" | "project_limited" | "administrator" | "nobody" | "member";
/** One line of a task's history: what happened, who did it, whom it was taken from and given to, and what they wrote with
 *  it: a note as it was forwarded, or why it was put aside. A check whose taker left is routed to no one, `how` being
 *  `null`: it is asked again of those it reached. `how` is `null` too where a project the caller may not see, or one that
 *  is gone, was what an authority task was routed by. */
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
// canon:hrs5c3 — A task's history is append-only, and keeps who a task was taken from
export type TaskLine = {
  readonly at: Instant;
  readonly did: "made" | "raised_again" | "routed" | "forwarded" | "taken" | "resolved" | "put_aside_undecided";
  readonly by: Actor | null;
  readonly from: Actor | null;
  readonly to: Actor | null;
  readonly how: RoutedBy | null;
  readonly note: string | null;
};
/** A task: what it asks, of what, for which project; who has it; and its history. One given to a member who has left, or
 *  may no longer see its subject, is nobody's, whoever may see it handling it. An authority task is open for as long
 *  as provenance says the authority awaits a member, unless it was put aside, so that a member who decides that the
 *  issuer can't be determined resolves it too: no second record says so, and so deciding
 *  it and resolving it cannot come apart. `determineAuthority` of provenance refuses whoever may not handle the task. */
// canon:k1g0x1 — Deciding an authority task records the decision and resolves the task in one transaction
export type TaskShown = {
  readonly task: TaskId;
  readonly kind: TaskKind;
  readonly subject: ItemSubject;
  readonly project: Id<string> | null;
  readonly assignee: Actor | null;
  readonly open: boolean;
  readonly history: readonly TaskLine[];
};

/** There is no such task on a subject the caller may see. */
export type TaskUnknown = "task_unknown";
/** The task is another's to handle, and the caller is no administrator who may see its subject; the detail names whose
 *  it is. */
// canon:xpv23x — Who may forward, decide or resolve a task
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export type TaskAnothers = "task_anothers";
/** The task was resolved meanwhile. */
export type TaskResolved = "task_resolved";
/** Whom it is to go to is no active member, or may not see its subject; the two answer alike. */
export type RecipientUnfit = "recipient_unfit";

/** `read_task`. Takes a task, and answers it with its history, and for a check the expertise it was asked by. */
export const readTask: Op<
  { readonly task: string },
  TaskShown & { readonly expertise: readonly string[] },
  ArgumentsMalformed | NotASession | TaskUnknown,
  "look"
> = readTaskImpl;
/** `forward_task`. Takes a task, a member and a note or `null`, and gives them the task. Declared expertise is shown
 *  where a member is chosen, and moves no task by itself. */
// canon:tktqav — A task can be forwarded to a member better placed to attest, and declared expertise is only a hint
export const forwardTask: Op<
  { readonly task: string; readonly to: string; readonly note: string | null },
  { readonly task: TaskId; readonly to: Actor },
  ArgumentsMalformed | NotASession | TaskUnknown | TaskAnothers | TaskResolved | RecipientUnfit | TextMalformed,
  "authored"
> = forwardTaskImpl;
/** `put_task_aside`. Takes a task and why, and closes it with nothing decided: the document's authority stays
 *  undetermined, and the history says so. */
// canon:03rh50 — A task is never silently dropped
export const putTaskAside: Op<
  { readonly task: string; readonly reason: string },
  { readonly task: TaskId },
  ArgumentsMalformed | NotASession | TaskUnknown | TaskAnothers | TaskResolved | TextMalformed,
  "authored"
> = putTaskAsideImpl;

// ---- a check asked for ----

/** Nobody but the owner who asked has that expertise declared and may see what is to be checked. The request is not
 *  made: it would reach nobody. */
export type NobodyToAsk = "nobody_to_ask";
/** `ask_for_check`. Takes a project the caller owns; what is to be checked, a question or a document; an expertise, by
 *  its label; and a note or `null`. It reaches every active member who declared that expertise and may see it; the first
 *  to take it has it, and for the others it closes, saying who. It gates nothing. Answers how many it reached. */
// canon:v1cqjq — A project owner may ask for a check by naming an expertise
// canon:9thqks — A task addressed by expertise closes for the others, saying who took it
export const askForCheck: Op<
  {
    readonly project: string;
    readonly of: { readonly kind: string; readonly id: string };
    readonly expertise: string;
    readonly note: string | null;
  },
  { readonly task: TaskId; readonly reached: number },
  ArgumentsMalformed | NotASession | CaseUnknown | NotAnOwner | ItemUnknown | NobodyToAsk | TextMalformed,
  "authored"
> = askForCheckImpl;
/** Somebody has taken the check already; the detail names them. */
export type CheckTaken = "check_taken";
/** `take_check`. Takes a check the caller was asked for, and takes it. */
export const takeCheck: Op<
  { readonly task: string },
  { readonly task: TaskId },
  ArgumentsMalformed | NotASession | TaskUnknown | CheckTaken,
  "authored"
> = takeCheckImpl;
/** Nobody has taken the check, so it is nobody's to record. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export type CheckUntaken = "check_untaken";
/** What a member who checked says: that they checked it and it holds; or a concern. */
export type CheckSays = "holds" | "concern";
/** `record_check`. Takes a check the caller has, what they say and in their own words what they looked at or what
 *  concerns them, and records it. It changes nothing it is about. */
export const recordCheck: Op<
  { readonly task: string; readonly says: string; readonly words: string },
  { readonly task: TaskId; readonly says: CheckSays },
  ArgumentsMalformed | NotASession | TaskUnknown | CheckUntaken | TaskAnothers | TaskResolved | TextMalformed,
  "authored"
> = recordCheckImpl;
/** A check as it stands: who asked, for which expertise and when; who took it; and what they said, with that
 *  expertise as they had declared it then, `null` where they had not, as one it was forwarded to may not have, and
 *  whether an administrator's confirmation of it stood. Untaken, it says so; and one that is open and was taken by a
 *  member who left, or may no longer see its subject, is untaken. */
export type CheckShown = {
  readonly task: TaskId;
  readonly by: Actor;
  readonly at: Instant;
  readonly expertise: string;
  readonly note: string | null;
  readonly reached: number;
  readonly takenBy: Actor | null;
  readonly said: {
    readonly says: CheckSays;
    readonly words: string;
    readonly at: Instant;
    readonly expertise: string | null;
    readonly confirmed: boolean;
  } | null;
};
/** `checks_of`. Takes a question or a document, and answers the checks asked of it, the newest first. */
export const checksOf: Op<
  { readonly of: { readonly kind: string; readonly id: string } },
  { readonly checks: readonly CheckShown[] },
  ArgumentsMalformed | NotASession | ItemUnknown,
  "look"
> = checksOfImpl;

// ---- work asked for ----

// Rule: a request for work. A member asks for work by a button of some package, through `kernel/work`, and the request
// stands here, as a to-do of whoever has it, whether or not the team has an assistant: whoever asked, until another takes
// it. It leads to the page of what it is about, where they do the work; it is theirs to mark done (`markItemsDone`) and to
// bring back (`takeBackDone`), and nothing else ends it. Nobody is told anything of a request that names a thing they may
// not see, until they see it; and it is gone for good once such a thing is expunged or purged.
//
// The members who have joined a project it concerns, and may see all it names, are told of it as a Status item while
// nobody has taken it, and the first who takes it has it (`takeAsked`): it is then a to-do of theirs, and leaves the
// others' lists, that of whoever asked too. They may let it go, or pass it on. Once they let it go, leave the team, are
// in no project it concerns, or may no longer see all it names, it is as it was before: with whoever
// asked, or with nobody where they have left, or may not see it either; and the others may take it. One that concerns no project stays with whoever
// asked, and is told to others only on the page of what it is about (`askedOfThing`). One of a kind that is its asker's
// alone is told to nobody else. That a hidden project draws on a question is told to nobody outside it: such a project
// counts only where whoever asked is in it, and a request that one of its members has is told, but for whoever asked, to
// nobody who isn't in it either.
//
// Where the assistant could take it, whoever has it may start it on the request (`startAssistantOn`). The run then waits until they
// have seen what it would take. How it stands is asked of the run at each look: while it works there is nothing for the
// member to do, so the request is in no list and no count; while it waits for them, and once it has ended, it is there and
// says so, and the assistant's own item about that wait is left out of their feed. A run's end leaves the request open, for a member alone marks it done. Whoever has it may then
// start the assistant on it again, which opens another run, and what the last proposed stands. A request is told by the
// newest run that its member had for it. While a run goes on or waits, the request stays with its member.
//
// What a request asks is its asker's own, whoever has it: they alone remove its words for good (`expungeAskedWords`).

/** The same member asked for the same already, and hasn't marked it done. */
export type AskedAlready = "asked_already";
/** There is no such request that the caller is told of, or none of theirs for the act; or it names something that is gone
 *  or that they may not see. */
export type AskedUnknown = "asked_unknown";

/** Takes the handle, and returns the member's route, for the composition root to register (`registerRoute` of
 *  `kernel/work`). It takes a request made in a member's own session, and refuses any other with `not_a_session`, one
 *  asked already with `asked_already`, and one of something gone meanwhile with `asked_unknown`. It starts nothing: it
 *  keeps the hand-over that it is given as it is registered, for `startAssistantOn` (rule: a request for work). */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
export const memberRoute: (feed: Feed) => Route = memberRouteImpl;

/** Takes the handle and a request's id, and answers who asked for it, done or not, and once it was removed too, since what
 *  came of it may be kept; or `null` for one it doesn't know. Internal: it applies no sight, and the composition root asks it, which tells nobody. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export const askerOf: (feed: Feed, request: string) => Actor | null = askerOfImpl;

/** What a request asks for, by the sentence that says it. */
export type AskedSays =
  | "next_step"
  | "hypotheses"
  | "versions"
  | "comparison"
  | "recipe"
  | "table"
  | "lint"
  | "office_acts"
  | "respects"
  | "judgments"
  | "drafting"
  | "responses"
  | "policy"
  | "reading"
  | "follow"
  | "gathering"
  | "action"
  | "filings"
  | "theories"
  | "script"
  | "registers"
  | "plan_options"
  | "plan_options_reply";
/** The same of what another member than the reader asked. */
export type AskedSaysOfOther = `by_${AskedSays}`;
/** Why what was asked can't be done any more: the question was divided, the project or the action closed, the text sent,
 *  the draft published or set aside, the plan closed, or the two sides compared were decided or aren't held as they
 *  were; or, of `file_waits`, why it can't be done yet, a file it rests on being held out of use. */
export type AskedOver =
  | "question_divided"
  | "project_closed"
  | "action_closed"
  | "text_sent"
  | "draft_closed"
  | "plan_closed"
  | "sides_changed"
  | "file_waits";

/** What was asked can't be done any more, or not yet: its item says why (`AskedOver`). */
export type AskedIsOver = "asked_over";
/** The assistant doesn't do that kind of work, or no account serves the caller for it. */
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
export type NotForAssistant = "not_for_assistant";
/** Another has it, whom the detail names where the caller may know of them: one of a project it concerns that the caller is
 *  in too, or whoever asked. Where a member of a hidden project has it whom the caller may not know of, that isn't said
 *  to anybody but whoever asked: it is `asked_unknown`. */
export type AskedTaken = "asked_taken";
/** The caller hasn't taken it, so it is not theirs to let go or pass on. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export type AskedUntaken = "asked_untaken";
/** It is shared with nobody the caller could take it from or pass it to: it concerns no project, or is of a kind that stays
 *  with whoever asked; or the caller has joined no project it concerns. */
export type AskedNotShared = "asked_not_shared";
/** The assistant has it, at work or waiting for the caller, who stops the run first. */
export type AskedWithAssistant = "asked_with_assistant";

/** Whom it is to go to is not active, has joined no project it concerns that the caller is in too, or may not see all it
 *  names; which it is isn't told. */
export type AskedRecipientUnfit = "asked_recipient_unfit";

/** `take_asked`. Takes a request that nobody has taken, by either of its items, and gives it to the caller, who has joined a
 *  project it concerns, or asked it and so keeps it from being taken. The first has it. Taken by the caller already, it
 *  changes nothing. Rung: reversible, by `letGoAsked` (rule: a request for work). */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const takeAsked: Op<
  { readonly item: string },
  { readonly item: string },
  ArgumentsMalformed | NotASession | AskedUnknown | ItemDone | AskedTaken | AskedNotShared,
  "authored"
> = takeAskedImpl;
/** `let_go_asked`. Takes a request that the caller took or was passed, and gives it back: it is with whoever asked, and
 *  others may take it. Of one that the caller asked and nobody took it changes nothing. */
export const letGoAsked: Op<
  { readonly item: string },
  { readonly item: string },
  ArgumentsMalformed | NotASession | AskedUnknown | ItemDone | AskedTaken | AskedUntaken | AskedWithAssistant,
  "authored"
> = letGoAskedImpl;
/** `forward_asked`. Takes a request that the caller has and a member, and gives it to them: one who is active, has joined a
 *  project it concerns that the caller is in too, and may see all it names. */
export const forwardAsked: Op<
  { readonly item: string; readonly to: string },
  { readonly item: string; readonly to: Actor },
  | ArgumentsMalformed
  | NotASession
  | AskedUnknown
  | ItemDone
  | AskedTaken
  | AskedUntaken
  | AskedNotShared
  | AskedWithAssistant
  | AskedRecipientUnfit,
  "authored"
> = forwardAskedImpl;

/** A request as the page of what it is about tells of it: its to-do's id and its own, by which a package's open proposals
 *  say what answers it; who asked, when, for what, in which words, the question or project it bears on (`case`), and why
 *  it can't be done any more; `with`, who has it,
 *  whether by taking it or being passed it (`taken`) or as whoever asked, and `null` where nobody can act on it, or, with
 *  `taken`, where the caller may not know who (`AskedTaken`); whether the caller may take it, start the assistant on it,
 *  pass it on or let it go, as it stands, as its item in their queue offers these too; how the assistant's run for
 *  it stands, to its own member alone; and whether whoever has it gave it to the assistant (`handed`). */
export type AskedShown = {
  readonly item: string;
  readonly request: WorkRequest["id"];
  readonly by: Actor;
  readonly at: Instant;
  readonly says: AskedSays;
  readonly over: AskedOver | null;
  readonly words: string | null;
  readonly case: ItemCase;
  readonly taken: boolean;
  readonly with: Actor | null;
  readonly mayTake: boolean;
  readonly mayStart: boolean;
  readonly mayPassOn: boolean;
  readonly mayLetGo: boolean;
  readonly run: AskedRun | null;
  readonly handed: boolean;
};
/** `asked_of_thing`. Takes a thing by its kind and id, and answers the requests that name it, or something read from it:
 *  those that are to do and that the caller is told of, the newest first (rule: a request for work). One that names nothing is found as its item's subject has it: by the name of its kind. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export const askedOfThing: Op<
  { readonly of: { readonly kind: string; readonly id: string } },
  { readonly asked: readonly AskedShown[] },
  ArgumentsMalformed | NotASession,
  "look"
> = askedOfThingImpl;

/** What the assistant's route refuses a request with that it won't take: a run on it could not read all that it is of, or
 *  that must not be given to one (`assistantRoute` of `slice/assistant`). */
export type RequestAbsent = "request_absent";
/** `start_assistant_on`. Takes a request that the caller has and is to do, by its item, and gives it to the assistant in
 *  this same call, taking it for the caller with that where they hadn't, (`HandOver` of `kernel/work`), which opens a run that spends nothing until they accept what it would
 *  take. It passes on what the assistant refuses with, and the request is then as it was. Pressed again, it has the run it
 *  has, and once that has ended, however it did, another. Rung: reversible, since the run can be stopped (rule: a request for work). */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
export const startAssistantOn: Op<
  { readonly item: string },
  { readonly item: string },
  ArgumentsMalformed | NotASession | AskedUnknown | AskedIsOver | NotForAssistant | RequestAbsent | ForeignCode,
  "authored"
> = startAssistantOnImpl;

/** `expunge_asked_words`. Takes a request of the caller's own, by its item, open or marked done however long ago, and a
 *  ground, and removes for good what it asked, a member's words among it, and the request with that, whoever has it; a
 *  tombstone stays, and that the caller asked for work of that kind, and when. Where the assistant had it from the caller, `run` names the run, which keeps what was asked for a time
 *  of its own: it is removed there by `expunge_from_assistant`. `others` are the members who gave it to the assistant
 *  besides, each of whom alone can remove it from theirs: only those are named who are in a project it concerns together with
 *  the caller. Whoever shows this says every time that there may be more, since to say it only where there are would tell
 *  of a project hidden from the caller. It asks for the password. Words expunged as confidential while a
 *  litigation hold stands go out of sight at once all the same, and a locked copy of them stays until a day after the
 *  last hold in the team has ended; but where nobody but the caller was ever told of them, only if the caller was told
 *  of a hold and says that they bear on it. Where no locks are registered such an expunging is refused meanwhile. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const expungeAskedWords: Op<
  { readonly item: string; readonly ground: ExpungeGround },
  { readonly item: string; readonly expunged: true; readonly run: string | null; readonly others: readonly Actor[] },
  ArgumentsMalformed | NotASession | AskedUnknown | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
> = expungeAskedWordsImpl;

/** A position in the feed of what was expunged under a litigation hold. Positions only increase, and are no count. */
export type AskedExpungedPosition = Branded<number, "AskedExpungedPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings of a
 *  request's words that went on while a hold stood or couldn't be asked, for `slice/litigation-holds`. Internal: it
 *  applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const askedExpungedUnderHold: (
  feed: Feed,
  after: AskedExpungedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly DespiteHold<AskedExpungedPosition>[];
  readonly next: AskedExpungedPosition | null;
} = askedExpungedUnderHoldImpl;

// ---- the feed's own items ----

/** The kinds the feed raises itself: a task, and what packages below `kernel/notice` hold and cannot raise, each read
 *  from its owner as the feed is read, and none kept here. The values said here to come with a code are always given;
 *  one that may be `null` is said so, and no sentence asks for it. */
export const FEED_ITEMS: {
  /** A document whose issuer nobody has determined. To whoever has the task; its door is `determine_authority`, then
   *  `forward_task` and `put_task_aside`. `detail` gives `from` and `note`: who passed it on and what they wrote with it,
   *  each `null` for one that nobody did. */
  // canon:y0cd3w — An undetermined authority raises a task
  readonly authorityUndetermined: ItemKind<"undetermined" | "detail" | "from_receipt">;
  /** A check asked for: to those it reached until one takes it, then to that one, or to whom it was passed on. Its values
   *  are `by`, `expertise` and `note`, which may be `null`; of `passed_to_you` also `from`, who passed it on, and `said`,
   *  what they wrote with it, which may be `null`; of `asked_by`, `by`. That `by` owns a project is said to nobody, since
   *  those reached may not see it. */
  readonly checkAsked: ItemKind<"asked" | "taken_by_you" | "passed_to_you" | "asked_by">;
  /** A check nobody has taken, told to the owner who asked. A Status item. Its values are `expertise` and `reached`; of
   *  `asked_by`, `by`. */
  readonly checkUntaken: ItemKind<"untaken" | "asked_by">;
  /** Work asked for: to whoever has it, to mark done (rule: a request for work). `summary` says what they asked themselves,
   *  or what another did (`by_`). `detail` says why it can't be done any more, else how the assistant's run for it stands,
   *  else who passed it on, else the same as `summary`. Its values are `words`, what was asked in the asker's own words, which
   *  may be `null`; of `by_`, `by`; of `passed_on`, `from`; and, of a run that has ended, `proposed`. Among its options are
   *  `start_assistant_on`, where the assistant could take it, again too once a run of its for it has ended; and, of one
   *  that is shared, `take_asked`, by which whoever asked keeps it from the others, `forward_asked` and `let_go_asked`,
   *  as each could be done now. */
  // canon:6mjkke — Your queue
  readonly workAsked: ItemKind<AskedSays | AskedSaysOfOther | AskedOver | AskedRunSays | "passed_on">;
  /** Work that another asked for and nobody has taken: to the joined members of a project it concerns, while it can be done.
   *  A Status item, whose option is `take_asked`. It is addressed to whoever asked, who has it until then, and to all who
   *  see it only where they can't act on it any more. Its values are `by` and `words`, which may be `null`. */
  // canon:6mjkke — Your queue
  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  readonly workToTake: ItemKind<AskedSaysOfOther>;
  /** Somebody asks to join a project: to its owners. Its door is `answer_request`. Its values are `member`, `project`, its
   *  name, and `comment`, which may be `null`; of `from_request`, `member`. */
  readonly joinAsked: ItemKind<"asks_to_join" | "from_request">;
  /** The member is invited to a project and has not joined: to them alone. Its door is `join_project`. Its values are `by`,
   *  who invited them, and `project`, its name; of `from_invitation`, `by`. */
  // canon:s2acrc — An invited member joins by their own act
  readonly projectInvited: ItemKind<"invited" | "from_invitation">;
  /** Somebody is proposed as administrator or as a project's owner, or an administrator's or owner's removal is voted on:
   *  to each who must still act, whom its tally names. It says how many of how many. Its values are `who`, a member or
   *  the cover of somebody to be invited, `by`, `acted` and `needed`, and for an owner `project`; of the two removals,
   *  which the one concerned is told of like the others who vote, also `reason`, the reason given with the first vote
   *  that counts, `null` once it was expunged; of `standing`, `acted`, `needed`, `eligible`, and `voted`, who has acted,
   *  and `awaited`, who must still act, each the members' names in one line. It is `unacted` where nobody has acted, as
   *  when the operator proposed an administrator, and `enough` where as many have as it needs, as when one who hadn't
   *  acted left: `awaited` is then whoever may carry it by acting again, those who have acted among them. Both have
   *  the same values. */
  // canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
  // canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
  // canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
  readonly ballotOpen: ItemKind<
    | "administrator_proposed"
    | "administrator_removal"
    | "owner_proposed"
    | "owner_removal"
    | "standing"
    | "unacted"
    | "enough"
  >;
  /** An expertise a member declared and nobody confirmed: to the administrators. A Status item, since it gates
   *  nothing. Its values are `member` and `expertise`; of `from_member`, `member`. */
  readonly expertiseDeclared: ItemKind<"declared" | "from_member">;
  /** A project none of whose owners is active: to its joined members and the administrators. A Status item, since only an
   *  administrator can act on it, by its door `rescue_project`, and its members are to know. Its value is `project`, the
   *  name. */
  readonly projectOwnerless: ItemKind<"no_active_owner" | "from_project">;
  /** A signing key waiting for approval: to every administrator. Its door is `set_key_status`. A Status item, since that
   *  act is open to the operator too, and a To-do is resolved by a member alone. Its values are `member`, `by`, who
   *  registered it, and `form`, the key's kind; of `from_member`, `member`. */
  // canon:t9ncqh — A signing key is registered only to an enrolled, active member
  readonly keyPending: ItemKind<"pending" | "from_member">;
} = FEED_ITEMSImpl;

/** The capability that setting an item aside takes. */
export type SettingAsideTakes = Extract<Capability, "contribute">;
