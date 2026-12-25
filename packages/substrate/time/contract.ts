// The contract of `substrate/time`: the time and events dimension. It holds the dates documents state (dated facts)
// apart from the happenings they attest (events), with their attestations, participants and cited relations; derives
// sequence, a happening's "when" and timelines on read; holds declared flows (progressions, connection rules among
// them as two-stage progressions in one table) and the stages real documents and events are placed in, deriving
// missing and overdue stages on read; holds members' confirmation of the local calendar and offices, and bodies'
// recurrences; supplies the due date and calendar other dimensions' duties are counted on; and holds what the
// assistant proposes of them until a member decides. Every day computation is `found/civil-time`'s. It walks
// organisations' lines through `substrate/traverse`, and reads what higher packages and slices know only through the
// slots below. Everything it holds is team-wide, in the meaning scope.

import type {
  BasisKind,
  DateTime,
  DueAnswer,
  FactStatus,
  Lead,
  Instance as RecurrenceInstance,
  When,
} from "@civicsmith/found-civil-time";
import type {
  DimensionHold,
  EndGrades,
  Grade,
  RelationshipId,
  RelationshipKindName,
  SearchLevel,
} from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type {
  ItemHold,
  ItemKind,
  ItemKindRaised,
  ItemKindUnbound,
  ItemProducerMalformed,
  ItemProducerName,
  ItemProducerTaken,
} from "@civicsmith/kernel-notice";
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
import type { LimitAsked, RestingReader, StandsOutside } from "@civicsmith/kernel-passages";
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
  OpenProposalsAsked,
  ProposalSetAside,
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
import type { Traverse } from "@civicsmith/substrate-traverse";
import {
  actOnLocalFact as actOnLocalFactImpl,
  decideQuestion as decideQuestionImpl,
  declareProgression as declareProgressionImpl,
  dischargeStage as dischargeStageImpl,
  expectedMeetings as expectedMeetingsImpl,
  factsDue as factsDueImpl,
  holdRecurrence as holdRecurrenceImpl,
  instancesFor as instancesForImpl,
  localFact as localFactImpl,
  placeInStage as placeInStageImpl,
  proposeDeadline as proposeDeadlineImpl,
  readInstance as readInstanceImpl,
  readProgression as readProgressionImpl,
  rulesDue as rulesDueImpl,
  withdrawRecurrence as withdrawRecurrenceImpl,
} from "./src/calendar/declare.ts";
import { TIME_ITEMS as TIME_ITEMSImpl } from "./src/calendar/items.ts";
import { LATE_STAGE as LATE_STAGEImpl } from "./src/calendar/lateness.ts";
import {
  acceptTimeProposal as acceptTimeProposalImpl,
  addParticipant as addParticipantImpl,
  aliasAct as aliasActImpl,
  askForDate as askForDateImpl,
  attest as attestImpl,
  chooseGoverning as chooseGoverningImpl,
  correctParticipant as correctParticipantImpl,
  datedFactsFor as datedFactsForImpl,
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
import { dateGiven as dateGivenImpl } from "./src/events.ts";
import {
  attestationSeen as attestationSeenImpl,
  datedFactOf as datedFactOfImpl,
  EVENTS_CONCERNING_MAX as EVENTS_CONCERNING_MAXImpl,
  eventDocuments as eventDocumentsImpl,
  eventGrade as eventGradeImpl,
  eventIdsConcerning as eventIdsConcerningImpl,
  eventListed as eventListedImpl,
  eventOf as eventOfImpl,
  eventsConcerning as eventsConcerningImpl,
  eventsListed as eventsListedImpl,
  noHypothesisCited as noHypothesisCitedImpl,
  registerFollowReader as registerFollowReaderImpl,
  registerHypothesisTest as registerHypothesisTestImpl,
  registerTimelineSource as registerTimelineSourceImpl,
  teamTime as teamTimeImpl,
} from "./src/handle.ts";
import { timeRebuild as timeRebuildImpl } from "./src/put-back.ts";
import { TIME_READINGS as TIME_READINGSImpl } from "./src/readings.ts";
import { eventsOutside as eventsOutsideImpl } from "./src/resting.ts";
import { startTime as startTimeImpl } from "./src/start.ts";
import {
  dueDate as dueDateImpl,
  eventKinds as eventKindsImpl,
  eventsResting as eventsRestingImpl,
  lateStage as lateStageImpl,
  overdueRaised as overdueRaisedImpl,
  registerGoverningLines as registerGoverningLinesImpl,
  registerInForceResolver as registerInForceResolverImpl,
  registerLiveDeadlines as registerLiveDeadlinesImpl,
  registerTimeItems as registerTimeItemsImpl,
} from "./src/with-calendar.ts";

// ---- binding ----

/** What time declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. */
export const TIME_PACKAGE: PackageDeclaration<MeaningScope> = TIME_PACKAGEImpl;

/** What time's rows name, for an export, stated for each table whose rows travel (an event's when travels as the rule it
 *  is derived by, so has none): each progression's versions, as its history; and no file or text. The composition root
 *  registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const TIME_READINGS: OwnerReadings = TIME_READINGSImpl;

/** Time's handle: given by the composition root to the packages that depend on time, and through which the slots
 *  below are filled. */
export type Time = Branded<object, "Time">;

/** Takes time's handle, and returns what time does over its own tables once a team's copy is put back: every event's when
 *  is derived again from its attestations. Which stages are settled is judged by the next overdue scan. The composition
 *  root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export const timeRebuild: (time: Time) => OwnerRebuild = timeRebuildImpl;

/** The one kind of work time asks for, a proposal in time that `proposeToTime` receives: given by the composition
 *  root to `kernel/work`'s `bindWorkPackage` when it binds time. Taking one up never has a member vouch for a legal
 *  or authored statement. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const TIME_WORK_KIND: WorkKind<JsonValue, TimeProposal> = TIME_WORK_KINDImpl;

/** What time is given at startup: its store handle; its holds on ops, the dimension registry, the record, the
 *  scheduler and work; the handles of entities and traverse; the jurisdiction reader; and the clock. */
export type TimeStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly traverse: Traverse;
  readonly jurisdiction: JurisdictionReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package (`kernel`) and carries its code
 *  (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what time is given (its work hold already bound with `TIME_WORK_KIND`); registers its event id kind as a row
 *  kind with `kernel/record` (an event is held while time holds it, standing or absorbed), its relationship kinds, its
 *  read and what it answers to a search (`TimeRecordType`, `TimeField`) with `kernel/dimension`, and with
 *  `kernel/scheduler` the consumer `overdue-scan` (it raises, once each, the stages and expected documents that came
 *  overdue on the local day since its last firing, idempotently) and the consumer `when-rebuild` (it rebuilds,
 *  idempotently, each event's when that rested on a dated fact since purged with its document, and sets off the cascade
 *  over the event); provides every op below; and returns the handle, or refuses.
 *  Called once, at startup. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const startTime: (
  start: TimeStart,
) => Outcome<
  Time,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startTimeImpl;

// ---- the slots time declares ----

/** A slot was filled after time served its first call, or a one-filler slot was filled twice; registration is
 *  closed. */
export type SlotClosed = "slot_closed";

/** Whether a norm was in force on a date: in, out or undetermined, with the version that was, or `null`; or `null`
 *  for an id that names no norm the call may see. */
export type InForce = { readonly inForce: "in" | "out" | "undetermined"; readonly version: Id<string> | null } | null;

/** The norms core's read of what was in force: takes the call's context, a norm's id, which time holds opaque, and a
 *  date, and answers, or refuses with the core's own code. */
export type InForceResolver = (
  ctx: CallContext,
  norm: Id<string>,
  at: AsJson<DateTime>,
) => Outcome<InForce, ForeignCode>;

/** Takes the handle and the in-force resolver, and registers it; there is one. Filled once at startup by
 *  `substrate/norms`' `startNorms`, which is given time's handle, with the core's `inForceResolver`: the core's
 *  in-force read over a whole norm, in force as "in", not in force as "out", undetermined as "undetermined" (a whole
 *  norm is never answered overridden), with the version that was. Time asks it where a progression definition's basis
 *  names a norm, on the due date of an overdue stage; until it is filled, such a basis reads "undetermined". A rule a
 *  due date is counted on names no norm: a jurisdiction's deadline carries its citation as text. */
export const registerInForceResolver: (time: Time, resolver: InForceResolver) => Outcome<true, SlotClosed> =
  registerInForceResolverImpl;

/** The timeline's two lanes: what the bodies and people the record is about did, and what the team and the record
 *  did. */
// canon:0nkwpc — Lane
export type Lane = "what_they_did" | "what_we_did";

/** What a timeline source is asked: the set the timeline is read over (entities or events), and the inclusive local
 *  days it covers (`null` at an open end). */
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
 *  each in its own lane, or refuses with its owner's code. */
export type TimelineSource = (ctx: CallContext, ask: TimelineAsk) => Outcome<readonly TimelineItem[], ForeignCode>;

/** Another source holds that name, or the name is not lower-case words joined by underscores. */
export type SourceNameTaken = "source_name_taken";

/** Takes the handle, a source's name and the source, and adds it to what `timeline` reads; one per name. Filled at
 *  startup by the composition root with `substrate/money`'s money lane (the money facts concerning the set's events
 *  and entities, with their parties, in "what they did") and with the slices' sources of the team's own acts and the
 *  record's own acts (in "what we did"). Time imports none of them. */
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:dbfx2f — An event never holds an amount; the amount is a money fact
export const registerTimelineSource: (
  time: Time,
  name: string,
  source: TimelineSource,
) => Outcome<true, SlotClosed | SourceNameTaken> = registerTimelineSourceImpl;

/** Takes the handle and the relationship kinds an office's governing calendar is found through (an office part of a
 *  body, a body part of another), and registers them; there is one set. Filled once at startup by the composition root
 *  with `substrate/organisations`' `part_of` kind. Time walks them upward through traverse, as of the date counted,
 *  to the nearest body whose calendar facts the profiles hold; until filled, an office's own calendar alone is read. */
export const registerGoverningLines: (time: Time, kinds: readonly RelationshipKindName[]) => Outcome<true, SlotClosed> =
  registerGoverningLinesImpl;

/** Whether an id names a hypothesis: the inquiry's own judgment, which time holds no table of. */
export type HypothesisTest = (id: Id<string>) => boolean;

/** Takes the handle and the test, and registers it; there is one. Filled once at startup by the composition root with
 *  `slice/understanding`'s test, which judges an id by its form alone and reads no row. Every act that writes a world
 *  fact (an attestation, a participant, a relation, a placement) refuses one citing a hypothesis; until the test is
 *  filled, such acts are refused `hypotheses_unreadable`. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export const registerHypothesisTest: (time: Time, test: HypothesisTest) => Outcome<true, SlotClosed> =
  registerHypothesisTestImpl;

/** Whether a member follows a body, or a proceeding, over a period: takes the call's context, the body and the period's
 *  inclusive local days, and answers true where some member follows that body for every day of it, or refuses with its
 *  owner's code. */
export type FollowReader = (
  ctx: CallContext,
  body: EntityId,
  from: string,
  to: string,
) => Outcome<boolean, ForeignCode>;

/** Takes the handle and the follow reader, and registers it; there is one. Filled once, as it starts, by
 *  `slice/following`, which keeps members' following ("Standing intent and monitoring") and which time does not
 *  import. `importSourceRows` asks it before writing; until it is filled, every import is refused
 *  `follows_unreadable`, since the machine writes events only for a body and period a member follows. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
export const registerFollowReader: (time: Time, reader: FollowReader) => Outcome<true, SlotClosed> =
  registerFollowReaderImpl;

/** One live deadline as its owner holds it: its id or key (the owner's, held opaque, such as an occurrence's key) and
 *  what its due date is counted from. */
export type LiveDeadline = { readonly deadline: string; readonly ask: DueAsk };

/** A source of live deadlines: takes the call's context, and answers the live deadlines its owner holds that the call
 *  may see, or refuses with its owner's code. */
export type LiveDeadlineSource = (ctx: CallContext) => Outcome<readonly LiveDeadline[], ForeignCode>;

/** Takes the handle, a source's name and the source, and adds it to what `factsDue` and `rulesDue` read; one per name.
 *  Filled at startup by the composition root with each owner that adopts a deadline (`substrate/obligations`'
 *  `liveDeadlines`, under the name `obligations`, and `slice/action`'s clocks), since time stores no deadline. Until
 *  one is registered, no deadline is live to time, and both reads say so. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:6gszzy — A time rule due for re-reading still applies, marked so, and administrators see which of their live deadlines rest on one
export const registerLiveDeadlines: (
  time: Time,
  name: string,
  source: LiveDeadlineSource,
) => Outcome<true, SlotClosed | SourceNameTaken> = registerLiveDeadlinesImpl;

// ---- what time answers to a search ----

/** The types of record time answers a search with, a closed list: a standing `event`; a standing `event_relation`; a
 *  `dated_fact`; a standing `recurrence`; and a `progression`, in its current version, under `progression:` and
 *  its key. A proposal not
 *  taken up, a stage's reading, which is derived, and a local fact, which is the profile's, are none. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type TimeRecordType = "event" | "event_relation" | "dated_fact" | "recurrence" | "progression";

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
 *  `to`); a recurrence's body's label (`body`), `rule` and `start`; a progression's `name` and its `stage` names; and
 *  `unchecked`, the level at which a bound went unchecked, with `unchecked_why`; and a dated fact's `stale`, when a
 *  later reading no longer gave it. A search's words are matched against the place, the labels, the basis and the
 *  names, and never against a code, an id or a grade.
 *
 *  An event is answered as `readEvent` answers it: resting on the attestations the call may see, with nothing that
 *  tells of any other, and left out where it may see none. Every other record is answered only where the call may see
 *  every document it rests on, and a relation only where it may see both events too.
 *
 *  Over days, an event and a dated fact are matched by their when; a recurrence where its rule gives an instance in
 *  them; and a relation and a progression, which state no date, are undetermined. One look reads at most 2,000 of the
 *  records the call may see, and says so where that cut it; in the owner's own order the next page takes up where it
 *  stopped, and in an order asked for, only the records looked at are ordered. */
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
  | "body"
  | "rule"
  | "start"
  | "name"
  | "stage"
  | "unchecked"
  | "unchecked_why"
  | "stale";

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** A reason, basis, statement or how a fact was checked is blank or past its limit. */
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
 *  the happening it may attest. It is `stale` where a later reading of its document no longer gives it. `drawnFor` is
 *  each thing it was drawn for that the call may see, in the order drawn. A date is drawn only for something, so an
 *  empty list says that the call may see none of what that was, and never that it was for nothing. */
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

// ---- events ----

/** An event's id kind: prefix `EVT`, opaque, the old record's form. */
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
 *  fact says so of its own. `stale` is of the dated fact it rests on. */
// canon:5bg7fg — Attestation, of an event
// canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
export type Attestation = {
  readonly id: AttestationId;
  readonly by: AttestedBy;
  readonly directness: "direct" | "reported";
  readonly grade: Grade;
  readonly governs: boolean;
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

/** An event: its id, kind and status; its when, derived from its governing attestation with precision and zone (`null`
 *  when none states one); where, if known; its participants; what it concerns; the larger event it is within, as the
 *  call may see it (held with the event, where it sees that event and the attestation stating it, else by a `within`
 *  relation through an attestation it may see); its attestations; and the old identifiers of acts that are its aliases.
 *  `putOff` says that it was put off and its new day is not known, as the call may see it, so that nothing is timed from
 *  the day it holds: its status is `postponed`; or `rescheduled` while its when is not settled to be another day than the
 *  one it held when it was put off. A date its status's attestation states is its when only once that attestation
 *  governs (`chooseGoverning`). An event first held as `rescheduled` was put off from the day it was held with, which
 *  may be the old one; and where the new day was made to govern before the status was set, the status tells it only by
 *  resting on the attestation that states that day.
 *
 *  Its status and where are the latest an attestation the call may see states: a status only hidden attestations state
 *  is `null`, undetermined, and such a where reads as not known. `statusBy` is the attestation its status is read from,
 *  `null` with it, so what is derived from a status is shown only to who may see it stated; after a split it may be one
 *  the other event holds. */
// canon:gg86z4 — Event
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:dbfx2f — An event never holds an amount; the amount is a money fact
// canon:p80hn5 — A fact from a public document follows that document's visibility
export type Event = {
  readonly id: EventId;
  readonly kind: EventKind;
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

/** Takes an event and a further attestation, and adds it, rebuilding the event's when in the same transaction. It
 *  carries no rung, on the ground of an observation. */
// canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
export const attest: Op<
  { readonly event: string; readonly attestation: unknown },
  Event,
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

/** Why a moved date's or a corrected participant's dependents were not all flagged: `other_scope`, a dependent is, or
 *  may be, held in a scope this commit cannot flag: another team-wide scope, where the cascade names it but cannot
 *  flag it, or any project's scope, which time's commit never reads. */
export type CascadeLimit = "other_scope";

/** What an act that moves an event's when, or corrects a participant, reached through `kernel/record`'s cascade (cause
 *  `date_moved` over the event, or `participant_corrected` over the participant and over its event, whose dependents
 *  may rest on who took part without citing the participant): the dependents held in time's scope it flagged that the
 *  call may see; the dependents the cascade named in another team-wide scope, which this commit cannot flag, that the
 *  call may see; and each moved event or corrected participant whose dependents it could not all reach, with why. A
 *  fact it could not reach is always answered here, never dropped: since no project's scope is read in time's commit,
 *  every moved event and corrected participant is answered `other_scope`, and each cascade is kept in the record's feed
 *  of cascades (`kernel/record`'s `cascadesSetOff`), which the owners of what other scopes hold replay there. */
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
// canon:tnxf4b — The removal of cited material is never silent
export type CascadeReach = {
  readonly flagged: readonly Id<string>[];
  readonly named: readonly Id<string>[];
  readonly unreached: readonly { readonly fact: EventId | ParticipantId; readonly why: CascadeLimit }[];
};

/** Takes an event, where it took place (or `null` for not known) and the attestation that states it, and records it.
 *  Rung: reversible, by setting it again. */
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
export const setWhere: Op<
  { readonly event: string; readonly where: unknown; readonly attestation: unknown },
  Event,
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

/** Takes an event, a status and the attestation that states it, and records the status. Rung: reversible, by setting it
 *  again. */
export const setStatus: Op<
  { readonly event: string; readonly status: string; readonly attestation: unknown },
  Event,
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
 *  transaction; the absorbed id becomes an alias. The kept event stays within the larger event it was held within, and
 *  where it was held within none it takes the absorbed one's, stated by the same attestation, unless it would then lie
 *  within itself. Where the kept event's date moves, the cascade is set off as for
 *  `chooseGoverning`. */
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
 *  attested by those rows, each concerning the body; a row dated outside the period is refused as not followed; a row
 *  already imported is matched by its identifier, and where its date moved, the cascade is set off over the event's
 *  direct dependents. A date the row writes plainly, with no zone of its own, has not moved where only the team's zone
 *  changed since it was last read plainly: the event is read in the new zone, and nothing is set off. Where the row now
 *  states another place, that one takes the place of the one it stated before and is the latest stated; one that states
 *  no place says nothing against the one held, and a place a member stated is never taken away. Where it now states
 *  another vote of somebody whose vote it stated before, or another mover or seconder than the one it stated, that
 *  participant is corrected forward: another takes its place, the one before is kept as replaced with when and why, and
 *  the cascade is set off as `correctParticipant` sets it off; whom a member resolved the participant to stays, but
 *  where the row names somebody else. Of two votes it once stated of one person, the one it no longer states gives way
 *  likewise to the other. A participant or a vote the row no longer states stays, since a row may be read in part. It
 *  answers the events written, those whose date moved, those of whom a participant was corrected, and what the cascade
 *  reached and could not reach. The only way the machine writes an event by itself. It carries no rung, on the ground
 *  of machinery. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
export const importSourceRows: Op<
  { readonly body: string; readonly from: string; readonly to: string; readonly rows: readonly unknown[] },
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

/** Takes an entity, the kinds wanted (or `null`), inclusive local days (or `null` at an open end), a position and a
 *  limit (at most 500), and answers a page of the events it took part in or that concern it, with the days read and
 *  the record time the answer is as of. An event is answered only where an attestation the call may see states its
 *  participant or concern naming the entity, as `eventsConcerning` reads it. */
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
  Page<Event> & { readonly from: string | null; readonly to: string | null; readonly asOf: Instant },
  ArgumentsMalformed | EntityUnknown | VocabularyUnknown | DateMalformed | PositionMalformed,
  "look"
> = eventsForImpl;

/** Takes an old identifier of an act, and answers the event it is an alias of, or `null`. */
export const eventForAct: Op<{ readonly act: string }, { readonly event: EventId | null }, ArgumentsMalformed, "look"> =
  eventForActImpl;

/** Takes an event, and answers who was sent, copied or present, as the documents state it; never who "knew". */
// canon:2jtrhx — Who was sent or shown something is stated as "sent to", "copied" or "present", never "knew"
export const whoWasSent: Op<
  { readonly event: string },
  {
    readonly sentTo: readonly Participant[];
    readonly copied: readonly Participant[];
    readonly present: readonly Participant[];
  },
  ArgumentsMalformed | EventUnknown,
  "look"
> = whoWasSentImpl;

/** Takes an entity, inclusive local days and a limit, and answers its statements and communications in order, with
 *  the days read and the record time the answer is as of: those naming it in a stating role through an attestation
 *  the call may see. */
// canon:aat24v — How far events reach: six rungs
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export const statementsOf: Op<
  { readonly entity: string; readonly from: string | null; readonly to: string | null; readonly limit: number },
  {
    readonly items: readonly Event[];
    readonly from: string | null;
    readonly to: string | null;
    readonly asOf: Instant;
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

/** A timeline: the set it was read over, its days, the record time it is as of, and the two lanes, never interleaved
 *  as one, each in order (bands shown as bands, undated items last as "placed nowhere"), with the items of every
 *  registered source in their lanes and the sources that refused named with their codes. */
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
};

/** Takes a set of entities or events (at most 500), inclusive local days (or `null` at an open end) and a limit per
 *  lane, and answers the timeline. An entity's events, and the events said to concern an event or by a relation to be
 *  within it, are read only through an attestation the call may see stating the link. Lateness and anomalies of
 *  sequence are calculations, never part of it. */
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
 *  read there, so that it is never taken for one that names none. `dateGiven` takes it. */
// canon:m3nb22 — A count is a disclosure
export type TeamEvent = Pick<Event, "id" | "status" | "putOff" | "when" | "concerns"> & {
  readonly answers: readonly EventId[];
  readonly namesUnseen: boolean;
};

/** A document open to the whole team: the dates it states that it was published on (its dated facts of that kind, one a
 *  later reading no longer gives among them), each as the band it is; and the standing events it attests, by an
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

/** Takes the handle and the call's context, and answers time as the whole team sees it, whoever calls and whatever they
 *  see besides. Made for one reading and never kept, since it reads each document's limits once. */
// canon:m3nb22 — A count is a disclosure
export const teamTime: (time: Time, ctx: CallContext) => TeamTime = teamTimeImpl;

// ---- reads for the packages above ----

/** Takes the handle, the call's context and an event's id from outside, and answers the event, or refuses. */
export const eventOf: (
  time: Time,
  ctx: CallContext,
  id: unknown,
) => Outcome<Event, ArgumentsMalformed | EventUnknown | WhenStale> = eventOfImpl;

/** Takes an event as a read gave it, and answers the when it gives to what is dated by it: a norm's bound, a post's, an
 *  amount's, what a duty is matched to. It gives none (`null`) while it is put off and its new day not known, and once
 *  canceled, since the day it holds is one it did not happen on; what it dated then has no date until a member says
 *  otherwise, and another event never stands in for it. Every package that dates something by an event asks this. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const dateGiven: (event: Pick<Event, "putOff" | "status" | "when">) => Event["when"] = dateGivenImpl;

/** Takes the handle, the call's context and a dated fact's id, as an attestation names it (`AttestedBy`), and answers the
 *  dated fact as `datedFactsFor` does, whatever the call's class; or `null` where none is held or the call may not see
 *  its document. Read by the packages that show where an event's day comes from. */
// canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
export const datedFactOf: (time: Time, ctx: CallContext, id: DatedFactId) => DatedFact | null = datedFactOfImpl;

/** Takes the handle, the call's context and an event's id from outside, and answers the documents its attestations
 *  cite that the call may see (each dated fact's own passage and the passage stating the happening), each once, in
 *  id order; an attestation by a source's row or a member's testimony cites none. Or refuses as `eventOf` does. Read
 *  by the norms core, which checks that an event given as an adopting act holds the passage cited. */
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

/** Takes the handle, the call's context and an attestation's id, and answers whether the call may see it, whichever
 *  event holds it now; one not held is not seen. */
export const attestationSeen: (time: Time, ctx: CallContext, id: AttestationId) => boolean = attestationSeenImpl;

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
 *  answered before it, so a caller reads past it by a later window, from the day the last one answered begins. Read by
 *  `substrate/organisations`' party reader, which looks for a contract's signatories in its signing events. */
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
 *  holding a digest of one finds it however many there are. Read by `substrate/obligations`, for an occurrence's key. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const eventIdsConcerning: (
  time: Time,
  ctx: CallContext,
  entity: unknown,
  kind: EventKind,
) => Outcome<readonly EventId[], EntityUnknown | VocabularyUnknown> = eventIdsConcerningImpl;

/** Takes the handle, and returns the reader by which is told what here rests on documents that are about to be limited to
 *  some projects, by no edge of the record: each event that such a document states anything of, where another
 *  attestation keeps it seen outside those projects; each event or relation resting on something else that names an
 *  event seen by those documents alone; what a member placed in a stage, gave for skipping one or stated a definition
 *  by; and what cites, outside those projects, an event or a participant that goes with the documents. What a machine
 *  only proposed rests on nothing. The composition root gives it to `intake/capture`'s `registerRestingReader`, and names
 *  this package among `CaptureStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const eventsResting: (time: Time) => RestingReader = eventsRestingImpl;

/** Takes the handle and what is asked, and returns how an event, by any id it answers to, or a participant stands with
 *  whoever sees none of the projects named once the documents are limited to them; one not held stands `apart`. For the
 *  packages above, whose own facts name events. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const eventsOutside: (time: Time, asked: LimitAsked) => (event: Id<string>) => StandsOutside = eventsOutsideImpl;

/** Takes the handle, and answers the names `kernel/dimension` gave time's kinds: one per role of taking part
 *  (`event_<role>`), `event_concerns`, one per event relation (`event_<kind>`), and `placed_in_stage`, each with a hub
 *  bound of 1,000, the exploration's fan-out: a vote with more voters is named a hub, never walked in part. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
export const eventKinds: (time: Time) => {
  readonly roles: Readonly<Record<Role, RelationshipKindName>>;
  readonly concerns: RelationshipKindName;
  readonly relations: Readonly<Record<EventRelationKind, RelationshipKindName>>;
  readonly placed: RelationshipKindName;
} = eventKindsImpl;

// ---- progressions ----

/** A progression's key: lower-case words joined by hyphens, as the team names its flow. */
export type ProgressionKey = Branded<string, "ProgressionKey">;

/** How many documents or events a stage may hold. */
export type StageHolds = "one" | "at_most_one" | "any";

/** Whether a stage is required: always, usually, sometimes, never, or unless an exception applies. */
export type StageRequired = "always" | "usually" | "sometimes" | "never" | "unless_exception";

/** When a stage's absence comes due, counted on the local calendar from the own date of the item placed in the stage
 *  it presupposes: `after`, within an interval after that date (minutes after a meeting, a contract after its award);
 *  `before`, on that date itself (an agenda before its meeting: an upcoming meeting with no agenda is due on the
 *  meeting date). A stage due by a date its predecessor states (responses by a solicitation's due date) is not
 *  expressible yet: it is declared with no timing, so its absence reads missing only once a later stage is present,
 *  and is never overdue. */
// canon:t5kder — The connection table
// canon:k9t99w — An upcoming meeting with no agenda is a different absence, due on the meeting date
// canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
export type StageTiming =
  | { readonly due: "after"; readonly amount: number; readonly unit: "days" | "business_days" | "months" }
  | { readonly due: "before" };

/** A stage: its key and name, the stages it presupposes, how many it may hold, when its absence comes due (`null` for
 *  never overdue), whether it is required, and an obligation's id the flow may hold as data and never reads (`null`
 *  for none); and, as a connection rule's row states it, the relation the stage stands in to the stage it presupposes
 *  (`has agenda`, `held by`; `null` for none stated) and whether that connection is referential or temporal, never
 *  collapsed into one. */
// canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
// canon:sedmw9 — A declared flow may hold an obligation's id as data, and never reads the obligation
// canon:t5kder — The connection table
// canon:ekyegk — Referential and temporal connections are never collapsed into one, and are shown apart
export type Stage = {
  readonly key: string;
  readonly name: string;
  readonly after: readonly string[];
  readonly holds: StageHolds;
  readonly timing: StageTiming | null;
  readonly required: StageRequired;
  readonly obligation: Id<string> | null;
  readonly relation: string | null;
  readonly nature: "referential" | "temporal";
};

/** A definition's basis: the member's statement of where the declared flow comes from, and a citation; `null` as not
 *  stated on a first version, and read "not recorded" on a definition declared before versions were kept. */
// canon:1re6ad — A revision writes a new version with author, date and basis, and is refused without both parts of the basis
// canon:42r0e0 — A first version is not refused for lacking a basis, and an unversioned definition reads as version 1
export type DefinitionBasis =
  | ({ readonly statement: string; readonly cites: CitedPassage | { readonly norm: Id<string> } } & Unchecked)
  | { readonly notStated: true }
  | { readonly notRecorded: true };

/** One version of a progression's definition: the team's authored claim of the declared flow. Its key, name, the
 *  entity kinds an instance follows, its stages (two for a connection rule), its version number, its basis, who wrote
 *  it and when. Append-only: an earlier version stands and reads back. Junction checks, rules over an instance held as
 *  data that raise questions, are not held here yet: no definition carries one and no instance reads one, until they
 *  are added to this shape additively. */
// canon:xppv05 — Progression
// canon:hbf6m5 — A progression definition is the team's authored claim of the declared flow; its instances are the observed flow
// canon:585v47 — A connection rule is a progression of two stages, in one table
// canon:22af3b — A rule a member edits is the team's claim about how its institutions ought to behave
// canon:5hs7qf — Junction checks are rules over an instance, held as data, and raise questions, never violations
export type Definition = {
  readonly key: ProgressionKey;
  readonly name: string;
  readonly follows: readonly string[];
  readonly stages: readonly Stage[];
  readonly version: number;
  readonly basis: DefinitionBasis;
  readonly by: Actor;
  readonly at: Instant;
};

/** No progression has that key, or no version of that number. */
export type ProgressionUnknown = "progression_unknown";
/** A stage is not of its shape, names one that does not exist or presupposes itself, two share a key, or the stages
 *  presuppose one another in a loop. */
export type StagesMalformed = "stages_malformed";
/** A revision states no basis, or a basis missing its statement or its citation. */
export type BasisMissing = "basis_missing";
/** The version named is not the current one; the member reads again. */
export type VersionNotCurrent = "version_not_current";

/** Takes a key, a name, the entity kinds an instance follows, the stages (each as `Stage`, `obligation` and `relation`
 *  absent for none and `nature` referential by default), the basis (`{ statement, cites }`, a passage or `{ norm }`;
 *  `null`, on a first version only) and the version it revises (`null` for a first), and writes the next version as the
 *  member's act. A re-definition that changes nothing writes nothing. Rung: reasoned: the basis's statement is the
 *  reason, which a first version alone may leave out. */
// canon:1re6ad — A revision writes a new version with author, date and basis, and is refused without both parts of the basis
// canon:eqp3bt — The earlier version stands and reads back, and a re-definition that changes nothing writes nothing
// canon:v82hmg — The kinds of connection to look for are data members can view and edit
export const declareProgression: Op<
  {
    readonly key: string;
    readonly name: string;
    readonly follows: readonly string[];
    readonly stages: readonly unknown[];
    readonly basis: unknown;
    readonly revises: number | null;
  },
  { readonly definition: Definition; readonly wrote: boolean },
  | ArgumentsMalformed
  | CitationRefused
  | NotAMember
  | StagesMalformed
  | BasisMissing
  | VersionNotCurrent
  | PassageUnknown,
  "authored"
> = declareProgressionImpl;

/** Takes a key and a version (or `null` for the current), and answers that version of the definition. */
export const readProgression: Op<
  { readonly key: string; readonly version: number | null },
  Definition,
  ArgumentsMalformed | ProgressionUnknown,
  "look"
> = readProgressionImpl;

/** Why a stage reads undetermined: `order_undetermined`, the dates do not settle the order of the stage and the one it
 *  presupposes; `anchor_undated`, the item it is timed from has no when; `anchor_postponed`, it was put off and
 *  its new day is not known (`Event.putOff`), so nothing is overdue for it;
 *  `calendar_undetermined`, the count on the calendar is undetermined; `basis_undetermined`, the definition's basis
 *  names a norm whose force is undetermined. Codes, whose words are bound at the edge. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
// canon:24qc73 — Where the dates do not settle the order of two stages, the pair is "order undetermined"
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type StageUndetermined =
  "order_undetermined" | "anchor_undated" | "anchor_postponed" | "calendar_undetermined" | "basis_undetermined";

/** What a stage of an instance reads, derived on every read and never stored: its placed items, an event or a document
 *  the call may not see left out as if it were not placed; whether more stand in it, of those the call may see, than it
 *  holds (`over`), which comes of a member placing one where they could not see another and is for whoever sees both to
 *  settle; its state, which is present, not yet due, overdue (on the
 *  local day, from the event's own date, a question and never a violation), missing while a later stage is present,
 *  skipped with its exception document (once one is recorded, whether or not a later stage is present), owed nothing
 *  because the event it follows did not happen, or undetermined (with why, a code) where no date settles it; its due
 *  date; and, for a state that is an absence (missing, overdue, skipped without exception), the search level it was
 *  found at, which is the record's meaning: placements the team made, never a search of content or documents (`null`
 *  for any other state). `unchecked` is of the exception document's passage, on a stage skipped with one the call may
 *  see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:v0nj5a — An instance's grade, missing stages and overdue stages are derived on every read and never stored
// canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
// canon:xfekpe — A later stage present and an earlier one absent is a finding
// canon:7t12ha — A skipped stage is a finding only without an exception document
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:k9t99w — An upcoming meeting with no agenda is a different absence, due on the meeting date
// canon:wd6bzt — A time limit on an expected document raises a question, never asserts a violation
// canon:24qc73 — Where the dates do not settle the order of two stages, the pair is "order undetermined"
// canon:1c53r8 — Absence is never an event
// canon:r6qz6p — A statement of absence names the search level it was found at
export type StageReading = {
  readonly stage: string;
  readonly placed: readonly Id<string>[];
  readonly over: boolean;
  readonly state:
    | "present"
    | "not_yet_due"
    | "overdue"
    | "missing"
    | "skipped_with_exception"
    | "skipped_without_exception"
    | "owes_nothing"
    | "undetermined";
  readonly due: AsJson<DateTime> | null;
  readonly why: StageUndetermined | null;
  readonly level: SearchLevel | null;
} & Unchecked;

/** A member's decision on a derived question, about the version the member saw; a decision never hides a finding. */
// canon:p7atyb — A decision records the definition's version the member saw, and is refused if that version is not current
// canon:ykvds9 — After a revision the question reopens at the new version, carrying the earlier decision
// canon:sm6c0p — A decided question shows its decision wherever read, and a decision never hides a finding
export type Decision = {
  readonly stage: string;
  readonly decision: "dismissed" | "kept";
  readonly version: number | "not_recorded";
  readonly current: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** An instance: the progression and the version read against, the entity it follows, each stage's reading, its grade
 *  (the weakest connection grade along its chain, `null` where none), and the decisions on its questions. */
// canon:52k8h8 — Instance
// canon:1t7tht — An instance is assembled by following one entity
// canon:ywy608 — An instance inherits the weakest connection grade along its chain
// canon:7weyrg — An instance and each finding read from it name the definition's version
export type Instance = {
  readonly progression: ProgressionKey;
  readonly version: number;
  readonly entity: EntityId;
  readonly stages: readonly StageReading[];
  readonly grade: Grade | null;
  readonly decisions: readonly Decision[];
};

/** The stage is not one of the definition's. */
export type StageUnknown = "stage_unknown";
/** The stage holds its most already, of the items the caller may see. */
// canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
export type StageFull = "stage_full";

/** The document placed is not released for use; the detail names it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type DocumentNotInUse = "document_not_in_use";

/** Takes a progression, the entity an instance follows, a stage and an event or document, and places it there as the
 *  member's act. An entity of a kind the definition does not follow is an argument not of its type. A stage that holds
 *  one is not refused for an item the caller may not see: both stand, and whoever may see both reads that the stage is
 *  over (`StageReading`). The caller gives their reason, which is kept; no act takes it out of the stage. Rung:
 *  reasoned. */
// canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
// canon:1t7tht — An instance is assembled by following one entity
export const placeInStage: Op<
  {
    readonly progression: string;
    readonly entity: string;
    readonly stage: string;
    readonly item: string;
    readonly reason: string;
  },
  Instance,
  | ArgumentsMalformed
  | NotAMember
  | ProgressionUnknown
  | EntityUnknown
  | StageUnknown
  | StageFull
  | EventUnknown
  | PassageUnknown
  | DocumentNotInUse
  | HypothesisCited
  | HypothesesUnreadable
  | TextMalformed,
  "authored"
> = placeInStageImpl;

/** Takes a progression, an entity, a stage, the exception document that makes skipping it lawful and a reason, and
 *  records which document discharges which skip. */
// canon:6t0d38 — Exception document
// canon:7t12ha — A skipped stage is a finding only without an exception document
export const dischargeStage: Op<
  {
    readonly progression: string;
    readonly entity: string;
    readonly stage: string;
    readonly document: unknown;
    readonly reason: string;
  },
  Instance,
  | ArgumentsMalformed
  | CitationRefused
  | NotAMember
  | ProgressionUnknown
  | EntityUnknown
  | StageUnknown
  | PassageUnknown
  | TextMalformed,
  "authored"
> = dischargeStageImpl;

/** Takes a progression, a stage, the version the member saw, a decision and a reason, and records the decision on the
 *  question gathered for that progression and stage. */
// canon:drcy2j — Derived questions are gathered one per progression and stage
// canon:p7atyb — A decision records the definition's version the member saw, and is refused if that version is not current
export const decideQuestion: Op<
  {
    readonly progression: string;
    readonly stage: string;
    readonly version: number;
    readonly decision: string;
    readonly reason: string;
  },
  Decision,
  ArgumentsMalformed | NotAMember | ProgressionUnknown | StageUnknown | VersionNotCurrent | TextMalformed,
  "authored"
> = decideQuestionImpl;

/** Takes a progression and an entity, and answers the instance, read against the current version at the moment
 *  asked. */
export const readInstance: Op<
  { readonly progression: string; readonly entity: string },
  Instance,
  ArgumentsMalformed | ProgressionUnknown | EntityUnknown,
  "look"
> = readInstanceImpl;

/** Takes a set of entities (at most 500), a position and a limit, and answers a page of their instances. */
export const instancesFor: Op<
  { readonly over: readonly string[]; readonly after: string | null; readonly limit: number },
  Page<Instance>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = instancesForImpl;

// ---- how often a stage was met late ----

/** The kind of measure `lateStage` computes, as the package that keeps members' declared leanings registers it. */
export const LATE_STAGE: "late_stage" = LATE_STAGEImpl;

/** What a measure of lateness is asked over: a progression, by its key, and the one entity whose instance is read, or
 *  `null` for every instance; the first local day counted from, or `null` for all that is held; and two things and no
 *  other, `stage`, the key of the stage whose lateness is asked, and `days`, how many calendar days (0 to 3,650) after
 *  the stage it presupposes it may be met and not be late. The days are the asker's own, not the stage's timing, so an
 *  edit of the progression does not change what a statement says. */
// canon:s0whc2 — A measure's scope is defined by the registry, never hand-picked
export type LateStageAsked = {
  readonly scope: { readonly entity: EntityId | null; readonly progression: string | null };
  readonly since: string | null;
  readonly asks: Readonly<Record<string, string | number>>;
};

/** How many cases the scope holds (`of`), in how many of them the stage was met late (`holds`), and in how many that
 *  cannot be told. */
// canon:jh23xx — A measured pattern: the legitimate form of what a verdict would be
export type LateStageCount = { readonly holds: number; readonly of: number; readonly undetermined: number };

/** One case counted: the event or document in the stage the late one presupposes, and whether it bears lateness out,
 *  does not, or cannot be told. */
export type LateStageCase = { readonly item: Id<string>; readonly bears: "out" | "against" | "undetermined" };

/** The measure of how often a stage was met late, such as a body's meetings whose minutes appeared more than 21 days
 *  after, read within the act that asks.
 *  - `judge` says whether what is asked can be counted: the progression's current version holds the stage, which
 *    presupposes exactly one other, and the entity, if named, is registered and of a kind the progression follows.
 *  - `measure` counts it as of an instant over what is held now, or answers `null` where it cannot: what `judge` answers
 *    false for, or more than 2,000 cases. It counts only what the whole team may see, whoever calls and whatever they
 *    see besides, so every caller is told one number and none tells of a restricted document: an event is dated by the
 *    attestation that governs among those open to the team, as though it held no other.
 *  - `observations` answers a page of the cases it counts now that the call may see, in the order of their ids; none
 *    where it could not be counted. The limit is 1 to 500, and any other is read as the nearer of the two.
 *
 *  A case is each event or document placed in the stage presupposed, once however many instances hold it, but for an
 *  event canceled, or what is dated wholly after the instant or before the day counted from. What is placed in the late
 *  stage belongs to the cases it concerns or answers, or that it attests, being a document. Where it names no event at
 *  all, it belongs to the one item the team sees its instance hold in the stage presupposed, and to none where that is
 *  no case or there are several, those that are no case among them. An event is dated by its when, and a document by
 *  the day it states it was published, or by the whole span of those days where it states several. A case bears
 *  lateness out where everything belonging to it was met after the last day, on every reading of the dates; does not
 *  where anything was met by then; and otherwise cannot be told: where nothing belonging to it was placed, however long
 *  ago, since the team's placing nothing does not say that nothing appeared; where a date is missing or a band does not
 *  settle it; where the case is an event put off, whose day may be the old one; or where what was placed is dated
 *  before the case. */
// canon:jh23xx — A measured pattern: the legitimate form of what a verdict would be
// canon:q38tsa — A measure is reported whichever way it cuts
// canon:fb5vpr — Lateness and anomalies of sequence are calculations with a denominator from the registry, raised as "Noticed", never as violations
// canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
// canon:m3nb22 — A count is a disclosure
// canon:8ghvb1 — Undetermined is a first-class answer
export type LateStageMeasure = {
  readonly judge: (ctx: CallContext, asked: LateStageAsked) => boolean;
  readonly measure: (ctx: CallContext, asked: LateStageAsked, asOf: Instant) => LateStageCount | null;
  readonly observations: (
    ctx: CallContext,
    asked: LateStageAsked,
    after: string | null,
    limit: number,
  ) => Outcome<Page<LateStageCase>, PositionMalformed>;
};

/** Takes the handle, and answers the measure, which the composition root registers with `slice/bias` (`registerMeasure`)
 *  under the kind `LATE_STAGE`. */
export const lateStage: (time: Time) => LateStageMeasure = lateStageImpl;

// ---- due dates ----

/** A venue the team files at, by the action kind the profiles name it under. */
export type Venue = { readonly venue: string };

/** What a due date is counted from, by its basis kind: a rule (the profiles' or another's, by its key in the
 *  jurisdiction's deadlines, from an anchor that is a date or an event's when, on an office's calendar or at a venue,
 *  or `null` for the jurisdiction's own calendar); the body's own stated date with its citation; the team's own date;
 *  or a lead before an event, with why. */
// canon:kn3k7s — What the team itself owes a venue is held as the team's own deadlines, distinct from a body's duties
// canon:f1g411 — Every due date carries its basis kind from the start
export type DueAsk =
  | {
      readonly basis: "rule";
      readonly rule: string;
      readonly anchor: { readonly at: When } | { readonly event: EventId };
      readonly office: EntityId | Venue | null;
    }
  | { readonly basis: "commitment"; readonly date: When; readonly cites: CitedPassage }
  | { readonly basis: "window"; readonly date: When }
  | { readonly basis: "dependency"; readonly precedes: EventId; readonly lead: Lead; readonly why: string };

/** No rule of that key is in the jurisdiction's deadlines. */
export type RuleUnknown = "rule_unknown";
/** The active profiles hold no action kind of that name, so it names no venue. A kind they hold with no venue stated is
 *  answered undetermined. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type VenueUnknown = "venue_unknown";

/** Nothing is owed: the event the due date is counted from, or the one a lead comes before, was canceled. With the
 *  basis kind asked, and whether a rule would have set the date. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type NothingOwed = {
  readonly nothingOwed: "event_canceled";
  readonly basisKind: BasisKind;
  readonly lawSet: boolean;
};

/** A due date as time answers it: as `found/civil-time` counts it, or nothing owed. */
export type DueDate = DueAnswer | NothingOwed;

/** Takes the handle, the call's context and what a due date is counted from, and counts it with `found/civil-time`
 *  on the governing calendar (the office's, found through the governing lines, or the venue's, with its hours), with
 *  each local fact's confirmation read from time's own record, and answers the due date with its basis kind, its trace
 *  and whether law sets it (only a rule does), or undetermined with why. Counted from an event, or before one, it goes
 *  by that event's status as the call may see it: nothing is owed for one canceled, and for one put off the date is
 *  undetermined (`anchor_postponed`), whatever day it still holds, until its new day is known (`Event.putOff`).
 *  Derived on every read and never stored: the owner of the duty or the clock adopts the basis, not the date. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
// canon:7m3k4f — Dates are computed in the office's local day
// canon:7934m1 — A computed date is derived on read and never stored, except an obligation's state changes
// canon:fgdedr — Only a rule may be called a deadline the law sets
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
// canon:vv62cy — A missed dependency date is a dated fact about sequence, never a violation unless a rule also applies
export const dueDate: (
  time: Time,
  ctx: CallContext,
  ask: DueAsk,
) => Outcome<DueDate, RuleUnknown | EventUnknown | EntityUnknown | VenueUnknown | WhenStale> = dueDateImpl;

/** The due date as an op for members and the assistant: proposed from a rule and the anchor named, for a member to
 *  adopt in the owning package's one act; no deadline is invented. It writes nothing. */
// canon:pmgp2e — A deadline is proposed from a rule and adopted by a member, in one act, and none is invented
export const proposeDeadline: Op<
  { readonly ask: unknown },
  AsJson<DueDate>,
  ArgumentsMalformed | RuleUnknown | EventUnknown | EntityUnknown | VenueUnknown | DateMalformed | WhenStale,
  "look"
> = proposeDeadlineImpl;

// ---- local facts ----

/** A local fact's path: the profile's entry for a holiday, an office's hours or a zone, as the profiles name it. */
// canon:68nb65 — Local fact
export type LocalFactPath = Branded<string, "LocalFactPath">;

/** A member's act on a local fact: confirmed, corrected (with the value that governs on this copy) or disputed, with
 *  how they checked, who and when. Only a member confirms; a machine never does. */
// canon:rhp9m3 — Confirmation, of a local fact
// canon:c5aw5h — Each member's confirmation, correction or dispute of a local fact is recorded, and only a member confirms
export type LocalFactAct = {
  readonly act: "confirm" | "correct" | "dispute";
  readonly value: JsonValue;
  readonly how: string;
  readonly by: Actor;
  readonly at: Instant;
};

/** A local fact as this copy holds it: its path, its status, the value that governs here, the acts on it, and the
 *  day its confirmation lapses (`null` while unconfirmed). */
// canon:n7366c — For each local fact the system answers its status and the value that governs on this copy
// canon:cgwq62 — A profile's holidays, office hours, weekend and zone are researched facts
export type LocalFact = {
  readonly path: LocalFactPath;
  readonly status: FactStatus;
  readonly governing: JsonValue;
  readonly acts: readonly LocalFactAct[];
  readonly lapses: string | null;
};

/** The path names no local fact the profiles hold. */
export type FactUnknown = "fact_unknown";
/** A correction's value is not valid for that fact. */
export type FactValueRefused = "fact_value_refused";

/** Takes a local fact's path, the act, the corrected value (or `null`) and how the member checked, and records it. */
// canon:c5aw5h — Each member's confirmation, correction or dispute of a local fact is recorded, and only a member confirms
export const actOnLocalFact: Op<
  { readonly path: string; readonly act: string; readonly value: JsonValue; readonly how: string },
  LocalFact,
  ArgumentsMalformed | NotAMember | FactUnknown | FactValueRefused | TextMalformed,
  "authored"
> = actOnLocalFactImpl;

/** Takes a local fact's path, and answers it. */
export const localFact: Op<{ readonly path: string }, LocalFact, ArgumentsMalformed | FactUnknown, "look"> =
  localFactImpl;

/** What a read over live deadlines read them from: how many sources are registered, and each that refused with its
 *  code. With none registered, no deadline is live to time, which the read says rather than answering "none due". */
export type DeadlinesRead = {
  readonly sources: number;
  readonly refused: readonly { readonly source: string; readonly code: ForeignCode }[];
};

/** Takes a position and a limit, and answers a page of the local facts a live deadline reads that are due for
 *  confirmation, their confirmation lapsed or never made, or disputed: the facts each registered source's live
 *  deadlines are counted on (its rule's calendar, through the governing lines), and of each holiday calendar they are
 *  counted on, the current year's holidays and, from 1 November, the coming year's, with what the sources answered. A
 *  year's holidays are due from 1 November of the year before on the profile's local day; an unconfirmed year not yet
 *  due is not listed, even where a count reads it. Where the profile has no zone the engine knows, there is no local
 *  day: no year is added, and every unconfirmed year a count reads is listed. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:1v432c — A holiday year's confirmation lasts to the year's end and is due from 1 November before; hours and zone lapse after 183 days
export const factsDue: Op<
  { readonly after: string | null; readonly limit: number },
  Page<LocalFact> & { readonly read: DeadlinesRead },
  ArgumentsMalformed | PositionMalformed,
  "look"
> = factsDueImpl;

/** A time rule due for re-reading that live deadlines use: its key in the jurisdiction's deadlines, the day it came
 *  due for re-reading (`null` where no reading of its source is dated, so it came due on no day the record holds), and
 *  the live deadlines resting on it that the call may see. It still applies, marked so. */
// canon:6gszzy — A time rule due for re-reading still applies, marked so, and administrators see which of their live deadlines rest on one
export type RuleDue = {
  readonly rule: string;
  readonly dueSince: string | null;
  readonly deadlines: readonly string[];
};

/** Takes a position and a limit, and answers an administrator a page of the time rules due for re-reading that the
 *  registered sources' live deadlines use, with what the sources answered. The assistant, which never administers,
 *  is not admitted. */
// canon:6gszzy — A time rule due for re-reading still applies, marked so, and administrators see which of their live deadlines rest on one
export const rulesDue: Op<
  { readonly after: string | null; readonly limit: number },
  Page<RuleDue> & { readonly read: DeadlinesRead },
  ArgumentsMalformed | NotAnAdministrator | PositionMalformed,
  "look"
> = rulesDueImpl;

// ---- a body's recurrence ----

/** A recurrence's id, opaque, since one may be read from a document a caller may not see. Made only by time. */
// canon:dcw5xt — An id carries no count and is never issued again
export type RecurrenceId = Branded<string, "RecurrenceId">;

/** A body's recurrence on this copy, such as a committee's meeting days: its id; the body's entity on this copy; the
 *  rule (`found/civil-time`'s subset of RFC 5545), its first local date-time and zone; where it comes from, a
 *  profile's entry by its path (the profile names the body by its own name, and a member resolves it to this copy's
 *  entity) or observed on this copy from a cited passage; and who held it and when. */
// canon:9z0z3r — Recurrence
// canon:960hvr — A shipped profile names bodies by its own names, and a recurrence observed on a copy resolves to that copy's entity
export type Recurrence = {
  readonly id: RecurrenceId;
  readonly body: EntityId;
  readonly rule: string;
  readonly start: string;
  readonly zone: string;
  readonly from: { readonly profile: LocalFactPath } | { readonly observed: CitedPassage };
  readonly by: Actor;
  readonly at: Instant;
} & Unchecked;

/** The rule, start or zone is outside what `found/civil-time` expands. */
export type RecurrenceMalformed = "recurrence_malformed";
/** No standing recurrence has that id. */
export type RecurrenceUnknown = "recurrence_unknown";

/** Takes a body, a rule, its start and zone, and where it comes from (a profile's path or a cited passage), and holds
 *  the body's recurrence as the member's act. Rung: reversible, by `withdrawRecurrence`. */
// canon:960hvr — A shipped profile names bodies by its own names, and a recurrence observed on a copy resolves to that copy's entity
export const holdRecurrence: Op<
  {
    readonly body: string;
    readonly rule: string;
    readonly start: string;
    readonly zone: string;
    readonly from: unknown;
  },
  Recurrence,
  | ArgumentsMalformed
  | NotAMember
  | EntityUnknown
  | RecurrenceMalformed
  | FactUnknown
  | PassageUnknown
  | CitationRefused
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = holdRecurrenceImpl;

/** Takes a recurrence and a reason, and withdraws it, the withdrawal kept. */
export const withdrawRecurrence: Op<
  { readonly recurrence: string; readonly reason: string },
  { readonly recurrence: RecurrenceId },
  ArgumentsMalformed | NotAMember | RecurrenceUnknown | TextMalformed,
  "authored"
> = withdrawRecurrenceImpl;

/** Under whose sight a body's meetings are read: `own`, the caller's; or `team`, what every member of the team may see,
 *  nothing limited to a project among it though the caller sees that, for a reader whose answer others can tell
 *  something from. */
export type MeetingSight = "own" | "team";

/** A body's expected meetings against its observed ones over inclusive local days: each instance its standing
 *  recurrences expand to, with the meeting event held on that local day (or `null`, an absence found at the search
 *  level named, never an event); the meetings held on no expected day; whether the expansion stopped at its bound; the
 *  days; and the record time it is as of. */
// canon:aat24v — How far events reach: six rungs
// canon:1c53r8 — Absence is never an event
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export type ExpectedMeetings = {
  readonly body: EntityId;
  readonly recurrences: readonly RecurrenceId[];
  readonly expected: readonly { readonly instance: AsJson<RecurrenceInstance>; readonly meeting: EventId | null }[];
  readonly unexpected: readonly EventId[];
  readonly level: SearchLevel;
  readonly truncated: boolean;
  readonly from: string;
  readonly to: string;
  readonly asOf: Instant;
};

/** Takes a body, inclusive local days and under whose sight it is read (`MeetingSight`), and answers its expected
 *  meetings against the meeting events held that an attestation within that sight links to the body, expanded by
 *  `found/civil-time` within its bounds. A recurrence observed in a document out of that sight expects none, and is not
 *  named. Derived on read; never stored. Admitted to members, the assistant and the scheduler, which sees every project
 *  and so reads as the team alone: asked for its own sight, it is refused as malformed. */
// canon:r87r8y — How far time reaches: six rungs
export const expectedMeetings: Op<
  { readonly body: string; readonly from: string; readonly to: string; readonly sight: string },
  ExpectedMeetings,
  ArgumentsMalformed | EntityUnknown | DateMalformed,
  "look"
> = expectedMeetingsImpl;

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

/** Receives a proposal from the work route that did the asking's work, and holds it apart under its own new id,
 *  labeled, until a member's act decides; it replaces no other, whether of the same request or of none, and the same
 *  sent twice is held twice. The passage it cites is judged here and again when it is taken up. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeToTime: Op<
  Proposed<TimeProposal>,
  { readonly proposal: WorkProposalId } & Unchecked,
  ArgumentsMalformed | CitationRefused | EventUnknown | EntityUnknown | PassageUnknown,
  "propose"
> = proposeToTimeImpl;

/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a page
 *  of the proposals not yet decided, oldest first, each labeled with who proposed it, whether it is machine work and
 *  the bound its passage was `unchecked` at when it was made; one that names anything the call may not see is neither
 *  listed nor counted. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const openTimeProposals: Op<
  OpenProposalsAsked,
  Page<OpenProposal<TimeProposal> & Unchecked>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openTimeProposalsImpl;

/** No proposal of that id is held, it is already taken up or set aside, or it names something the caller may not
 *  see. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal and performs the act it proposes as the member's own, the uptake kept. An event,
 *  a participant or a relation taken up is attested through the dated fact of the passage's document, never as the
 *  member's testimony: the fact drawn from that passage, else the document's one dated fact; `part_unknown` where the
 *  document holds none, or several and none drawn from the passage. It weighs as the heaviest of the acts it performs,
 *  `holdEvent`, though a relation can be withdrawn by `withdrawEventRelation`: it carries no rung, on the ground of an
 *  observation. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export const acceptTimeProposal: Op<
  Acceptance<TimeProposal>,
  { readonly made: Id<string> | RelationshipId | ParticipantId | DatedFactId | null },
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
 *  nothing the proposal proposes, the proposal is no longer among those open and is never taken up, and it is kept
 *  with who set it aside, when and why. Refused, as its acceptance is, where it is not held, is already taken up or set
 *  aside, or names something the caller may not see. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideTimeProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | ProposalUnknown,
  "authored"
> = setAsideTimeProposalImpl;

// ---- the overdue scan's output ----

/** A position in the feed of what came overdue: opaque, telling nothing of how many were raised before it. Made only by
 *  `overdueRaised`. */
// canon:m3nb22 — A count is a disclosure
export type OverduePosition = Branded<string, "OverduePosition">;

/** How an overdue stage was derived, as data the edge puts in words: the item it was timed from, that item's own
 *  when, the stage's timing, and the due date counted. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type OverdueDerivation = {
  readonly from: Id<string>;
  readonly fromWhen: AsJson<DateTime>;
  readonly timing: StageTiming;
  readonly due: AsJson<DateTime>;
};

/** One stage or expected document that came overdue on the local day: the instance's progression and entity, the
 *  stage, the day, and the derivation it is shown with, as "Noticed", never a violation. */
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
// canon:kgagp5 — An expected document that has not appeared by its due date is a dated fact about the body
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
export type OverdueRaised = {
  readonly progression: ProgressionKey;
  readonly entity: EntityId;
  readonly stage: string;
  readonly day: string;
  readonly derivation: OverdueDerivation;
};

/** Takes the handle, the call's context, a position (or `null` for the start) and a limit, and answers what the scan
 *  raised after it that the call may see, with the position to read after: the one given where nothing it may see was
 *  raised since. A position this package did not make, or made of an item the call may not see, or counted from a day
 *  it may not see stated, is refused; one of an item that no longer stands still reads on. What was raised for an event
 *  since canceled or put off is left out, as nothing is overdue for it, and so is what was counted from any other when
 *  than the one the call now reads of the event, as where its date was corrected. One that then holds another day is
 *  raised anew once it is overdue from that. Read by the slice that shows "Noticed". */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const overdueRaised: (
  time: Time,
  ctx: CallContext,
  after: OverduePosition | null,
  limit: number,
) => Outcome<{ readonly items: readonly OverdueRaised[]; readonly next: OverduePosition | null }, PositionMalformed> =
  overdueRaisedImpl;

/** What an item about a stage overdue says: that a required stage has not appeared by its due date; the latest instance
 *  to come overdue with its due day, how many are overdue, the level searched and the decision made on the question; and
 *  how the due date was counted, an interval after what it is timed from, or to that very day. */
export type SuccessorOverdueCode = "successor_overdue" | "not_appeared" | "counted_after" | "counted_to_the_day";

/** The kinds of item time puts before members, for the composition root to bind to the catalog: one, a Noticed item for
 *  each stage of a progression that is required (`always`, `usually` or `unless_exception`) and overdue, told to every
 *  member who may see it. One item gathers every instance the caller itself reads overdue (`readInstance`), at most 100
 *  of them named, all counted; one joins it once the local day after its due date has been scanned (`overdue-scan`),
 *  whatever the scan itself could see, and leaves it when the caller reads it otherwise: what was found is placed, or
 *  the document that excuses it recorded. An instance whose stage the scan finds settled for the whole team is not read
 *  again until a scan finds it unsettled. The item says when the latest came to be overdue. It is a question about the body and never a violation. It
 *  shows the decision made on the question and is not ended by it; at a new version of the progression it is another
 *  item. It offers reading an instance, placing what was found, recording the document that excuses it, and deciding the
 *  question. */
// canon:qq843j — The items this construct generates
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:drcy2j — Derived questions are gathered one per progression and stage
// canon:sm6c0p — A decided question shows its decision wherever read, and a decision never hides a finding
// canon:ykvds9 — After a revision the question reopens at the new version, carrying the earlier decision
// canon:m3nb22 — A count is a disclosure
export const TIME_ITEMS: readonly [ItemKind<SuccessorOverdueCode>] = TIME_ITEMSImpl;

/** Takes the handle and time's hold on the catalog of items, bound with `TIME_ITEMS`, and registers the producer that
 *  raises them; or refuses as `registerItemProducer` does. Called once by the composition root, at startup. */
// canon:8dfj47 — An item's kind is registered before the system starts, so an unregistered kind cannot refuse a member's queue
export const registerTimeItems: (
  time: Time,
  items: ItemHold,
) => Outcome<
  ItemProducerName,
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: PackageDeclaration<MeaningScope>["name"] }
> = registerTimeItemsImpl;
