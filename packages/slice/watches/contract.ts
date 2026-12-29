// The contract of `slice/watches`: what members rely on. It links something running, such as a follow, a watched
// address, a duty or a standing question, to the plan that set it running, and asks once, when the plan ends, whether
// to keep it or stop it. It holds each member's private watch marks, the team's flags for a second look, and whose
// meetings a document is about. And it tells whoever holds material limited to some projects on which questions of other
// projects that material bears, and offers to share it: by the names in it, and by what an AI judged that looked through
// it by itself, which this package decides when to ask and keeps of the document alone.
// It sets nothing running and fetches nothing. What it links is each owner's: it asks that one how a thing stands, and
// stops or keeps it only by the owner's own act, in the caller's name.
// It lives in the corpus. Every read below answers a call that may not see a plan, a watch or an item as though it were
// not held, and tells nobody of another member's marks.

import type { Capturing, DocumentUnknown, InformationId } from "@civicsmith/intake-capture";
import type { ViewReader } from "@civicsmith/intake-interpretation";
import type { Reviewing } from "@civicsmith/intake-review";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CustodyReader,
  EveryProjectReader,
  HiddenReader,
  JoinedReader,
  NotASession,
  NotJoined,
  PositionReader,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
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
import type { RecordHold } from "@civicsmith/kernel-record";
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
import type { FollowingPage, RegistrationRefused, SlotFilled } from "@civicsmith/slice-follow-readings";
import type { EntityUnknown, Following, NothingToExpunge } from "@civicsmith/slice-following";
import type { DemandKindUnlisted, KnownDemand } from "@civicsmith/slice-looks";
import type { DayRefused, Operating } from "@civicsmith/slice-operations";
import type { QuestionListed } from "@civicsmith/slice-question-reading";
import type { PositionMalformed, StandingActs } from "@civicsmith/slice-standing-acts";
import type { Calendar } from "@civicsmith/substrate-calendar";
import type { Entities, EntityId } from "@civicsmith/substrate-entities";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Time } from "@civicsmith/substrate-time";
import { dutyTold as dutyToldImpl } from "./src/answers.ts";
import {
  answerWatchQuestion as answerWatchQuestionImpl,
  clearSecondLook as clearSecondLookImpl,
  expungeSecondLookNotes as expungeSecondLookNotesImpl,
  flagSecondLook as flagSecondLookImpl,
  KEEP_OR_STOP as KEEP_OR_STOPImpl,
  LIMITED_BEARS as LIMITED_BEARSImpl,
  limitedBearings as limitedBearingsImpl,
  limitedLook as limitedLookImpl,
  linkWatch as linkWatchImpl,
  MARKED_CHANGED as MARKED_CHANGEDImpl,
  markWatched as markWatchedImpl,
  meetingsNamed as meetingsNamedImpl,
  nameMeetings as nameMeetingsImpl,
  planWatches as planWatchesImpl,
  SECOND_LOOK_NOTE_MAX as SECOND_LOOK_NOTE_MAXImpl,
  secondLooks as secondLooksImpl,
  setLimitedLooks as setLimitedLooksImpl,
  unlinkWatch as unlinkWatchImpl,
  WATCHES_ITEMS as WATCHES_ITEMSImpl,
  WATCHES_PACKAGE as WATCHES_PACKAGEImpl,
  watchMarks as watchMarksImpl,
} from "./src/declare.ts";
import { notesExpungedUnderHold as notesExpungedUnderHoldImpl } from "./src/flags.ts";
import { linksSeen as linksSeenImpl } from "./src/links.ts";
import { marksReader as marksReaderImpl } from "./src/marks.ts";
import { WATCHES_READINGS as WATCHES_READINGSImpl, watchesRebuild as watchesRebuildImpl } from "./src/readings.ts";
import {
  registerGovernmentReader as registerGovernmentReaderImpl,
  registerLimitedLooker as registerLimitedLookerImpl,
  registerMarkable as registerMarkableImpl,
  registerPlanReader as registerPlanReaderImpl,
  registerStandingQuestions as registerStandingQuestionsImpl,
  registerSubjectsReader as registerSubjectsReaderImpl,
} from "./src/slots.ts";
import { startWatches as startWatchesImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the corpus, its tables and its dependencies. Which
 *  body a document's meetings are, the links of watches to plans with their answers, and flags for a second look are
 *  exported, a link of a project's plan marked with that project. Watch marks never are, nor claims, nor what
 *  `notesExpungedUnderHold` tells, nor which entities a limited document names, which the next look makes again, nor what
 *  an AI judged of one, nor who wants no AI to look through what they hold. None asks who gave the team something, so none is a source's. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:25nyjs — A watch mark is read back only to the member who set it
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const WATCHES_PACKAGE: PackageDeclaration<CorpusScope> = WATCHES_PACKAGEImpl;

/** What the exported rows name, for an export: nothing a check follows. The composition root registers it with the
 *  package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const WATCHES_READINGS: OwnerReadings = WATCHES_READINGSImpl;

/** The handle, given by the composition root to the packages that fill its slots or read by it. */
export type Watches = Branded<object, "Watches">;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back: when each document is
 *  next looked at before a meeting is worked out anew, and the feed of notes expunged under a hold goes on past the
 *  last position given; and no AI looks through what a member holds until they say that it may (`setLimitedLooks`),
 *  since no copy holds what they had said. It arms no alarm. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const watchesRebuild: (watches: Watches) => OwnerRebuild = watchesRebuildImpl;

/** What is given at startup: the handle of `slice/following`; the store handle; the holds on ops, the record (with no
 *  bundle type), the scheduler and the catalog of items (with `WATCHES_ITEMS`); the handles of capture and review (how
 *  a document's source stands, and the newer ones of its address), withholding (by which it forgets a document
 *  expunged), standing acts (the pause), operations (one watch of an address, and the clock of meetings), entities,
 *  time, calendar and obligations; the reader of the active profiles' view, and of the zone the team's days are read in
 *  (`null` while it has stated none, when they are read in UTC); the readers of the contribute capability, of a
 *  caller's position in a project, of whether a member who makes no call has joined one, of a project's owners, of who
 *  administers, of whether a project is hidden, of every project there is, and of who is active; the scheduler's own
 *  context, by which obligations tell who may see a duty (`dutiesOutside`); whether an active profile lists a kind of
 *  lawful demand, as `slice/looks` is given it; the clock; and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type WatchesStart = {
  readonly following: Following;
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly capturing: Capturing;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly acts: StandingActs;
  readonly operating: Operating;
  readonly entities: Entities;
  readonly time: Time;
  readonly calendar: Calendar;
  readonly obligations: Obligations;
  readonly view: ViewReader;
  readonly zone: () => string | null;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly custody: CustodyReader;
  readonly hidden: HiddenReader;
  readonly everyProject: EveryProjectReader;
  readonly whole: () => CallContext;
  readonly activeMember: ActiveMemberReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What this package registers with the scheduler: three consumers, which fetch nothing and go on while fetching is
 *  paused; the last alone asks an AI. `watched-meetings`: once a day, and at once where a member names a body, it works out the coming meetings of the bodies that
 *  documents are watched for (`MeetingsNamed`), from the events and the calendars held; it wants no wake while no
 *  document is watched for a body's meetings. `limited-named`: once a day it looks which entities the text of each
 *  document limited to projects names (`SubjectsReader`), for `LIMITED_BEARS`; it wants no wake while the team limits
 *  none. A text is read again only once it or the registry's names changed. `limited-read`: once a day it finds which
 *  limited documents an AI is to look through and beside which questions, and then asks, a few parts of a text at a time
 *  (`LimitedLooker`), 200 documents a day at most. It wants no wake while no AI is tested for that and nothing judged is
 *  kept, nor while the team limits nothing. */
// canon:v4vvtc — What is followed, and how each is read
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:aqe6nw — What a consumer costs a team
export type WatchesConsumer = "watched-meetings" | "limited-named" | "limited-read";

/** Takes what is given; fills `registerReliers` of `slice/following`; registers with operations when a body's meetings
 *  come (`registerMeetingClock`) and who relies on a watch (`registerWatchReliers`); with withholding what it does as a
 *  document is expunged, for which the root names this package among `WithholdingStart.forgetters`: whose meetings the
 *  document is about, the marks on it and the flags with their notes go, and which entities it names and what an AI judged of
 *  it, these also where only a passage goes from it, so that it is none of `WithholdingStart.namesAlone`; its consumers and the producers of
 *  `WATCHES_ITEMS`; provides every op below; and returns the handle, or refuses. Called once by the composition root, at
 *  startup, after `startFollowing`, whose handle it takes; the slots below are then filled. */
// canon:yjtmcf — Watch mark
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const startWatches: (
  start: WatchesStart,
) => Outcome<
  Watches,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startWatchesImpl;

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
 *  held governs over the day expected for it, and one canceled earns no look, nor does the day that one was moved from.
 *
 *  It is a fact about the document, seen by whoever sees the document, and not about any watch of it: it says of nobody
 *  that they watch. Meetings are counted as the whole team sees them, so none known to one project alone moves a look
 *  that others can read. The next meeting is worked out at each reading, while the looks move once a day.
 *
 *  `removed` says that something read in a document, from which meetings of the body were expected, was removed since, and
 *  the day, so that a meeting may be missing here. It is what `expectedMeetings` of `substrate/calendar` answers in the
 *  caller's own sight, handed on as it is, and empty for whoever it tells nothing: for them the rest reads as though
 *  that had never been held. */
// canon:v4vvtc — What is followed, and how each is read
// canon:9z0z3r — Recurrence
// canon:m3nb22 — A count is a disclosure
// canon:tnxf4b — The removal of cited material is never silent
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
  readonly removed: readonly RemovedNote[];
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

/** Something running that a plan or a member relies on: something followed (`slice/following`), a policy's watch
 *  included; an address watched by `slice/operations`; a duty the team tracks; or a member's standing question. */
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

/** One link: the plan, the matters of it the watch serves (`null` for all), leaving out what the call may not see, and
 *  the watch; who linked them and when; the watch's last day, `null` for none set, and whether it has ended (a duty
 *  ends as the obligation does, and its day is the one its own link's answer gives); whether another open plan or
 *  another project that the call may see relies on it, which is said and never whose; whether the member is asked now
 *  whether to keep it, since when and why; and the answer, `null` for none. One that serves none but matters the call
 *  may not see is answered to it nowhere.
 *
 *  | From | By | To |
 *  |---|---|---|
 *  | none | `linkWatch` | open |
 *  | open | the plan closed or its promises met, nobody else relying on the watch, somebody to ask, and the watch running | due |
 *  | due | any of these no longer so, as when the watch ends or the plan is opened again | open |
 *  | due | `answerWatchQuestion` | answered, for good |
 *  | open, due | `unlinkWatch` | taken back, for good, and counted for nothing |
 *
 *  Whether it is due is worked out at each reading (`asked`), never kept. */
// canon:d3dtqn — Only a member links a watch to the plan that set it running
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:m3nb22 — A count is a disclosure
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

/** No link of that id is held, or the call may not see its plan, its watch or any matter it serves; the cases answer
 *  alike. */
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

/** Another open plan or another project that the call may see relies on the watch: a standing link of that plan, an
 *  answer to keep it for one until a day not passed, or the watch being that project's. It is not offered for
 *  stopping. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export type WatchReliedOn = "watch_relied_on";

/** Takes a link whose question is put to the caller, and the answer: keep the watch until a day, or stop it. Each
 *  link's question is asked once. One answer holds for every link of the watch whose question is then due to the same
 *  caller, so nobody is asked twice at once; every other link has its own question, asked in its turn while the watch
 *  still runs, and shows nothing of an answer given elsewhere.
 *
 *  The question is due once the plan is closed, or every promise the link's matters rest on is met, and while the watch
 *  runs. None is ever due of a policy's watch, which ends with the policy alone. It is put to the member who linked the
 *  watch; once they have left the team or may see the link no longer, to those owners of the plan's project who may see
 *  it; and where none active may, to the administrators who may. A link is seen by whoever sees its plan, its watch
 *  and, where it serves only some matters, one of these. While nobody left may see it the question waits, and the watch
 *  goes on. A standing question's is put to its own member alone. A watch that another open plan or project relies on,
 *  as far as whoever would be asked may see, is shown and not asked about, until none does.
 *
 *  Keeping sets the watch's last day, and stopping ends it now, by the owner's own act and in the caller's name: by
 *  `slice/following`, in this act's transaction, for what is followed (`stopOrKeep`); by `setWatchEnd` of
 *  `slice/operations` and `stopAct` of `slice/standing-acts` for an address; by its owner for a standing question.
 *  Where that owner refuses, its code is passed on and nothing is answered. An address's and a standing question's
 *  owner can't act in this act's transaction, so the answer is written first, as being carried out, under a claim that
 *  expires by itself, and stands once the owner has acted. Where the program stopped between, it counts at every later
 *  reading as given if the watch has ended, or if its last day is the one answered or was stated anew since by the same
 *  member; else as never given, and the question stands as before. So nobody is asked twice about what was done, and
 *  nothing is told as done that wasn't.
 *
 *  A duty is the team's and stays held with all its occurrences: only the caller's own being told of it ends, after the
 *  day or today (`dutyTold`), and every other member is told of it as before.
 *
 *  Admitted to a member's session. Stopping needs no capability. Keeping what is followed until a day is `setFollowEnd`
 *  of `slice/following`, and needs what that does: contribute and, where the follow is a project's, having joined
 *  it. */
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
 *  changes (`MARKED_CHANGED`). The mark is read back to that member alone. Admitted to a member's session; it needs no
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

/** A flag asking the team to look at an item again: the item; who raised it, when, and their note, `null` once it is
 *  expunged, and then by whom, when and on what ground (`expunged`); and who cleared it and when, `null` while it is
 *  open. A flag is open, then cleared; its note is held, then expunged, in either. */
// canon:2fvj3r — Expunging
// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
export type SecondLook = {
  readonly item: MarkedItem;
  readonly by: Actor;
  readonly at: Instant;
  readonly note: string | null;
  readonly expunged: { readonly by: Actor; readonly at: Instant; readonly ground: ExpungeGround["ground"] } | null;
  readonly cleared: { readonly by: Actor; readonly at: Instant } | null;
};

/** The longest note, in characters; it is one line. */
export const SECOND_LOOK_NOTE_MAX: 500 = SECOND_LOOK_NOTE_MAXImpl;

/** The note is blank, too long, or more than one line. Of one too long the refusal tells the `size` and the `bound` as
 *  facts (`RefusalFact`). */
export type NoteMalformed = "note_malformed";

/** The item has no open flag. */
export type NotFlagged = "not_flagged";

/** Takes an item and a note, and asks the team to look at the item again. An item has one open flag: where one stood it
 *  is answered as it is, and the note is not taken. The flag and its note are read by everyone who may see the item, so
 *  the screen says so before the act. It changes nothing of the item. Admitted to a session of a member who holds
 *  contribute. */
// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
export const flagSecondLook: Op<
  { readonly item: MarkedItem; readonly note: string },
  { readonly flag: SecondLook; readonly stood: boolean },
  ArgumentsMalformed | NotASession | CapabilityMissing | ItemUnknown | NoteMalformed,
  "authored"
> = flagSecondLookImpl;

/** Takes an item, and clears its open flag, which is kept with who cleared it. Admitted to a session of any member who
 *  holds contribute and may see the item. */
// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
export const clearSecondLook: Op<
  { readonly item: MarkedItem },
  SecondLook,
  ArgumentsMalformed | NotASession | CapabilityMissing | ItemUnknown | NotFlagged,
  "authored"
> = clearSecondLookImpl;

/** Takes an item (`null` for any), whether to read open flags alone, a position (or `null`) and a limit, and answers
 *  the flags on items the call may see, the latest first. Admitted to a member's session and to the assistant. */
// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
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

// ---- notes that may not be held ----

/** Takes an item and a ground, and expunges the note of every flag on it, open or cleared, leaving a tombstone and
 *  never the words, as the act of a named member. The flag stays, open where it was, with who raised it and when, and
 *  says that its note is expunged, by whom, when and on what ground (`SecondLook`). A note on a document that is itself
 *  expunged is gone already.
 *
 *  Any member who contributes and may see the item may, their own words or another's. While a litigation hold on the
 *  item stands, or it cannot be told, the confidential ground is refused; so it is, while any hold stands in the team,
 *  for an item that is no document and belongs to no project, an entity among them. The other grounds proceed, the
 *  tombstone saying that a hold stood; a lawful demand only of a kind an active profile lists. Admitted to a member's
 *  session. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeSecondLookNotes: Op<
  { readonly item: MarkedItem; readonly ground: ExpungeGround },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ItemUnknown
  | NothingToExpunge
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeSecondLookNotesImpl;

/** A position in the feed of notes expunged under a litigation hold. Positions only increase, and are no count. */
export type NotesPosition = Branded<number, "NotesPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the acts of
 *  `expungeSecondLookNotes` done while a litigation hold stood, or could not be asked, in order, each once however many
 *  notes it took, for the package that keeps the holds, which alone can tell the hold's placer and the administrators:
 *  that it was made, what the hold was asked of (`over`: the item flagged, or `null` where any hold in the team covers
 *  it, as for an entity), by which its placers are found, on what ground, by whom and when, and never of what. `next`
 *  is the position to read the next page after (the one given, when none is returned). It leaves with no export. Internal: it
 *  applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const notesExpungedUnderHold: (
  watches: Watches,
  after: NotesPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: NotesPosition;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: NotesPosition | null;
} = notesExpungedUnderHoldImpl;

// ---- the slots ----

/** What this package reads of plans. `seen` answers whether the call may see a plan, and `mattersSeen` those of its
 *  matters that the call may see. `standing` answers a plan's project, `null` for none; its matters, each with the
 *  projects by which it is seen (`seenBy`), or `null` where whoever sees the plan sees it, by which it is judged
 *  whether a member may see it whose call this is not; and when it was closed, `null` while it is open; or `null` for a
 *  plan not held or that cannot be read. `met` answers since when every promise that the matters given rest on (`null`
 *  for all of the plan's) has been met: `null` while one is not, where they rest on none, and where that cannot be
 *  told. The last two apply no sight. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export type PlanReader = {
  readonly seen: (ctx: CallContext, plan: Id<string>) => boolean;
  readonly mattersSeen: (ctx: CallContext, plan: Id<string>) => readonly Id<string>[];
  readonly standing: (plan: Id<string>) => {
    readonly project: Id<string> | null;
    readonly matters: readonly { readonly matter: Id<string>; readonly seenBy: readonly Id<string>[] | null }[];
    readonly closed: Instant | null;
  } | null;
  readonly met: (plan: Id<string>, matters: readonly Id<string>[] | null) => Instant | null;
};

/** Takes the handle and the reader the package that keeps plans offers, and registers it; there is one. Until it is, no
 *  watch is linked and no question asked. */
// canon:d3dtqn — Only a member links a watch to the plan that set it running
export const registerPlanReader: (watches: Watches, reader: PlanReader) => Outcome<true, SlotFilled> =
  registerPlanReaderImpl;

/** What this package needs of standing questions. `read` answers one to the call of the member who asked it, with its
 *  last day, whether it has ended and whose it is, and `null` to any other call. `keep` sets its last day and `stop`
 *  ends it, each as that member's own act in the call given, or refuses with the owner's code. */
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
export const registerStandingQuestions: (watches: Watches, questions: StandingQuestions) => Outcome<true, SlotFilled> =
  registerStandingQuestionsImpl;

/** What became of a marked thing, in the words every kind of thing shares: its state or stage moved; its own words were
 *  changed; or something was added to it or taken from it. What exactly, the thing's own page tells. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type MarkableChange = "state_moved" | "words_changed" | "parts_changed";

/** What this package reads of a kind of item that members mark and the team flags. `titled` answers an item's title to
 *  a call that may see it, `null` for one with no title, or refuses. `changes` answers what changed in it that the call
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
  watches: Watches,
  kind: string,
  reader: MarkableReader,
) => Outcome<true, MarkableKindTaken> = registerMarkableImpl;

/** Which entities some documents name, as `subjectsIn` of `slice/find` answers it: takes the call's context and documents,
 *  each with the `stands` it answered before or `null`; and answers as many of them as it read, in the order given and
 *  one at least, `named` being `null` where nothing changed. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
export type SubjectsReader = (
  ctx: CallContext,
  documents: readonly { readonly document: Id<string>; readonly was: string | null }[],
) => readonly {
  readonly document: Id<string>;
  readonly stands: string;
  readonly named: readonly { readonly entity: EntityId; readonly name: string }[] | null;
}[];

/** Takes the handle and the reader, and registers it; there is one. Until it is, no document is known to name anything,
 *  and `LIMITED_BEARS` tells of a question only where one of its legs rests on the material. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
export const registerSubjectsReader: (watches: Watches, reader: SubjectsReader) => Outcome<true, SlotFilled> =
  registerSubjectsReaderImpl;

/** Whether an institution is a government: takes the call's context and an entity of kind `institution`, and answers
 *  `true` for one that is, by what the call may see. The city is one and so is any other; a company, a nonprofit and a
 *  court are none, nor is one of which nothing tells. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
export type GovernmentReader = (ctx: CallContext, institution: EntityId) => Promise<boolean>;

/** Takes the handle and the reader, and registers it; there is one. Until it is, no institution is known to be a
 *  government, and the name of each counts for `LIMITED_BEARS`. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
export const registerGovernmentReader: (watches: Watches, reader: GovernmentReader) => Outcome<true, SlotFilled> =
  registerGovernmentReaderImpl;

/** A question that some project asks which anybody may learn of, as an AI's look needs it: its id and words, and each
 *  such project, with whether it lets an AI read for it. */
export type AskedElsewhere = {
  readonly question: Id<string>;
  readonly words: string;
  readonly projects: readonly { readonly project: Id<string>; readonly forAi: boolean }[];
};
/** What an AI's look through limited documents needs of others. Every function but the last two applies no sight.
 *
 *  - `isTested`: whether any AI passed the test for this work. While none did, nothing is looked through or asked.
 *  - `holder`: who holds a document now, `null` for nobody. `mayRead`: whether material limited to these projects, every
 *    one of them given, may be given to an AI, or that it can't be told now.
 *  - `stands`: a mark of a document's text as it stands, which changes with it; `null` while it is being read or has
 *    none. `text`: the same, with the units that may be sent, each with its page, `null` for none, and its length; and
 *    whether they are all of it: no page or picture of it stands unread, and nothing beside its own text or kept inside
 *    the team is left out.
 *  - `open`: the open questions, newest first. `asked`: one of them, or `null` where it isn't open, is kept to some
 *    projects, or is asked by no project that anybody may learn of.
 *  - `changed`: the questions that changed after a position (`null` for the start), with the next, which only increases.
 *  - `unit`: a unit's place and text as this call may read it, whether a machine read it from a picture and whether the
 *    file hides it, all as it stands now; or `null`.
 *  - `look`: puts the one question to an AI in the scheduler's call, as `limitedLooker` of `slice/assistant` does, and
 *    judges by itself what may be sent. A question it doesn't answer wasn't judged, which is no no. */
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export type LimitedLooker = {
  readonly isTested: () => boolean;
  readonly holder: (document: Id<string>) => Actor | null;
  readonly mayRead: (projects: readonly Id<string>[]) => "yes" | "no" | "untold";
  readonly stands: (document: Id<string>) => string | null;
  readonly text: (document: Id<string>) => {
    readonly stands: string;
    readonly units: readonly { readonly unit: number; readonly page: number | null; readonly characters: number }[];
    readonly isWhole: boolean;
  } | null;
  readonly open: () => readonly Id<string>[];
  readonly asked: (question: Id<string>) => AskedElsewhere | null;
  readonly changed: (
    after: number | null,
    limit: number,
  ) => { readonly questions: readonly Id<string>[]; readonly next: number | null };
  readonly unit: (
    ctx: CallContext,
    document: Id<string>,
    unit: number,
  ) => {
    readonly place: JsonValue;
    readonly text: string;
    readonly machineRead: boolean;
    readonly hidden: boolean;
  } | null;
  readonly look: (
    ctx: CallContext,
    asked: {
      readonly holder: Actor;
      readonly document: Id<string>;
      readonly units: readonly number[];
      readonly questions: readonly Id<string>[];
    },
  ) => Promise<
    Outcome<
      {
        readonly model: string;
        readonly version: string;
        readonly judged: readonly {
          readonly question: Id<string>;
          readonly bears: {
            readonly unit: number;
            readonly from: number;
            readonly to: number;
            readonly why: string | null;
          } | null;
        }[];
      },
      ForeignCode
    >
  >;
};

/** Takes the handle and what a look needs, and registers it; there is one. Until it is, no AI looks through anything, and
 *  the names decide. */
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
export const registerLimitedLooker: (watches: Watches, looker: LimitedLooker) => Outcome<true, SlotFilled> =
  registerLimitedLookerImpl;

// ---- for the packages below and above ----

/** Takes the handle, a member and a duty, and answers from when that member is no longer told of it, because they
 *  answered so when a plan of theirs ended: the last day they are told on, and since when that has held; or `null`
 *  while they are told as ever, having answered nothing of it, or having linked it since to a plan whose question they
 *  have not answered. It says nothing of any other member, and the duty itself stands whatever this says. It is for the
 *  packages that put a duty's dates before members. Internal: it applies no sight. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:m3nb22 — A count is a disclosure
export const dutyTold: (
  watches: Watches,
  member: Actor,
  duty: Id<string>,
) => { readonly until: string; readonly since: Instant } | null = dutyToldImpl;

/** Takes the handle, the call's context and links, and answers those of them that the call may see, taken back or not,
 *  in the order given: at once, in a call of any class. A link is seen here by whoever `planWatches` would show it to
 *  while it stood, so for a link that stands the two say the same. One left out may be one that the call may not see,
 *  one never made, or one whose watch or plan is gone from the record; the answer never says which. A watch that has
 *  ended leaves its link as it was, for as long as the watch's owner shows it; once the watch is expunged or deleted,
 *  so that its owner holds it no longer, the link is answered to nobody. It is for a package that kept links by their
 *  ids and tells of them later. */
// canon:m3nb22 — A count is a disclosure
export const linksSeen: (watches: Watches, ctx: CallContext, links: readonly WatchLinkId[]) => readonly WatchLinkId[] =
  linksSeenImpl;

/** What this package tells of one thing a search or a browse lists: whether the caller watches it, and its open flag
 *  for a second look, with who raised it, when and their note, `null` for none. Of a note expunged `note` is `null` and
 *  `expunged` says by whom, when and on what ground, as `SecondLook` does. */
// canon:25nyjs — A watch mark is read back only to the member who set it
// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
export type MarksTold = {
  readonly watched: boolean;
  readonly flagged: {
    readonly by: Actor;
    readonly at: Instant;
    readonly note: string | null;
    readonly expunged: SecondLook["expunged"];
  } | null;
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
export const marksReader: (watches: Watches) => MarksRead = marksReaderImpl;

// ---- what members are told ----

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

/** What an item that asks whether to keep a watch says: why it is asked. */
export type KeepOrStopCode = "plan_closed" | "promises_met";

/** Something a member marked changed: a Noticed item told to that member alone, once for each day on which it changed,
 *  with every change of the day that they may see. It leaves out a change that `FOLLOW_CHANGED` or `POLICY_CHANGED` of
 *  `slice/following` tells the same member, and is not raised for those alone, so nobody is told of one change twice. A
 *  difference between two versions of a dataset whose follow the member may see is no change here either, whether that
 *  follow or a version of it was marked; that its source is gone is. It is quieted by their mute or by taking the mark
 *  off. */
// canon:yjtmcf — Watch mark
// canon:25nyjs — A watch mark is read back only to the member who set it
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
export const MARKED_CHANGED: ItemKind<MarkedChangedCode> = MARKED_CHANGEDImpl;

/** A plan that relied on a watch ended: a To-do for each link whose question is due and whose watch nobody else that
 *  the one asked may see relies on, those one answer would settle being one item, addressed as `answerWatchQuestion`
 *  says. It leaves by that act, or by itself once the watch has ended or others rely on it again. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
// canon:yhdy2t — One check across many instances is one item with many instances
export const KEEP_OR_STOP: ItemKind<KeepOrStopCode> = KEEP_OR_STOPImpl;

/** A question that limited material may bear on: its words, and the discoverable projects that draw on it and that the
 *  material isn't shared with. */
export type LimitedBearing = {
  readonly question: QuestionListed["question"];
  readonly words: string;
  readonly projects: readonly { readonly project: Id<string>; readonly name: string }[];
};

/** Takes a document, and answers its holder the questions it may bear on, as `LIMITED_BEARS` judges, so that the act of
 *  sharing can offer those projects. It answers none, alike, for a document the caller doesn't hold, couldn't share now,
 *  or that goes along with another piece they hold. Admitted to a member's session, and to no assistant. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
export const limitedBearings: Op<
  { readonly document: string },
  readonly LimitedBearing[],
  ArgumentsMalformed | NotASession,
  "look"
> = limitedBearingsImpl;

/** Whether an AI may look by itself through what a member holds: it may, or they said that it may not, or a copy of the
 *  team was put back since, which holds nothing of what they had said, so that it may not until they say so. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export type LooksSaid = "on" | "off" | "off_since_put_back";
/** What an AI's look through a limited document came to, for its holder. `read`: when it was last read, by which AIs, and
 *  whether whole; `null` where none did or what one judged stands no longer, whatever the cause, and then the names in
 *  it decide. `bears`: the questions it was judged to bear on, each with its passages, word for word and with their
 *  places, whether a machine read them from a picture (`machineRead`) and whether the file hides them (`hidden`), and why,
 *  `null` where that can't be shown. `not`: those it was judged, read whole, not to bear on, each with
 *  a name in it that would else have told of the question, or `null`; of these no notice comes. A question read beside
 *  a part alone, or that the AI left out, is in neither. */
export type LimitedLook = {
  readonly looks: LooksSaid;
  readonly read: {
    readonly at: Instant;
    readonly by: readonly { readonly model: string; readonly version: string }[];
    readonly whole: boolean;
  } | null;
  readonly bears: readonly {
    readonly question: QuestionListed["question"];
    readonly words: string;
    readonly passages: readonly {
      readonly place: JsonValue;
      readonly words: string;
      readonly machineRead: boolean;
      readonly hidden: boolean;
      readonly why: string | null;
    }[];
  }[];
  readonly not: readonly {
    readonly question: QuestionListed["question"];
    readonly words: string;
    readonly named: string | null;
  }[];
};
/** Takes a document, and answers its holder what an AI's look through it came to; and `null`, alike, for one the caller
 *  doesn't hold or couldn't share now. Admitted to a member's session, and to no assistant. */
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
// canon:m3nb22 — A count is a disclosure
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const limitedLook: Op<
  { readonly document: string },
  LimitedLook | null,
  ArgumentsMalformed | NotASession,
  "look"
> = limitedLookImpl;
/** Takes whether an AI may look by itself through all that the caller holds, now or later. Once it may not, none does,
 *  and what one judged is told no more: the names alone decide. It is told to nobody else, and whoever holds nothing may
 *  say it too, so that it says nothing of who does. Admitted to a member's session; it needs no capability. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const setLimitedLooks: Op<
  { readonly on: boolean },
  { readonly looks: LooksSaid },
  ArgumentsMalformed | NotASession,
  "authored"
> = setLimitedLooksImpl;

/** What an item about limited material says: that it may bear on a question (`bears_on`, or `bears_on_first` where
 *  there is more than the item lists, with how much there is and how much it lists), with the question's words and the
 *  projects' names; and by what: all of it names something the question is about (`named_there`, with the names that
 *  stand there), a leg of the question rests on each piece (`cited_there`), or some pieces bear on it the one way and
 *  some the other (`both_there`, with the names); an AI read it and thinks so (`read_there`, with why, or
 *  `read_there_unsaid`, for several pieces too); or an AI thinks so of some and the rest bear on it otherwise
 *  (`several_ways`). */
export type LimitedBearsCode =
  | "bears_on"
  | "bears_on_first"
  | "named_there"
  | "cited_there"
  | "both_there"
  | "read_there"
  | "read_there_unsaid"
  | "several_ways";

/** Material that a member holds, limited to some projects, may bear on a question that another discoverable project draws
 *  on: a Noticed item told to that member alone, in their own session, once for each question. Its subject and its
 *  case are the question; its instances are the pieces of the member's material that bear on it, an archive with the
 *  files and copies that would go along being one, in the order they came in and 10 at most, of more than which it says
 *  how many there are; and its door is `shareWithProjects`, once for each piece listed, for just the projects that the
 *  holder picks.
 *  Its words name every discoverable project that draws on the question and that one of the pieces at least isn't shared
 *  with; which those are of one piece, `limitedBearings` answers. That a hidden project could use it is told in no way,
 *  even to a holder who is in it.
 *
 *  Material bears on a question, open or concluded, where a leg of the question rests on it, or where it names, by a name
 *  the registry holds or a reference resolved in it, an entity the question is about. The name of a company, a nonprofit
 *  or a court counts always; that of a government (`GovernmentReader`), such as the city itself, only where the question
 *  is about nothing narrower. Where an AI looked through it by itself beside an open question (`limitedLook`),
 *  what the AI judged stands in place of the names: that it bears on it, or, the whole being read, that it doesn't. What
 *  it didn't judge, or judged of a part alone, is never taken for a no. The holder decides whether it is of use. By the
 *  names alone, a question tied to no entity and a name written as the registry doesn't hold it are missed. Names are
 *  looked for once a day, so one in material just brought in may be told the day after.
 *
 *  Nobody else is told: not who else reads the material, nor an administrator, nor anybody in those projects, whether or
 *  not the holder shares it. It is worked out as it is read; what an AI judged is kept of the document alone. That a project has closed or concluded
 *  isn't told, nor taken into account, since a discoverable project doesn't show it. A piece leaves it once it is
 *  shared with every such project, opened, handed on or removed, or bears on the question no longer, and the item goes
 *  with the last. The member's mute quiets it for the question, material that they come to hold later among it; its key
 *  is the question's id, so it has the same if it comes back. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:aw74y2 — A discoverable project shows its existence and name, and accepts requests
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
// canon:sj6f3n — Everything "Noticed" carries the mark "Hint · machine work", and is called a hint, never a signal
export const LIMITED_BEARS: ItemKind<LimitedBearsCode> = LIMITED_BEARSImpl;

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each is seen
 *  only by whom it is told to, and names nothing that they may not see. An open flag for a second look is shown where
 *  its item is and among those browsed, and raises none. */
// canon:m3nb22 — A count is a disclosure
// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
export const WATCHES_ITEMS: readonly [typeof MARKED_CHANGED, typeof KEEP_OR_STOP, typeof LIMITED_BEARS] =
  WATCHES_ITEMSImpl;
