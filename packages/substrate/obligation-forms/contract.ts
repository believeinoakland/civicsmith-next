// The contract of `substrate/obligation-forms`: what an obligation says, how one that comes due is told, and what can be
// said of both by their text alone. First the fields of an obligation: its modality, source, trigger, due date's basis,
// performance, exceptions, reported statuses and matter. Then the words of an occurrence: its key, its state and why,
// its trigger, match, recorded changes and derivation; and how those of one obligation are listed. Last, the functions that read a form and tell what it names, each
// from what it is given and nothing else.
//
// It keeps nothing, has no handle and offers no op. That an obligation is held, seen or in force, that one may be
// adopted, and where an occurrence stands, are `substrate/obligations`' alone to say, and nothing here says any of them.
//
// Comments here name functions and codes of `substrate/obligations`, and where one tells how an obligation or an
// occurrence behaves, the behavior is that package's. It passes on every item here but those of the last section, which
// it alone calls; other packages take them from there.

import type { Figure } from "@civicsmith/found-calc";
import type { DateTime, Lead, OwnDays, StatedBy } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { Grade, SearchLevel } from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ForeignCode, OffendingItems, Sight } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type { DueAsk, DueDate, OwnDaysAsk } from "@civicsmith/substrate-calendar";
import type { ClauseRef, Period as ContractPeriod } from "@civicsmith/substrate-contracts";
import type { AsJson, CitedPassage, DocumentId, EntityId } from "@civicsmith/substrate-entities";
import type { MoneyFactId, MoneyKind, Phase, Stage } from "@civicsmith/substrate-money";
import type { InForceAnswer, NormId } from "@civicsmith/substrate-norms";
import type { Event, EventId, EventKind } from "@civicsmith/substrate-time";
import { conditionStands as conditionStandsImpl } from "./src/condition.ts";
import {
  amountNamed as amountNamedImpl,
  moneyFactsIn as moneyFactsInImpl,
  namedIn as namedInImpl,
  readFields as readFieldsImpl,
  statedDayStands as statedDayStandsImpl,
} from "./src/fields.ts";
import {
  CONDITION_UNDETERMINED as CONDITION_UNDETERMINEDImpl,
  MODALITIES as MODALITIESImpl,
  OCCURRENCE_STATES as OCCURRENCE_STATESImpl,
  SOURCE_KINDS as SOURCE_KINDSImpl,
  TRANSITION_CAUSES as TRANSITION_CAUSESImpl,
} from "./src/lists.ts";
import {
  dueAsked as dueAskedImpl,
  isOccurrenceKey as isOccurrenceKeyImpl,
  occurrenceKeyOf as occurrenceKeyOfImpl,
} from "./src/occurrences.ts";
import { TEXT_MAX as TEXT_MAXImpl } from "./src/shapes.ts";
import {
  APART_MAX as APART_MAXImpl,
  projectsIn as projectsInImpl,
  readingAmong as readingAmongImpl,
  setsOf as setsOfImpl,
} from "./src/told-apart.ts";

// ---- ids ----

/** An obligation's id. */
export type ObligationId = Id<"DUT">;

/** An occurrence's key: `OCC-` and 32 lower-case hexadecimal digits, derived from the obligation and the trigger
 *  instance (its kind and reference), never from the obligation's version, so the same occurrence keeps its key on
 *  every read and across every revision, and its matches and transitions stay attached to it. A revision whose
 *  trigger no longer gives an instance derives no occurrence for it; what was recorded against that key is kept and
 *  read by `transitionsOf`. Made only by this package. */
export type OccurrenceKey = Branded<string, "OccurrenceKey">;

// ---- the slots obligations declares ----

/** What sets one occurrence running: the trigger's kind, the instance's reference (an event's id, a recurrence's
 *  date, the trigger date, or a source's own item id), its date (`null` when placed nowhere, as is an event with no
 *  date, put off with no new day known, or canceled: `substrate/time`'s `dateGiven`) and the source's label, or
 *  `null`. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type OccurrenceTrigger = {
  readonly kind: TriggerKind;
  readonly ref: string;
  readonly when: AsJson<DateTime> | null;
  readonly label: string | null;
};

/** One calculation registered as measured evidence of an occurrence: its id, which obligations holds opaque; the date
 *  its terms state it measures, read as the match's date (`null` when they state none, and then it matches nothing);
 *  its grade on the capture scale; whether it is current or stale; whether the limit it was judged by, which is the duty's
 *  own rule (`EvidenceAsk.rule` of `substrate/obligations`) and binds, was met (`meets`), `null` where that can't be told,
 *  as of a figure that is set against no limit or against another rule's, or that counts one whose passage was found not to
 *  have its amount or its period; and, where it is or was stale to the call, by what
 *  (`stalings`): each cause, as an id held opaque or `null`, and whether it stands still, as last marked, while `current` is
 *  as the call reads it now. The scheduler's own call with every
 *  project in sight is told each cause that makes it stale to anybody, and `null` for one that does to everybody. A cause
 *  with `meets`, which is never `false`, leaves what was measured as it is, and only whether a rule stands not known, or
 *  whether its payments count as they did, an event that told two apart having been withdrawn: to
 *  whom no other makes it stale it is current, and its own `meets` is `null`, that of the cause being what it said before.
 *  One by which the duty's rule wasn't met leaves the duty as without it, whatever makes it stale. These, the stalings, are
 *  for the package that asks, and are shown to nobody: such an id may name what the call can't see. `withdrawn`, absent
 *  where there are none: the events of which what the call saw was withdrawn (`eventWithdrawn` of `substrate/time`), and by
 *  which it says no more that the rule was met, each by the id that the call knew; of a withdrawn portion it has none. An
 *  occurrence leaves out each that another was joined into since, as the call reads that other by its id, and would be told that
 *  one was withdrawn. Only an
 *  accepted calculation the call may see whole is answered; one with any input out of view is answered as absent. But one
 *  that is so only since it counts a table with such an event as a row, which another was joined into since, is told to the
 *  package that asks (`withheld`), so that no duty is overdue for that, and is shown to nobody: no occurrence has it. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
export type MeasuredEvidence = {
  readonly calculation: Id<string>;
  readonly when: AsJson<DateTime> | null;
  readonly grade: Grade;
  readonly current: boolean;
  readonly meets: boolean | null;
  readonly stalings?: readonly {
    readonly by: string | null;
    readonly stands: boolean;
    readonly meets?: true | null;
  }[];
  readonly withdrawn?: readonly EventId[];
  readonly withheld?: true;
};

// ---- what an obligation holds ----

/** Which of three an obligation is. Members see "obligation" for a duty or a prohibition and "power" for what an
 *  office may do; those words are the interface's. */
// canon:75wxfn — Modality, of an obligation
// canon:7x50zn — Members see "obligation" for a duty or a prohibition, and "power" for what an office may do
export type Modality = "duty" | "prohibition" | "power";

/** The modalities, in the order above. */
export const MODALITIES: readonly Modality[] = MODALITIESImpl;

/** The kind of an obligation's source: a held norm at its version; a court's source, either a paragraph of a court's
 *  or an agency's order, decision or ruling held as a judgment, a norm of kind `court` or `agency` (`court`), or a grand jury's or an audit's
 *  recommendation cited from its report, which is evidence and not a norm (`recommendation`); measured practice; a
 *  dependency; or a contract's clause. */
// canon:cenxbq — An obligation's source is a held norm, a court's or agency's order, a recommendation, measured practice, a dependency or a contract's clause
export type SourceKind = "norm" | "court" | "recommendation" | "practice" | "dependency" | "clause";

/** The source kinds, in the order above. */
export const SOURCE_KINDS: readonly SourceKind[] = SOURCE_KINDSImpl;

/** The authority an obligation rests on, at its version: a held norm, or a court's or agency's order held as a
 *  judgment (a norm of kind `court` or `agency`), by the norm's id (one version of its instrument) and the portion's path, or `null` for the whole; a
 *  recommendation, by the passage of the report that makes it and the body that made it; practice, by what was
 *  measured and the passages it rests on, labeled practice and never law; a dependency, with why it must precede its
 *  event; or a contract's clause, by its instrument key, version and section path, with the contract it belongs to. A
 *  debt instrument's covenants are obligations under its clauses, as any contract's. */
// canon:h6gqt9 — Source, of an obligation
// canon:cenxbq — An obligation's source is a held norm, a court's or agency's order, a recommendation, measured practice, a dependency or a contract's clause
// canon:0r5d1h — An obligation from practice or a dependency is always labeled as such
// canon:1gj7km — A contract an obligation arises under is held in the contracts dimension, and the obligation cites it
// canon:qy39an — A clause is identified as the contracts dimension fixes it, and that identity is fixed before obligations are adopted from contracts
// canon:yzqey6 — A body's own commitment is a policy, and may be an obligation's source as a held norm, its stated date a due date of the commitment kind
// canon:r0sppm — A debt instrument is a contract; its authorization stays a norm
export type ObligationSource =
  | { readonly kind: "norm"; readonly norm: NormId; readonly path: PortionPath | null }
  | { readonly kind: "court"; readonly norm: NormId; readonly path: PortionPath | null }
  | { readonly kind: "recommendation"; readonly cites: CitedPassage; readonly by: EntityId | null }
  | { readonly kind: "practice"; readonly statement: string; readonly cites: readonly CitedPassage[] }
  | { readonly kind: "dependency"; readonly why: string }
  | { readonly kind: "clause"; readonly clause: ClauseRef; readonly contract: EntityId };

/** What sets an obligation running: an event of a kind concerning an entity; a recurrence; a date; or a registered
 *  trigger source's items. */
// canon:j6qqy8 — Trigger, of an obligation
export type TriggerKind = "event" | "recurrence" | "date" | "source";

/** One limit of a condition: the money fact that states its figure, read where the source sets it, and whether an amount
 *  of just that figure lies within (`including`), as "$50,000 or more" says and "over $50,000" doesn't. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
export type ConditionLimit = { readonly limit: MoneyFactId; readonly including: boolean };

/** Which of an entity's events set an obligation running, by an amount held of each: those whose amount lies from one
 *  limit on, up to one, or between two, one of the two at least being given. The amount is what the money facts that
 *  concern the event state, or one merged into it, of the kind, the phase and the stage named, each `null` for any, as
 *  the source's words have it: an award's adopted amount, and not what was paid under it since. A stage that no amount
 *  of that kind or phase has is refused (`substrate/obligations`' `ConditionRefused`). Whether an event lies within is `conditionStands`'
 *  alone to say, and nothing is ever marked by hand as outside: a case left out so might be one that is like. What
 *  several events come to together can't be said here, nor a limit that moves by itself with an index: a new version of
 *  the source, with its own limit, is an obligation of its own. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
// canon:j6qqy8 — Trigger, of an obligation
// canon:dbfx2f — An event never holds an amount; the amount is a money fact
export type TriggerCondition = {
  readonly from: ConditionLimit | null;
  readonly upTo: ConditionLimit | null;
  readonly of: { readonly kind: MoneyKind | null; readonly phase: Phase | null; readonly stage: Stage | null };
};

/** A trigger as held: an event kind and the entity its events concern, with the condition that says which of them, left
 *  out where every one sets it running; a recurrence (RFC 5545, expanded within
 *  `found/civil-time`'s bounds) from its start in a zone; a date; or a registered source's name. A power has one too, as
 *  every obligation, and it sets nothing running: nothing is ever owed under a power, so no occurrence comes of it. */
// canon:a1s848 — Power
// canon:j6qqy8 — Trigger, of an obligation
export type Trigger =
  | {
      readonly kind: "event";
      readonly eventKind: EventKind;
      readonly entity: EntityId;
      readonly onlyWhere?: TriggerCondition;
    }
  | { readonly kind: "recurrence"; readonly rrule: string; readonly start: AsJson<DateTime>; readonly zone: string }
  | { readonly kind: "date"; readonly date: AsJson<DateTime> }
  | { readonly kind: "source"; readonly source: string };

/** How each occurrence's due date is counted, one of the four basis kinds a duty takes, from the occurrence's trigger:
 *  a rule of the jurisdiction's deadlines (by its key) counted on an office's calendar, or the trigger's office when
 *  `null`; a day that a law or an order states itself, with its citation, which is a rule's too (`statedBy` is `law`);
 *  the body's own stated date with its citation; a day that a report recommends or that a contract states, with its
 *  citation, told as the report's or the contract's and set by no law (`statedBy` is `report` or `contract`); the
 *  team's own date; or a lead before the trigger's event, with why. A stated date of `null` is the trigger's own. In the
 *  place of the day, what states it may say how many days after the trigger it is due (`after`, `OwnDays` of
 *  `found/civil-time`), as "within five days of the award" does: counted on the obligor's calendar. The
 *  other side's stated deadline is never a duty's basis.
 *
 *  A day is taken as law's only where a held norm that is a law or an order (a statute, a regulation, an ordinance, or a
 *  court's or an agency's) states it: the obligation's source, where `norm` is `null`; else the norm that `norm` names,
 *  whatever the source, as where a law makes a contract's deadline a legal one or sets the day by which a report's
 *  recommendation is answered. So a contract's clause alone sets no legal deadline. A day is taken as a report's only of
 *  an obligation whose source is a recommendation, and as a contract's only of one whose source is a clause
 *  (`StatedDayRefused`). The same holds of how many days. That the passage cited states either is the member's to say, as
 *  of every citation; a day is held against its words all the same (`DueInText`). The day stands though the law or order is no longer in force, which `InForceRead` says beside it of
 *  a source, and `substrate/norms` of a norm named here. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export type DueBasis =
  | { readonly basis: "rule"; readonly rule: string; readonly office: EntityId | null }
  | {
      readonly basis: "rule";
      readonly statedBy: "law";
      readonly norm: NormId | null;
      readonly date: AsJson<DateTime> | null;
      readonly cites: CitedPassage;
    }
  | {
      readonly basis: "rule";
      readonly statedBy: "law";
      readonly norm: NormId | null;
      readonly after: OwnDays;
      readonly cites: CitedPassage;
    }
  | { readonly basis: "commitment"; readonly after: OwnDays; readonly cites: CitedPassage }
  | {
      readonly basis: "commitment";
      readonly statedBy: "report" | "contract";
      readonly after: OwnDays;
      readonly cites: CitedPassage;
    }
  | { readonly basis: "commitment"; readonly date: AsJson<DateTime> | null; readonly cites: CitedPassage }
  | {
      readonly basis: "commitment";
      readonly statedBy: "report" | "contract";
      readonly date: AsJson<DateTime> | null;
      readonly cites: CitedPassage;
    }
  | { readonly basis: "window"; readonly date: AsJson<DateTime> | null }
  | { readonly basis: "dependency"; readonly lead: AsJson<Lead>; readonly why: string };

/** Whether the passage cited for a due date's stated day gives that day, its own or its trigger's date, as its text was
 *  read when the version was made: `null` where that can't be told. Of one found not to give it, the day is the member's
 *  word, and is never told as the law's, the report's, the contract's or the body's own. How many days after a trigger
 *  something is due is not held against the text. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type DueInText = boolean | null;

/** What an obligation owes: the act, in words; for a pay obligation, the money facts it cites (an obligation never
 *  holds an amount); and, for a prohibition or a threshold set against money, the funds and entities it reaches. */
// canon:cd5rbn — Performance, of an obligation
// canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
export type Performance = {
  readonly act: string;
  readonly moneyFacts: readonly MoneyFactId[];
  readonly reaches: readonly EntityId[];
};

/** An exception that lawfully discharges the obligation without performance: its words and the passage that states
 *  it. */
// canon:gbzqr2 — Exception, to an obligation
// canon:qv9g37 — An exception that lawfully discharges a duty is held with it
export type ObligationException = { readonly words: string; readonly cites: CitedPassage };

/** A status another reported for the obligation, quoted: the status, a code of the jurisdiction's response vocabulary,
 *  and the passage that reports it. */
export type ReportedStatus = { readonly status: string; readonly cites: CitedPassage };

/** The matter an obligation arises in: a proceeding (an entity of kind `proceeding`), or the captured document its
 *  source item rests on. */
export type Matter = { readonly proceeding: EntityId } | { readonly document: DocumentId };

/** An obligation's fields at one version: its modality; obligor; obligee (`null` where none is owed one); for an
 *  obligor outside government, the public body it acts for; performance; source; for a clause's obligation, the norm
 *  it commits the obligor to (`null` otherwise); trigger; due date's basis; exceptions; enforcer; who observes it; the
 *  matter it arises in; the statuses others reported; for a power, the instrument of delegation held (`null`
 *  otherwise); for the body's own review of a policy, the policy reviewed (`null` otherwise); and the project it names
 *  as its focus, one whoever names it has joined, shown only to who may see the project, and kept as it is by a
 *  revision of one who may not. */
// canon:0kgfp0 — An obligation holds its modality, obligor, obligee, performance, source, trigger, exceptions, enforcer, observers, matter and reported statuses
// canon:ye4epm — Obligor
// canon:v7cjrj — Obligee
// canon:d2b3ze — Enforcer
// canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
// canon:qv4qky — A private body acting for government may owe a duty
// canon:nj4mbd — A policy's own review date and owner are held as the body's own commitment, and an overdue review is "Noticed", never a violation
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
export type ObligationFields = {
  readonly modality: Modality;
  readonly obligor: EntityId;
  readonly obligee: EntityId | null;
  readonly actingFor: EntityId | null;
  readonly performance: Performance;
  readonly source: ObligationSource;
  readonly commitsTo: NormId | null;
  readonly trigger: Trigger;
  readonly due: DueBasis;
  readonly exceptions: readonly ObligationException[];
  readonly enforcer: EntityId | null;
  readonly observers: readonly EntityId[];
  readonly matter: Matter | null;
  readonly reported: readonly ReportedStatus[];
  readonly delegation: { readonly norm: NormId; readonly path: PortionPath | null } | null;
  readonly reviews: NormId | null;
  readonly focus: Id<string> | null;
};

/** Whether an obligation is in force on a date, derived on every read: for a held norm or a court's source, that
 *  source's in-force answer on the date, with its reason; for practice or a dependency, held as such and never a law's
 *  answer; for a recommendation, held as a recommendation; for a contract's clause, held under the contract, with the
 *  contract's period beside it, which a reader takes as of the date only through its `term` and `extended`, read for
 *  any caller through `substrate/contracts`' `periodOf` with the call's sight (a bound citing a clause it may not see
 *  is withheld); the period is `null` only where contracts holds no record of the contract. */
// canon:shee42 — "In force" is the held norm's or order's answer on the date; practice, a dependency and a recommendation are held as what they are
// canon:smaexf — An obligation under a contract's clause is read as held under the contract, with the contract's period beside it
// canon:6jqt37 — Whether an obligation is in force is derived, never stored
export type InForceRead =
  | { readonly source: "norm" | "court"; readonly answer: InForceAnswer }
  | {
      readonly source: "practice" | "dependency" | "recommendation";
      readonly heldAs: "practice" | "dependency" | "recommendation";
    }
  | { readonly source: "clause"; readonly heldAs: "clause"; readonly period: ContractPeriod | null };

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** A reason, a clause's naming, an act's words or a statement is blank or past its limit, or a member's reason begins with
 *  a web address, why something is a dependency being one; the detail names it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type TextMalformed = "text_malformed";
/** A modality, source kind, trigger kind, basis kind, state or place is not one of its list; the detail names the
 *  list. */
export type VocabularyUnknown = "vocabulary_unknown";
/** A date is not a real calendar date or date-time at its precision, or an instant is not `YYYY-MM-DDTHH:MM:SSZ`. */
export type DateMalformed = "date_malformed";

// ---- occurrences ----

/** Where an occurrence stands, a closed list. `discharged`: nothing is owed, a member having matched it to a held
 *  exception; the event that set it running having been canceled, as its due date then says (`nothingOwed`); its source
 *  having ended before it was due, as its derivation then says (`sourceEnded`); or, in a recorded change alone, its source
 *  being found not to have been in force on the day that set it off, or its event to lie outside its trigger's condition, as
 *  its derivation then says (`sourceInForce`, `heldAgainst`).
 *  Where it can't be told whether its event lies within that, it is `undetermined`, whatever its due date, a match, one to
 *  an exception too, or evidence says, since nothing may have been asked; but `discharged` where the event was canceled,
 *  or where the source ended before it was due and nothing matched or measured was in time. An event that lies outside sets no
 *  occurrence running, and has no state. None of these says whether a rule was followed: a match is a member's act, and
 *  that is for the evidence to decide, in another place. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:tkkqcg — State, of an occurrence
export type OccurrenceState = "met" | "met_late" | "overdue" | "pending" | "discharged" | "undetermined";

/** The states, in the order above. */
export const OCCURRENCE_STATES: readonly OccurrenceState[] = OCCURRENCE_STATESImpl;

/** Why it can't be told whether an event lies within a trigger's condition, a closed list: no amount of the kind asked for
 *  is held of it, as the call sees it; one is held in another currency than the limit's, and none is converted; what is
 *  held doesn't settle it, as where two states of the figure lie on two sides, a range or a figure that its source
 *  rounds or calls approximate spans the limit, or several amounts are held, or one of them, or the limit's own, wasn't
 *  found in the words cited for it (`inText` of `substrate/money`'s `MoneyFact`); or the limit's own figure is held no more,
 *  its fact having been withdrawn or gone with its document. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type ConditionUndetermined = "amount_not_held" | "currency_differs" | "amount_unsettled" | "limit_not_held";

/** These four, in the order above: by them whoever counts occurrences keeps apart those of which it isn't known that
 *  anything was asked at all. */
export const CONDITION_UNDETERMINED: readonly ConditionUndetermined[] = CONDITION_UNDETERMINEDImpl;

/** Why an occurrence is undetermined, a closed list a member reads in words: it can't be told whether its event lies
 *  within the trigger's condition (`ConditionUndetermined`), which is said before any other; its trigger has no date; the event it is
 *  timed from was put off, and its new day is not known (`substrate/time`'s `Event.putOff`); the rule is not
 *  in the jurisdiction's deadlines; the due date could not be counted; the date asked falls between the due date's
 *  candidate days ("possibly overdue"); the matching event or evidence has no date that settles it; it was due, and it
 *  can't be told whether what it was matched to had happened (`Match`); it was due, or was met, by a day that the passage
 *  cited for it was found not to give, its own (`DueInText`) or that of the event it is counted from or that met it
 *  (`substrate/time`'s `Attestation.inText`), so that nobody is told late, or in time, by it, nor, its source having
 *  ended, that this was before it was due; it was due, and an amount of the payment that it was matched to was found not
 *  to be in the passage that it comes from (`substrate/money`'s `MoneyFact.inText`); the order of the
 *  match and the due date is not settled; a trigger or evidence source could not be read; it was due, and a
 *  calculation made for it doesn't say whether that was enough; or it was due, and what the call saw was withdrawn
 *  (`substrate/time`'s `eventWithdrawn`) of an event that it was matched to, that dates a payment of it, by which its
 *  law, or what stood in that law's place, was in force or not, or that a calculation made for it goes by, which would
 *  else say that it was enough. So no duty is called late since something behind it was
 *  withdrawn, until a member puts right what it goes by; but where a paper stands that says so, to whoever sees that.
 *  And an occurrence of a prohibition, of which nothing shows whether it was kept (`kept_untold`): that is said after the
 *  condition, and whatever its day, its match or a calculation says. */
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export type UndeterminedReason =
  | ConditionUndetermined
  | "trigger_undated"
  | "trigger_postponed"
  | "deadline_not_held"
  | "due_not_computed"
  | "due_between_days"
  | "match_undated"
  | "match_unsure"
  | "event_withdrawn"
  | "due_day_not_found"
  | "paid_amount_not_found"
  | "order_unsettled"
  | "source_unread"
  | "measure_not_judged"
  | "kept_untold";

/** An occurrence's due date as derived on the read, by `substrate/calendar`'s `dueDate`: the due date with its basis kind,
 *  its trace and whether law sets it (only a rule does), or undetermined with why, or nothing owed. Never stored. */
// canon:7934m1 — A computed date is derived on read and never stored, except an obligation's state changes
export type DueRead = AsJson<DueDate>;

/** A member's match of an occurrence, one of three: to the event that discharges or misses it; to a held exception,
 *  by its index among the exceptions of the version named, which a later revision never re-points; or, for a pay
 *  obligation, to the money facts that discharge it, which records the discharge and dates it by the facts' own
 *  dates. With the obligation's version current when it was made, the reason, who and when. A later match corrects an
 *  earlier one, which is kept, or takes it back (`MatchTakenBack`).
 *
 *  An event put off with no new day known, or canceled (`substrate/time`'s `dateGiven`), meets nothing on the day it
 *  still holds: the occurrence it matches reads undetermined (`match_undated`) until its new day is known, or a member
 *  matches it otherwise.
 *
 *  What a match names counts once it has surely happened by the instant asked: an event on a day once that local day is
 *  here, one at a time of day once that comes, and one that may have been on any of several days once the last of these is
 *  here. Until then the occurrence stands as without the match, which is given beside it all the while: pending until it is
 *  due, and overdue after, unless measured evidence meets it. Where it may have happened and that can't be told, as where the
 *  day still to come was found not to be in the passage cited for it, it is
 *  pending until it is due, and undetermined after (`match_unsure`). A match that it corrected doesn't come back. So it
 *  is, and the match stands, where what the call saw of its event was withdrawn (`event_withdrawn`).
 *
 *  A payment has happened only where every one of its money facts stands, not withdrawn, and is of what was actually paid
 *  or collected: of a figure that was proposed or adopted, or of money encumbered, incurred or assessed, it can't be told.
 *  One dated by its accounting period alone counts from the first day of that. Where an amount of it, or of the fact that it
 *  was read from, was found not to be in its passage, the occurrence is pending until it is due, and undetermined after
 *  (`paid_amount_not_found`), unless measured evidence meets it in time.
 *
 *  A money fact is dated by the first dated event it concerns, and by no date while that event is put off or once it is
 *  canceled, else by its own accounting period; and by no date where one that it concerns before such an event, or with no
 *  such event, was withdrawn (`event_withdrawn`). Its limit: where money holds that period undetermined
 *  (`MoneyFact.period.period` is `null`) and it concerns no dated event, the payment is placed nowhere, and the
 *  occurrence it matches reads undetermined for want of a date (`match_undated`). A debt fact on no dated event has no
 *  row in a debt instrument's schedule, and `substrate/contracts` offers no list of such facts, so nothing here dates
 *  it from a schedule. *
 *  Once two events were joined, what was matched to the occurrence of either counts for that of the one that stands: the
 *  latest governs, of those that the call may see. A match is read by whoever sees, or saw, a paper that its events
 *  had as it was made; one added later opens none made before, and a joining neither. One by a payment is read by whoever
 *  could read each of its figures as it was made (`factSeenSince` of `substrate/money`). A match taken back takes with it what it
 *  had corrected: of its own event, and since they were joined of either. Parted again, each has its own.
 */
// canon:m9j4zm — An occurrence is matched to the events that discharge or miss it
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:qv9g37 — An exception that lawfully discharges a duty is held with it
// canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type Match = {
  readonly occurrence: OccurrenceKey;
  readonly version: number;
  readonly event: EventId | null;
  readonly exception: number | null;
  readonly payment: readonly MoneyFactId[] | null;
  readonly reason: string;
  readonly by: Actor;
  readonly at: Instant;
};

/** That a member took back what was said to have met an occurrence, with no other in its place: the match, kept as it was
 *  made; and who took it back, when and why. It takes back the match that this member saw govern. For whoever may see what
 *  that match names, it counts no more, nor does one that it had corrected, so that no match governs until a later one, and
 *  measured evidence counts again. Whoever may not see it is told nothing of either act: what governed for them governs
 *  still, and the change of state that the taking back makes is recorded as resting on that match, so that they are told
 *  only of what changes after it. A match that the member who took it back couldn't see stands for whoever can. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:m3nb22 — A count is a disclosure
export type MatchTakenBack = {
  readonly match: Match;
  readonly reason: string;
  readonly by: Actor;
  readonly at: Instant;
};

/** What changed an occurrence's state, a closed list the interface words: the first state derived for it; its due
 *  date passed unmet; the first of the days that it may be due on passed unmet, and not the last, or a day passed that the passage cited
 *  for it was found not to give; a member's match came to govern; measured evidence came to count; or its source, its in-force
 *  answer, its obligation's version, an amount that its condition goes by, or a match taken back changed what is derived. */
export type TransitionCause =
  "first_derived" | "due_passed" | "due_may_have_passed" | "matched" | "evidence_read" | "source_changed";

/** The causes, in the order above. */
export const TRANSITION_CAUSES: readonly TransitionCause[] = TRANSITION_CAUSESImpl;

/** A recorded change of an occurrence's state: the obligation and occurrence, the state, the instant it was derived as
 *  of, when it was recorded, its cause, the derivation it was recorded with, and the system actor of the scheduler's
 *  consumer that recorded it. Only the system records a change of state; a member's say on an occurrence is a match.
 *  Never rewritten by a later capture, correction or rule change. Its derivation never says that something went (a
 *  `removed` in it is empty): each reader is told their own as they read the obligation or its occurrences. Whoever may
 *  not see what its source's in-force answer rested on is told by its derivation what they read of the source themselves. */
// canon:35b01g — Transition, of an occurrence
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
// canon:843ch5 — Who does what with obligations: the member, the system and the assistant
export type Transition = {
  readonly obligation: ObligationId;
  readonly occurrence: OccurrenceKey;
  readonly state: OccurrenceState;
  readonly asOf: Instant;
  readonly at: Instant;
  readonly cause: TransitionCause;
  readonly derivation: Derivation;
  readonly by: Actor;
};

/** That the norm or the order an occurrence rests on ended before it was due: the last day it was in force, `exact` where
 *  it is known to have been so on that day; where it isn't, that is the latest day that may be. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
export type SourceEnded = { readonly lastDay: string; readonly exact: boolean };

/** The derivation an occurrence is shown with, a met one too: the source's in-force answer on the day that set it off
 *  (`Occurrence`), or as of the read where no such day is known, the trigger's date, the
 *  due date (`null` when undetermined), what sets it as the due date itself says (its basis kind, whether law sets it,
 *  and, for a date stated and not counted, whose it is), the level searched for a match, the evidence sources
 *  read; only where nothing is owed for it, that the source ended before the due date: whoever shows the state shows
 *  that with it, and the day; and, only where its trigger has a condition, how its event lies to that, with the money
 *  facts held of the event that this was judged by, the limits aside: `outside` in a recorded change alone. */
// canon:dcj59h — The derivation shown names the source in force, the trigger date, the due date and the search level, for a met occurrence too
// canon:3aaev4 — "No reply came" is an occurrence's state with its search level, never stored as an event
export type Derivation = {
  readonly sourceInForce: InForceRead;
  readonly triggerDate: AsJson<DateTime> | null;
  readonly dueDate: AsJson<DateTime> | null;
  readonly basis: DueBasis["basis"];
  readonly lawSet: boolean;
  readonly statedBy?: StatedBy;
  readonly level: SearchLevel;
  readonly evidenceRead: readonly string[];
  readonly sourceEnded?: SourceEnded;
  readonly heldAgainst?: {
    readonly facts: readonly MoneyFactId[];
    readonly lies: "within" | "outside" | "undetermined";
  };
};

/** One occurrence as of the instant asked, shaped as a milestone of the open contracting standard: its key; its
 *  trigger; its due date; its state, with the reason when undetermined; the date it was met (`null` unless met or met
 *  late); the governing match as known then, or `null`, which met it only where `met` says when, or where it names an
 *  exception, as what it names may still be to come (`Match`); the measured evidence read; its derivation; and its recorded
 *  transitions, in the order recorded. `matchTakenBack` is there only where no match governs for the call because the one
 *  that would was taken back. `triggerRemoved` is what the call is told went from the event that set it running
 *  (`Event.removed` of `substrate/time`), whose day may be an older one now: empty where nothing did, and for any other
 *  trigger; and `matchRemoved` what went of an event or a payment matched to it, or of a calculation that measured it where no match
 *  governs, without which an earlier one counts, or none, so that it may be met no more, or on another day. No recorded change has either.
 *  `isDueUnfound` is there only where the passage cited for the day it is due by was found not to give it, or that for the
 *  day of the event it is counted from (`DueInText`, `isDayUnfound` of `substrate/time`), however it stands, before that day
 *  too: "due" is then as a member read it, and is told as no law's, order's or paper's.
 *
 *  A norm or an order as the source is asked of the day that sets the occurrence off: its trigger's, or its due date where
 *  that comes first; and of each, where the date may be any of several. Known not to have been in force then, or overridden by a norm that binds whoever owes, it
 *  sets off none. Once it has ended by the instant asked, what it set off and is due only after its last day in force is
 *  owed no more: it reads `discharged`, whatever it read before, unless it was met, and its derivation's `sourceEnded` says
 *  so. What was due by that day stays as it was, overdue too. One amended, renumbered, recodified, superseded or in force
 *  again has not ended; nor has one overridden, or one of whose end or going on something isn't known. Practice, a
 *  dependency and a recommendation hold no end; and a contract's period, past its end, takes nothing back: what a clause asks
 *  may be due after the term, and the period doesn't say whether the contract was renewed. Where a source's
 *  being in force on the day that sets it off isn't known the occurrence stands as
 *  its dates and matches, or its trigger's condition, say, overdue too, but where an event behind the source was
 *  withdrawn (`event_withdrawn`), and its derivation's `sourceInForce` says beside it that it isn't, with why:
 *  whoever shows such a state shows that with it. A trigger with no day known is judged by its dates alone. Of an obligation
 *  since withdrawn, nothing falls overdue after that: what was still to come stands as it did when it was withdrawn, by its
 *  due date and its source both, though a match may still say that it was met. Each call is
 *  answered by what it may see of the source. What a prohibition forbids is owed by nobody, so an occurrence of one is never
 *  pending, met, met late or overdue: it tells what set it off, and reads `undetermined` (`kept_untold`), or `discharged`
 *  as any does. "Overdue" reaches members as "Noticed" with its derivation, never a violation;
 *  those words are the interface's. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:q8wtsn — Occurrence
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:vvsgb4 — An occurrence is dated from an event's own date, never from when the team captured a document
// canon:c9ynpx — Occurrences take the shape of a milestone in the open contracting standard, so an export of an obligation register is a rendering, not a conversion
export type Occurrence = {
  readonly key: OccurrenceKey;
  readonly trigger: OccurrenceTrigger;
  readonly triggerRemoved: Event["removed"];
  readonly matchRemoved: Event["removed"];
  readonly due: DueRead;
  readonly isDueUnfound?: true;
  readonly state: OccurrenceState;
  readonly reason: UndeterminedReason | null;
  readonly met: AsJson<DateTime> | null;
  readonly match: Match | null;
  readonly matchTakenBack?: MatchTakenBack;
  readonly evidence: readonly ({ readonly source: string } & Omit<MeasuredEvidence, "stalings" | "withheld">)[];
  readonly derivation: Derivation;
  readonly transitions: readonly Transition[];
};

// ---- the occurrences of one obligation, as `substrate/obligations` lists them ----

/** What a trigger or evidence source could not answer while occurrences were derived: its name and why. The source
 *  `transitions` is the consumer's pass, `truncated` while it has gone through a part of the obligation's events alone
 *  and `refused` where one could not be read, or, with no code, one that its recorded changes turned on, stated where the call derives an event's occurrence with no recorded
 *  change it may see. */
export type SourceUnread = {
  readonly source: string;
  readonly why: "unregistered" | "truncated" | "refused";
  readonly code: ForeignCode | null;
};

/** What a trigger gave on a day on which the obligation's source is known not to have been in force, so that it set off no
 *  occurrence (`Occurrence`), though one was matched or recorded: the key, the trigger, the source's answer, and what was
 *  recorded and stays, as `Occurrence` has each. No member's match can be added to it. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
export type NotOwed = Pick<
  Occurrence,
  "key" | "trigger" | "triggerRemoved" | "matchRemoved" | "match" | "transitions"
> & { readonly sourceInForce: InForceRead };

/** An event that would have set an occurrence running, and lies outside the trigger's condition: the key an occurrence of
 *  it would have, what would have set it running, and the money facts held of it that put it outside; and what was recorded and
 *  stays, as `NotOwed` has it, so that a member's match, which counts again once the event lies within, is never lost from
 *  sight. It has no state, since nothing was asked of it, and no match can be added to it. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
export type EventOutside = Omit<NotOwed, "sourceInForce"> & {
  readonly heldAgainst: readonly MoneyFactId[];
};

/** The occurrences of an obligation in a window, as of an instant; and apart from them those started by an event the
 *  call sees that gives no date, which may lie in the window or not: one with none is undetermined, as is what is timed
 *  from one put off, and for one canceled nothing is owed. None is passed over: `outside` has, in the same days and
 *  with those of no day, each event that the trigger's condition leaves out, whether or not the source was in force on its
 *  day, and `notOwed` none of them; and one of which it can't be told whether it lies outside is an undetermined
 *  occurrence, or none where the source is known not to have been in force. Both go by the amounts that the call sees and
 *  that stand at the read, whatever instant is asked for: what an occurrence read on a day before is its recorded changes'
 *  to say. `removed` tells whoever may see a
 *  letter that a recorded change went whose day was read in it, a passage of the letter having been removed, or whoever
 *  could see a document that one went with that, and the day (`removedNotes` of `kernel/passages`), whatever window is asked for and whatever is recorded again: the
 *  occurrences are derived anew from what is left, so their days may have moved; or that something went of the events
 *  that set them running, one of which may start none any more, or of the events and payments matched to them, without
 *  which one is met no more. It is empty for anybody else, and where nothing went. What went from the event that set an
 *  occurrence running, whose day may now be an older one, or from what it was matched to, that occurrence says itself
 *  (`Occurrence.triggerRemoved`, `matchRemoved`), wherever it is answered. Of a payment, which joins two parties, what
 *  went as confidential is told only to whoever could see the document that was removed too, and nothing to whoever
 *  can't see each of its facts. `notOwed` keeps what was recorded of what is no occurrence of the window (`NotOwed`); an event
 *  of a day on which the source is known not to have been in force, and of which nothing was recorded, is in no list.
 *  `withdrawn`, absent where there is none, has what is no occurrence of the window any more since what the call saw of its
 *  event was withdrawn, as recorded by mistake, all of it or what made the event one that the trigger gives: the key, the
 *  event and when that was last done. It goes by what the call itself could see, and by the duty as it stands now: an event
 *  that lay outside the condition for it, or on whose day the source wasn't in force, is not in it. One that others were
 *  joined into has an entry for each id by which the call knew it. Who withdrew it and why is told by the event alone. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:tnxf4b — The removal of cited material is never silent
// canon:8ghvb1 — Undetermined is a first-class answer
export type Occurrences = {
  readonly obligation: ObligationId;
  readonly version: number;
  readonly asOf: Instant;
  readonly from: string;
  readonly to: string;
  readonly occurrences: readonly Occurrence[];
  readonly undated: readonly Occurrence[];
  readonly outside: readonly EventOutside[];
  readonly notOwed: readonly NotOwed[];
  readonly unread: readonly SourceUnread[];
  readonly removed: Event["removed"];
  readonly withdrawn?: readonly {
    readonly key: OccurrenceKey;
    readonly event: EventId;
    readonly at: Instant;
  }[];
};

// ---- a use of a power ----

/** One held use of a power, as `substrate/datasets` freezes it into a table: the power, its office, the event, and
 *  the event's kind. `known`, absent where no other event was joined into that one: by which documents the call knew the
 *  event by the id that a link keeps, as it was linked, for each of the links that stand and each attestation by which it
 *  did; whoever can't see all the documents of any one of these isn't told by the power's own page that the event is a
 *  use of it. None are named of an attestation that rests on no document. */
// canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type HeldUse = {
  readonly power: ObligationId;
  readonly office: EntityId;
  readonly event: EventId;
  readonly kind: EventKind;
  readonly known?: readonly (readonly Id<string>[])[];
};

// ---- what is said of both by their text alone ----

/** The most characters a member's text in an obligation holds, as the text's `length` counts them, without the spaces
 *  around it. One number for the texts of the fields, which `readFields` holds to it, and for those beside them (a
 *  reason, a clause's naming, why it is proposed), which `substrate/obligations` does. */
export const TEXT_MAX: number = TEXT_MAXImpl;

/** Takes a value from outside, and answers it as an obligation's fields, or the first way in which it isn't written as
 *  such. It answers a form, and no obligation: nothing is asked of the record, so what the fields name may not be held,
 *  or not be the caller's to see, and whether they may be adopted is `declareObligation`'s to judge.
 *
 *  Each part holds every key its form requires and none it doesn't have. A word is one of its list; a text is not blank
 *  nor longer than `TEXT_MAX`, and is answered without the spaces around it; a list holds at most 500; an id has 1 to 200
 *  characters, none a space or a control character; a trigger source's name is lower-case words of `[a-z0-9]` joined by
 *  underscores, 200 characters at most; a passage and a portion's path are ones `found/passages` reads, and a date-time one
 *  `found/civil-time` does. A recurrence, a rule's key, the key of a clause's instrument, a lead's units and closures and a
 *  reported status are answered as given, whether or not any holds good, and so is a reason that begins with a web
 *  address: whether a member wrote it is the caller's to know. A refusal's `facts` tell which text or list it is of
 *  (`field`); of a text past its limit, its `size` and the `bound`; and of an exception's words, before these, its
 *  `position`, counted from 1. Called wherever fields are declared, revised, proposed or taken up. */
// canon:0kgfp0 — An obligation holds its modality, obligor, obligee, performance, source, trigger, exceptions, enforcer, observers, matter and reported statuses
export const readFields: (
  value: unknown,
) => Outcome<ObligationFields, ArgumentsMalformed | TextMalformed | VocabularyUnknown | DateMalformed, OffendingItems> =
  readFieldsImpl;

/** Takes a value from outside given as an obligation's fields, and answers the first key in it that names an amount, or
 *  `null`. It looks in every part but the lead of the due date, whose `amount` is of days; what lies over sixteen parts
 *  deep, where nothing in an obligation's fields lies, it doesn't reach. Called before `readFields` wherever an obligation
 *  is declared, revised or taken up, so that what is refused (`AmountHeld`) says what is wrong. */
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
export const amountNamed: (
  value: unknown,
) => "amount" | "amounts" | "sum" | "total" | "figure" | "value_amount" | "as_read" | "currency" | null =
  amountNamedImpl;

/** What an obligation's fields name. `passages`: those they cite themselves, for a recommendation or practice as the
 *  source, the due date, each exception and each reported status. `normsBeside`: the norms named beside the source,
 *  which are the one committed to, the one a power is delegated by, the one reviewed and the one that states the due
 *  date. `entities`: the obligor, the obligee, the body acted for, the enforcer, the observers, those the performance
 *  reaches, the one the trigger's events concern, the office a rule is counted for, the body that made a recommendation
 *  and the contract of a clause. What is named twice is in it twice. The source's own norm or clause, the money facts,
 *  the matter and the focus are not in it: `moneyFactsIn` answers the money facts, and whoever needs another reads it off
 *  the fields. */
export type Named = {
  readonly passages: readonly CitedPassage[];
  readonly normsBeside: readonly NormId[];
  readonly entities: readonly EntityId[];
};

/** Takes an obligation's fields, and answers what they name, never whether it is held or may be seen. Who may see an
 *  obligation, what is asked of the record as one is written, what one rests on when a document is limited, and how a
 *  search or the exploration finds one all go by it, so a passage, a norm or an entity that a new field names is
 *  answered here too. */
export const namedIn: (fields: ObligationFields) => Named = namedInImpl;

/** Takes an obligation's fields, and answers each money fact they name, once: those its performance cites, and the limits
 *  of its trigger's condition. As `namedIn`, it is asked wherever it matters what an obligation rests on: who may see it,
 *  what is asked of the record as one is written, and what goes with a document. Whether it is a pay obligation, and what
 *  a flow is set against, go by its performance alone. */
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
export const moneyFactsIn: (fields: ObligationFields) => readonly MoneyFactId[] = moneyFactsInImpl;

/** What an event is held against a condition by, as `substrate/money` answers it to the call: the figure of each limit in
 *  every state of it that the call sees, the cited fact's own among them, since nothing says which of them counts; `null`
 *  where that fact is held no more, and not there where the condition has no such limit; the amounts held of the
 *  event, by figure, each with its states as `statesOf` has them, two that may be one payment and that nobody spoke of
 *  being two figures; and whether an adjustment of any of these concerns the event too. */
export type HeldAgainst = {
  readonly from?: readonly AsJson<Figure>[] | null;
  readonly upTo?: readonly AsJson<Figure>[] | null;
  readonly figures: readonly (readonly AsJson<Figure>[])[];
  readonly adjusted: boolean;
};

/** Takes a condition and what an event is held against it by, and answers whether the event lies within it, or why that
 *  can't be told. It is the one place where this is judged, the first line that holds deciding:
 *
 *  | Held | The event lies |
 *  |---|---|
 *  | no figure of a limit | undetermined, `limit_not_held` |
 *  | no amount of the kind asked for | undetermined, `amount_not_held` |
 *  | an amount in another currency or unit than a limit, or with none | undetermined, `currency_differs` |
 *  | one figure, with no adjustment beside it, whose every state lies within | within |
 *  | the same, whose every state lies outside | outside |
 *  | several figures, none negative and with no adjustment, each by itself past the upper limit | outside |
 *  | the same, each by itself past the lower limit, where there is no upper one | within |
 *  | anything else | undetermined, `amount_unsettled` |
 *
 *  A limit whose figure has several states is passed, or kept to, only where each of them says so: one that a later
 *  state moved settles nothing beyond the old figure and the new, until a member withdraws the one or states the limit
 *  again. Each comparison is `relate`'s of `found/calc`, so a figure that spans a limit settles nothing. Nothing is added up,
 *  netted or converted, and no state of a figure is taken before another: which counts is for a member to say of the
 *  facts themselves, by withdrawing a wrong one. Called wherever an event trigger's occurrences are derived. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
// canon:cmyks7 — Operands of different currencies, or of different units where the step needs one, are refused, naming both
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:1atyyt — A fact's adjustments are answered beside it, never netted into it
export const conditionStands: (
  condition: TriggerCondition,
  held: HeldAgainst,
) => { readonly lies: "within" | "outside" } | { readonly lies: "undetermined"; readonly why: ConditionUndetermined } =
  conditionStandsImpl;

/** Takes an obligation's fields and whether a law or an order would state its due date, and answers whether the day may
 *  be said to be whose the fields say it is: a law's or an order's only where one would state it (`byLaw`), a report's
 *  only where the source is a recommendation, a contract's only where it is a clause; and `true` of a due date that says
 *  none of these. `byLaw` is the caller's to know: it is of the norm the due date names, or of the source where it names
 *  none (`DueBasis`), and nothing is asked of the record here. Called wherever fields are declared, revised, proposed or
 *  taken up, which is refused where it answers `false` (`StatedDayRefused`). */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export const statedDayStands: (fields: ObligationFields, byLaw: boolean) => boolean = statedDayStandsImpl;

/** Takes an obligation's id and a trigger instance's kind and reference (`OccurrenceTrigger`), and makes the key of the
 *  occurrence it sets running, always the same of the same three. It doesn't say that the obligation has such an
 *  occurrence. Called wherever an occurrence is derived, or looked for by its key. */
// canon:q8wtsn — Occurrence
export const occurrenceKeyOf: (obligation: ObligationId, kind: TriggerKind, ref: string) => OccurrenceKey =
  occurrenceKeyOfImpl;

/** Whether a value has the form of an occurrence's key, and not whether any occurrence has it. Asked of each key that
 *  comes from outside. */
export const isOccurrenceKey: (value: unknown) => value is OccurrenceKey = isOccurrenceKeyImpl;

/** Takes an obligation's fields and what sets one occurrence running, and answers what the occurrence's due date is
 *  counted from, as `substrate/calendar`'s `dueDate` is asked; or `null` where there is nothing to count from: a
 *  dependency whose trigger is no event, or no day stated and a trigger with no date, unless a rule counts from its
 *  event. A rule that names no office is counted for the entity that the trigger's events concern, or for none. It
 *  counts nothing, and doesn't ask whether an event still stands or a rule is held. Called wherever an occurrence's due
 *  date is worked out, and for the live deadlines `substrate/calendar` reads. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export const dueAsked: (fields: ObligationFields, trigger: OccurrenceTrigger) => DueAsk | OwnDaysAsk | null =
  dueAskedImpl;

/** The projects by which readers are told apart, where what is told turns on documents that some may not see: the first
 *  ones first, and each limit of a document to several of them (`joint`). A **reading** is what whoever is in some of
 *  them reads, named by those. */
export type ProjectsApart = {
  readonly projects: readonly string[];
  readonly joint?: readonly (readonly string[])[];
};

/** How many projects are told apart one by one: each more doubles the readings. Whoever is in more of them, and not in
 *  all, goes by what the first of them show, and so may be told late, or not at all, and never by a document that they
 *  can't see. */
export const APART_MAX: number = APART_MAXImpl;

/** Takes projects and a sight, and answers those of them that whoever has it is in. One that they only read
 *  (`Sight.readsOnly`) counts as none of theirs, nor does one that is kept from them (`Sight.keptAway`), nor another that
 *  a document is limited to beside that one, since they don't see it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const projectsIn: (
  of: ProjectsApart,
  sight: Pick<Sight, "projects" | "keptAway" | "readsOnly">,
) => readonly string[] = projectsInImpl;

/** Takes the projects by which readers are told apart and those of them that one is in, in the same order, and answers
 *  which reading that one has: these, or, where they are past `APART_MAX` and not all, the first of them. */
export const readingAmong: (projects: readonly string[], mine: readonly string[]) => readonly string[] =
  readingAmongImpl;

/** Takes projects, and answers every reading that they make, the smallest first: by every choice of the first
 *  `APART_MAX` of them, and by all. */
export const setsOf: (projects: readonly string[]) => readonly (readonly string[])[] = setsOfImpl;
