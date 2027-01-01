// The contract of `substrate/calendar`: what is due, expected or late. It holds declared flows (progressions, connection
// rules among them as two-stage progressions in one table) and the stages real documents and events are placed in,
// deriving missing and overdue stages on read; members' confirmation of the local calendar and offices; and bodies'
// recurrences, with the meetings they lead one to expect. It supplies the due date and calendar other dimensions' duties
// are counted on, how often a stage was met late, and what came overdue. Every day computation is `found/civil-time`'s.
// What happened, and when, is `substrate/time`'s: an event is read there at each use, in the same turn, and none is
// written or kept here. It walks organisations' lines through `substrate/traverse`, and reads what higher packages and
// slices know only through the slots below. Everything it holds is team-wide, in the meaning scope.
//
// Rule: an item in a stage. An event or a document is, in one stage of one instance, in one of three states:
//
//   state      what moves it on                            what it counts for
//   none       `placeInStage`: stands                      nothing
//   stands     `takeOutOfStage`: taken out                 the grade, what is present, missing, due, late or overdue,
//                                                          whether the stage is full, a walk, and what rests on a document
//   taken out  `placeInStage`: stands, by a new placing    nothing
//
// Placed again while it stands, it is answered and nothing is written. Whatever state it is in, each placing and each
// taking out stays readable (`placingsIn`). A copy put back holds each in the state it had. An event stands once, by
// the id it stands under in `substrate/time`, though events since merged into it were placed there too. And an item the
// call may not see is, in every answer, as though it were in none; and so is a placing of an event that was joined to
// another since, for whoever didn't know that event by then or before it was joined: they read the stage as they did, and
// may place there what they see.

import type {
  DateTime,
  DueAnswer,
  DueSetBy,
  FactStatus,
  Lead,
  OwnDays,
  Instance as RecurrenceInstance,
  When,
} from "@civicsmith/found-civil-time";
import type {
  DimensionHold,
  Grade,
  RelationshipId,
  RelationshipKindName,
  SearchLevel,
} from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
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
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type { DespiteHold, RemovedNote, RestingReader } from "@civicsmith/kernel-passages";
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
  AsJson,
  CitationRefused,
  CitedPassage,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
  Unchecked,
} from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  DateMalformed,
  EntityUnknown,
  EventId,
  EventUnknown,
  HypothesesUnreadable,
  HypothesisCited,
  NotAMember,
  NotAnAdministrator,
  PassageUnknown,
  SourceNameTaken,
  TextMalformed,
  Time,
  WhenStale,
} from "@civicsmith/substrate-time";
import type { Traverse } from "@civicsmith/substrate-traverse";
import {
  actOnLocalFact as actOnLocalFactImpl,
  CALENDAR_PACKAGE as CALENDAR_PACKAGEImpl,
  decideQuestion as decideQuestionImpl,
  declareProgression as declareProgressionImpl,
  dischargeStage as dischargeStageImpl,
  expectedMeetings as expectedMeetingsImpl,
  factsDue as factsDueImpl,
  holdRecurrence as holdRecurrenceImpl,
  instancesFor as instancesForImpl,
  localFact as localFactImpl,
  placeInStage as placeInStageImpl,
  placingsIn as placingsInImpl,
  placingsOf as placingsOfImpl,
  progressions as progressionsImpl,
  proposeDeadline as proposeDeadlineImpl,
  readInstance as readInstanceImpl,
  readProgression as readProgressionImpl,
  rulesDue as rulesDueImpl,
  takeOutOfStage as takeOutOfStageImpl,
  withdrawRecurrence as withdrawRecurrenceImpl,
  workOutDeadline as workOutDeadlineImpl,
} from "./src/declare.ts";
import { calendarExpungedUnderHold as calendarExpungedUnderHoldImpl } from "./src/expunged.ts";
import { stagesChangedAfter as stagesChangedAfterImpl } from "./src/feed.ts";
import {
  correctedDays as correctedDaysImpl,
  dueDate as dueDateImpl,
  governingLines as governingLinesImpl,
  lateStage as lateStageImpl,
  overdueRaised as overdueRaisedImpl,
  progressionOf as progressionOfImpl,
  progressionsHolding as progressionsHoldingImpl,
  registerGoverningLines as registerGoverningLinesImpl,
  registerInForceResolver as registerInForceResolverImpl,
  registerLiveDeadlines as registerLiveDeadlinesImpl,
  registerOfficeReader as registerOfficeReaderImpl,
  stageKinds as stageKindsImpl,
} from "./src/handle.ts";
import { registerTimeItems as registerTimeItemsImpl, TIME_ITEMS as TIME_ITEMSImpl } from "./src/items.ts";
import { LATE_STAGE as LATE_STAGEImpl } from "./src/lateness.ts";
import { calendarRebuild as calendarRebuildImpl } from "./src/put-back.ts";
import { CALENDAR_READINGS as CALENDAR_READINGSImpl } from "./src/readings.ts";
import { stagesResting as stagesRestingImpl } from "./src/resting.ts";
import { startCalendar as startCalendarImpl } from "./src/start.ts";

// ---- binding ----

/** What calendar declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. */
export const CALENDAR_PACKAGE: PackageDeclaration<MeaningScope> = CALENDAR_PACKAGEImpl;

/** What calendar's rows name, for an export, stated for each table whose rows travel: each progression's versions, as
 *  its history; and no file or text. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const CALENDAR_READINGS: OwnerReadings = CALENDAR_READINGSImpl;

/** Calendar's handle: given by the composition root to the packages that depend on calendar, and through which the
 *  slots below are filled. */
export type Calendar = Branded<object, "Calendar">;

/** Takes calendar's handle, and returns what calendar does over its own tables once a team's copy is put back: nothing
 *  at once. The one table that travels as its rule says which stages are settled, and the next overdue scan judges them
 *  all afresh. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const calendarRebuild: (calendar: Calendar) => OwnerRebuild = calendarRebuildImpl;

/** What calendar is given at startup: its store handle; its holds on ops, the dimension registry, the record and the
 *  scheduler; the handles of entities, time and traverse; the jurisdiction reader; and the clock. */
export type CalendarStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly traverse: Traverse;
  readonly jurisdiction: JurisdictionReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package (`kernel`) and carries its code
 *  (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what calendar is given; registers its relationship kind (`stageKinds`), its read and what it answers to a
 *  search (`CalendarRecordType`, `CalendarField`) with `kernel/dimension`, and the consumers `overdue-scan` with
 *  `kernel/scheduler` (it raises, once each, the stages and expected documents that came overdue on the local day since
 *  its last firing, idempotently) and `calendar-expunged` (it removes what was read here out of a document that is
 *  expunged, or, where the document stays, out of a file of it that gave way to another, which every read leaves out from
 *  that moment: a stage it excuses stays excused, and what was raised by a day that it alone gave is left out of
 *  `overdueRaised`, while a position given before still reads on);
 *  provides every op below; and returns the handle, or refuses. Called once, at startup, after `substrate/time`'s
 *  `startTime`. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const startCalendar: (
  start: CalendarStart,
) => Outcome<
  Calendar,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startCalendarImpl;

// ---- the slots calendar declares ----

/** A slot was filled after calendar served its first call, or a one-filler slot was filled twice; registration is
 *  closed. */
export type SlotClosed = "slot_closed";

/** Whether a norm was in force on a date: in, out or undetermined, with the version that was, or `null`; or `null`
 *  for an id that names no norm the call may see. `removed` is what the call is told went of what bears on it, which is
 *  this call's alone: calendar hands it on with what it judges by the answer, and keeps it nowhere. */
export type InForce = {
  readonly inForce: "in" | "out" | "undetermined";
  readonly version: Id<string> | null;
  readonly removed: readonly RemovedNote[];
} | null;

/** The norms core's read of what was in force: takes the call's context, a norm's id, which calendar holds opaque, and
 *  a date, and answers, or refuses with the core's own code. */
export type InForceResolver = (
  ctx: CallContext,
  norm: Id<string>,
  at: AsJson<DateTime>,
) => Outcome<InForce, ForeignCode>;

/** Takes the handle and the in-force resolver, and registers it; there is one. Filled once at startup by the
 *  composition root with `substrate/norms`' `inForceResolver`: the core's in-force read over a whole norm, in force as
 *  "in", not in force as "out", undetermined as "undetermined" (a whole norm is never answered overridden), with the
 *  version that was. Calendar asks it where a progression definition's basis names a norm, on the due date of an
 *  overdue stage; until it is filled, such a basis reads "undetermined". A rule a due date is counted on names no norm:
 *  a jurisdiction's deadline carries its citation as text. */
export const registerInForceResolver: (calendar: Calendar, resolver: InForceResolver) => Outcome<true, SlotClosed> =
  registerInForceResolverImpl;

/** Takes the handle and the relationship kinds an office's governing calendar is found through (an office part of a
 *  body, a body part of another), and registers them; there is one set. Filled once at startup by the composition root
 *  with `substrate/organisations`' `part_of` kind. Calendar walks them upward through traverse, as of the date counted,
 *  to the nearest that was made from an entry of the profiles, with each line of which it isn't known whether it holds
 *  then and without it (`dueDate`); until filled, an office's own calendar alone is read. */
export const registerGoverningLines: (
  calendar: Calendar,
  kinds: readonly RelationshipKindName[],
) => Outcome<true, SlotClosed> = registerGoverningLinesImpl;

/** An office as whoever holds the offices reads it: the office to read in its place, itself where it was not corrected to
 *  another, and the profile's entry that one was made from, written `counterparties/<role>/<body>`, with the profile, or
 *  `null` where it was made from none. */
export type OfficeRead = {
  readonly office: EntityId;
  readonly rule: { readonly profile: string; readonly entry: string } | null;
};

/** The read of an office: takes the call's context and an office, and answers at once. */
export type OfficeReader = (ctx: CallContext, office: EntityId) => OfficeRead;

/** Takes the handle and the read of an office, and registers it; there is one. Filled once at startup by the
 *  composition root from `substrate/organisations`' `officeReadAs` and `seededOffice`. `dueDate` asks it which of the
 *  profiles' offices the one it is asked for is; until it is filled, no office is known as one of theirs. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export const registerOfficeReader: (calendar: Calendar, reader: OfficeReader) => Outcome<true, SlotClosed> =
  registerOfficeReaderImpl;

/** One live deadline as its owner holds it: its id or key (the owner's, held opaque, such as an occurrence's key) and
 *  what its due date is counted from. */
export type LiveDeadline = { readonly deadline: string; readonly ask: DueAsk | OwnDaysAsk };

/** A source of live deadlines: takes the call's context, and answers the live deadlines its owner holds that the call
 *  may see, or refuses with its owner's code. */
export type LiveDeadlineSource = (ctx: CallContext) => Outcome<readonly LiveDeadline[], ForeignCode>;

/** Takes the handle, a source's name and the source, and adds it to what `factsDue` and `rulesDue` read; one per name.
 *  Filled at startup by the composition root with each owner that adopts a deadline (`substrate/obligations`'
 *  `liveDeadlines`, under the name `obligations`, and `slice/action`'s clocks), since calendar stores no deadline.
 *  Until one is registered, no deadline is live to calendar, and both reads say so. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:6gszzy — A time rule due for re-reading still applies, marked so, and administrators see which of their live deadlines rest on one
export const registerLiveDeadlines: (
  calendar: Calendar,
  name: string,
  source: LiveDeadlineSource,
) => Outcome<true, SlotClosed | SourceNameTaken> = registerLiveDeadlinesImpl;

// ---- what calendar answers to a search ----

/** The types of record calendar answers a search with, a closed list: a standing `recurrence`; and a `progression`, in
 *  its current version, under `progression:` and its key. A stage's reading, which is derived, and a local fact, which
 *  is the profile's, are none. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type CalendarRecordType = "recurrence" | "progression";

/** The fields a search may ask of calendar's records, a closed list, both types having both: `by`, who held or wrote
 *  it, and `recorded`, when. Each may order an answer. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
export type CalendarField = "by" | "recorded";

/** The parts calendar's records show, beside the fields above: a recurrence's body's label (`body`), `rule`, `start`
 *  and `zone`; a progression's `name` and its `stage` names; and `unchecked`, the level at which a bound went
 *  unchecked, with `unchecked_why`. A search's words are matched against the label and the names, and never against a
 *  code or an id.
 *
 *  A record is answered only where the call may see the document it rests on. Over days, a recurrence is matched where
 *  its rule gives an instance in them; and a progression, which states no date, is undetermined. One look reads at most
 *  2,000 of the records the call may see, and says so where that cut it; in the owner's own order the next page takes
 *  up where it stopped, and in an order asked for, only the records looked at are ordered. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:m3nb22 — A count is a disclosure
export type CalendarPart =
  CalendarField | "body" | "rule" | "start" | "zone" | "name" | "stage" | "unchecked" | "unchecked_why";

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
 *  stated on a first version, and read "not recorded" on a definition declared before versions were kept. `withheld`
 *  says that there is a basis and nothing of it, its statement included, since it cites a document or a norm that the
 *  call may not see, or that is held no more, or a passage read in a file that its document has no more. */
// canon:1re6ad — A revision writes a new version with author, date and basis, and is refused without both parts of the basis
// canon:42r0e0 — A first version is not refused for lacking a basis, and an unversioned definition reads as version 1
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type DefinitionBasis =
  | ({ readonly statement: string; readonly cites: CitedPassage | { readonly norm: Id<string> } } & Unchecked)
  | { readonly notStated: true }
  | { readonly notRecorded: true }
  | { readonly withheld: true };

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

/** A definition as a call reads it: with what it is told went from the basis (`removedNotes` of `kernel/passages`): that
 *  something read in a letter was removed, or the document it was read in, and the day, for whoever may see that letter
 *  or could see that document, the basis itself being `withheld`; empty for anybody else, and wherever nothing went. A
 *  version declared since says nothing of it. */
// canon:tnxf4b — The removal of cited material is never silent
export type DefinitionRead = Definition & { readonly removed: readonly RemovedNote[] };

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
 *  member's act. A re-definition that changes nothing writes nothing, and is answered the definition that stands, as
 *  `readProgression` answers it; where that tells the caller that something went from the basis, a basis stated anew is a
 *  change. Rung: reasoned: the basis's statement is the reason, which a first version alone may
 *  leave out. */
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
  { readonly definition: DefinitionRead; readonly wrote: boolean },
  | ArgumentsMalformed
  | CitationRefused
  | NotAMember
  | StagesMalformed
  | BasisMissing
  | TextMalformed
  | VersionNotCurrent
  | PassageUnknown,
  "authored"
> = declareProgressionImpl;

/** Takes a key and a version (or `null` for the current), and answers that version of the definition. The flow and its
 *  stages are known to the whole team; its basis is withheld where it cites what the call may not see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const readProgression: Op<
  { readonly key: string; readonly version: number | null },
  DefinitionRead,
  ArgumentsMalformed | ProgressionUnknown,
  "look"
> = readProgressionImpl;

/** A progression as a list names it, by its latest version: its key, its name, the entity kinds an instance follows (none
 *  named: of any kind) and that version's number. */
export type ProgressionNamed = Pick<Definition, "key" | "name" | "follows" | "version">;

/** Takes an entity kind (or `null` for every progression), a position (a key, or `null` for the first page) and a limit
 *  (at most 200), and answers a page of the progressions declared, each once, as its latest version has it, by key; of a
 *  kind, those that an entity of it can be followed through, one that names no kind among them. The flow is known to the
 *  whole team, as `readProgression` has it, and of a basis nothing is told here. What is no entity kind is refused as
 *  malformed. Any text of a key's shape is a position, whether or not a progression has it. Members alone: the assistant
 *  isn't admitted. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const progressions: Op<
  { readonly kind: string | null; readonly after: string | null; readonly limit: number },
  Page<ProgressionNamed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = progressionsImpl;

/** Takes the handle and a progression's key, and answers at once the current version of its definition, or refuses, as
 *  `readProgression` does for that key and the version `null`, but for the basis, which it withholds only once nobody may
 *  read it any more, and not for the call's sight.
 *  What is no key names no progression, and is refused the same. It waits for nothing, and may be asked within an open
 *  transaction of the meaning scope, which it sees as written so far. Internal: it applies no sight, so whoever shows
 *  its answer admits the call itself; and since the basis is given whole, its statement with it, and may cite a document
 *  limited to some projects, whoever shows the basis reads it by `readProgression`. */
export const progressionOf: (calendar: Calendar, key: string) => Outcome<Definition, ProgressionUnknown> =
  progressionOfImpl;

/** Why a stage reads undetermined: `order_undetermined`, the dates do not settle the order of the stage and the one it
 *  presupposes; `anchor_undated`, the item it is timed from has no when, or a day that the
 *  passage cited for it was found not to give (`isDayUnfound` of `substrate/time`); `anchor_postponed`, it was put off and its new
 *  day is not known (`Event.putOff` of `substrate/time`), so nothing is overdue for it; `calendar_undetermined`, the
 *  count on the calendar is undetermined; `basis_undetermined`, the definition's basis names a norm that the call
 *  may see, and whose force is undetermined; of one it may not see nothing is told, and the stage reads as with no norm
 *  named; `item_withdrawn`, what the call saw was withdrawn (`eventWithdrawn` of `substrate/time`) of an event placed in it,
 *  in a stage after it, or in one it follows before what it would now be timed from, so that it is never called overdue, or
 *  missing, for that, until the event is taken out (`takeOutOfStage`) or brought back. Codes, whose words are bound at
 *  the edge. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
// canon:24qc73 — Where the dates do not settle the order of two stages, the pair is "order undetermined"
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type StageUndetermined =
  | "order_undetermined"
  | "anchor_undated"
  | "anchor_postponed"
  | "calendar_undetermined"
  | "basis_undetermined"
  | "item_withdrawn";

/** What a stage of an instance reads, derived on every read and never stored: the items that stand in it (the head's
 *  rule "an item in a stage"), an event or a document the call may not see left out as if it were not placed; whether
 *  more stand in it, of those the call may see, than it holds (`over`), which comes of a member placing one where they
 *  could not see another and is for whoever sees both to settle, by taking one out (`takeOutOfStage`); its state, which
 *  is present, not yet due, overdue (on the local day, from the event's own date, a question and never a violation),
 *  missing while a later stage is present, skipped with its exception document (once one is recorded, whether or not a
 *  later stage is present), owed nothing because the event it follows did not happen, or undetermined (with why, a
 *  code) where no date settles it; its due date; and, for a state that is an absence (missing, overdue, skipped without
 *  exception), the search level it was found at, which is the record's meaning: placements the team made, never a
 *  search of content or documents (`null` for any other state). `unchecked` is of the exception document's passage, on
 *  a stage skipped with one the call may see.
 *
 *  `removed` tells whoever may see a letter that something read there was removed, and the day, by which the stage might
 *  read otherwise: of an event that stands in it, or stood till it went, or that it is timed from (`Event.removed` of `substrate/time`), as a
 *  later day, or that it was canceled; or of whether the norm that the definition's basis names was in force, where that
 *  was asked. So it tells whoever could see a document that is gone, of what was read there, and of the document itself
 *  where it stood in the stage. The stage reads by what is left, an older day among it. It is empty for anybody else and wherever nothing went. */
// canon:tnxf4b — The removal of cited material is never silent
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
  readonly removed: readonly RemovedNote[];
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
 *  (the weakest connection grade along its chain, `null` where none), the item placed whose link sets that grade
 *  (`weakest`), and the decisions on its questions. The grade and `weakest` are of the items the call may see alone:
 *  `weakest` names the weakest of those, the one placed first where several are equally weak, and `null` where it sees
 *  none placed. A weaker one it may not see is neither named nor hinted at, and moves neither. */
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
  readonly weakest: Id<string> | null;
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
 *  over (`StageReading`), unless the two are one event. The caller gives their reason, which is kept; `takeOutOfStage` takes it out again. An item
 *  that stands there already is answered, and nothing is written (the head's rule "an item in a stage"). Rung:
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

/** The item does not stand in that stage, or the call may not see it, which are not told apart. */
export type NotPlaced = "not_placed";

/** Takes a progression, the entity an instance follows, a stage, an event (by any id it answers to) or document
 *  standing in it and a reason, and takes the item out of the stage as the member's act, whoever placed it: admitted to
 *  whoever may place one, a member in their own session who sees the item. From then on it counts for nothing (the
 *  head's rule "an item in a stage"); its placing and its taking out are both kept, with who, when and why
 *  (`placingsIn`). The stage may be one that the current version no longer has, and the item a document no longer in
 *  use. What stands there too and the call isn't told of is neither moved nor told of, another placing of the same
 *  event among it. Rung: reasoned; `placeInStage`
 *  places it again. */
// canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
export const takeOutOfStage: Op<
  {
    readonly progression: string;
    readonly entity: string;
    readonly stage: string;
    readonly item: string;
    readonly reason: string;
  },
  Instance,
  ArgumentsMalformed | NotAMember | ProgressionUnknown | EntityUnknown | NotPlaced | TextMalformed,
  "authored"
> = takeOutOfStageImpl;

/** One placing of an item in a stage: the instance's progression and entity, the stage, the item, an event by the id
 *  it stands under, who placed it, when and why (`null` for one made before a reason was asked); and who took it out again, when and why, or
 *  `null` while it stands. */
// canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
export type StagePlacing = {
  readonly progression: ProgressionKey;
  readonly entity: EntityId;
  readonly stage: string;
  readonly item: Id<string>;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string | null;
  readonly takenOut: { readonly by: Actor; readonly at: Instant; readonly reason: string } | null;
};

/** Takes a progression, an entity, a position and a limit (at most 500), and answers a page of every placing made in
 *  that instance, those taken out again among them, in the order placed. One of an item the call may not see, or of
 *  which it isn't told (the head), is left out, and nothing says so, a position included; but one of an event that went with a letter's file or with a
 *  document, or of a document that is gone, is told of, on the first page, by `removed`, to a call that could see it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:m3nb22 — A count is a disclosure
// canon:tnxf4b — The removal of cited material is never silent
export const placingsIn: Op<
  {
    readonly progression: string;
    readonly entity: string;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<StagePlacing> & { readonly removed: readonly RemovedNote[] },
  ArgumentsMalformed | ProgressionUnknown | EntityUnknown | PositionMalformed,
  "look"
> = placingsInImpl;

/** Takes a document or an event (by any id it answers to), a position and a limit (at most 500), and answers a page of
 *  the stages it stands in, in every instance, by entity, progression and stage; one it was taken out of again is not
 *  among them (`placingsIn` tells it), nor is one where the call isn't told of any placing of it. An item the call may not see is refused as unknown. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const placingsOf: Op<
  { readonly item: string; readonly after: string | null; readonly limit: number },
  Page<StagePlacing>,
  ArgumentsMalformed | EventUnknown | PassageUnknown | PositionMalformed,
  "look"
> = placingsOfImpl;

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
 *  asked. Admitted to the scheduler's class too, for the housekeeping of a package whose work an instance bears on. */
export const readInstance: Op<
  { readonly progression: string; readonly entity: string },
  Instance,
  ArgumentsMalformed | ProgressionUnknown | EntityUnknown,
  "look"
> = readInstanceImpl;

/** Takes a set of entities (at most 500), a position and a limit, and answers a page of their instances. Admitted to
 *  the scheduler's class too, for the housekeeping of a package whose work an instance bears on. */
export const instancesFor: Op<
  { readonly over: readonly string[]; readonly after: string | null; readonly limit: number },
  Page<Instance>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = instancesForImpl;

/** Takes the handle, a call's context and a document's or an event's id (any it answers to), and returns the keys of the
 *  progressions in a stage of which it stands, though it was placed there as an event since merged into it. One where
 *  the context isn't told of any placing of it is left out, so that the order of a member's work tells of none. Internal:
 *  it waits for nothing, and serves the order of work alone. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const progressionsHolding: (
  calendar: Calendar,
  ctx: CallContext,
  item: Id<string>,
) => readonly ProgressionKey[] = progressionsHoldingImpl;

/** A position in the feed of what was done to stages. Positions only increase, and a team's copy put back goes on past
 *  every position read before. */
export type StagePosition = Branded<number, "StagePosition">;

/** What was done to a stage of an instance, of which flow, following which entity, and when: an item was placed in it, or
 *  taken out of it again; or its skip was discharged by an exception document. Or a version of the flow itself was
 *  declared, which every instance of it is read against from then on: that names no entity and no stage. */
export type StageChanged = {
  readonly position: StagePosition;
  readonly progression: ProgressionKey;
  readonly at: Instant;
} & (
  | { readonly did: "placed" | "taken_out" | "discharged"; readonly entity: EntityId; readonly stage: string }
  | { readonly did: "declared"; readonly entity: null; readonly stage: null }
);

/** Takes the handle, a position to read after (`null` for the start) and a limit, of which at most 500 count, and returns
 *  in order each thing done here by which an instance's stages come to read otherwise, once for each act that changed
 *  something; and `next`, the position to read after: the one given where nothing followed. What was done before there
 *  was a feed is not told. So who begins to follow it reads the feed to its end first and keeps that position, then
 *  reads the instances (`instancesFor`), then what comes after the position: what is done while the instances are read
 *  is told then, and none is lost.
 *
 *  Nothing else that moves a reading is told here: not what `substrate/time` tells of an event placed, its day, its
 *  being canceled or put off, or that it was merged; not a connection's letter, nor what became of a document in the
 *  record; not the local calendar or a norm's force; and not that a day passed. Nor is a decision on a question told,
 *  which moves no stage. Internal: it names no item, applies no sight, and is for packages alone, never for a caller. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const stagesChangedAfter: (
  calendar: Calendar,
  after: StagePosition | null,
  limit: number,
) => { readonly changes: readonly StageChanged[]; readonly next: StagePosition | null } = stagesChangedAfterImpl;

/** Takes the handle, and answers the name `kernel/dimension` gave calendar's one relationship kind, `placed_in_stage`:
 *  from an item standing in a stage (the head's rule "an item in a stage") to the entity its instance follows, graded
 *  as the item is (`substrate/time`'s `eventGrade`; undetermined for a document), with a hub bound of 1,000, the
 *  exploration's fan-out. A placing of an item the call may not see is withheld from a walk, and no bound counts it. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const stageKinds: (calendar: Calendar) => { readonly placed: RelationshipKindName } = stageKindsImpl;

/** Takes the handle, and returns the reader by which is told what here rests on documents that are about to be limited
 *  to some projects, by no edge of the record: what a member placed in a stage and nobody has taken out, be it such a
 *  document or an event seen by those documents alone; gave for skipping one; or stated a definition by. Each is told
 *  by the entity its instance follows, or by the progression's key. The composition root gives it to
 *  `intake/withholding`'s `registerRestingReader`, and names this package among `WithholdingStart.resting`. What rests
 *  there of events themselves is told by `substrate/time`'s `eventsResting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const stagesResting: (calendar: Calendar) => RestingReader = stagesRestingImpl;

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
 *  cannot be told, as where something the whole team saw placed beside it was withdrawn. */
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
 *  ago, since the team's placing nothing does not say that nothing appeared; where a date is missing or was found not to be in the
 *  passage cited for it, or a band does not settle it; where the case is an event put off, whose day may be the old one; or where what was placed is dated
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
export const lateStage: (calendar: Calendar) => LateStageMeasure = lateStageImpl;

// ---- due dates ----

/** A venue the team files at, by the action kind the profiles name it under. */
export type Venue = { readonly venue: string };

/** What a due date is counted from, by its basis kind: a rule (the profiles' or another's, by its key in the
 *  jurisdiction's deadlines, from an anchor that is a date or an event's when, on an office's calendar or at a venue,
 *  or `null` for the jurisdiction's own calendar); a day that a law or an order states itself (`statedBy` is `law`),
 *  which is a rule's too, its `anchor` being that very day, from which nothing is counted, with its citation; the body's
 *  own stated date with its citation; a day that a report recommends (`statedBy` is `report`) or a contract states
 *  (`contract`), told as the report's or the contract's and set by no law, with its citation; the team's own date; or a
 *  lead before an event, with why.
 *
 *  That what is cited is a law, an order, a report or a contract is the asker's word: calendar holds no source of a
 *  duty, and whoever holds the duty judges it. */
// canon:kn3k7s — What the team itself owes a venue is held as the team's own deadlines, distinct from a body's duties
// canon:f1g411 — Every due date carries its basis kind from the start
export type DueAsk =
  | {
      readonly basis: "rule";
      readonly rule: string;
      readonly anchor: { readonly at: When } | { readonly event: EventId };
      readonly office: EntityId | Venue | null;
    }
  | {
      readonly basis: "rule";
      readonly statedBy: "law";
      readonly anchor: { readonly at: When };
      readonly cites: CitedPassage;
    }
  | { readonly basis: "commitment"; readonly date: When; readonly cites: CitedPassage }
  | {
      readonly basis: "commitment";
      readonly statedBy: "report" | "contract";
      readonly date: When;
      readonly cites: CitedPassage;
    }
  | { readonly basis: "window"; readonly date: When }
  | { readonly basis: "dependency"; readonly precedes: EventId; readonly lead: Lead; readonly why: string };

/** What a due date is counted from where a law or an order, the body itself, a report or a contract says in its own text
 *  how many days after another it is due (`OwnDays` of `found/civil-time`): the day counted from, that text's passage, and
 *  the office on whose calendar it is counted, as a rule is, `null` for the jurisdiction's own. Whose it is, is the
 *  asker's word, as in `DueAsk`, and where the day is an event's, whether that was put off or canceled is the asker's to
 *  judge first. An owner of duties alone asks this: `proposeDeadline` takes none. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
export type OwnDaysAsk = {
  readonly after: OwnDays;
  readonly from: When;
  readonly cites: CitedPassage;
  readonly office: EntityId | null;
} & (
  | { readonly basis: "rule"; readonly statedBy: "law" }
  | { readonly basis: "commitment"; readonly statedBy?: "report" | "contract" }
);

/** No rule of that key is in the jurisdiction's deadlines. */
export type RuleUnknown = "rule_unknown";

/** The active profiles hold no action kind of that name, so it names no venue. A kind they hold with no venue stated is
 *  answered undetermined. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type VenueUnknown = "venue_unknown";

/** Nothing is owed: the event the due date is counted from, or the one a lead comes before, was canceled. With what
 *  would have set the date (`found/civil-time`'s `DueSetBy`). */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type NothingOwed = { readonly nothingOwed: "event_canceled" } & DueSetBy;

/** A due date as calendar answers it: as `found/civil-time` counts it, or nothing owed. */
export type DueDate = DueAnswer | NothingOwed;

/** A due date as it is proposed to a member: with `removed`, that something of the event it is counted from, or that a
 *  lead comes before, was read in a letter and removed since, and the day (`Event.removed` of `substrate/time`), so that
 *  it may be counted from an older day. It is empty for a call not told so there, and for a date counted from no event. */
// canon:tnxf4b — The removal of cited material is never silent
export type DueProposed = DueDate & { readonly removed: readonly RemovedNote[] };

/** Takes the handle, the call's context and what a due date is counted from, and counts it with `found/civil-time` on
 *  the governing calendar (the office's, found through the governing lines, or the venue's, with its hours), with each
 *  local fact's confirmation read from calendar's own record, and answers the due date with its basis kind, its trace
 *  and whether law sets it (only a rule does), or undetermined with why. A day stated is answered as it is, with whose
 *  it is (`statedBy`) and its citation in its trace: no rule, office or calendar is read for it. One's own number of days
 *  (`OwnDaysAsk`) is counted on the governing calendar, for no level, and may be uncertain by a last day that is closed,
 *  or may be (`last_day_closed`, `last_day_unknown`). Counted from an event,
 *  or before one, it goes by that event's status as the call may see it: nothing is owed for one canceled, and for one
 *  put off the date is undetermined (`anchor_postponed`), whatever day it still holds, until its new day is known
 *  (`Event.putOff` of `substrate/time`). An office is one of the active profiles' by the entry it was made from
 *  (`OfficeRead`), and by nothing else: its name tells nothing, since another place's office may have the same. A rule
 *  is counted for the level that the profiles give that office, or for the one level that the venue asked at is for.
 *  Where the rule on when an office counts something as received is that office's own, or neither tells the level, a date
 *  that it would move is uncertain between the two days, the earlier first, with the date by the office's own rule
 *  beside it as its practice (`observed` of the answer).
 *
 *  A line between offices of which it isn't known whether it holds on the date counted from, as one with no end stated,
 *  isn't taken to hold, nor to have ended: the date is counted for each office that may so be the nearest, and on the
 *  jurisdiction's own calendar where the lines known to hold lead to none. The same day by all stands; where they give
 *  several, it is uncertain between the first and the last (`office_lines_open`), so nothing is overdue before the last.
 *  Where the closed days of one that governs only if a line doesn't hold aren't known, it is uncertain from the first day by
 *  any, those of a year not known being counted by its weekends alone, and the last has no end, an open interval of EDTF
 *  (`office_lines_unknown`), so nothing is overdue by it, as where one's own days are counted and the closed days aren't
 *  known; and a time that runs back from its day has then no day at all. It is undetermined where one nearest by all the lines gives no day, where two are equally
 *  near by lines known to hold (`office_bodies_alike`), and where a body's lines were refused, cut short or too many, or go
 *  up past eight bodies (`office_lines_unread`). All of it is by the lines that the call sees, and tells of no other.
 *
 *  Derived on every read and never stored: the owner of the duty or the clock
 *  adopts the basis, not the date. It doesn't tell what went from the event with a letter's old file, since an owner may
 *  compare what it answers: whoever hands the date on reads `Event.removed` beside it. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
// canon:7m3k4f — Dates are computed in the office's local day
// canon:7934m1 — A computed date is derived on read and never stored, except an obligation's state changes
// canon:fgdedr — Only a rule may be called a deadline the law sets
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
// canon:vv62cy — A missed dependency date is a dated fact about sequence, never a violation unless a rule also applies
// canon:9nx9n3 — An office's own rule on when a request is received doesn't move the law's date: both days are shown, the earlier first
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export const dueDate: (
  calendar: Calendar,
  ctx: CallContext,
  ask: DueAsk | OwnDaysAsk,
) => Outcome<DueDate, RuleUnknown | EventUnknown | EntityUnknown | VenueUnknown | WhenStale> = dueDateImpl;

/** Takes what `dueDate` takes, and answers the lines by which it finds the office's calendar for the call: those of the
 *  way up to each office that it is counted for, or of each equally near, and, where a body's lines couldn't be read whole,
 *  all that were gone up by; none where the office's own governs, where no office with one is found, where the date is
 *  counted at no office, and where `dueDate` counts none. A line
 *  read in a limited document is found by some calls alone, so whoever keeps a due date keeps with it whom these lines
 *  are limited to. Internal, for the owner of the duty: it is told to nobody. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
export const governingLines: (
  calendar: Calendar,
  ctx: CallContext,
  ask: DueAsk | OwnDaysAsk,
) => readonly RelationshipId[] = governingLinesImpl;

/** The due date as an op for members and the assistant: proposed from a rule and the anchor named, or from any other
 *  form of `DueAsk`, for a member to adopt in the owning package's one act; no deadline is invented. It writes
 *  nothing. */
// canon:pmgp2e — A deadline is proposed from a rule and adopted by a member, in one act, and none is invented
export const proposeDeadline: Op<
  { readonly ask: unknown },
  AsJson<DueProposed>,
  ArgumentsMalformed | RuleUnknown | EventUnknown | EntityUnknown | VenueUnknown | DateMalformed | WhenStale,
  "look"
> = proposeDeadlineImpl;

// ---- a deadline, told to whoever counts no days ----

/** What `workOutDeadline` is asked: the day it is counted from (`YYYY-MM-DD`) or the event, by its id; the rule's key in
 *  the jurisdiction's deadlines, or `null` where `from` is itself the day due; the office whose calendar counts, `null`
 *  for none, and always without a rule; and the day to judge it on, `null` for today. */
export type DeadlineAsked = {
  readonly from: string;
  readonly rule: string | null;
  readonly office: string | null;
  readonly on: string | null;
};
/** A day, whole, as `YYYY-MM-DD`; or the first and the last that it may be. */
export type DaysTold = string | readonly [first: string, last: string];
/** How a day due stands to the day it is judged on: that one is before it, is the day itself, or is after it; nothing is
 *  owed, since the event was canceled; or it can't be told, as where one of the two days it may be has come. `after` says
 *  that the day is over, and never that anything was late. */
export type DayStanding = "before" | "on_the_day" | "after" | "nothing_owed" | "undetermined";
/** A deadline as it is told, each day in the zone the due date falls in:
 *
 *  - `due`: the day, `null` where it can't be told or nothing is owed, or it goes by the day of an event that the passage
 *    cited for it was found not to give (`anchor_undated`); `hour`, where it ends at an hour (`HH:MM`).
 *  - `countedFrom`: the day counted from, after whatever moved the day of receipt; `null` where nothing was counted.
 *  - `counted`: how much, in which units, whether of every day (`calendar`) or of those the office is open (`business`),
 *    and which way.
 *  - `on` and `stands`: the day it is judged on (`null` where no zone tells which day it is), and how the two stand.
 *  - `longer`: the same with the extension that the rule allows, and how many days that is and of which kind (`null` where
 *    that can't be counted, and then `due` is too); `null` where the rule allows none. Whether one was taken isn't known
 *    here.
 *  - `calendar`: how each calendar entry that the count read stands (`FactStatus` of `found/civil-time`), each once;
 *    `notes`: the codes of what the count noted (`NoteCode` there); `why`: the code of why it can't be told, or `null`.
 *  - `removed`: as `DueProposed` has it.
 *
 *  What an office was seen to practice beside the rule (`Observed` of `found/civil-time`) isn't told: `proposeDeadline`
 *  has it. */
// canon:7m3k4f — Dates are computed in the office's local day
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
// canon:tnxf4b — The removal of cited material is never silent
export type DeadlineTold = {
  readonly due: DaysTold | null;
  readonly hour: string | null;
  readonly countedFrom: DaysTold | null;
  readonly counted: {
    readonly amount: number;
    readonly units: string;
    readonly days: "calendar" | "business";
    readonly direction: "forward" | "backward";
  } | null;
  readonly on: string | null;
  readonly stands: DayStanding;
  readonly longer: {
    readonly due: DaysTold | null;
    readonly counted: { readonly amount: number; readonly days: "calendar" | "business" } | null;
    readonly stands: DayStanding;
  } | null;
  readonly calendar: readonly string[];
  readonly notes: readonly string[];
  readonly why: string | null;
  readonly removed: readonly RemovedNote[];
};

/** Takes what is asked and answers when it falls due and how that stands to a day, for whoever counts and compares no
 *  days themselves, as the assistant: the same count as `proposeDeadline`'s, told in days alone. It writes nothing. A
 *  `from` that is neither a day nor an event's id, and an `on` that is no day, are `date_malformed`; an office without a
 *  rule is `arguments_malformed`. */
// canon:6kg9g3 — Who does what in time and events: the member, the system and the assistant
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export const workOutDeadline: Op<
  DeadlineAsked,
  AsJson<DeadlineTold>,
  ArgumentsMalformed | RuleUnknown | EventUnknown | EntityUnknown | DateMalformed | WhenStale,
  "look"
> = workOutDeadlineImpl;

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

/** Takes the handle, a profile's id and two days, and returns each day from the one to the other, both among them, on
 *  which a member's correction makes this copy's calendar say otherwise than that profile does: of a year's holidays,
 *  each day that one of the two holds and the other doesn't; of a zone or an office's hours, every day. It is for
 *  whoever counts on a profile as it was shipped, as what Civicsmith states of a norm is counted, and may count over no
 *  such day. It answers at once. Internal: it applies no sight; a local fact is everybody's. */
// canon:3j86ah — A team never changes a shipped layer: it corrects a calendar fact, reports a law or deadline, and adds its own rules beside
export const correctedDays: (calendar: Calendar, profile: string, from: string, to: string) => readonly string[] =
  correctedDaysImpl;

/** What a read over live deadlines read them from: how many sources are registered, and each that refused with its
 *  code. With none registered, no deadline is live to calendar, which the read says rather than answering "none
 *  due". */
export type DeadlinesRead = {
  readonly sources: number;
  readonly refused: readonly { readonly source: string; readonly code: ForeignCode }[];
};

/** Takes a position and a limit, and answers a page of the local facts a live deadline reads that are due for
 *  confirmation, their confirmation lapsed or never made, or disputed: the facts each registered source's live
 *  deadlines are counted on (its rule's calendar, through the governing lines; none for a day stated), and of each
 *  holiday calendar they are counted on, the current year's holidays and, from 1 November, the coming year's, with what
 *  the sources answered. A year's holidays are due from 1 November of the year before on the profile's local day; an
 *  unconfirmed year not yet due is not listed, even where a count reads it. Where the profile has no zone the engine
 *  knows, there is no local day: no year is added, and every unconfirmed year a count reads is listed. */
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

/** A recurrence's id, opaque, since one may be read from a document a caller may not see. Made only by calendar. */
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
 *  recurrences expand to, with its meeting and whether that was held on that local day; the meetings held on those days
 *  that no instance names (`unexpected`); whether the expansion stopped at its bound; the days; and the record time it is
 *  as of.
 *
 *  `meeting` names the meeting event held on that day (`held` is `true`); else one that was to be on that day and isn't,
 *  since it was put off from it or was canceled on it (`held` is `false`); else `null`, an absence found at the search
 *  level named, never an event (`held` is `false`). Why one isn't held the event itself says, and it says so to the
 *  sight asked: what only a document out of that sight tells of a meeting moved or canceled changes nothing here. A
 *  meeting moved from one expected day to another is named at both, held at the second, unless another meeting held then
 *  would be named nowhere else: that one is named there. A canceled meeting was to be on the day it last had, and on
 *  each it was put off from before. Where several instances fall on one day, each names another meeting while there is
 *  one, those held first; then one is named again, so that `null` says of the day that no meeting was to be on it.
 *
 *  `unexpected` holds the meetings held on no expected day, and of those held on an expected day the ones left over where
 *  its instances can't name them all, those never put off being named first. A meeting that an instance names as put off
 *  from its day is not among them, since it is that meeting, held later.
 *
 *  `removed` says that a recurrence of the body was read in a letter and removed since, or in a document that is gone,
 *  and the day, so that what is expected here may lack something; it stays once one is read again. It is told in the
 *  caller's own sight, to whoever may see that letter or could see that document, and since it stands on an organisation,
 *  of what went from a letter as confidential only to whoever could see the document removed too (`removedNotes` of
 *  `kernel/passages`, `about` a `party`). It is empty for anybody else,
 *  wherever none went, and always in the whole team's sight, which can't tell what every member may know of it: a reader
 *  that shows a member what it read there asks for this in that member's own sight. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:m3nb22 — A count is a disclosure
// canon:aat24v — How far events reach: six rungs
// canon:1c53r8 — Absence is never an event
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export type ExpectedMeetings = {
  readonly body: EntityId;
  readonly recurrences: readonly RecurrenceId[];
  readonly removed: readonly RemovedNote[];
  readonly expected: readonly {
    readonly instance: AsJson<RecurrenceInstance>;
    readonly meeting: EventId | null;
    readonly held: boolean;
  }[];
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
 *  stage, the day, and the derivation it is shown with, as "Noticed", never a violation. `removed` is what the call is
 *  told, as it reads now, went of the event it was timed from and of whether the norm that the definition's basis names
 *  was in force on the due date, as `StageReading` tells it: it is no part of the derivation, which is kept. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
// canon:kgagp5 — An expected document that has not appeared by its due date is a dated fact about the body
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
export type OverdueRaised = {
  readonly progression: ProgressionKey;
  readonly entity: EntityId;
  readonly stage: string;
  readonly day: string;
  readonly derivation: OverdueDerivation;
  readonly removed: readonly RemovedNote[];
};

/** Takes the handle, the call's context, a position (or `null` for the start) and a limit, and answers what the scan
 *  raised after it that the call may see, with the position to read after: the one given where nothing it may see was
 *  raised since. A position is refused where this package did not make it, or where it was made of an item the call may
 *  not see, of a day it could never see stated, or of what was raised anew after an end it may not see; so one made for
 *  a member may be refused once the projects they are in have changed, and they then read from the start. One of an item
 *  that no longer stands, or resting on a document purged since, still reads on.
 *
 *  What was raised for an event since canceled or put off, or for an item since taken out of its stage, is left out,
 *  as nothing is overdue for it, and so is what was counted from any other when than the one the call now reads of the
 *  event, as where its date was corrected or is now given by a document the call may not see. It ends there: at once
 *  where the item was taken out, and else as the next scan finds it so, or finds the stage timed from an item placed
 *  before it, of which the call has come to read a when, or finds the stage not due that day, the calendar corrected
 *  or disputed, or finds the stage overdue no more, as the call reads it: since something was placed in it or after it,
 *  it was excused, something the call saw was withdrawn, or the progression has it no longer. What has ended stays left out for good; and where the stage is overdue again, from
 *  another day or the same, as when the item is placed again (the head's rule "an item in a stage") or its event is on
 *  again, the next scan raises it anew. What stands again before any scan found it otherwise has not ended: it is
 *  answered as it was, and next to a reader whose position went past it meanwhile, so that no reader who reads on
 *  misses it. An end that came of a status only documents the call may not see state is not told: what was raised
 *  before is answered still, and what was raised anew is not. A document purged since changes nothing of what was found
 *  while it was held: what it ended stays ended to whoever could see it, and is untold to the rest. Read by the slice
 *  that shows "Noticed". */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const overdueRaised: (
  calendar: Calendar,
  ctx: CallContext,
  after: OverduePosition | null,
  limit: number,
) => Outcome<{ readonly items: readonly OverdueRaised[]; readonly next: OverduePosition | null }, PositionMalformed> =
  overdueRaisedImpl;

// ---- what was removed under a hold ----

/** A position in the feed of what calendar expunged under a litigation hold, of a type of its own, so that one of
 *  another package's feed is never taken for it. Positions only increase, and are no count. */
export type CalendarUnderHoldPosition = Branded<number, "CalendarUnderHoldPosition">;

/** One version of a definition whose basis was expunged while a hold stood, or could not be asked (`DespiteHold` of
 *  `kernel/passages`), `over` being `null`, the whole store, since a definition belongs to no document; or what was read
 *  in a file that gave way while its document stays, `over` being that document. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type CalendarExpungedDespiteHold = DespiteHold<CalendarUnderHoldPosition>;

/** Takes the handle, a position to read after (`null` for the start) and a limit (1 to 1,000), and returns those of the
 *  bases expunged with their document (`calendar-expunged`) that went on under a hold, in order, for the package that
 *  keeps the holds, which alone can tell the hold's placer and the administrators; and one for each document's file that
 *  gave way of which anything went so. What else calendar read out of an expunged
 *  document goes by the hold on the document, and is told of with it. `next` is the position to read after, the one given
 *  where none is returned. A copy put back holds no answer of the hold's, so in it each made before reads `unknown`.
 *  Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const calendarExpungedUnderHold: (
  calendar: Calendar,
  after: CalendarUnderHoldPosition | null,
  limit: number,
) => {
  readonly expunged: readonly CalendarExpungedDespiteHold[];
  readonly next: CalendarUnderHoldPosition | null;
} = calendarExpungedUnderHoldImpl;

/** What an item about a stage overdue says: that a required stage has not appeared by its due date; the latest instance
 *  to come overdue with its due day, how many are overdue, the level searched and the decision made on the question; and
 *  how the due date was counted, an interval after what it is timed from, or to that very day. */
export type SuccessorOverdueCode = "successor_overdue" | "not_appeared" | "counted_after" | "counted_to_the_day";

/** The kinds of item calendar puts before members, for the composition root to bind to the catalog: one, a Noticed item
 *  for each stage of a progression that is required (`always`, `usually` or `unless_exception`) and overdue, told to
 *  every member who may see it. One item gathers every instance the caller itself reads overdue (`readInstance`), at
 *  most 100 of them named, all counted; one joins it once the local day after its due date has been scanned
 *  (`overdue-scan`), whatever the scan itself could see, and leaves it when the caller reads it otherwise: what was
 *  found is placed, or the document that excuses it recorded. An instance whose stage the scan finds settled for the
 *  whole team is not read again until a scan finds it unsettled, or an item is taken out of one of its stages. The item
 *  says when the latest came to be overdue. It is a question about the body and never a violation. It shows the
 *  decision made on the question and is not ended by it; at a new version of the progression it is another item. It
 *  offers reading an instance, placing what was found, recording the document that excuses it, and deciding the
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

/** Takes the handle and calendar's hold on the catalog of items, bound with `TIME_ITEMS`, and registers the producer
 *  that raises them; or refuses as `registerItemProducer` does. Called once by the composition root, at startup. */
// canon:8dfj47 — An item's kind is registered before the system starts, so an unregistered kind cannot refuse a member's queue
export const registerTimeItems: (
  calendar: Calendar,
  items: ItemHold,
) => Outcome<
  ItemProducerName,
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: PackageDeclaration<MeaningScope>["name"] }
> = registerTimeItemsImpl;
