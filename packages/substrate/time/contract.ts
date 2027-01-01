// The contract of `substrate/time`: the time and events dimension. It holds the dates documents state (dated facts)
// apart from the happenings they attest (events), with their attestations, participants and cited relations; derives
// sequence, a happening's "when" and timelines on read; and holds what the assistant proposes of them. What is due,
// expected or late is `substrate/calendar`'s. All it holds is team-wide, in the meaning scope.

import type { DateTime } from "@civicsmith/found-civil-time";
import type {
  DimensionHold,
  EndGrades,
  Grade,
  RelationshipId,
  RelationshipKindName,
} from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type {
  DespiteHold,
  LimitAsked,
  NotedField,
  RemovedNote,
  RestingReader,
  StandsOutside,
} from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  OpenProposal,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type {
  AsJson,
  CitationRefused,
  CitedPassage,
  DocumentId,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
  Stale,
  Unchecked,
} from "@civicsmith/substrate-entities";
import {
  acceptTimeProposal as acceptTimeProposalImpl,
  addParticipant as addParticipantImpl,
  aliasAct as aliasActImpl,
  askForDate as askForDateImpl,
  attest as attestImpl,
  chooseGoverning as chooseGoverningImpl,
  correctParticipant as correctParticipantImpl,
  datedFactsFor as datedFactsForImpl,
  datesRemoved as datesRemovedImpl,
  EVENT_ID as EVENT_IDImpl,
  eventForAct as eventForActImpl,
  eventsFor as eventsForImpl,
  holdEventFound as holdEventFoundImpl,
  holdEvent as holdEventImpl,
  importSourceRows as importSourceRowsImpl,
  markDatedFactsStale as markDatedFactsStaleImpl,
  mergeEvents as mergeEventsImpl,
  openTimeProposals as openTimeProposalsImpl,
  proposeToTime as proposeToTimeImpl,
  readEvent as readEventImpl,
  recordDatedFacts as recordDatedFactsImpl,
  relateEvents as relateEventsImpl,
  relationsOfEvents as relationsOfEventsImpl,
  sequence as sequenceImpl,
  setAsideTimeProposal as setAsideTimeProposalImpl,
  setStatus as setStatusImpl,
  setWhere as setWhereImpl,
  splitEvent as splitEventImpl,
  statementsOf as statementsOfImpl,
  TIME_PACKAGE as TIME_PACKAGEImpl,
  TIME_WORK_KIND as TIME_WORK_KINDImpl,
  timeline as timelineImpl,
  whoWasSent as whoWasSentImpl,
  withdrawEventRelation as withdrawEventRelationImpl,
} from "./src/declare.ts";
import { dateGiven as dateGivenImpl, offReadBy as offReadByImpl } from "./src/events.ts";
import { timeExpungedUnderHold as timeExpungedUnderHoldImpl } from "./src/expunged.ts";
import {
  attestationSeen as attestationSeenImpl,
  datedFactOf as datedFactOfImpl,
  EVENTS_CONCERNING_MAX as EVENTS_CONCERNING_MAXImpl,
  eventAttestedOnce as eventAttestedOnceImpl,
  eventDateHeld as eventDateHeldImpl,
  eventDetails as eventDetailsImpl,
  eventDocuments as eventDocumentsImpl,
  eventGrade as eventGradeImpl,
  eventIdsConcerning as eventIdsConcerningImpl,
  eventKinds as eventKindsImpl,
  eventListed as eventListedImpl,
  eventMovesGone as eventMovesGoneImpl,
  eventOffs as eventOffsImpl,
  eventOf as eventOfImpl,
  eventPutOffFrom as eventPutOffFromImpl,
  eventsConcerning as eventsConcerningImpl,
  eventsListed as eventsListedImpl,
  eventsOfDays as eventsOfDaysImpl,
  eventsRemoved as eventsRemovedImpl,
  isDayUnfound as isDayUnfoundImpl,
  limitedTo as limitedToImpl,
  noHypothesisCited as noHypothesisCitedImpl,
  ownDaysOf as ownDaysOfImpl,
  registerDayReader as registerDayReaderImpl,
  registerFollowReader as registerFollowReaderImpl,
  registerHypothesisTest as registerHypothesisTestImpl,
  registerTimelineSource as registerTimelineSourceImpl,
  seenOrGone as seenOrGoneImpl,
  statedOrder as statedOrderImpl,
  teamTime as teamTimeImpl,
} from "./src/handle.ts";
import { eventMovesSeen as eventMovesSeenImpl } from "./src/moves-seen.ts";
import { timeRebuild as timeRebuildImpl } from "./src/put-back.ts";
import { TIME_READINGS as TIME_READINGSImpl } from "./src/readings.ts";
import {
  eventRelationChangesSeen as eventRelationChangesSeenImpl,
  eventRelationsChangedAfter as eventRelationsChangedAfterImpl,
} from "./src/relation-feed.ts";
import { eventsOutside as eventsOutsideImpl, eventsResting as eventsRestingImpl } from "./src/resting.ts";
import { startTime as startTimeImpl } from "./src/start.ts";

// ---- binding ----

/** What time declares to the store and to ops. */
export const TIME_PACKAGE: PackageDeclaration<MeaningScope> = TIME_PACKAGEImpl;

/** What time's rows name, for an export, by each table whose rows travel (an event's when travels as the rule it is
 *  derived by, so has none): nothing that a check follows, and no file or text. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const TIME_READINGS: OwnerReadings = TIME_READINGSImpl;

/** Time's handle: given by the composition root to the packages above, and through which the slots below are filled. */
export type Time = Branded<object, "Time">;

/** Takes time's handle, and returns what time does over its own tables once a team's copy is put back: every event's
 *  when is derived again from its attestations. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export const timeRebuild: (time: Time) => OwnerRebuild = timeRebuildImpl;

/** The one kind of work time asks for, a proposal in time that `proposeToTime` receives. Taking one up never has a member
 *  vouch for a legal or authored statement. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const TIME_WORK_KIND: WorkKind<JsonValue, TimeProposal> = TIME_WORK_KINDImpl;

/** What time is given at startup. */
export type TimeStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly jurisdiction: JurisdictionReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package (`kernel`) and carries its code
 *  (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what time is given (its work hold already bound with `TIME_WORK_KIND`); registers its event id kind as a row
 *  kind with `kernel/record` (an event is held while time holds it, standing or absorbed), its relationship kinds, its
 *  read and what it answers to a search (`TimeRecordType`, `TimeField`) with `kernel/dimension`, and two consumers with
 *  `kernel/scheduler`; provides every op below; and returns the handle, or refuses. Called once, at startup.
 *
 *  `when-rebuild` rebuilds, idempotently, each event's when that rested on an attestation one of whose documents was
 *  purged since, its dated fact's or its passage's, and sets off the cascade over each event whose date that moved.
 *  `when-expunged` does the same once such a document is expunged, as the record's feed of cascades tells at the next
 *  firing; an act on such an event before then tells of it first. It then removes, by an expunging on the document's own
 *  ground and by its member, what time read out of the document, with the words other rows hold of it and the proposals
 *  not decided that cite it. A hold that stops the removal is asked again a day later, and nobody is shown any of it
 *  meanwhile.
 *
 *  Where a document stays and its file gives way to a copy without a passage, the same goes of all that time read out of
 *  the old file: it counts for nobody from that moment, in any read or act here, the date it gave is told as moved, and it
 *  is removed, by the act the file gave way by. What is read in the copy stays. Whoever may see the document is told that
 *  something read there was removed, and the day (`Event.removed`, `Event.participantsRemoved`, `datesRemoved`). */
// canon:tnxf4b — The removal of cited material is never silent
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const startTime: (
  start: TimeStart,
) => Outcome<
  Time,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startTimeImpl;

// ---- the slots time declares ----

/** A slot was filled after time served its first call, or a one-filler slot twice. */
export type SlotClosed = "slot_closed";

/** The timeline's two lanes: what the bodies and people the record is about did, and what the team and the record
 *  did. */
// canon:0nkwpc — Lane
export type Lane = "what_they_did" | "what_we_did";

/** What a timeline source is asked: the timeline's set and its days. */
export type TimelineAsk = {
  readonly over: readonly Id<string>[];
  readonly from: string | null;
  readonly to: string | null;
};

/** One item a timeline shows: its id, its lane, its kind (a code of its owner's), its when (a band shown as a band;
 *  `null` placed nowhere), the passages it cites, the things it concerns, and the source that gave it (`time` for
 *  events). */
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
export type TimelineItem = {
  readonly id: Id<string>;
  readonly lane: Lane;
  readonly kind: string;
  readonly when: AsJson<DateTime> | null;
  readonly cites: readonly CitedPassage[];
  readonly concerns: readonly Id<string>[];
  readonly source: string;
};

/** A source of timeline items beside the events: takes the call's context and what is asked, and answers its items,
 *  each in its own lane, or refuses with its owner's code; and, where any can go with its document, tells what went. */
export type TimelineSource = {
  (ctx: CallContext, ask: TimelineAsk): Outcome<readonly TimelineItem[], ForeignCode>;
  readonly removed?: (ctx: CallContext, ask: TimelineAsk) => readonly RemovedNote[];
};

/** Another source holds that name, or the name is not lower-case words joined by underscores. */
export type SourceNameTaken = "source_name_taken";

/** Takes the handle, a source's name and the source, and adds it to what `timeline` reads; one per name. Filled with `substrate/money`'s money lane (the money facts concerning the set's events
 *  and entities, with their parties, in "what they did") and with the slices' sources of the team's own acts and the
 *  record's own acts (in "what we did"). */
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:dbfx2f — An event never holds an amount; the amount is a money fact
export const registerTimelineSource: (
  time: Time,
  name: string,
  source: TimelineSource,
) => Outcome<true, SlotClosed | SourceNameTaken> = registerTimelineSourceImpl;

/** Whether an id names a hypothesis: the inquiry's own judgment, which time holds no table of. */
export type HypothesisTest = (id: Id<string>) => boolean;

/** Takes the handle and the test, and registers it; there is one, `slice/understanding`'s, which judges an id by its form alone and reads no row. Every act that writes a world
 *  fact (an attestation, a participant, a relation; and in `substrate/calendar`, a placement or a recurrence, which
 *  asks by `noHypothesisCited`) refuses one citing a hypothesis; until the test is filled, such acts are refused
 *  `hypotheses_unreadable`. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export const registerHypothesisTest: (time: Time, test: HypothesisTest) => Outcome<true, SlotClosed> =
  registerHypothesisTestImpl;

/** Whether some member follows a body, or a proceeding, for every day of a period, given by its inclusive local days; or
 *  refuses with its owner's code. */
export type FollowReader = (
  ctx: CallContext,
  body: EntityId,
  from: string,
  to: string,
) => Outcome<boolean, ForeignCode>;

/** Takes the handle and the follow reader, and registers it; there is one, `slice/following`'s, which keeps members'
 *  following. `importSourceRows` asks it before writing; until it is filled, every import is refused
 *  `follows_unreadable`, since the machine writes events only for a body and period a member follows. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
export const registerFollowReader: (time: Time, reader: FollowReader) => Outcome<true, SlotClosed> =
  registerFollowReaderImpl;

/** Whether the words at a passage give a date's day, in whatever form they write it: `false` only where they were read
 *  whole and nothing in them could be that day; else, and for an imprecise date they don't write, `null`. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type DayReader = (ctx: CallContext, passage: CitedPassage, date: DateTime) => Promise<boolean | null>;

/** Registers the reader; there is one. Until it is, that can be told of no dated fact (`DatedFact.inText`). */
export const registerDayReader: (time: Time, reader: DayReader) => Outcome<true, SlotClosed> = registerDayReaderImpl;

// ---- what time answers to a search ----

/** The types of record time answers a search with, a closed list: a standing `event`; a standing `event_relation`; and
 *  a `dated_fact`. A proposal not taken up is none. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type TimeRecordType = "event" | "event_relation" | "dated_fact";

/** The fields a search may ask of time's records, a closed list; a record of a type that has no such field never
 *  matches a condition on it. `kind`: an event's, a relation's or a dated fact's. `status` and `role` (that some
 *  participant has it): an event's. `when`: an event's when or a dated fact's value. `grade`: an event's governing
 *  attestation's, a relation's assertion's or a dated fact's. `by`: who held or wrote it; of an event, who held the first
 *  attestation the call may see; and of a dated fact, who first drew it for something the call may see (`DrawnFor`),
 *  undetermined where it may see none of that. `recorded`: when. Each but `role` may order an answer.
 *
 *  A when is compared as the band it is: a comparison its band does not settle, and any on an event's when or status
 *  where the call may see none, is undetermined. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
export type TimeField = "kind" | "status" | "role" | "when" | "grade" | "by" | "recorded";

/** The parts time's records show, beside the fields above: a date's `precision` and `zone`; an event's stated `place`,
 *  the label of each entity taking part (`participant`), of the entity it took place at and of each it concerns
 *  (`concern`), and the `basis` of each testimony attesting it, as of a relation; a relation's two events (`from`,
 *  `to`); `unchecked`, the level at which a bound went unchecked, with `unchecked_why`; and a dated fact's `stale`,
 *  when a later reading no longer gave it. A search's words are matched against the place, the labels and the basis,
 *  and never against a code, an id or a grade.
 *
 *  An event is answered as `readEvent` answers it: resting on the attestations the call may see, with nothing that
 *  tells of any other, and left out where it may see none. Every other record is answered only where the call may see
 *  every document it rests on, and a relation only where it may see both events too.
 *
 *  Over days, an event and a dated fact are matched by their when; and a relation, which states no date, is
 *  undetermined. One look reads at most 2,000 of the records the call may see, and says so where that cut it; in the
 *  owner's own order the next page takes up where it stopped, and in an order asked for, only the records looked at are
 *  ordered. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:m3nb22 — A count is a disclosure
export type TimePart =
  | TimeField
  | "precision"
  | "zone"
  | "place"
  | "participant"
  | "concern"
  | "basis"
  | "from"
  | "to"
  | "unchecked"
  | "unchecked_why"
  | "stale";

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";

/** A reason, basis, statement or how a fact was checked is blank or past its limit, or, since nothing can cut it later,
 *  a member's reason begins with a web address, the statement of a definition's basis and how a fact was checked being
 *  such reasons. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type TextMalformed = "text_malformed";

/** A date is not a real date, or its zone is unknown, or its band is not one the engine reads. */
export type DateMalformed = "date_malformed";

/** A passage lies in no document the call's sight may see. */
export type PassageUnknown = "passage_unknown";

/** An entity named is unknown. */
export type EntityUnknown = "entity_unknown";

/** No event has that id, or the call's sight may not see it. */
export type EventUnknown = "event_unknown";

/** The act cites a hypothesis; the detail names it among its items. */
export type HypothesisCited = "hypothesis_cited";

/** The hypothesis test is not registered yet. */
export type HypothesesUnreadable = "hypotheses_unreadable";

/** The caller is not a member acting in their own session: a machine never confirms, decides or holds an event. */
export type NotAMember = "not_a_member";

/** The caller is not an administrator of the team. */
export type NotAnAdministrator = "not_an_administrator";

// ---- what time's acts take from outside ----

/** A date as every act of time's takes it: a day, a minute or a second written plainly (`YYYY-MM-DD`,
 *  `YYYY-MM-DDTHH:MM`, `YYYY-MM-DDTHH:MM:SS`), read in the jurisdiction's zone; an instant, in seconds and ending in
 *  `Z`; or a date-time with its precision and zone, an EDTF band among them. This type and those after it only name
 *  what an act takes as `unknown`: each act still judges what it is given, and refuses what is not of its shape. */
export type DateGiven = string | AsJson<DateTime>;

/** A date as a member reads it in a document, as `askForDate` takes it and `holdEventFound` takes its `date`: the
 *  passage that states it, its kind, the date, and how it was read. */
export type DateReadGiven = {
  readonly passage: CitedPassage;
  readonly kind: DatedFactKind;
  readonly value: DateGiven;
  readonly method: string;
};

/** One of the `facts` of `recordDatedFacts`: with the capture letter the reading earns, absent or `null` for
 *  undetermined. */
export type DatedFactGiven = DateReadGiven & { readonly grade?: "A" | "B" | "C" | null };

/** An attestation as an act takes it, as `AttestedBy` says, `directness` being `direct` where absent. `setStatus` and
 *  `setWhere` also take the id of one the event holds. */
export type AttestationGiven =
  | {
      readonly datedFact: DatedFactId;
      readonly passage: CitedPassage | null;
      readonly directness?: "direct" | "reported";
    }
  | {
      readonly testimony: { readonly basis: string; readonly date?: DateGiven | null };
      readonly directness?: "direct" | "reported";
    };

/** One of the `rows` of `importSourceRows`, as a source publishes it: its status is `scheduled` where absent, and any
 *  other part absent is none. The other acts take where an event took place as `Where` has it. */
export type SourceRowGiven = {
  readonly system: string;
  readonly key: string;
  readonly kind: EventKind;
  readonly date: DateGiven | null;
  readonly status?: EventStatus;
  readonly where?: string | null;
  readonly within?: string | null;
  readonly participants?: readonly {
    readonly entity: EntityId;
    readonly role: Role;
    readonly vote?: string | null;
  }[];
};

// ---- dated facts ----

/** A dated fact's kind, a closed list. */
// canon:gfac3f — A dated fact is one of a closed list of kinds
export type DatedFactKind =
  | "meeting"
  | "adopted"
  | "effective"
  | "signed"
  | "entered"
  | "issued"
  | "published"
  | "received"
  | "hearing"
  | "period_covered"
  | "edited";

/** A dated fact's id. Made only by time. */
export type DatedFactId = Branded<string, "DatedFactId">;

/** One thing a dated fact was drawn for: what asked for the document, a finding that cites it (an event held from it by
 *  `holdEventFound` among them) or a member's request; the proposal a member took up, told where that proposal answers
 *  no request, or one the call may see, and to the member who took it up; or the member who asked for the date
 *  themselves (`askForDate`), told to that member alone. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export type DrawnFor =
  { readonly asked: Id<string> } | { readonly proposal: WorkProposalId } | { readonly member: Actor };

/** A document's own stated date: which document and which passage, its kind, its value with its precision and zone
 *  (an imprecise date a band, never a guessed day), how it was read, and its grade on the capture scale. It is never
 *  the happening it may attest. It is `stale` where a later reading of its document no longer gives it. `inText`: whether
 *  the passage's words, as last read when the date was given, give that day; `null` where that can't be told. Only where
 *  it is `true` may the day be told as the document's own; else it is as whoever gave it read it. `drawnFor` is
 *  each thing it was drawn for that the call may see, in the order drawn: an empty list says that the call may
 *  see none of these, and never that it was for nothing. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:ez06sk — Dated fact
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
// canon:exh7c2 — Every world date-time is held with its precision and its zone
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export type DatedFact = {
  readonly id: DatedFactId;
  readonly passage: CitedPassage;
  readonly kind: DatedFactKind;
  readonly value: AsJson<DateTime>;
  readonly method: string;
  readonly grade: Grade;
  readonly inText: boolean | null;
  readonly drawnFor: readonly DrawnFor[];
} & Unchecked &
  Stale;

/** The document was not cited or requested by a member: no dated fact is drawn from it. */
export type DocumentNotRequested = "document_not_requested";

/** Takes a document, what it was asked for, and the dates the slice that reads documents drew from it (each
 *  `{ passage, kind, value, method, grade }`: a passage of the document, the kind, the date with its precision and zone
 *  or written plainly in the jurisdiction's zone, how it was read, and the capture letter or `null`), and holds them as
 *  dated facts; one already held is answered, not held twice, and keeps each thing it was drawn for; and where its
 *  grade was undetermined, it takes a letter then given, with how it was read, and so does every attestation resting on
 *  it. What asked is something the call must see: a bundle other than the document with a standing edge to it, as a
 *  finding that cites it holds; or a row, as a member's request to interpret a part of it is, which the record can only
 *  say is held and seen, so that it is of this document is the caller's word. Drawn only for a document a member cites
 *  or requests, which is released for use. The scheduler is admitted, since that slice reads what a member asked for in
 *  the background. It carries no rung, on the ground of machinery. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
export const recordDatedFacts: Op<
  { readonly document: string; readonly requestedBy: string; readonly facts: readonly unknown[] },
  readonly DatedFact[],
  ArgumentsMalformed | CitationRefused | PassageUnknown | DateMalformed | DocumentNotRequested,
  "authored"
> = recordDatedFactsImpl;

/** Takes a date as the member reads it in a document released for use (`DateReadGiven`), and holds it as a dated fact
 *  for the member who asks, though nothing of theirs cites the document: their asking is what it is drawn for
 *  (`DrawnFor`). Its grade is undetermined until `recordDatedFacts` gives the same date at the same passage with a
 *  letter. One already held is answered with the grade it has, not held twice, and one that is stale stays marked. It
 *  carries no rung, on the ground of an observation. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export const askForDate: Op<
  { readonly passage: unknown; readonly kind: string; readonly value: unknown; readonly method: string },
  DatedFact,
  ArgumentsMalformed | CitationRefused | NotAMember | PassageUnknown | DateMalformed,
  "authored"
> = askForDateImpl;

/** Takes a document and the ids of dated facts it holds (at most 500), and marks as stale those that a new reading of
 *  it no longer gives, saying how many it marked: one the document does not hold, or that is marked already, is passed
 *  over. Nothing is removed: each fact, and each event attested by it, still reads as it did, with the mark, until
 *  `recordDatedFacts` is given the same date at the same passage again. Called, as that is, by the slice that reads
 *  documents. It cites nothing new, so a document no longer in use does not refuse it. It carries no rung, on the
 *  ground of machinery. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export const markDatedFactsStale: Op<
  { readonly document: string; readonly facts: readonly string[] },
  { readonly document: Id<string>; readonly marked: number },
  ArgumentsMalformed | PassageUnknown,
  "authored"
> = markDatedFactsStaleImpl;

/** Takes a document, and answers its dated facts, in the order drawn. Here and in every read and act of time's, a dated
 *  fact is seen by whoever may see its document, whatever it was drawn for; only `drawnFor` here tells what that was,
 *  and only as far as the call may see it. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const datedFactsFor: Op<
  { readonly document: string },
  readonly DatedFact[],
  ArgumentsMalformed | PassageUnknown,
  "look"
> = datedFactsForImpl;

/** Takes a document, and answers what the call is told went of what time read in it: the dates it states of itself, and
 *  the happenings that a passage of it states. For a letter that stays while its file gave way, that something read there
 *  was removed, and the day, for whoever may see all it was read in (`removedNotes` of `kernel/passages`); else nothing.
 *  It is shown beside `datedFactsFor`, and is the one place where an event that such a letter alone attested, which then
 *  reads as unknown, is told of. The note stays when one of them is read again, since that brings no other back. */
// canon:tnxf4b — The removal of cited material is never silent
export const datesRemoved: Op<
  { readonly document: string },
  readonly RemovedNote[],
  ArgumentsMalformed | PassageUnknown,
  "look"
> = datesRemovedImpl;

// ---- events ----

/** An event's id kind: prefix `EVT`, opaque. */
export const EVENT_ID: IdKind<"EVT"> = EVENT_IDImpl;

/** An event's id. */
export type EventId = Id<"EVT">;

/** An event's kind, a closed list. */
// canon:8mm5c3 — An event's kind is one of a closed list
export type EventKind =
  | "meeting"
  | "vote"
  | "adoption"
  | "enactment"
  | "signing"
  | "award"
  | "payment"
  | "transfer"
  | "filing"
  | "order"
  | "hearing"
  | "issuance"
  | "publication"
  | "statement"
  | "communication"
  | "appointment"
  | "departure"
  | "inspection"
  | "discretion"
  | "waiver"
  | "assessment"
  | "renewal"
  | "termination"
  | "expiry"
  | "other";

/** An event's status: a canceled meeting is one event with a status, never a missing event. */
// canon:32j4h4 — A canceled meeting is one event with a status, never a missing event
export type EventStatus = "scheduled" | "canceled" | "postponed" | "rescheduled" | "moved_online";

/** An attestation's id, opaque: a count would tell of those resting on documents a caller may not see. Made only by
 *  time. */
// canon:dcw5xt — An id carries no count and is never issued again
export type AttestationId = Branded<string, "AttestationId">;

/** What an attestation rests on: a captured document's dated fact, cited and its date never copied, with the passage
 *  that states the happening (its status, a participant or a relation; `null` where the dated fact's own passage does),
 *  which never gives the when; a source's own row with the source's identifier; or a member's testimony with its stated
 *  basis. A captured document attests only through a dated fact, drawn first (`recordDatedFacts`, `askForDate`) or with
 *  the event (`holdEventFound`). An act given an attestation from outside takes `{ datedFact, passage }` or
 *  `{ testimony: { basis, date } }` (the date the testimony states, or `null`), either with `directness` (`direct` by
 *  default); a source's row attests only through `importSourceRows`. */
// canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export type AttestedBy =
  | { readonly datedFact: DatedFactId; readonly passage: CitedPassage | null }
  | { readonly sourceRow: { readonly system: string; readonly key: string } }
  | { readonly testimony: { readonly author: Actor; readonly basis: string } };

/** One record's support for an event: its id, what it rests on, whether it states the happening directly or reports
 *  it, its grade, and whether it is the governing one. `unchecked` is of the passage stating the happening; the dated
 *  fact says so of its own. `stale` and `inText` are of the dated fact it rests on, and absent where it rests on none. */
// canon:5bg7fg — Attestation, of an event
// canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
export type Attestation = {
  readonly id: AttestationId;
  readonly by: AttestedBy;
  readonly directness: "direct" | "reported";
  readonly grade: Grade;
  readonly governs: boolean;
  readonly inText?: boolean | null;
} & Unchecked &
  Stale;

/** A participant's role, a closed list. There is no payer or payee: the money fact owns its parties. */
// canon:d5zbg0 — A participant's role is one of a closed list
// canon:xp1dra — There is no payer or payee role
export type Role =
  | "actor"
  | "organizer"
  | "mover"
  | "seconder"
  | "voted"
  | "present"
  | "speaker"
  | "sender"
  | "recipient"
  | "copied"
  | "signatory"
  | "decider"
  | "author"
  | "implementer"
  | "party"
  | "subject";

/** A participant's id, prefix `PAR`, a row kind registered with `kernel/record`, so a finding may cite the
 *  participant it rests on. Made only by time. */
export type ParticipantId = Branded<string, "ParticipantId">;

/** An entity that took part, with its role, citing the attestation that states it; never text, and never filled in
 *  from who held an office on the date. A vote's value is kept where the document states one. */
// canon:4q45t8 — Participant, in an event
// canon:369ryw — A participant is an entity with a role, as a document states it, never text
// canon:vehp3e — Each participant cites the attestation that states it
// canon:j67j3p — A participant is never filled in from who held the office on the date
export type Participant = {
  readonly id: ParticipantId;
  readonly entity: EntityId;
  readonly role: Role;
  readonly attestation: AttestationId;
  readonly vote: string | null;
};

/** A relation between events, a closed list, cited, with no generic "related": a sub-event is `within` a larger one,
 *  and `precedes` is an order a member records only where the dates leave it undetermined. */
// canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
// canon:rbda4a — "Precedes" is a cited order a member records only where the dates leave the order undetermined
export type EventRelationKind =
  "authorizes" | "answers" | "amends" | "reverses" | "stated_cause" | "precedes" | "within";

/** A relation between two events: its id (opaque), kind and ends, its two grades never combined (its attestation's, and
 *  its ends' governing attestations'), and the attestation it rests on. */
// canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
// canon:4gc66g — Cause is stated, never inferred, and a source's stated cause is held as that source's claim
export type EventRelation = {
  readonly id: RelationshipId;
  readonly kind: EventRelationKind;
  readonly from: EventId;
  readonly to: EventId;
  readonly assertion: Grade;
  readonly ends: EndGrades;
  readonly attestation: AttestationId;
};

/** An event: its id, kind and status; its when, derived with precision and zone from the attestation that governs among
 *  those the call may see, as though the event held no other (`null` when none of them states one); where, if known; its
 *  participants; what it concerns; the larger event it is within, as the call may see it (held with the event, where it
 *  sees that event and the attestation stating it, else by a `within` relation through an attestation it may see; where
 *  what the call sees would have an event lie within itself, the statement attested last counts for nothing); its
 *  attestations; and the old identifiers of acts that are its aliases.
 *  `putOff` says that it was put off and its new day is not known, as the call may see it, so that nothing is timed from
 *  the day it holds: its status is `postponed`; or `rescheduled` while its when is not settled to be another day than the
 *  one it held when it was put off. A date its status's attestation states is its when only once that attestation
 *  governs (`chooseGoverning`). An event first held as `rescheduled` was put off from the day it was held with, which
 *  may be the old one; and where the new day was made to govern before the status was set, the status tells it only by
 *  resting on the attestation that states that day.
 *
 *  Its kind, status and where are the latest an attestation the call may see states, and each attests the kind that
 *  whoever added it read: a status only hidden attestations state is `null`, undetermined, and such a where reads as not
 *  known. `kindBy` and `statusBy` are the attestations its kind and its status are read from, so what is derived from
 *  either is shown only to who may see it stated; after a split each may be one the other event holds. `kindBy` is
 *  `null` where no attestation the call sees states the kind and it reads as held; `statusBy`, with its status.
 *
 *  `removed` tells that something read of the event was removed since, and the day: a day, its kind, its
 *  status, where, what it concerns, the larger event, a relation. `participantsRemoved` tells it of who took part, and, of
 *  what went as confidential, only to whoever could see the document removed too. Each tells only a call that may see all
 *  that it was read in (`removedNotes` of `kernel/passages`), is empty where nothing went, and stays though another
 *  record, or the letter's copy, states the like. */
// canon:gg86z4 — Event
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:dbfx2f — An event never holds an amount; the amount is a money fact
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type Event = {
  readonly id: EventId;
  readonly kind: EventKind;
  readonly kindBy: AttestationId | null;
  readonly status: EventStatus | null;
  readonly statusBy: AttestationId | null;
  readonly putOff: boolean;
  readonly when: AsJson<DateTime> | null;
  readonly where: Where;
  readonly participants: readonly Participant[];
  readonly concerns: readonly Id<string>[];
  readonly within: EventId | null;
  readonly attestations: readonly Attestation[];
  readonly aliases: readonly string[];
  readonly removed: readonly RemovedNote[];
  readonly participantsRemoved: readonly RemovedNote[];
};

/** The kind, status, role or relation kind is not one of its list. */
export type VocabularyUnknown = "vocabulary_unknown";

/** No attestation, participant or relation of that id belongs to the event, or no dated fact has that id. */
export type PartUnknown = "part_unknown";

/** The event's when could not be rebuilt in the same transaction; nothing is served stale. */
export type WhenStale = "when_stale";

/** A precedes relation names a pair whose dates already settle the order. */
export type OrderSettled = "order_settled";

/** No event would remain with an attestation the caller may see. */
export type SplitEmpty = "split_empty";

/** Where an event took place, as given: an entity (a place or a body's chamber), or the words a document states, or
 *  `null` where not known. */
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
export type Where = { readonly entity: EntityId } | { readonly stated: string } | null;

/** Takes a kind, a status, the first attestation (a dated fact, a source's row, or a member's testimony), where it took
 *  place (or `null`), what the event concerns and the event it is within (or `null`), all as that attestation states
 *  them, and holds the event as the member's act. No event is created only to join two readings or to stand for an
 *  aggregate. It carries no rung, on the ground of an observation. */
// canon:e21cm5 — From a document to an event: a member holds an event from a cited passage, and further records attest it
// canon:588ywb — No event is created only to join two readings or to stand for an aggregate
export const holdEvent: Op<
  {
    readonly kind: string;
    readonly status: string;
    readonly attestation: unknown;
    readonly where: unknown;
    readonly concerns: readonly string[];
    readonly within: string | null;
  },
  Event,
  | ArgumentsMalformed
  | CitationRefused
  | NotAMember
  | VocabularyUnknown
  | PassageUnknown
  | PartUnknown
  | EntityUnknown
  | TextMalformed
  | EventUnknown
  | HypothesisCited
  | HypothesesUnreadable
  | WhenStale
  | DateMalformed,
  "authored"
> = holdEventImpl;

/** Takes a happening a member found in a document, such as an agenda or minutes: the passage that states it, the date
 *  that gives its when, whether the document states the happening directly or only reports it (`directness`, `direct`
 *  or `reported`, as `Attestation` has it), and the rest as `holdEvent` takes it; and holds the event as the member's
 *  act, attested by that document. The date is one the same document states: the id of a dated fact held of it, or the
 *  date as the member reads it there (`DateReadGiven`), held as a dated fact as `askForDate` holds it, in the event's
 *  own transaction. Either is then drawn for the event, which cites the document (`DrawnFor`). It carries no rung, on
 *  the ground of an observation. */
// canon:e21cm5 — From a document to an event: a member holds an event from a cited passage, and further records attest it
// canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
export const holdEventFound: Op<
  {
    readonly kind: string;
    readonly status: string;
    readonly passage: unknown;
    readonly date: unknown;
    readonly directness: string;
    readonly where: unknown;
    readonly concerns: readonly string[];
    readonly within: string | null;
  },
  Event,
  | ArgumentsMalformed
  | CitationRefused
  | NotAMember
  | VocabularyUnknown
  | PassageUnknown
  | PartUnknown
  | EntityUnknown
  | TextMalformed
  | EventUnknown
  | HypothesisCited
  | HypothesesUnreadable
  | WhenStale
  | DateMalformed,
  "authored"
> = holdEventFoundImpl;

/** Takes an event and a further attestation, and adds it, rebuilding the event's when in the same transaction. Where that
 *  moves the event's date, as a first day does (`CascadeReach`), the cascade is set off over the event's direct
 *  dependents, and what it reached and could not reach is answered with the event. It carries no rung, on the ground of
 *  an observation. */
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
export const attest: Op<
  { readonly event: string; readonly attestation: unknown },
  Event & { readonly cascade: CascadeReach },
  | ArgumentsMalformed
  | CitationRefused
  | NotAMember
  | EventUnknown
  | PassageUnknown
  | PartUnknown
  | TextMalformed
  | DateMalformed
  | HypothesisCited
  | HypothesesUnreadable
  | WhenStale,
  "authored"
> = attestImpl;

/** Why a moved date's or a corrected participant's dependents were not all flagged: `other_scope`, one is, or may be, held
 *  in a scope that this commit cannot flag (`CascadeReach`). */
export type CascadeLimit = "other_scope";

/** What an act that moves an event's date, or corrects a participant, reached through `kernel/record`'s cascade (cause
 *  `date_moved` over the event and those absorbed into it, or `participant_corrected` over the participant, its event and
 *  those absorbed into that): the dependents that the call may see, `flagged` in time's scope and `named` in another
 *  team-wide one; and each such fact whose dependents this commit could not all reach, with why. It reads no project's
 *  scope, so every one of them is answered `other_scope`, and the owners of what other scopes hold replay the cascade
 *  there from the record's feed (`cascadesSetOff`).
 *
 *  An event's date moves where what somebody read as its when, or what it gives to what is dated by it (`dateGiven`), is
 *  another now, or none: it is canceled or put off, or stands again, or is given a first day; for all, or only for those
 *  who see the attestations that tell it. Whichever act moves it sets the cascade off in its own transaction, once over
 *  the event and once over each absorbed into it; one that moves it for nobody sets off none. Where an attestation hidden
 *  from the caller alone moved it, the act's answer holds nothing of it. Who could see a document that was purged is not
 *  known afterward, so a purge moves a date where it would for somebody who saw any of them. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type CascadeReach = {
  readonly flagged: readonly Id<string>[];
  readonly named: readonly Id<string>[];
  readonly unreached: readonly { readonly fact: EventId | ParticipantId; readonly why: CascadeLimit }[];
};

/** Takes an event, where it took place (or `null` for not known) and the attestation that states it, and records it.
 *  A further attestation is added as `attest` adds it, and `cascade` tells what it tells there. Rung: reversible, by
 *  setting it again. */
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
export const setWhere: Op<
  { readonly event: string; readonly where: unknown; readonly attestation: unknown },
  Event & { readonly cascade: CascadeReach },
  | ArgumentsMalformed
  | CitationRefused
  | NotAMember
  | EventUnknown
  | EntityUnknown
  | PassageUnknown
  | PartUnknown
  | TextMalformed
  | DateMalformed
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = setWhereImpl;

/** Takes an event, one of its attestations and a reason, and makes it the governing one, rebuilding the when; where
 *  the date moves, the cascade is set off over the event's direct dependents, which are flagged, never rewritten, and
 *  what it could not reach is answered. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
export const chooseGoverning: Op<
  { readonly event: string; readonly attestation: string; readonly reason: string },
  { readonly event: Event; readonly cascade: CascadeReach },
  ArgumentsMalformed | CitationRefused | NotAMember | EventUnknown | PartUnknown | TextMalformed | WhenStale,
  "authored"
> = chooseGoverningImpl;

/** Takes an event, a status and the attestation that states it, and records the status. Where that moves the event's
 *  date, as canceling it, putting it off or setting it back does (`CascadeReach`), the cascade is set off as for
 *  `chooseGoverning`, and what it reached and could not reach is answered with the event. Rung: reversible, by setting
 *  it again. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
export const setStatus: Op<
  { readonly event: string; readonly status: string; readonly attestation: unknown },
  Event & { readonly cascade: CascadeReach },
  | ArgumentsMalformed
  | CitationRefused
  | NotAMember
  | EventUnknown
  | VocabularyUnknown
  | PassageUnknown
  | PartUnknown
  | TextMalformed
  | DateMalformed
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = setStatusImpl;

/** Takes an event, an entity, a role, the attestation that states it and a vote's value (or `null`), and adds the
 *  participant. It carries no rung, on the ground of an observation. */
// canon:vehp3e — Each participant cites the attestation that states it
export const addParticipant: Op<
  {
    readonly event: string;
    readonly entity: string;
    readonly role: string;
    readonly attestation: string;
    readonly vote: string | null;
  },
  Participant,
  ArgumentsMalformed | CitationRefused | NotAMember | EventUnknown | EntityUnknown | VocabularyUnknown | PartUnknown,
  "authored"
> = addParticipantImpl;

/** Takes a participant, the entity it now resolves to and a reason, and corrects it forward; what depended on it is
 *  noticed through the cascade, and what the cascade could not reach is answered. */
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
export const correctParticipant: Op<
  { readonly participant: string; readonly entity: string; readonly reason: string },
  { readonly participant: Participant; readonly cascade: CascadeReach },
  ArgumentsMalformed | NotAMember | PartUnknown | EntityUnknown | TextMalformed,
  "authored"
> = correctParticipantImpl;

/** Takes the event kept, the event absorbed and a reason, and merges them, rebuilding the when in the same
 *  transaction; the absorbed id becomes an alias. What each attestation states of either event stays stated by it. Where
 *  the two state otherwise, the kept event's kind, status, where, when and larger event stand for whoever sees them
 *  stated, and the absorbed one's for whoever sees only those; neither lies within the other any more, nor, as `Event`
 *  has it, within itself. Where the kept event's date moves, or the absorbed one's, whose id gives the kept
 *  one's now, the cascade is set off as for `chooseGoverning`. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export const mergeEvents: Op<
  { readonly keep: string; readonly absorb: string; readonly reason: string },
  { readonly event: Event; readonly cascade: CascadeReach },
  ArgumentsMalformed | NotAMember | EventUnknown | TextMalformed | WhenStale,
  "authored"
> = mergeEventsImpl;

/** Takes an event, the attestations that move to a new event and a reason, and splits it, rebuilding both whens in
 *  the same transaction. Where the kept event's date moves, the cascade is set off as for `chooseGoverning`. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export const splitEvent: Op<
  { readonly event: string; readonly attestations: readonly string[]; readonly reason: string },
  { readonly kept: Event; readonly split: Event; readonly cascade: CascadeReach },
  ArgumentsMalformed | NotAMember | EventUnknown | PartUnknown | SplitEmpty | TextMalformed | WhenStale,
  "authored"
> = splitEventImpl;

/** Takes two events, a relation kind and the attestation it rests on, and relates them. Rung: reversible, by
 *  `withdrawEventRelation`. */
// canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
// canon:xhc8th — Event relations are kept apart from the lines between organizations and from the relations between laws
export const relateEvents: Op<
  { readonly from: string; readonly to: string; readonly kind: string; readonly attestation: unknown },
  EventRelation,
  | ArgumentsMalformed
  | CitationRefused
  | NotAMember
  | EventUnknown
  | VocabularyUnknown
  | PassageUnknown
  | PartUnknown
  | OrderSettled
  | TextMalformed
  | DateMalformed
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = relateEventsImpl;

/** Takes a relation and a reason, and withdraws it, the withdrawal kept. */
export const withdrawEventRelation: Op<
  { readonly relation: string; readonly reason: string },
  { readonly relation: RelationshipId },
  ArgumentsMalformed | NotAMember | PartUnknown | TextMalformed,
  "authored"
> = withdrawEventRelationImpl;

/** The act's identifier is already an alias of another event. */
export type ActAliased = "act_aliased";

/** Takes an old identifier of an act a determination judges and an event, and makes the identifier an alias of the
 *  event. The caller gives their reason, which the event's history keeps; no act parts them again. Rung: reasoned. */
// canon:ca7gvc — The act a determination judges is an event
export const aliasAct: Op<
  { readonly act: string; readonly event: string; readonly reason: string },
  Event,
  ArgumentsMalformed | NotAMember | EventUnknown | ActAliased | TextMalformed,
  "authored"
> = aliasActImpl;

/** The body is not one a member follows for that period, as the follow reader answers. */
export type BodyNotFollowed = "body_not_followed";

/** No follow reader is registered, or it refused. */
export type FollowsUnreadable = "follows_unreadable";

/** Takes a followed body, or the proceeding whose register is followed, a period and the rows the source itself
 *  publishes, each with the source's own identifier (`{ system, key, kind, date, status, where, within, participants
 *  }`: the identifier, the event's kind, the date the row states or `null`, its status, the words of where, the key of
 *  the row of the larger event, and each participant's entity, role and vote), and writes the events they state,
 *  attested by those rows, each concerning the body; a row dated outside the period is refused as not followed. A row
 *  already imported is matched by its identifier, and what it states now is taken over:
 *
 *  - Where the day or the status it states moves the event's date (`CascadeReach`), the cascade is set off. A date written
 *    plainly, with no zone of its own, has not moved where only the team's zone changed since: the event is read in the
 *    new zone.
 *  - Another place takes the place of the one it stated and is the latest stated; a row that states none leaves
 *    the one held, and a place a member stated is never taken away.
 *  - Another vote of somebody, or another mover or seconder, corrects that participant forward, with the cascade, as
 *    `correctParticipant` does; whom a member resolved the participant to stays, unless the row names somebody else. Of two
 *    votes it once stated of one person, the one it no longer states gives way likewise. A participant or a vote the row
 *    no longer states stays: a row may be read in part.
 *
 *  It answers the events written, those whose day is another or none by what the call may see, those of whom a
 *  participant was corrected, and what the cascade reached and could not reach.
 *
 *  `mark` is the caller's own opaque text, at most 200 characters, one for each handing on of one set of rows, or
 *  `null`. What was done for each row is kept under it in the same transaction, so a caller stopped before it kept the
 *  answer gives the same rows again under it, and is told that too, each event once in each list, by the event the row
 *  attests now. A row that then states the same brings nothing in again, but that its event may be set within the larger
 *  one it states; `cascade` tells of this call alone. Nothing tells of another mark.
 *
 *  The only way the machine writes an event by itself. No rung: machinery. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
export const importSourceRows: Op<
  {
    readonly body: string;
    readonly from: string;
    readonly to: string;
    readonly rows: readonly unknown[];
    readonly mark?: string | null;
  },
  {
    readonly written: readonly EventId[];
    readonly moved: readonly EventId[];
    readonly corrected: readonly EventId[];
    readonly cascade: CascadeReach;
  },
  ArgumentsMalformed | EntityUnknown | DateMalformed | BodyNotFollowed | FollowsUnreadable,
  "authored"
> = importSourceRowsImpl;

// ---- reading events ----

/** Takes an event, and answers it. */
export const readEvent: Op<{ readonly event: string }, Event, ArgumentsMalformed | EventUnknown | WhenStale, "look"> =
  readEventImpl;

/** A relation that stands, as `EventRelation` has it but with the whole of the attestation it rests on, and who recorded
 *  it and when. That attestation gives no event its day, so its `governs` is `false`. */
// canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
export type RelationRead = Omit<EventRelation, "attestation"> & {
  readonly attestation: Attestation;
  readonly by: Actor;
  readonly at: Instant;
};

/** Takes from one to 500 events, and answers every standing relation at either end of any of them, each once, in the
 *  order recorded. One is told only where the call may see both its events and what it rests on. An event that is unknown,
 *  or that the call may not see, is passed over and told of in no way, and an id absorbed by another event is read as
 *  that event. What went of a relation with a letter is told by `Event.removed`. Members alone: the assistant isn't
 *  admitted. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const relationsOfEvents: Op<
  { readonly events: readonly string[] },
  readonly RelationRead[],
  ArgumentsMalformed,
  "look"
> = relationsOfEventsImpl;

/** Takes an entity, the kinds wanted (or `null`), inclusive local days (or `null` at an open end), a position and a
 *  limit (at most 500), and answers a page of the events it took part in or that concern it, with the days read and
 *  the record time the answer is as of. An event is answered only where an attestation the call may see states its
 *  participant or concern naming the entity, as `eventsConcerning` reads it. `removed`, on the first page, is what the
 *  call is told went of these, on whatever days. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export const eventsFor: Op<
  {
    readonly entity: string;
    readonly kinds: readonly string[] | null;
    readonly from: string | null;
    readonly to: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<Event> & {
    readonly from: string | null;
    readonly to: string | null;
    readonly asOf: Instant;
    readonly removed: readonly RemovedNote[];
  },
  ArgumentsMalformed | EntityUnknown | VocabularyUnknown | DateMalformed | PositionMalformed,
  "look"
> = eventsForImpl;

/** Takes an old identifier of an act, and answers the event it is an alias of, or `null`. */
export const eventForAct: Op<{ readonly act: string }, { readonly event: EventId | null }, ArgumentsMalformed, "look"> =
  eventForActImpl;

/** Takes an event, and answers who was sent, copied or present, as the documents state it; never who "knew". `removed`
 *  is `Event.participantsRemoved` of those roles. */
// canon:2jtrhx — Who was sent or shown something is stated as "sent to", "copied" or "present", never "knew"
export const whoWasSent: Op<
  { readonly event: string },
  {
    readonly sentTo: readonly Participant[];
    readonly copied: readonly Participant[];
    readonly present: readonly Participant[];
    readonly removed: readonly RemovedNote[];
  },
  ArgumentsMalformed | EventUnknown,
  "look"
> = whoWasSentImpl;

/** Takes an entity, inclusive local days and a limit, and answers its statements and communications in order, with
 *  the days read and the record time: those naming it in a stating role through an attestation the call may see. `removed` is as of `eventsFor`. */
// canon:aat24v — How far events reach: six rungs
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export const statementsOf: Op<
  { readonly entity: string; readonly from: string | null; readonly to: string | null; readonly limit: number },
  {
    readonly items: readonly Event[];
    readonly from: string | null;
    readonly to: string | null;
    readonly asOf: Instant;
    readonly removed: readonly RemovedNote[];
  },
  ArgumentsMalformed | EntityUnknown | DateMalformed,
  "look"
> = statementsOfImpl;

/** The order of two things: computed from their dates each time and never stored; where the dates leave it
 *  undetermined, a standing `precedes` joining the two directly answers it as cited (two that disagree answer
 *  undetermined); never inferred through a chain. Where dates settle it, a `precedes` is shown beside them, agreeing
 *  or not. */
// canon:vq861y — Sequence
// canon:89d5wc — Sequence is never stored; it is computed from the events' dates each time
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:tfvt4k — Where dates leave a pair undetermined, a standing "precedes" joining the two directly answers the order as cited
export type Sequence = {
  readonly order: "before" | "after" | "undetermined";
  readonly by: "dates" | "precedes" | null;
  readonly precedes: { readonly relation: RelationshipId; readonly agrees: boolean | null } | null;
};

/** Takes two events, and answers whether the first came before the second. */
// canon:89d5wc — Sequence is never stored; it is computed from the events' dates each time
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:tfvt4k — Where dates leave a pair undetermined, a standing "precedes" joining the two directly answers the order as cited
export const sequence: Op<
  { readonly a: string; readonly b: string },
  Sequence,
  ArgumentsMalformed | EventUnknown | WhenStale,
  "look"
> = sequenceImpl;

/** A timeline: the set it was read over, its days, the record time it is as of, and the two lanes, each in order (bands
 *  as bands, undated items last as "placed nowhere"), with the items of every registered source in their lanes,
 *  the sources that refused with their codes, and what the call is told went of
 *  what the set was read by, on whatever days. */
// canon:7zfqcd — Timeline
// canon:v6yft8 — The two lanes are never interleaved as one
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export type Timeline = {
  readonly over: readonly Id<string>[];
  readonly from: string | null;
  readonly to: string | null;
  readonly asOf: Instant;
  readonly whatTheyDid: readonly TimelineItem[];
  readonly whatWeDid: readonly TimelineItem[];
  readonly refused: readonly { readonly source: string; readonly code: ForeignCode }[];
  readonly removed: readonly RemovedNote[];
};

/** Takes a set of entities or events (at most 500), inclusive local days and a limit per lane, and answers the timeline. An entity's events, and the events said to concern an event or by a relation to be
 *  within it, are read only through an attestation the call may see stating the link. Lateness and anomalies of
 *  sequence are never part of it. */
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
// canon:fb5vpr — Lateness and anomalies of sequence are calculations with a denominator from the registry, raised as "Noticed", never as violations
export const timeline: Op<
  {
    readonly over: readonly string[];
    readonly from: string | null;
    readonly to: string | null;
    readonly limit: number;
  },
  Timeline,
  ArgumentsMalformed | DateMalformed,
  "look"
> = timelineImpl;

// ---- time as the whole team sees it ----

/** An event as the whole team sees it, read as though time held nothing of it but the attestations open to every
 *  member: a testimony and a source's row always are, and one resting on documents only where none of them is limited
 *  to projects. Its id as it stands; its status, the latest that such an attestation states, `null` where none does;
 *  its when, given by the one that governs among them, as the band it is where it is imprecise, `null` where none
 *  states a date; whether it is put off (`Event.putOff`), judged by that status and by the days they alone give; what
 *  they say it concerns; and the events it answers, by a standing relation resting on such an attestation. An event
 *  among `concerns` and `answers` is named, as it stands, only where the whole team sees it too; `namesUnseen` says
 *  that by such an attestation it also concerns or answers an event the whole team does not see, which any member may
 *  read there. `dateGiven` takes it. `isDayUnfound`: as that of this name says of an event, by such attestations.
 *
 *  `putOffFrom` is each day it was put off from, once, the earliest first, by every status that such an attestation
 *  states and that puts it off (`postponed`, `rescheduled`), not by the latest alone. The day it gives now (`dateGiven`)
 *  isn't among them where its dates settle that it is the same: that both lie on one local day of the team's zone, or of a
 *  zone that either is written in; and, for a reader that names the zones it counts days in (`teamTime`,
 *  `eventPutOffFrom`), of each of these too. An attestation that states another day without such a
 *  status tells none, nor is it told that a limited document gives one. Where a `rescheduled` neither states a day nor gave
 *  the one held, whether the event was moved from that day or to it is open: the day given before is told beside it. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:m3nb22 — A count is a disclosure
export type TeamEvent = Pick<Event, "id" | "status" | "putOff" | "when" | "concerns"> & {
  readonly putOffFrom: readonly AsJson<DateTime>[];
  readonly answers: readonly EventId[];
  readonly namesUnseen: boolean;
  readonly isDayUnfound?: true;
};

/** A document open to the whole team: the dates it states that it was published on (its dated facts of that kind, one a
 *  later reading no longer gives among them, and none that its passage was found not to give), each as the band it is; and the standing events it attests, by an
 *  attestation open to every member that rests on a dated fact of it or cites a passage of it. */
// canon:m3nb22 — A count is a disclosure
export type TeamDocument = {
  readonly published: readonly AsJson<DateTime>[];
  readonly attests: readonly EventId[];
};

/** Time as the whole team sees it, for one reading:
 *  - `event` answers the standing event an id names, `null` where there is none or the whole team does not see it.
 *  - `events` answers every standing event of the kind that an attestation open to every member links to the entity, as
 *    taking part or as concerned, in id order, none cut; none for an id that names no entity.
 *  - `document` answers a document, `null` where none is held or it is limited to projects.
 *
 *  Nothing in an answer, and nothing left out of one, tells of an event, a document or an attestation that some member
 *  may not see, though the caller sees it, but for `TeamEvent.namesUnseen`. */
export type TeamTime = {
  readonly event: (id: Id<string>) => TeamEvent | null;
  readonly events: (entity: EntityId, kind: EventKind) => readonly TeamEvent[];
  readonly document: (id: Id<string>) => TeamDocument | null;
};

/** Takes the handle and the call's context, and answers time as the whole team sees it, whoever calls. Made for one reading and never kept. A reader that sets
 *  `TeamEvent.putOffFrom` beside days counted in other zones than the team's names those (`zones`, none by default); they
 *  change nothing else. */
// canon:m3nb22 — A count is a disclosure
export const teamTime: (time: Time, ctx: CallContext, zones?: readonly string[]) => TeamTime = teamTimeImpl;

/** Takes the handle, the call's context and an event as `eventOf` answered it to that call, and answers each day it was
 *  put off from as `TeamEvent.putOffFrom` does, but by every attestation the call may see; `zones` are those the reader
 *  counts days in, as `teamTime` takes them. For a package above that reads an event in a reader's own sight. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const eventPutOffFrom: (
  time: Time,
  ctx: CallContext,
  event: Pick<Event, "id" | "status" | "putOff" | "when">,
  zones?: readonly string[],
) => TeamEvent["putOffFrom"] = eventPutOffFromImpl;

// ---- reads for the packages above ----

/** Takes the handle, the call's context and an event's id from outside, and answers the event, or refuses. */
export const eventOf: (
  time: Time,
  ctx: CallContext,
  id: unknown,
) => Outcome<Event, ArgumentsMalformed | EventUnknown | WhenStale> = eventOfImpl;

/** Takes an event as a read gave it, and answers the when it gives to what is dated by it. It gives none (`null`) while
 *  it is put off and its new day not known, and once canceled, since the day it holds is one it did not happen on; what
 *  it dated then has no date until a member says otherwise, and another event never stands in for it. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const dateGiven: (event: Pick<Event, "putOff" | "status" | "when">) => Event["when"] = dateGivenImpl;

/** Whether the passage cited for an event's when was found not to give it (`inText`), and no other that attests it may. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const isDayUnfound: (time: Time, ctx: CallContext, event: Pick<Event, "when" | "attestations">) => boolean =
  isDayUnfoundImpl;

/** Takes the handle and an event's id from outside, and answers the when the event gives to what is dated by it, as
 *  `dateGiven` does, by every attestation held; `null` where it gives none: put off with no new day known, canceled,
 *  stated by nobody, or not held. One merged into another answers as that one. The when is derived afresh, so it is
 *  never refused as stale. An attestation that rests on a document no longer held, or was read in a file that gave way,
 *  counts for nothing. Internal: it applies no sight, so what it tells is shown to nobody and counted for nobody but by
 *  the reads, under a call's sight. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const eventDateHeld: (time: Time, id: unknown) => Event["when"] = eventDateHeldImpl;

/** Takes the handle and an event's id, and answers, of each attestation it holds, the documents it rests on, none for
 *  one that rests on none; those deleted, expunged or purged since among them. For telling of a change after they are gone.
 *  Internal: it applies no sight, and names no document to anybody. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const eventAttestedOnce: (time: Time, id: Id<string>) => readonly (readonly DocumentId[])[] =
  eventAttestedOnceImpl;

/** An event by its id; the events of a kind (`null` for any) that concern an entity or that it takes part in; or those that stand in a
 *  relation to an event. */
export type EventsAsked =
  | { readonly event: Id<string> }
  | { readonly concerning: Id<string>; readonly kind: EventKind | null }
  | { readonly to: Id<string>; readonly relation: EventRelationKind };

/** Takes the handle, the call's context, the events asked of and what the note will stand on (`NotedField`), and answers
 *  what the call is told went of what attests them, or links them so, as `removed` of `Event` has it, though the event be
 *  gone with it. */
// canon:tnxf4b — The removal of cited material is never silent
export const eventsRemoved: (
  time: Time,
  ctx: CallContext,
  asked: EventsAsked,
  about: NotedField["about"],
) => readonly RemovedNote[] = eventsRemovedImpl;

/** Takes the handle, the call's context and a dated fact's id, as an attestation names it (`AttestedBy`), and answers the
 *  dated fact as `datedFactsFor` does, whatever the call's class; or `null` where none is held or the call may not see
 *  its document. */
// canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
export const datedFactOf: (time: Time, ctx: CallContext, id: DatedFactId) => DatedFact | null = datedFactOfImpl;

/** A document set beside others in order (`statedOrder`), with the date a member says it was made or given out on, or
 *  `null` for none: the member's word, which the package that asks holds and has checked. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export type DocumentDated = { readonly document: DocumentId; readonly byMember: AsJson<DateTime> | null };

/** Takes documents, and answers, whatever the call's class, which of any two is the earlier or the later by the dates
 *  they state of themselves, or `undetermined`, as with one that wasn't given. What counts is when one was made or
 *  given out (adopted, signed, entered, issued, published, edited), but for a date marked stale or that its passage was
 *  found not to give, never when it was captured. One is the later only where both state one such kind, and in every kind both state each of its dates is
 *  wholly after each of the other's; one that the call may not see states none. A member's date (`DocumentDated`) counts
 *  only while the document, as the call sees it, states none, and is set beside each of the other's, or its member's date.
 *  Ask in the same turn: the dates are read once. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export const statedOrder: (
  time: Time,
  ctx: CallContext,
  documents: readonly DocumentId[],
) => (first: DocumentId | DocumentDated, second: DocumentId | DocumentDated) => "earlier" | "later" | "undetermined" =
  statedOrderImpl;

/** The one day on which each document was made or given out, in their order, by its own dates that `statedOrder` goes by;
 *  `null` where they give none, two days or one not known to the day, and where the call may not see it. */
export const ownDaysOf: (time: Time, ctx: CallContext, documents: readonly DocumentId[]) => readonly (string | null)[] =
  ownDaysOfImpl;

/** Takes the handle, the call's context and an event's id from outside, and answers the documents its attestations
 *  cite that the call may see (each dated fact's own passage and the passage stating the happening), each once, in
 *  id order; an attestation by a source's row or a member's testimony cites none. Or refuses as `eventOf` does. Read
 *  by `substrate/norm-binding`, which checks that an event given as an adopting act holds the passage cited. */
// canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
export const eventDocuments: (
  time: Time,
  ctx: CallContext,
  id: unknown,
) => Outcome<readonly DocumentId[], ArgumentsMalformed | EventUnknown | WhenStale> = eventDocumentsImpl;

/** Takes the handle, the call's context, the id to read after (or `null` for the start) and a limit (1 to 1,000), and
 *  answers a page of the standing events the call may see, in the order of their ids as text, each as `eventOf` answers
 *  it but with its when derived afresh rather than refused as stale, whatever the call's class: for the rendering of an
 *  export, which cites each by its id. One it may not see is passed over and not said to be, and one merged into
 *  another is that one's alias; ids are opaque, so one held while the listing goes on may be missed. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const eventsListed: (
  time: Time,
  ctx: CallContext,
  after: string | null,
  limit: number,
) => Outcome<Page<Event>, ArgumentsMalformed | PositionMalformed> = eventsListedImpl;

/** Takes the handle, the call's context and an event's id, and answers the event as `eventOf` does, but with its when
 *  derived afresh rather than refused as stale, as in a list; or `null` where no event has that id or the call may not
 *  see it, which are not told apart. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const eventListed: (time: Time, ctx: CallContext, id: Id<string>) => Event | null = eventListedImpl;

/** What an event concerns, and the larger events it is said to be within (the first is `Event.within`), each once, with
 *  the attestations that state it. */
export type EventDetails = {
  readonly concerns: readonly { readonly what: Id<string>; readonly by: readonly AttestationId[] }[];
  readonly within: readonly { readonly what: EventId; readonly by: readonly AttestationId[] }[];
};
/** An event's details by the attestations the call may see; `null` where `eventListed` answers `null`. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const eventDetails: (time: Time, ctx: CallContext, id: Id<string>) => EventDetails | null = eventDetailsImpl;
/** As `eventsConcerning`, of every event of the kinds, whatever it is linked to. */
export const eventsOfDays: (
  time: Time,
  ctx: CallContext,
  kinds: readonly EventKind[],
  window: { readonly from: string; readonly to: string },
  limit: number,
) => Outcome<EventsConcerning, ArgumentsMalformed | DateMalformed> = eventsOfDaysImpl;

/** Who could see a thing when it was read: for each document it rests on that was limited, the projects that one was
 *  limited to; none where every member could see it. For a package that keeps it, and shown to nobody. */
export type LimitedTo = readonly (readonly Id<string>[])[];

/** What a status that put an event off keeps of it: each day it may have been put off from, by the attestation giving it,
 *  the first a reader sees being theirs, with whether the event is off to them; and the statuses stated before it, by
 *  their numbers in `EventOffs.before`, the first they see being the one it had for them. Where that one put the event off
 *  with no new day, it was put off from the day that one keeps. */
export type PutOffRead = {
  readonly days: readonly { readonly by: AttestationId; readonly off: boolean }[];
  readonly after: readonly number[];
};
/** A status stated before another: the attestation stating it, and what it keeps where it was `postponed`, or `null`. */
export type StatusBeforeOff = { readonly by: AttestationId; readonly putOff: PutOffRead | null };

/** Whether an event gives no date (`dateGiven`), being canceled or put off, to each reader who sees its when: the
 *  statuses stated of it, the latest first, the first they see being theirs, with whether the event is then off, or what
 *  that is judged by; the statuses before those; whether it is off to one who sees no day it was put off from; and the
 *  attestations among all these that not every member could see (`LimitedTo`), or, where it was read whole, every one,
 *  with no project of one that every member could see. Plain data, to be kept, whose size grows
 *  with the statuses and the dates stated of the event; read by `offReadBy` alone. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type EventOffs = {
  readonly stated: readonly (
    | { readonly by: AttestationId; readonly off: boolean }
    | { readonly by: AttestationId; readonly putOff: PutOffRead }
  )[];
  readonly before: { readonly [number: string]: StatusBeforeOff };
  readonly dayless: boolean;
  readonly limited: { readonly [attestation: string]: LimitedTo };
};

/** Takes the handle, the call's context, an event's id and whether to read it whole, and answers what tells each reader
 *  whether the event gives no date, among what the call may see and by the when it reads; `null` for an event the call
 *  may not see. For a package above that keeps, for each reader, how an event stood when it read it, as
 *  `substrate/calendar`'s overdue scan does. Read whole, it holds what lies under an attestation that every member could
 *  see too, for a package that judges by who may see each later, once a document may have been limited since. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const eventOffs: (time: Time, ctx: CallContext, id: Id<string>, whole?: boolean) => EventOffs | null =
  eventOffsImpl;

/** Takes what `eventOffs` answered and which of its limited attestations a reader sees, and answers whether the event was
 *  off to them, as `eventOf` told them then; right only for a reader who saw the when it was read by. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const offReadBy: (offs: EventOffs, sees: (by: AttestationId, to: LimitedTo) => boolean) => boolean =
  offReadByImpl;

/** Takes the handle and an attestation's id or a document's, and answers who could see it now, to be kept. */
export const limitedTo: (time: Time, id: AttestationId | Id<string>) => LimitedTo = limitedToImpl;

/** Takes the handle, the call's context, an attestation's id or a document's, and who could see it when it was read, and
 *  answers whether the call may see it, or, once a document it rests on is purged or deleted or the file it was read in gave
 *  way, whether the call's sight is one that could: so that what a package told a reader of it stays as it was told. A package names neither the
 *  attestation nor the document to anybody by it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const seenOrGone: (time: Time, ctx: CallContext, id: AttestationId | Id<string>, to: LimitedTo) => boolean =
  seenOrGoneImpl;

/** Takes the handle, the call's context and an attestation's id, and answers whether the call may see it, whichever
 *  event holds it now; one not held is not seen. */
export const attestationSeen: (time: Time, ctx: CallContext, id: AttestationId) => boolean = attestationSeenImpl;

/** How a package answers who may be told of changes that its feed, or the record's, tells of with no sight: it takes
 *  its handle, the call's context and changes, and answers of each, in the order given, `seen` where the call may be
 *  told that it happened, or `withheld`, of which it is told nothing. A
 *  change is told to whoever may see all that it was on, as things stand now, so that what was released since is told
 *  then. What was withdrawn since is judged as it was; a document deleted or expunged since, by who could see it as it
 *  went; one that was purged is seen by nobody; and a change that the package doesn't know is `withheld`. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export type ChangesSeen<Handle, Change> = (
  handle: Handle,
  ctx: CallContext,
  changes: readonly Change[],
) => readonly ("seen" | "withheld")[];

/** Answers, as `ChangesSeen` says, of cascades that time set off (`CascadeReach`), each by its source, an event or a
 *  participant, and its instant. A moved date is seen by whoever may see all by which somebody who could read the event
 *  then read it as moved, though by more that they may see now it did not move; and by whoever it moved for by what they
 *  may see now. To one who saw nothing of the event before, its first day is none that moved. A corrected participant is
 *  seen by whoever sees the attestation that named them. Of several at one instant one is enough. One brought to another
 *  scope by a replay is asked by `at` of its `CascadeSetOff`; `TimeStart` has to give the clock that the record was made
 *  with.
 *
 *  Kept with each cascade are the documents this turns on, by id, which of the days they gave were the same, and whether
 *  one put the event off or canceled it, with no day and no word. No deletion, expunging or purge removes that, and a
 *  copy of a team's record brings it along. A cascade set off before time kept this is `withheld` from everybody. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
export const eventMovesSeen: ChangesSeen<Time, { readonly source: Id<string>; readonly at: Instant }> =
  eventMovesSeenImpl;

/** A place in the feed of relations between events: it only increases, with the clock, past a copy put back too. */
export type EventRelationPosition = Branded<number, "EventRelationPosition">;
/** That a relation was recorded or withdrawn; each end by every id that the event answers to now, its own first. */
export type EventRelationChanged = {
  readonly position: EventRelationPosition;
  readonly at: Instant;
  readonly relation: RelationshipId;
  readonly kind: EventRelationKind;
  readonly from: readonly EventId[];
  readonly to: readonly EventId[];
  readonly did: "recorded" | "withdrawn";
};
/** Answers these in order after a position, `null` for the start, at most 500, and `next`, where to read on. A merge
 *  tells as `recorded` each that the event then has. Not told: that one's document went. Internal: no sight is applied,
 *  and no place shown. */
export const eventRelationsChangedAfter: (
  time: Time,
  after: EventRelationPosition | null,
  limit: number,
) => { readonly changes: readonly EventRelationChanged[]; readonly next: EventRelationPosition | null } =
  eventRelationsChangedAfterImpl;
/** Who may be told of these (`ChangesSeen`): whoever sees both events and what the relation rests on. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const eventRelationChangesSeen: ChangesSeen<Time, EventRelationPosition> = eventRelationChangesSeenImpl;

/** Answers, of each cascade, named as for `eventMovesSeen`, the documents whose going set it off: those deleted, expunged
 *  or purged by which the date stood, and those that stay whose file it was read in gave way. None where an act set it off, or where several at that instant weren't set
 *  off by the same. For a package that counts all that goes with one document as one change. Internal: it applies no sight. */
// canon:tnxf4b — The removal of cited material is never silent
export const eventMovesGone: (
  time: Time,
  changes: readonly { readonly source: Id<string>; readonly at: Instant }[],
) => readonly (readonly DocumentId[])[] = eventMovesGoneImpl;

/** Takes an event as a read gave it, and answers the grade by which it is connected to what it is placed with, on the
 *  connection scale: its governing attestation's letter; a testimony's grade as it is; and undetermined where that read
 *  shows no attestation that governs. */
export const eventGrade: (event: Pick<Event, "attestations">) => Grade = eventGradeImpl;

/** Takes the handle and the ids an act names, and answers `true` where none is a hypothesis by the registered test
 *  (`registerHypothesisTest`); or refuses. For the packages above whose acts write a world fact. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export const noHypothesisCited: (
  time: Time,
  ids: readonly Id<string>[],
) => Outcome<true, HypothesisCited | HypothesesUnreadable, OffendingItems> = noHypothesisCitedImpl;

/** The events concerning an entity, the limit's first in the order of their whens (one whose start is open or unknown
 *  first, an undated one last), and whether more were held than the limit let through. */
export type EventsConcerning = { readonly events: readonly Event[]; readonly truncated: boolean };

/** Inclusive local days, in the jurisdiction's zone, each `null` at an open end; or, asked apart since they lie in no
 *  days, the events the call may see that give no date (`dateGiven`): with none, put off, or canceled. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
// canon:8ghvb1 — Undetermined is a first-class answer
export type EventWindow = { readonly from: string | null; readonly to: string | null } | { readonly undated: true };

/** The largest limit `eventsConcerning` takes. */
export const EVENTS_CONCERNING_MAX: number = EVENTS_CONCERNING_MAXImpl;

/** Takes the handle, the call's context, an entity's id from outside, the kinds wanted (or `null` for all), a limit (at
 *  most `EVENTS_CONCERNING_MAX`) and the window of days wanted (absent or `null` for any), and answers, synchronously,
 *  the events concerning the entity: those it takes part in through a participant the call may see, or that an
 *  attestation the call may see says concern it, each as the call may see it; an event the call may not see, or sees
 *  only through attestations that do not name the entity, is not answered. In a window, an event is answered where its
 *  when may lie in the days, and one with no when only where neither end is given; where those that give no date are
 *  asked, whatever day they hold: the cut then falls within the window, and one whose start is open or unknown is
 *  answered before it, so a caller reads past it by a later window, from the day the last one answered begins. What went
 *  of them `eventsRemoved` tells. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:vehp3e — Each participant cites the attestation that states it
export const eventsConcerning: (
  time: Time,
  ctx: CallContext,
  entity: unknown,
  kinds: readonly EventKind[] | null,
  limit: number,
  window?: EventWindow | null,
) => Outcome<EventsConcerning, ArgumentsMalformed | DateMalformed | EntityUnknown | VocabularyUnknown> =
  eventsConcerningImpl;

/** Takes the handle, the call's context, an entity's id from outside and a kind, and answers the id of every event of
 *  the kind that `eventsConcerning` would answer over all time, in id order, none cut: ids alone, so that a package
 *  holding a digest of one finds it however many there are. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const eventIdsConcerning: (
  time: Time,
  ctx: CallContext,
  entity: unknown,
  kind: EventKind,
) => Outcome<readonly EventId[], EntityUnknown | VocabularyUnknown> = eventIdsConcerningImpl;

/** Takes the handle, and returns the reader by which is told what here rests on documents that are about to be limited
 *  to some projects, by no edge of the record: each event that such a document states anything of, where another
 *  attestation keeps it seen outside those projects; each event or relation resting on something else that names an
 *  event seen by those documents alone; and what cites, outside those projects, an event or a participant that goes
 *  with the documents. What a machine only proposed rests on nothing. The composition root gives it to
 *  `intake/withholding`'s `registerRestingReader`, and names this package among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const eventsResting: (time: Time) => RestingReader = eventsRestingImpl;

/** Takes the handle and what is asked, and returns how an event, by any id it answers to, or a participant stands with
 *  whoever sees none of the projects named once the documents are limited to them; one not held stands `apart`. For the
 *  packages above, whose own facts name events. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const eventsOutside: (time: Time, asked: LimitAsked) => (event: Id<string>) => StandsOutside = eventsOutsideImpl;

/** Takes the handle, and answers the names `kernel/dimension` gave time's kinds: one per role of taking part
 *  (`event_<role>`), `event_concerns`, and one per event relation (`event_<kind>`), each with a hub bound of 1,000: a
 *  vote with more voters is named a hub, never walked in part. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const eventKinds: (time: Time) => {
  readonly roles: Readonly<Record<Role, RelationshipKindName>>;
  readonly concerns: RelationshipKindName;
  readonly relations: Readonly<Record<EventRelationKind, RelationshipKindName>>;
} = eventKindsImpl;

// ---- what the assistant proposes ----

/** What the assistant proposes in time, labeled as its own until a member keeps it: a dated fact a document states,
 *  an event from a passage, a participant, a relation between events, or a deadline from a rule. */
// canon:6kg9g3 — Who does what in time and events: the member, the system and the assistant
export type TimeProposal =
  | {
      readonly datedFact: {
        readonly passage: CitedPassage;
        readonly kind: DatedFactKind;
        readonly value: AsJson<DateTime>;
      };
    }
  | {
      readonly event: {
        readonly kind: EventKind;
        readonly passage: CitedPassage;
        readonly concerns: readonly Id<string>[];
      };
    }
  | {
      readonly participant: {
        readonly event: EventId;
        readonly entity: EntityId;
        readonly role: Role;
        readonly passage: CitedPassage;
      };
    }
  | {
      readonly relation: {
        readonly from: EventId;
        readonly to: EventId;
        readonly kind: EventRelationKind;
        readonly passage: CitedPassage;
      };
    }
  | { readonly deadline: { readonly rule: string; readonly anchor: EventId; readonly office: EntityId | null } };

/** Holds a proposal from the work route apart under its own new id, labeled, until a member's act decides; it replaces
 *  no other. The assistant's is told only to a call that sees the project its run is over. The passage it cites is
 *  judged here and again when it is taken up. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeToTime: Op<
  Proposed<TimeProposal>,
  { readonly proposal: WorkProposalId } & Unchecked,
  ArgumentsMalformed | CitationRefused | EventUnknown | EntityUnknown | PassageUnknown,
  "propose"
> = proposeToTimeImpl;

/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a page
 *  of the proposals not yet decided, or with `aside` of those set aside, oldest first, each labeled with who proposed
 *  it, whether it is machine work and the bound its passage was `unchecked` at when it was made; one that names
 *  anything the call may not see is neither listed nor counted. By `about`, those alone of runs over ids named. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const openTimeProposals: Op<
  ProposalsAsked,
  Page<OpenProposal<TimeProposal> & Unchecked>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openTimeProposalsImpl;

/** No proposal of that id is held, it is taken up, or set aside where the act would set it aside, or it names something
 *  the caller may not see. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal and performs what it proposes as the member's own act, the uptake kept. An event,
 *  a participant or a relation taken up is attested through the dated fact of the passage's document, never as the
 *  member's testimony: the fact drawn from that passage, else the document's one dated fact; `part_unknown` where the
 *  document holds none, or several and none drawn from the passage. It weighs as the heaviest of the acts it performs,
 *  `holdEvent`, though a relation can be withdrawn by `withdrawEventRelation`: it carries no rung, on the ground of an
 *  observation. Where attesting a participant moves the event's date, as `attest` does, `cascade` tells what was
 *  reached and what was not; otherwise it holds nothing. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
export const acceptTimeProposal: Op<
  Acceptance<TimeProposal>,
  { readonly made: Id<string> | RelationshipId | ParticipantId | DatedFactId | null; readonly cascade: CascadeReach },
  | ArgumentsMalformed
  | NotAMember
  | EventUnknown
  | EntityUnknown
  | PassageUnknown
  | CitationRefused
  | DateMalformed
  | HypothesisCited
  | PartUnknown
  | ProposalUnknown
  | ForeignCode,
  "authored"
> = acceptTimeProposalImpl;

/** Takes a proposal and why, or `null` for no reason given, and sets it aside as the member's own act: it writes
 *  nothing the proposal proposes, and the proposal is kept apart from those open, with who set it aside, when and why,
 *  until a member takes it up. A reason that begins with a web address is `text_malformed`; any other that isn't taken
 *  is `arguments_malformed`. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideTimeProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | TextMalformed | ProposalUnknown,
  "authored"
> = setAsideTimeProposalImpl;

// ---- what was removed under a hold ----

/** A position in the feed of what time removed under a litigation hold, of a type of its own, so that one of another
 *  package's feed is never taken for it. Positions only increase, and are no count. */
export type TimeUnderHoldPosition = Branded<number, "TimeUnderHoldPosition">;

/** What time had read in a file that gave way while its document, `over`, stays, removed while a hold stood, or could not
 *  be asked (`DespiteHold` of `kernel/passages`). */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type TimeExpungedDespiteHold = DespiteHold<TimeUnderHoldPosition>;

/** Takes the handle, a position to read after (`null` for the start) and a limit (1 to 1,000), and answers those removals
 *  in order, one for each document's file, for the package that keeps the holds, which alone can tell the hold's placer
 *  and the administrators. What time read out of an expunged document goes by the hold on that document, and is told of
 *  with it. `next` is the position to read after, the one given where none is returned. A copy put back holds no answer of
 *  the hold's, so in it each made before reads `unknown`. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const timeExpungedUnderHold: (
  time: Time,
  after: TimeUnderHoldPosition | null,
  limit: number,
) => {
  readonly expunged: readonly TimeExpungedDespiteHold[];
  readonly next: TimeUnderHoldPosition | null;
} = timeExpungedUnderHoldImpl;
