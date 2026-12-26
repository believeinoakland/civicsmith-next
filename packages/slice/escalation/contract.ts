// The contract of `slice/escalation`: pressing one determined breach, stage by stage, until compliance is restored and
// what the breach did is put right. A member opens an escalation, attaches to it the actions that `slice/action` keeps,
// judges what the office answered, and moves it along the edges of one fixed table. What must be true before a move is
// read from the record each time: a stage whose condition is met is proposed, with how long it has been, and nothing
// but a member's act moves it.
//
// Nothing here is sent, counted down or prepared: sendings and replies are `slice/action`'s, dates
// `slice/action-dates`', and what is written for them `slice/filings`'. Nothing holds a significance, a priority or a
// score. It lives in the meaning scope.
//
// An escalation is of its determination's project, and is seen by those who may see that project's thinking: to any
// other call it answers exactly as one that does not exist, and no list, count or refusal turns on it. An attached
// action the call may not see is left out whole, with every id of its entries and dates, and meets no condition for
// that call, so two members can read different proposals; the escalation then says that something is withheld, and not
// what or how many. Nothing recorded here is ever edited.

import type { PortionPath } from "@civicsmith/found-passages";
import type { AsData } from "@civicsmith/intake-file-safety";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CounselMatterReader,
  JoinedReader,
  NotASession,
  PositionCode,
  PositionReader,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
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
import type { DraftId, DraftMark } from "@civicsmith/kernel-work";
import type {
  ActionId,
  Actions,
  ActionUnknown,
  DemandKindUnlisted,
  EntryId,
  EntryUnknown,
  NothingThere,
  OverrideShown,
  PositionMalformed,
  RegistrationRefused,
  SlotFilled,
  TextMalformed,
  Wording,
} from "@civicsmith/slice-action";
import type { ActionDates, ClockId, ClockShown, OutwardActSource } from "@civicsmith/slice-action-dates";
import type {
  AllAddressed,
  BreachStands,
  ConsequenceId,
  DeterminationId,
  DeterminationSuperseded,
  Determinations,
  DeterminationUnknown,
  DeterminationUnsettled,
  NotABreach,
} from "@civicsmith/slice-determinations";
import type { JurisdictionReader } from "@civicsmith/slice-guides";
import type { RemovedUnderHoldSource } from "@civicsmith/slice-litigation-holds";
import type { DemandKindReader, OpenedReader } from "@civicsmith/slice-project-stances";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import type { LineId, Organisations } from "@civicsmith/substrate-organisations";
import type { EventId, TimelineSource } from "@civicsmith/substrate-time";

// ---- binding ----

/** What escalation declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. Every row is exported, marked with its project. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export declare const ESCALATION_PACKAGE: PackageDeclaration<MeaningScope>;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const ESCALATION_READINGS: OwnerReadings;

/** An escalation's id kind: prefix `ESCL`, opaque, so that no gap tells of one somebody may not see. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const ESCALATION_ID: IdKind<"ESCL">;
/** An escalation's id. */
export type EscalationId = Id<"ESCL">;

/** Whether an escalation goes on. `suspended` and `stopped` are a member's choice and no ending; `ended` is that
 *  compliance is restored and what the breach did was put right. */
// canon:pra5kr — An escalation ends only when compliance is restored and the consequences are addressed
// canon:fqqb1f — An escalation may be stopped
// canon:23xnnv — A member may suspend an escalation with a reason and resume it at the same stage; its clocks keep running
export type EscalationState = "open" | "suspended" | "stopped" | "ended";
/** An escalation's bundle type, with those states. It moves between `open` and `suspended` either way, from either to
 *  `stopped` or `ended`, and from `stopped` back to `open`. */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:414594 — An open or suspended escalation may be stopped directly; stopping one ended or stopped is refused with its own sentence
export declare const ESCALATION_TYPES: readonly BundleType[];

/** The seven stages, first to last. */
// canon:q91sqq — The seven stages, and what the protocol shows at any stage
export type Stage =
  | "documentation"
  | "notification"
  | "clock"
  | "response_evaluation"
  | "legal_tools"
  | "sustained_attention"
  | "political_accountability";
/** The edges a member may move an escalation along: from each stage, those it may go to. */
// canon:0r1tpf — A member moves an escalation only along an edge of the stage table, and no stage is skipped
export declare const STAGE_EDGES: {
  readonly documentation: readonly ["notification"];
  readonly notification: readonly ["clock"];
  readonly clock: readonly ["response_evaluation"];
  readonly response_evaluation: readonly ["legal_tools", "political_accountability"];
  readonly legal_tools: readonly ["sustained_attention", "political_accountability"];
  readonly sustained_attention: readonly ["response_evaluation"];
  readonly political_accountability: readonly ["response_evaluation"];
};

/** Escalation's handle, given by the composition root to the packages that depend on it. */
export type Escalations = Branded<object, "Escalations">;

/** What escalation is given at startup: its store handle; its holds on ops, the record and items, bound with
 *  `ESCALATION_ITEMS`; the handles it reads by; the active profiles read as one; authority's
 *  readers; the kinds of lawful demand; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type EscalationStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly items: ItemHold;
  readonly actions: Actions;
  readonly dates: ActionDates;
  readonly determinations: Determinations;
  readonly organisations: Organisations;
  readonly profiles: JurisdictionReader;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly joined: JoinedReader;
  readonly owners: ProjectReader;
  readonly counselMatter: CounselMatterReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what escalation is given; registers with the record its type, its citing of a determination and of an attached
 *  action, so that whatever moves either flags it, and the project each names as the reader of its focus; registers its
 *  producer of items; provides every op below; and returns the handle, or refuses. Called once by the composition root,
 *  at startup. It registers nothing with the scheduler: whatever is due is worked out when it is read.
 *
 *  Every op that looks admits a member's session and the assistant. Every authored op admits the session of a member
 *  who holds contribute and has joined the determination's project, and nobody else: none admits the assistant. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
// canon:maxbp9 — Nothing the machine writes moves an escalation, and every escalation act is kept with who, when and why, never edited
// canon:3vfby0 — The proposal is computed from the record at the time of reading
// canon:6yerxn — A member takes every act that commits the team
export declare const startEscalation: (
  start: EscalationStart,
) => Outcome<
  Escalations,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export declare const ESCALATION_PAGE_MAX: 200;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. */
// canon:m3nb22 — A count is a disclosure
export type EscalationPage<T> = { readonly items: readonly T[]; readonly next: string | null };

/** The id of one act on an escalation, or of one decline to escalate, opaque: it counts nothing. */
export type EscalationActId = Branded<string, "EscalationActId">;
/** Something a member wrote: the act that wrote it, the words, `null` once they are expunged, and the mark of the draft
 *  they began as, `null` for none. A reason is held to `ACTION_TEXT_MAX.long`. */
export type Written = {
  readonly act: EscalationActId;
  readonly words: string | null;
  readonly drafted: DraftMark | null;
};

/** No escalation has the id, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type EscalationUnknown = "escalation_unknown";
/** How an escalation read when a member looked at it, opaque; given back with an act that moves it. */
// canon:343836 — A write over a stale base is never silently applied
export type EscalationSeen = Branded<string, "EscalationSeen">;
/** Its stage, its state or its evaluation in force changed since the member read it. Nothing is written: they read it
 *  again. */
// canon:343836 — A write over a stale base is never silently applied
export type EscalationMoved = "escalation_moved";
/** What a refusal of any act here begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed;

// ---- opening one, or saying why not ----

/** The determination has an escalation open or suspended; the items name it. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
export type AlreadyEscalated = "already_escalated";
/** An escalation of the determination has ended. A new breach is a new determination. */
// canon:v2vz12 — Ending is a member's act, refused unless every pursued norm has a later compliant determination and the consequences read addressed
export type BreachEnded = "breach_ended";
/** Why a determination is not one to escalate, nor to say that it is not escalated now. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
// canon:299cvm — A member may record why the team is not pursuing a live noncompliant determination now
export type NotToEscalate =
  DeterminationUnknown | DeterminationSuperseded | DeterminationUnsettled | NotABreach | AlreadyEscalated | BreachEnded;

/** What the record holds that a member may give as why the breach is worth pursuing, put together by the system and
 *  labeled its work: the draft's id, given back as the mark of a reason that began as this; the act; the norms broken;
 *  each action resting on the determination, when the first thing was sent under it and which of its dates passed; and
 *  the parts of what the breach did. It weighs nothing, and is no reason until a member sends it, as offered or edited,
 *  as their own. */
// canon:wd1f1s — Opening an escalation takes the member's reason; a pre-assembled reason is the machine's until a member sends it as their own
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:71w4ha — Whether a matter warrants action, and how urgently, is a member's judgment recorded only in acts and their reasons
export type OpeningFacts = {
  readonly draft: DraftId;
  readonly act: { readonly event: EventId; readonly office: EntityId };
  readonly norms: Extract<BreachStands, { readonly is: "live" }>["norms"];
  readonly actions: readonly {
    readonly action: ActionId;
    readonly sent: EntryId | null;
    readonly passed: readonly ClockId[];
  }[];
  readonly consequences: readonly ConsequenceId[];
  readonly withheld: boolean;
};
/** Takes a determination, and answers every code by which opening an escalation of it, or declining to, would be
 *  refused, and what the record holds for the reason, `null` where the determination finds no breach. */
// canon:wd1f1s — Opening an escalation takes the member's reason; a pre-assembled reason is the machine's until a member sends it as their own
export declare const beforeEscalating: Op<
  { readonly determination: string },
  { readonly refusedFor: readonly (NotToEscalate | PositionCode)[]; readonly facts: OpeningFacts | null },
  ArgumentsMalformed | DeterminationUnknown,
  "look"
>;
/** Takes a determination and why the breach is worth pursuing, and opens its escalation at `documentation`, for every
 *  norm the determination finds broken. Any one member may, alone. Rung: reasoned. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
// canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
// canon:wd1f1s — Opening an escalation takes the member's reason; a pre-assembled reason is the machine's until a member sends it as their own
export declare const openEscalation: Op<
  { readonly determination: string; readonly reason: Wording },
  { readonly escalation: EscalationShown },
  ActRefused | NotToEscalate,
  "authored"
>;
/** That a member said why the team does not pursue a breach now. */
// canon:299cvm — A member may record why the team is not pursuing a live noncompliant determination now
export type Declined = { readonly by: Actor; readonly at: Instant; readonly why: Written };
/** Takes a determination and why the team does not pursue the breach now, and records it. A later decline, or a later
 *  opening, stands in its place; every one stays readable. Rung: reasoned. */
// canon:299cvm — A member may record why the team is not pursuing a live noncompliant determination now
export declare const declineToEscalate: Op<
  { readonly determination: string; readonly reason: Wording },
  { readonly declined: Declined },
  ActRefused | NotToEscalate,
  "authored"
>;

// ---- attaching an action ----

/** What an action is for at the last stage: asking an elected office to act on the breach; asking for oversight; asking
 *  for an audit; testifying; or supporting legislation that restores or enforces an existing requirement. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
// canon:xhkyqk — What political accountability means, and lobbying only for legislation restoring an existing requirement
export type AccountabilityPurpose =
  "official_request" | "oversight_request" | "audit_request" | "testimony" | "enforcing_legislation";
/** Whether an office is elected, or has oversight of the office that acted, and by what: a line the record holds on the
 *  day of the attachment, which governs, else the profile's word; or `undetermined`, where neither says or the line
 *  can't be placed on that day. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
// canon:8ghvb1 — Undetermined is a first-class answer
export type OfficeStanding =
  | { readonly is: boolean; readonly by: "profile" }
  | { readonly is: true; readonly by: LineId }
  | { readonly is: "undetermined"; readonly by: LineId | null };

/** What attaching an action states, unchecked: the escalation; the action; at the last stage, and there alone, its
 *  purpose and the norms it seeks enforced, else `null` and none; and why. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
export type AttachAsked = {
  readonly escalation: string;
  readonly action: string;
  readonly purpose: AccountabilityPurpose | null;
  readonly norms: readonly { readonly norm: string; readonly portion: string | null }[];
  readonly reason: Wording;
};
/** The escalation has ended or was stopped. */
export type EscalationOver = "escalation_over";
/** Actions are attached at `notification`, `legal_tools` and `political_accountability` alone. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
export type StageTakesNone = "stage_takes_none";
/** The action claims no breach, or does not rest on this escalation's determination. One sent on the grounds of an
 *  override is made to rest on it first (`slice/action`'s `changeAction`). */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
// canon:q2r0v7 — An action sent on the override grounds is attached only once a member's revision makes it rest on the determination
export type NotOfThisBreach = "not_of_this_breach";
/** The action is attached already, to this escalation or to another that the caller may see. Where one they may not see
 *  has it, it is attached here all the same, since to refuse would tell of that one. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type AlreadyAttached = "already_attached";
/** At `notification`, the action is addressed to another office than the one that acted. */
// canon:ksjztj — Each stage: how it is entered, its acts, and the trigger to the next
export type NotTheOffice = "not_the_office";
/** The purpose is missing at the last stage, or given at another. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
export type PurposeRefused = "purpose_refused";
/** No norm is named at the last stage, one is named at another, or one is not a norm this escalation pursues. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
export type NormNotPursued = "norm_not_pursued";
/** An elected office is asked to act, and the profile says that the one addressed is not elected. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
export type OfficeNotElected = "office_not_elected";
/** Oversight or an audit is asked of an office with no line of oversight to the one that acted, which the profile says
 *  is no oversight body. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
export type OfficeNotOversight = "office_not_oversight";
/** Why an attachment is refused. */
export type AttachRefused =
  | EscalationOver
  | StageTakesNone
  | ActionUnknown
  | NotOfThisBreach
  | AlreadyAttached
  | NotTheOffice
  | PurposeRefused
  | NormNotPursued
  | OfficeNotElected
  | OfficeNotOversight;

/** An attached action: which, at what stage, by whom, when and why; at the last stage its purpose, the norms, and how
 *  the office addressed stands to that purpose, `null` for a purpose that asks nothing of it; the override it was sent
 *  under, or `null`; and its dated entries, the earliest due first, each with its basis. The dates of the actions
 *  attached at a stage are that stage's only timeline: where there are none, none is stated, and the page says so. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
// canon:q2r0v7 — An action sent on the override grounds is attached only once a member's revision makes it rest on the determination
// canon:mpqwbt — An action sent on the override grounds may join its escalation once a determination is made, the override staying in its history
// canon:vgb53y — A stage's timeline is the clock entries on its attached actions, each with its basis; a stage with none says so
export type Attached = {
  readonly action: ActionId;
  readonly stage: Stage;
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written;
  readonly purpose: AccountabilityPurpose | null;
  readonly norms: readonly { readonly norm: NormId; readonly portion: PortionPath | null }[];
  readonly office: OfficeStanding | null;
  readonly override: OverrideShown | null;
  readonly dates: readonly Omit<ClockShown, "action" | "reminder">[];
};
/** Takes an attachment as it would be made, but for its reason, and answers every code it would be refused with; how
 *  the office addressed stands to the purpose, or `null`; and the offices the record says oversee the one that acted,
 *  each with its line. It chooses none. */
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export declare const beforeAttaching: Op<
  Omit<AttachAsked, "reason">,
  {
    readonly refusedFor: readonly (AttachRefused | PositionCode)[];
    readonly office: OfficeStanding | null;
    readonly overseers: readonly { readonly office: EntityId; readonly line: LineId }[];
  },
  ArgumentsMalformed | EscalationUnknown | ActionUnknown,
  "look"
>;
/** Takes an attachment and makes it at the escalation's stage. An action is attached to one escalation, at one stage,
 *  as far as anybody who may see both can tell, and stays so. Rung: reasoned. */
// canon:jytemd — A member attaches a breach action to its escalation with a reason, only at stage 2, 5 or 7, and once
// canon:q2r0v7 — An action sent on the override grounds is attached only once a member's revision makes it rest on the determination
// canon:8fq4m4 — At stage 7 each attachment states one of five purposes and a pursued norm, and requests to the wrong office are refused
export declare const attachAction: Op<
  AttachAsked,
  { readonly escalation: EscalationShown },
  ActRefused | EscalationUnknown | AttachRefused,
  "authored"
>;

// ---- judging a response, and moving ----

/** What a member finds a response to be: the office complied, did in part, denied; or nothing came back by the
 *  clock. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
// canon:23vax9 — Three vocabularies kept distinct: an action's resolution, a correspondence outcome, an escalation's evaluation
export type Evaluation = "complied" | "partial" | "denied" | "none";
/** The escalation is not at `response_evaluation`. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
export type NotEvaluating = "not_evaluating";
/** A reply is named with `none`, or none with another reading; or what is named is no reply, in the office's own words,
 *  to an action attached here. */
export type ResponseRefused = "response_refused";
/** `none` is found, and it is not so as far as the caller may see: the office replied, on an attached action, later
 *  than the latest evaluation; or on no attached action does a recorded silence, or a date the office owes that passed
 *  for certain (`overdue`), say that nothing came by the clock. One whose addressee owes no reply never counts. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
export type NotUnanswered = "not_unanswered";
/** Takes an escalation at `response_evaluation`, what the member finds, the reply they judge, `null` for `none`, and
 *  why, and records it after any before it. The latest is in force, until `response_evaluation` is entered again on a
 *  new reply. Compliance in part neither stops the clock nor ends anything. Rung: reasoned. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
// canon:x4e94f — Partial compliance is documented and does not stop the clock
export declare const evaluateResponse: Op<
  {
    readonly escalation: string;
    readonly found: Evaluation;
    readonly response: string | null;
    readonly reason: Wording;
  },
  { readonly escalation: EscalationShown },
  ActRefused | EscalationUnknown | EscalationOver | NotEvaluating | EntryUnknown | ResponseRefused | NotUnanswered,
  "authored"
>;

/** What meets the condition of a move: the determination, a sending or reply, silence recorded, a date that passed, or
 *  an evaluation. */
export type MetBy =
  | { readonly determination: DeterminationId }
  | { readonly entry: EntryId }
  | { readonly clock: ClockId }
  | { readonly evaluation: EscalationActId };
/** What the condition of a move still lacks: a live determination; an action attached at this stage; a sending of one;
 *  a reply, or a recorded silence; a date the action runs under, a date the other side owes, or one that has passed; an
 *  evaluation in force; or one that finds other than that the office complied. `no_reply_owed` says
 *  that time alone never meets it, and `date_uncertain` that whether the date passed can't be told. */
// canon:ksjztj — Each stage: how it is entered, its acts, and the trigger to the next
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
export type StillLacks =
  | "live_determination"
  | "attached_action"
  | "sending"
  | "reply"
  | "stated_date"
  | "date_of_theirs"
  | "date_passed"
  | "evaluation"
  | "found_short"
  | "no_reply_owed"
  | "date_uncertain";
/** One edge from the stage an escalation stands at, worked out from the record at each read, by the server's own clock:
 *  where it leads; whether its condition is met, by what, and what it lacks; the local day it was first met by those,
 *  `null` where that can't be told, and how many days ago, which is the proposal's age; whether it is proposed, as it
 *  is only while the escalation is open; and each time a member declined it since it was met.
 *
 *  - To `notification`: the determination reads noncompliant and live.
 *  - To `clock`: the action attached at `notification` was sent.
 *  - From `clock`: after that sending the office replied, its silence was recorded, or the earliest pending date it
 *    owes has passed for certain (`overdue`).
 *  - To `legal_tools` or `political_accountability`: the evaluation in force, made since `response_evaluation` was last
 *    entered, finds other than `complied`.
 *  - To `sustained_attention`: something was sent, since `legal_tools` was last entered, under an action attached
 *    there.
 *  - From the last two: the office replied, on any attached action, later than the latest evaluation.
 *
 *  Where the determination it now goes on with finds no breach (`BreachStands`' `no_breach`), nothing is left to press:
 *  no edge is met, each lacking `live_determination`, and it stands where it is until a member ends or stops it. One that
 *  reads undetermined stops only the first edge, and the page says how it reads. */
// canon:ksjztj — Each stage: how it is entered, its acts, and the trigger to the next
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
// canon:3vfby0 — The proposal is computed from the record at the time of reading
// canon:41geq4 — The feed is judged at the server's own time
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
// canon:1kkavw — Each stage has defined entry conditions, actions, timelines and trigger conditions for the next
// canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
export type EdgeShown = {
  readonly to: Stage;
  readonly met: boolean;
  readonly by: readonly MetBy[];
  readonly lacks: readonly StillLacks[];
  readonly since: string | null;
  readonly days: number | null;
  readonly proposed: boolean;
  readonly declined: readonly Declined[];
};
/** The escalation is not open: one suspended is resumed first, and one ended or stopped does not move. */
// canon:0qs7q8 — Advancing or declining is refused unless the escalation is open, with its own sentence
export type EscalationNotOpen = "escalation_not_open";
/** No edge leads there from the stage it stands at. */
// canon:0r1tpf — A member moves an escalation only along an edge of the stage table, and no stage is skipped
export type StageUnreachable = "stage_unreachable";
/** The edge's condition is not met as far as the caller may see; the detail says what it lacks. */
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
export type StageNotProposed = "stage_not_proposed";
/** Takes an escalation, how it read, whether the member moves it or declines to for now, the stage and why; and moves
 *  it, or keeps the decline beside the proposal, which stays with its age. Rung: reasoned. */
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
// canon:0r1tpf — A member moves an escalation only along an edge of the stage table, and no stage is skipped
// canon:0qs7q8 — Advancing or declining is refused unless the escalation is open, with its own sentence
export declare const answerStage: Op<
  {
    readonly escalation: string;
    readonly seen: string;
    readonly answer: "advance" | "decline";
    readonly to: string;
    readonly reason: Wording;
  },
  { readonly escalation: EscalationShown },
  ActRefused | EscalationUnknown | EscalationMoved | EscalationNotOpen | StageUnreachable | StageNotProposed,
  "authored"
>;

// ---- waiting, stopping, ending ----

/** What a member does with an escalation as a whole: suspends it; resumes a suspended one at the same stage; stops
 *  pursuing one open or suspended; or reopens a stopped one at the stage where it stopped. */
// canon:23xnnv — A member may suspend an escalation with a reason and resume it at the same stage; its clocks keep running
// canon:414594 — An open or suspended escalation may be stopped directly; stopping one ended or stopped is refused with its own sentence
// canon:sp6zyd — A stopped escalation may be reopened by a member, with a reason, at the stage where it stopped
export type PursuitChange = "suspend" | "resume" | "stop" | "reopen";
/** The escalation does not stand where the change starts from: it is suspended only while open, resumed only while
 *  suspended, and reopened only once stopped. */
// canon:c9dcdt — State and its transitions are legal for the type
export type PursuitNotSo = "pursuit_not_so";
/** Takes an escalation, how it read, the change and why, and makes it. Stopping one that has ended or was stopped is
 *  refused by `escalation_over`, and reopening one whose determination has another by `already_escalated`. While it is
 *  suspended nothing is proposed as due, and the clocks of its actions run on. None of these ends it, and none is shown
 *  as success. Rung: reasoned. */
// canon:23xnnv — A member may suspend an escalation with a reason and resume it at the same stage; its clocks keep running
// canon:fqqb1f — An escalation may be stopped
// canon:414594 — An open or suspended escalation may be stopped directly; stopping one ended or stopped is refused with its own sentence
// canon:sp6zyd — A stopped escalation may be reopened by a member, with a reason, at the stage where it stopped
export declare const changePursuit: Op<
  { readonly escalation: string; readonly seen: string; readonly change: PursuitChange; readonly reason: Wording },
  { readonly escalation: EscalationShown },
  ActRefused | EscalationUnknown | EscalationMoved | EscalationOver | PursuitNotSo | AlreadyEscalated,
  "authored"
>;

/** What an escalation still wants before it may end. For each norm pursued, the live determination made since it was
 *  opened that finds compliance, of the same act or of a later act linked as its cure, `null` for none that the call
 *  may see; and whether all that the breach did was put right, with nothing recorded reading as that. The two are never
 *  joined into one. */
// canon:v2vz12 — Ending is a member's act, refused unless every pursued norm has a later compliant determination and the consequences read addressed
// canon:vs0tsj — Compliance is restored by a cure: a later act determined compliant and linked by a member as the cure
export type ExitShown = {
  readonly norms: readonly {
    readonly norm: NormId;
    readonly portion: PortionPath | null;
    readonly restoredBy: DeterminationId | null;
  }[];
  readonly consequences: AllAddressed;
};
/** A norm pursued has no such determination; the items name each. */
// canon:v2vz12 — Ending is a member's act, refused unless every pursued norm has a later compliant determination and the consequences read addressed
export type ComplianceNotRestored = "compliance_not_restored";
/** What the breach did is not all put right: a part is not, is undetermined or unproven, or none is recorded; the
 *  detail says which. A team that finds no harm records a part that measures zero. */
// canon:v2vz12 — Ending is a member's act, refused unless every pursued norm has a later compliant determination and the consequences read addressed
export type ConsequencesNotAddressed = "consequences_not_addressed";
/** Takes an escalation, open or suspended at whatever stage, how it read and why, and ends it for good. Rung:
 *  terminal. */
// canon:v2vz12 — Ending is a member's act, refused unless every pursued norm has a later compliant determination and the consequences read addressed
// canon:pra5kr — An escalation ends only when compliance is restored and the consequences are addressed
export declare const endEscalation: Op<
  { readonly escalation: string; readonly seen: string; readonly reason: Wording },
  { readonly escalation: EscalationShown },
  ActRefused | EscalationUnknown | EscalationMoved | EscalationOver | ComplianceNotRestored | ConsequencesNotAddressed,
  "authored"
>;

/** Takes an open or suspended escalation, and puts the caller down as whoever its proposals go to from now on, in place
 *  of whoever that was. Nobody can put another down. Rung: reversible. */
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
export declare const takeUpEscalation: Op<
  { readonly escalation: string },
  { readonly escalation: EscalationShown },
  ActRefused | EscalationUnknown | EscalationOver,
  "authored"
>;

// ---- reading ----

/** An escalation as it is listed: its id and project; the determination it pursues, the latest where another took its
 *  place; how that carries the breach now; its stage and state; whoever its proposals go to, `null` where that member
 *  has left; and who opened it, when and why. */
// canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export type EscalationListed = {
  readonly escalation: EscalationId;
  readonly project: Id<string>;
  readonly determination: DeterminationId;
  readonly breach: BreachStands["is"];
  readonly stage: Stage;
  readonly state: EscalationState;
  readonly with: Actor | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written;
};
/** An escalation as its page reads it: what a list shows; since when it stands at its stage; each edge from there; the
 *  attached actions with their dates; the evaluations, the latest first, each with the reply it judged, `null` for
 *  `none` and for a reply of an action the call may not see; what ending it still wants; the actions that seek
 *  evidence and rest on the same determination, which are never attached and meet no condition; whether anything is
 *  withheld; and how it read.
 *
 *  The latest evaluation is the one in force. It judges the reply it was made on: once `response_evaluation` is
 *  entered again none is in force until a member evaluates, and the page says that the new reply waits to be judged. */
// canon:q91sqq — The seven stages, and what the protocol shows at any stage
// canon:vgb53y — A stage's timeline is the clock entries on its attached actions, each with its basis; a stage with none says so
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export type EscalationShown = EscalationListed & {
  readonly stageSince: Instant;
  readonly edges: readonly EdgeShown[];
  readonly attached: readonly Attached[];
  readonly evaluations: readonly {
    readonly found: Evaluation;
    readonly response: EntryId | null;
    readonly by: Actor;
    readonly at: Instant;
    readonly why: Written;
  }[];
  readonly exit: ExitShown;
  readonly context: readonly ActionId[];
  readonly withheld: boolean;
  readonly seen: EscalationSeen;
};
/** Takes an escalation and answers it whole, as far as the call may see. */
// canon:3vfby0 — The proposal is computed from the record at the time of reading
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export declare const readEscalation: Op<
  { readonly escalation: string },
  { readonly escalation: EscalationShown },
  ArgumentsMalformed | EscalationUnknown,
  "look"
>;
/** Takes a project, a determination, a stage and a state to list by, each `null` for any, a position (or `null`) and a
 *  limit, and answers the escalations the call may see, newest first. To list by something the call may not see answers
 *  none, as by an id that names nothing. */
// canon:m3nb22 — A count is a disclosure
export declare const escalations: Op<
  {
    readonly project: string | null;
    readonly determination: string | null;
    readonly stage: Stage | null;
    readonly state: EscalationState | null;
    readonly after: string | null;
    readonly limit: number;
  },
  EscalationPage<EscalationListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
>;
/** Takes a determination, and answers whether the team pursues it, by the latest of its openings and declines: it was
 *  escalated, declined, or neither; and every decline, the latest first. What was said of one whose place it took is
 *  answered with it. */
// canon:299cvm — A member may record why the team is not pursuing a live noncompliant determination now
export declare const whetherEscalated: Op<
  { readonly determination: string },
  { readonly stands: "escalated" | "declined" | "neither"; readonly declines: readonly Declined[] },
  ArgumentsMalformed | DeterminationUnknown,
  "look"
>;
/** One act in an escalation's history: its id; what was done; from which stage to which, `null` for one that moves
 *  none; the action attached or `null`; what met the condition of an advance; by whom, when and why, `null` for taking
 *  it up, which needs no reason. */
// canon:maxbp9 — Nothing the machine writes moves an escalation, and every escalation act is kept with who, when and why, never edited
export type EscalationAct = {
  readonly act: EscalationActId;
  readonly did: "opened" | "attached" | "evaluated" | "advanced" | "declined" | PursuitChange | "ended" | "taken_up";
  readonly stages: { readonly from: Stage; readonly to: Stage } | null;
  readonly action: ActionId | null;
  readonly metBy: readonly MetBy[];
  readonly by: Actor;
  readonly at: Instant;
  readonly why: Written | null;
};
/** Takes an escalation, a position (or `null`) and a limit, and answers what was done to it, the newest first. The
 *  attaching of an action the call may not see is left out, and `metBy` leaves out its entries and dates. */
// canon:maxbp9 — Nothing the machine writes moves an escalation, and every escalation act is kept with who, when and why, never edited
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export declare const escalationHistory: Op<
  { readonly escalation: string; readonly after: string | null; readonly limit: number },
  EscalationPage<EscalationAct>,
  ArgumentsMalformed | EscalationUnknown | PositionMalformed,
  "look"
>;

// ---- removing what may not be held ----

/** Takes the acts that wrote what is to go, the ground and why, and removes those words for good, leaving a tombstone.
 *  Who did what and when stays, and so does every move. While a litigation hold covers the escalation or its project
 *  the confidential ground waits, and the other three go on. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const expungeFromEscalation: Op<
  { readonly acts: readonly string[]; readonly ground: AsData<ExpungeGround>; readonly reason: string },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
>;

// ---- what members are told ----

/** What an item about an escalation says: that a next stage is proposed. */
export type StageProposedCode = "stage_proposed";
/** The kind of item escalation puts before members, for the composition root to bind to the catalog: a To-do for each
 *  open escalation with a stage proposed that no member has declined since its condition was met, with the stage, what
 *  met it and its age. It goes to the first of these who takes part in the project still and may see what met the
 *  condition: whoever took the escalation up; whoever opened it; the project's owners. Where none of them may see it,
 *  it is with nobody yet, and shown so to every member of the project who may. It leaves by `answerStage`. */
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
// canon:41geq4 — The feed is judged at the server's own time
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export declare const ESCALATION_ITEMS: readonly [ItemKind<StageProposedCode>];

// ---- for the packages above, and slots of others ----

/** Takes the handle, the call's context and a determination, and returns its escalations that the call may see, the
 *  newest first, for `slice/plans`. It answers at once, and moves nothing. */
// canon:e7erc9 — The plan never moves an escalation
export declare const escalationsOf: (
  escalations: Escalations,
  ctx: CallContext,
  determination: Id<string>,
) => readonly EscalationListed[];

/** Takes the handle, and returns the source `slice/action-dates` asks for a case's record of actions
 *  (`registerOutwardActSource`, under `escalation`): each opening, move, attachment, end and reopening of the
 *  project's escalations, and each stop, with its day and never its reason. Evaluations, declines and suspensions are
 *  in none of it, nor is anything of a counsel matter, or the attaching of an action that is confidential or of
 *  another project. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export declare const escalationActs: (escalations: Escalations) => OutwardActSource;
/** Takes the handle, and returns the lane of the timeline (`registerTimelineSource`, under `escalations`): the same
 *  acts, among what the team did, for whatever is asked of the determination's event or office, under the call's
 *  sight. */
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
export declare const escalationTimeline: (escalations: Escalations) => TimelineSource;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns this package's own
 *  expungings that went on under a hold, for `slice/litigation-holds` (`registerRemovedUnderHold`). Internal: it
 *  applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const escalationsExpungedUnderHold: (
  escalations: Escalations,
  after: string | null,
  limit: number,
) => ReturnType<RemovedUnderHoldSource>;
/** Takes the handle and the reader of the package that signs a case, and registers it; there is one. Until it is, a
 *  project's escalations are read by those who may see its thinking alone. Once it answers `team` or `public` of a
 *  project, every op here that looks admits any member's session to them, but for a counsel matter's; what would tell
 *  of a source the case withholds is then withheld, and said to be. No act is opened by it. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export declare const registerOpened: (escalations: Escalations, reader: OpenedReader) => Outcome<true, SlotFilled>;
