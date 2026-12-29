// The contract of `substrate/obligation-forms`: what an obligation says, how one that comes due is told, and what can be
// said of both by their text alone. First the fields of an obligation: its modality, source, trigger, due date's basis,
// performance, exceptions, reported statuses and matter. Then the words of an occurrence: its key, its state and why,
// its trigger, match, recorded changes and derivation. Last, the functions that read a form and tell what it names, each
// from what it is given and nothing else.
//
// It keeps nothing, has no handle and offers no op. That an obligation is held, seen or in force, that one may be
// adopted, and where an occurrence stands, are `substrate/obligations`' alone to say, and nothing here says any of them.
//
// Comments here name functions and codes of `substrate/obligations`, and where one tells how an obligation or an
// occurrence behaves, the behavior is that package's. It passes on every item here but those of the last section, which
// it alone calls; other packages take them from there.

import type { DateTime, Lead, StatedBy } from "@civicsmith/found-civil-time";
import type { PortionPath } from "@civicsmith/found-passages";
import type { Grade, SearchLevel } from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type { DueAsk, DueDate } from "@civicsmith/substrate-calendar";
import type { ClauseRef, Period as ContractPeriod } from "@civicsmith/substrate-contracts";
import type { AsJson, CitedPassage, DocumentId, EntityId } from "@civicsmith/substrate-entities";
import type { MoneyFactId } from "@civicsmith/substrate-money";
import type { InForceAnswer, NormId } from "@civicsmith/substrate-norms";
import type { Event, EventId, EventKind } from "@civicsmith/substrate-time";
import {
  amountNamed as amountNamedImpl,
  namedIn as namedInImpl,
  readFields as readFieldsImpl,
  statedDayStands as statedDayStandsImpl,
} from "./src/fields.ts";
import {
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
 *  its grade on the capture scale; and whether it is current or stale. Only an accepted calculation the call may see
 *  whole is answered; one with any input out of view is answered as absent. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
export type MeasuredEvidence = {
  readonly calculation: Id<string>;
  readonly when: AsJson<DateTime> | null;
  readonly grade: Grade;
  readonly current: boolean;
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

/** A trigger as held: an event kind and the entity its events concern; a recurrence (RFC 5545, expanded within
 *  `found/civil-time`'s bounds) from its start in a zone; a date; or a registered source's name. */
// canon:j6qqy8 — Trigger, of an obligation
export type Trigger =
  | { readonly kind: "event"; readonly eventKind: EventKind; readonly entity: EntityId }
  | { readonly kind: "recurrence"; readonly rrule: string; readonly start: AsJson<DateTime>; readonly zone: string }
  | { readonly kind: "date"; readonly date: AsJson<DateTime> }
  | { readonly kind: "source"; readonly source: string };

/** How each occurrence's due date is counted, one of the four basis kinds a duty takes, from the occurrence's trigger:
 *  a rule of the jurisdiction's deadlines (by its key) counted on an office's calendar, or the trigger's office when
 *  `null`; a day that a law or an order states itself, with its citation, which is a rule's too (`statedBy` is `law`);
 *  the body's own stated date with its citation; a day that a report recommends or that a contract states, with its
 *  citation, told as the report's or the contract's and set by no law (`statedBy` is `report` or `contract`); the
 *  team's own date; or a lead before the trigger's event, with why. A stated date of `null` is the trigger's own. The
 *  other side's stated deadline is never a duty's basis.
 *
 *  A day is taken as law's only where a held norm that is a law or an order (a statute, a regulation, an ordinance, or a
 *  court's or an agency's) states it: the obligation's source, where `norm` is `null`; else the norm that `norm` names,
 *  whatever the source, as where a law makes a contract's deadline a legal one or sets the day by which a report's
 *  recommendation is answered. So a contract's clause alone sets no legal deadline. A day is taken as a report's only of
 *  an obligation whose source is a recommendation, and as a contract's only of one whose source is a clause
 *  (`StatedDayRefused`). That the passage cited states the day is the member's to say, as of every citation. The day
 *  stands though the law or order is no longer in force, which `InForceRead` says beside it of a source, and
 *  `substrate/norms` of a norm named here. */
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
  | { readonly basis: "commitment"; readonly date: AsJson<DateTime> | null; readonly cites: CitedPassage }
  | {
      readonly basis: "commitment";
      readonly statedBy: "report" | "contract";
      readonly date: AsJson<DateTime> | null;
      readonly cites: CitedPassage;
    }
  | { readonly basis: "window"; readonly date: AsJson<DateTime> | null }
  | { readonly basis: "dependency"; readonly lead: AsJson<Lead>; readonly why: string };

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
 *  being found not to have been in force on the day that set it off. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:tkkqcg — State, of an occurrence
export type OccurrenceState = "met" | "met_late" | "overdue" | "pending" | "discharged" | "undetermined";

/** The states, in the order above. */
export const OCCURRENCE_STATES: readonly OccurrenceState[] = OCCURRENCE_STATESImpl;

/** Why an occurrence is undetermined, a closed list a member reads in words: its trigger has no date; the event it is
 *  timed from was put off, and its new day is not known (`substrate/time`'s `Event.putOff`); the rule is not
 *  in the jurisdiction's deadlines; the due date could not be counted; the date asked falls between the due date's
 *  candidate days ("possibly overdue"); the matching event or evidence has no date that settles it; the order of the
 *  match and the due date is not settled; or a trigger or evidence source could not be read. */
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export type UndeterminedReason =
  | "trigger_undated"
  | "trigger_postponed"
  | "deadline_not_held"
  | "due_not_computed"
  | "due_between_days"
  | "match_undated"
  | "order_unsettled"
  | "source_unread";

/** An occurrence's due date as derived on the read, by `substrate/calendar`'s `dueDate`: the due date with its basis kind,
 *  its trace and whether law sets it (only a rule does), or undetermined with why, or nothing owed. Never stored. */
// canon:7934m1 — A computed date is derived on read and never stored, except an obligation's state changes
export type DueRead = AsJson<DueDate>;

/** A member's match of an occurrence, one of three: to the event that discharges or misses it; to a held exception,
 *  by its index among the exceptions of the version named, which a later revision never re-points; or, for a pay
 *  obligation, to the money facts that discharge it, which records the discharge and dates it by the facts' own
 *  dates. With the obligation's version current when it was made, the reason, who and when. A later match corrects an
 *  earlier one, which is kept.
 *
 *  An event put off with no new day known, or canceled (`substrate/time`'s `dateGiven`), meets nothing on the day it
 *  still holds: the occurrence it matches reads undetermined (`match_undated`) until its new day is known, or a member
 *  matches it otherwise.
 *
 *  A money fact is dated by the first dated event it concerns, and by no date while that event is put off or once it is
 *  canceled, else by its own accounting period. Its limit: where money holds that period undetermined
 *  (`MoneyFact.period.period` is `null`) and it concerns no dated event, the payment is placed nowhere, and the
 *  occurrence it matches reads undetermined for want of a date (`match_undated`). A debt fact on no dated event has no
 *  row in a debt instrument's schedule, and `substrate/contracts` offers no list of such facts, so nothing here dates
 *  it from a schedule. */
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

/** What changed an occurrence's state, a closed list the interface words: the first state derived for it; its due
 *  date passed unmet; a member's match came to govern; measured evidence came to count; or its source, its in-force
 *  answer or its obligation's version changed what is derived. */
export type TransitionCause = "first_derived" | "due_passed" | "matched" | "evidence_read" | "source_changed";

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
 *  read, and, only where nothing is owed for it, that the source ended before the due date: whoever shows the state shows
 *  that with it, and the day. */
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
};

/** One occurrence as of the instant asked, shaped as a milestone of the open contracting standard: its key; its
 *  trigger; its due date; its state, with the reason when undetermined; the date it was met (`null` unless met or met
 *  late); the governing match as known then, or `null`; the measured evidence read; its derivation; and its recorded
 *  transitions, in the order recorded. `triggerRemoved` is what the call is told went from the event that set it running
 *  (`Event.removed` of `substrate/time`), whose day may be an older one now: empty where nothing did, and for any other
 *  trigger; and `matchRemoved` what went of an event or a payment matched to it, or of a calculation that measured it where no match
 *  governs, without which an earlier one counts, or none, so that it may be met no more, or on another day. No recorded change has either.
 *
 *  A norm or an order as the source is asked of the day that sets the occurrence off: its trigger's, or its due date where
 *  that comes first; and of each, where the date may be any of several. Known not to have been in force then, or overridden, it
 *  sets off none. Once it has ended by the instant asked, what it set off and is due only after its last day in force is
 *  owed no more: it reads `discharged`, whatever it read before, unless it was met, and its derivation's `sourceEnded` says
 *  so. What was due by that day stays as it was, overdue too. One amended, renumbered, recodified, superseded or in force
 *  again has not ended; nor has one overridden, or one of whose end or going on something isn't known. Practice, a
 *  dependency and a recommendation hold no end; and a contract's period, past its end, takes nothing back: what a clause asks
 *  may be due after the term, and the period doesn't say whether the contract was renewed. Where a source's
 *  being in force on the day that sets it off isn't known the occurrence stands as
 *  its dates and matches say, overdue too, and its derivation's `sourceInForce` says beside it that it isn't, with why:
 *  whoever shows such a state shows that with it. A trigger with no day known is judged by its dates alone. Each call is
 *  answered by what it may see of the source. "Overdue" reaches members as "Noticed" with its derivation, never a violation;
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
  readonly state: OccurrenceState;
  readonly reason: UndeterminedReason | null;
  readonly met: AsJson<DateTime> | null;
  readonly match: Match | null;
  readonly evidence: readonly ({ readonly source: string } & MeasuredEvidence)[];
  readonly derivation: Derivation;
  readonly transitions: readonly Transition[];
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
 *  the matter and the focus are not in it: whoever needs them reads them off the fields. */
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
export const dueAsked: (fields: ObligationFields, trigger: OccurrenceTrigger) => DueAsk | null = dueAskedImpl;
