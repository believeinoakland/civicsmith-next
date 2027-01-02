// The contract of `substrate/money-sums`: money facts taken together for a question. It answers whether facts may be
// added, refusing across axes by name; reconciles two readings by naming what differs; reads what was committed and
// paid on a contract, and a debt's schedule; checks amounts over one contract or one declared flow; and runs
// detectors, whose results reach members only as "Noticed". The facts, their standing, and whether two of them state
// one figure are `substrate/money`'s, which this package reads by its handle and never works out again. It keeps what
// members stated for checks and detectors and what the detectors' runs raised; no sum, and no choice. Team-wide, in
// the meaning scope; a detector's switch is a row keyed by project.
//
// Rule: which facts a sum counts. A fact comes into a sum with every other state of its figure, asked for or not.
// Which state counts is chosen with each question (`SumChosen`), judged by `found/calc`'s `statesCounted`, and holds
// for that answer alone. How the facts of one payment stand, what the sum does, and what moves it on:
// - Told apart by what they state, or of one document: each counts, unless a member says, or has said, that they are
//   one.
// - In `unsaid` of money's `statesOf`, since they are from two documents and nothing tells them apart, or since a later
//   act left open what an earlier one said: the sum is undetermined and names them, until a member says whether they
//   are one payment or two (`sayWhetherSame`).
// - Said to be two: each counts, until a later act.
// - Said to be one figure, their amounts equal: it counts once, whatever was chosen, by a state that gives its basis,
//   period and debt part, where one does. Only in a debt's schedule does it wait, where its states fall on different
//   dates and no choice tells which of them holds (`contractMoneyReader`).
// - Said to be one figure, their amounts different, and nothing chosen, or a choice that doesn't settle it: the sum
//   waits, and shows them all, none leading, until a choice is given with the question.
// - The same, and a choice that settles it: the chosen one counts, and the others are named as left out.
// - An adjustment: it counts only while the amount that it adjusts does. It is left out and named, and told alike,
//   where the fact it adjusts is left out since another amount counts, is withdrawn, or isn't one that the call sees,
//   unless a state that counts of that fact's figure has the same amount. An adjustment of an adjustment goes with that
//   one. One of a fact that stands outside what is asked counts. A contract's two sides are asked about together, and
//   so are all the rows of a debt's schedule: while it isn't settled which amount of that fact's figure counts there, the
//   sum that the adjustment is in waits for it too.
// - One withdrawn: it isn't counted, and the figure stands by the states that are left.
// - One that the call may not see: as if it weren't held, and nothing tells of it; but see the rule on sight.
// - Any of these in a detector's run, where nobody is there to choose: what would wait or is undetermined makes the
//   subject undetermined, and it is counted apart; and so do two facts of one subject that may be one payment, though
//   their axes keep them out of one sum. Where each fact is a subject by itself nothing is added, and each of two that
//   may be one payment is noticed by itself.
//
// Rule: over which period a sum is. Facts of one period are added as they stand. Facts of different ones are added
// only over a longer period that a member asked for, or accepted when it was suggested, which holds each of them
// whole; and never two whose own periods overlap without being the same, since the longer may count the shorter
// already. A fact that goes past an edge of the period asked for is never divided: it is left out and named, as is one
// outside it.
//
// Rule: sight. A sum is of the facts the call may see, and no caller of an op is told that one was left out for sight.
// A check or a detector's result that read what the call may not see is withheld whole and not counted: a fact, another
// state of its figure, the fact that it adjusts, or a fact that is named by an act on any of these; and for a detector,
// which reads the whole record, an event, an entity or a line that any of these concerns, or that another fact of its
// subject does which the call sees and which might be one payment with one of them but for that. So nobody learns from a
// result that a member said something of a fact they may not see, nor that something they may not see tells two payments
// apart. So is a result whose subject is a set that `substrate/money` doesn't tell the call of. That one was withheld is
// told nowhere.

import type {
  Figure,
  FigureResolution,
  LeftOutCode,
  PeriodOver,
  Recipe,
  StateChosen,
  StateLeftOutCode,
  StatesWaitCode,
} from "@civicsmith/found-calc";
import type { Grade, SearchLevel } from "@civicsmith/kernel-dimension";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { despiteHold, RemovedNote, RestingReader } from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
} from "@civicsmith/kernel-store";
import type { ContractMoneyReader, HeldPassage } from "@civicsmith/substrate-contracts";
import type {
  AsJson,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
} from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  CitationRefused,
  ContributeReader,
  FactUnknown,
  FactWithdrawn,
  FigureMalformed,
  FigureState,
  HypothesesUnreadable,
  HypothesisCited,
  Money,
  MoneyFact,
  MoneyFactId,
  MoneyKind,
  NotAContract,
  NotAMember,
  PassageAsked,
  PeriodMalformed,
  Phase,
  PositionReader,
  RegistrationRefused,
  SlotClosed,
  TeamFiscalYearReader,
  TextMalformed,
  VocabularyUnknown,
} from "@civicsmith/substrate-money";
import type { EventId, Time } from "@civicsmith/substrate-time";
import type { Traverse } from "@civicsmith/substrate-traverse";
import { adjustedCounts as adjustedCountsImpl } from "./src/adjusted.ts";
import {
  authorityChain as authorityChainImpl,
  contractChecks as contractChecksImpl,
  defineDetector as defineDetectorImpl,
  detectorResults as detectorResultsImpl,
  detectors as detectorsImpl,
  flowChecks as flowChecksImpl,
  MONEY_SUMS_PACKAGE as MONEY_SUMS_PACKAGEImpl,
  reconcile as reconcileImpl,
  recordDetectorGate as recordDetectorGateImpl,
  stateCheckParameter as stateCheckParameterImpl,
  summable as summableImpl,
  switchDetector as switchDetectorImpl,
} from "./src/declare.ts";
import { moneySumsExpungedUnderHold as moneySumsExpungedUnderHoldImpl } from "./src/expunged.ts";
import {
  contractMoneyReader as contractMoneyReaderImpl,
  detectorNoticedBy as detectorNoticedByImpl,
  registerPositionReader as registerPositionReaderImpl,
} from "./src/handle.ts";
import { MONEY_SUMS_READINGS as MONEY_SUMS_READINGSImpl } from "./src/readings.ts";
import { parametersResting as parametersRestingImpl } from "./src/resting.ts";
import { startMoneySums as startMoneySumsImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. */
export const MONEY_SUMS_PACKAGE: PackageDeclaration<MeaningScope> = MONEY_SUMS_PACKAGEImpl;

/** What its rows name, for an export, stated for each table: each detector's versions, as its history; and no file or
 *  text. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const MONEY_SUMS_READINGS: OwnerReadings = MONEY_SUMS_READINGSImpl;

/** This package's handle: given by the composition root to the packages that read detectors' results, and through which
 *  the slot below is filled. */
export type MoneySums = Branded<object, "MoneySums">;

/** What this package is given at startup: its store handle; its holds on ops, the record and the scheduler; the handles
 *  of money, entities, time and traverse; the jurisdiction reader, for the day a week begins on and a body's fiscal
 *  year; the team's fiscal-year reader, the same that money is given; the contribute reader; a function that gives the
 *  scheduler's own context, for `moneyMoved`, asked for only once everything has started; and the clock. */
export type MoneySumsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly money: Money;
  readonly entities: Entities;
  readonly time: Time;
  readonly traverse: Traverse;
  readonly jurisdiction: JurisdictionReader;
  readonly fiscalYear: TeamFiscalYearReader;
  readonly contribute: ContributeReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
};

/** Takes what this package is given; registers the consumer `money-detectors` with `kernel/scheduler`, which runs the
 *  switched-on detectors within its budget and holds their results, idempotently, once a detector was defined or what
 *  money holds has moved since the last run (`moneyMoved`), and `money-sums-expunged`, which takes out of each
 *  parameter what was read of a document once that is expunged, or in a file of it that gave way, its value and the
 *  passage; provides every op below; and returns the handle, or refuses. Called once, at startup, after `startMoney`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const startMoneySums: (
  start: MoneySumsStart,
) => Outcome<
  MoneySums,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startMoneySumsImpl;

/** A position in what `moneySumsExpungedUnderHold` tells. */
export type MoneySumsUnderHold = Branded<number, "MoneySumsUnderHold">;

/** The detectors' versions whose parameters so lost a passage though a hold stood, for the package that keeps the holds:
 *  `despiteHold` of `kernel/passages`. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const moneySumsExpungedUnderHold: (
  sums: MoneySums,
  after: MoneySumsUnderHold | null,
  limit: number,
) => ReturnType<typeof despiteHold<MoneySumsUnderHold>> = moneySumsExpungedUnderHoldImpl;

// ---- the slot this package declares ----

/** Takes the handle and the position reader, and registers it; there is one. Filled once at startup by the composition
 *  root with `kernel/authority`'s `positionReader`. A joined participant is one whose position is `joined` or `owner`;
 *  until the reader is filled, no one switches a detector. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
// canon:9vkpjy — Every act on a project checks the actor's own position
export const registerPositionReader: (sums: MoneySums, reader: PositionReader) => Outcome<true, SlotClosed> =
  registerPositionReaderImpl;

// ---- what it offers the slots of other packages ----

/** Takes the handle, and answers the reader `substrate/contracts`' `registerMoneyReader` is filled with: committed (the
 *  encumbered actual facts concerning the contract's award events and the change-order events that amend them) and paid
 *  (the paid actual facts concerning it, and those counted toward it by an attribution), each summed under the
 *  summation rule and never stored, of the facts that count (rule: which facts a sum counts); and a debt instrument's
 *  schedule, its facts of kind debt grouped by the governing date of the first dated event each concerns, principal and
 *  interest apart. A fact concerning no dated event, or whose event is put off with no new day known, or canceled
 *  (`substrate/time`'s `dateGiven`), is in no row and is answered apart, with why (`DebtService.undated`). A figure is
 *  due once: a state that concerns no dated event goes with the states that do, and isn't told apart; and where the
 *  states of one figure fall on different dates, equal in amount or not, it is due on the date of the one that was
 *  chosen, or else each of those rows waits (`states_to_choose`), naming them, as it does where the one chosen concerns
 *  no dated event. Where the one chosen is put off or canceled, no other counts in its place: the figure's others are
 *  left out, and named so. Each reads with the call's sight. A date whose principal or interest the summation rule
 *  refuses is answered as that refusal on its row, with its facts, never as a figure, and the rest of the schedule is
 *  answered. A side with no fact the call may see, or whose events a hub or a bound cut from the walk, is answered as a refusal
 *  naming why, never as zero. Each read takes what was chosen (`SumChosenAsked`, `null` for nothing), refuses it as
 *  `contractChecks` does, and answers it with the result; and each side says what is left out, and one that waits what
 *  it waits for. A longer period is suggested by `contractChecks` alone. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
// canon:ff7mcn — What was paid on a contract is the paid actual money facts concerning it, and those a member counted toward it
// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
// canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export const contractMoneyReader: (sums: MoneySums) => ContractMoneyReader = contractMoneyReaderImpl;

/** Takes the handle and a function that gives the scheduler's own context, and returns the reader by which is told what
 *  here governs for the whole team by a passage of documents that are about to be limited to some projects: a check's
 *  parameter, by its contract, or by the check where it is for every contract; and a detector's current version, by the
 *  detector. One that a later act replaced governs nothing and isn't told. What rests on the documents in money itself
 *  is `factsResting`'s to tell. The composition root gives the reader to `intake/withholding`'s
 *  `registerRestingReader`, and names this package among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const parametersResting: (sums: MoneySums, whole: () => CallContext) => RestingReader = parametersRestingImpl;

// ---- what is chosen for a sum ----

/** What a member chose for one sum, or for the sums of one check: which state counts wherever a figure is held in
 *  several, the latest or that of a standing, or `null` where nothing was chosen; states chosen by themselves
 *  (`facts`), each for its own figure, before that; and the resolution, `natural` until a member asks for a period or
 *  accepts one that was suggested. It is answered with the result, kept nowhere, and no project or team sets one. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export type SumChosen = {
  readonly states: Exclude<StateChosen, { readonly by: "state" }> | null;
  readonly facts: readonly MoneyFactId[];
  readonly resolution: FigureResolution;
};

/** What is chosen for a sum as an op is given it, unchecked: `SumChosen`, where `resolution` as `null` is the natural
 *  one, and `body`, or `start` with `end` (`YYYY-MM-DD`), goes with a fiscal year or a period named by its two days. An
 *  op takes `null` for nothing chosen. */
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
export type SumChosenAsked = {
  readonly states: { readonly by: string; readonly standing?: string } | null;
  readonly facts: readonly string[];
  readonly resolution: {
    readonly by: string;
    readonly over?: {
      readonly unit: string;
      readonly body?: string;
      readonly start?: string;
      readonly end?: string;
    };
  } | null;
};

/** A fact chosen by itself is no state of a figure that the question reads, as the call sees it, or two are chosen of
 *  one figure; the detail names it, or both (`items`). */
export type ChoiceUnknown = "choice_unknown";

/** What a sum waits for, or can't be told without; more than one may stand in its way.
 *  - `one_or_two_unsaid`: the facts may state one payment, and nobody has said whether they do. Money's
 *    `sayWhetherSame` settles it.
 *  - `choice_needed`, `choice_meets_none`, `choice_meets_several`, `latest_untold` (`found/calc`'s `StatesWait`): the
 *    states of one figure give different amounts, and nothing was chosen, or the choice leaves none of them, or more
 *    than one. All its states are shown, in id order and none leading, each with whether the words cited have it, or, of
 *    one read from another figure, have that one (`inText`, `beneath`; `null` where that can't be told). One that they
 *    don't have can be chosen all the same.
 *  - `period_asked_unread`: the jurisdiction doesn't say on which day a week begins, or gives no fiscal year for the
 *    body, so the period asked for can't be placed. */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:8ghvb1 — Undetermined is a first-class answer
export type WaitsOn =
  | { readonly why: "one_or_two_unsaid"; readonly facts: readonly MoneyFactId[] }
  | { readonly why: StatesWaitCode; readonly states: readonly FigureState[] }
  | { readonly why: "period_asked_unread"; readonly over: PeriodOver };

/** A period suggested for a sum, by its unit and its first and last day: the shortest day, week, month, quarter, year
 *  or fiscal year that holds every one of the facts whole, the fiscal year being that of the body their labels name.
 *  Where these name none, it is the one that places them, the team's own, or else that of its profiles where they
 *  agree, given as a period named by its two days (`named`), as a member may ask for it too. It takes effect only once
 *  a member gives it back as accepted. */
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
// canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
export type Suggested = { readonly over: PeriodOver; readonly start: string; readonly end: string };

/** A fact that a sum doesn't add, and why, which is never that it is wrong: another state of its figure was chosen
 *  (`earlier_state`, `other_standing`, `other_state`); another state of the same amount is counted (`counted_once`);
 *  the amount that it adjusts doesn't count (`adjusted_left_out`; rule: which facts a sum counts); or its period goes
 *  past an edge of the one asked for (`period_crosses_edge`), holds the whole of it and more (`period_coarser`), or
 *  lies outside it (`period_outside`). */
// canon:rwz6hm — A coarser figure is never turned into finer ones
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export type LeftOut = {
  readonly fact: MoneyFactId;
  readonly why: StateLeftOutCode | LeftOutCode | "counted_once" | "adjusted_left_out" | "period_outside";
};

/** How whoever asks `adjustedCounts` reads facts and figures, as its question's call sees them: `fact`, by its id, or
 *  `null` for one that the call may not see; and `figure`, that of a fact seen: its standing states, where the question
 *  doesn't ask for it; or, where it does, a state that counts of it, any of those that give one amount, `null` where none
 *  does, or that it still waits. One withdrawn is answered too, with the figure of the states that are left. */
export type AdjustedReader = {
  readonly fact: (id: MoneyFactId) => Pick<MoneyFact, "id" | "figure" | "adjusts"> | null;
  readonly figure: (
    id: MoneyFactId,
  ) =>
    | { readonly isAsked: false; readonly states: readonly MoneyFactId[] }
    | { readonly isAsked: true; readonly counts: MoneyFactId | null | "waits" };
};

/** Takes a fact and how the asker reads others, and answers whether the amount that the fact adjusts counts (rule: which
 *  facts a sum counts), at any depth: the facts by which it does, none for a fact that adjusts nothing; or `null` where
 *  it doesn't, and the adjustment is left out. While that amount's figure waits it is taken to count, since the sum then
 *  waits too. It is the one holder of this; which state of a figure counts is the asker's to settle, and it may ask here
 *  again meanwhile. It reads nothing else, and keeps nothing. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export const adjustedCounts: (
  fact: Pick<MoneyFact, "adjusts">,
  reader: AdjustedReader,
) => readonly MoneyFactId[] | null = adjustedCountsImpl;

// ---- totals and reconciling ----

/** An axis a sum must keep: kind, phase or stage, basis, currency, period. */
// canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
export type SumAxis = "kind" | "phase" | "stage" | "basis" | "currency" | "period";

/** Whether facts may be summed, with what was chosen and the facts that are left out (rules: which facts a sum counts,
 *  over which period a sum is):
 *  - yes, naming the facts that count, those of them that are transfers between funds flagged;
 *  - undetermined, where nothing refuses it: naming the facts whose period is undetermined (`FiscalYearUnread`), or
 *    can't be set against the others or the period asked for, since such a fact is never counted in a period by a
 *    guess, nor left out silently; and all else that the sum waits for;
 *  - no, naming each axis that differs with the values found, and the facts whose own periods overlap without being the
 *    same; and, where the period is all that stands in the way, a longer one over which they can be added, or `null`
 *    where none serves. A period asked for doesn't help where the facts lie in more than one such, whose values are
 *    then named. A balance isn't added up over time, so none is suggested for one. Where every fact is left out, it is
 *    no, with nothing named.
 *
 *  `removed` tells what the call is told went, with a passage of a letter removed since, of how settled a source says
 *  these figures are, or of what was said of which facts state one figure, and the day (`standingRemoved` of
 *  `MoneyFact` and `removed` of `StatesHeld`, in `substrate/money`): which facts count was then told by what is left, and nobody
 *  who is told may take the answer for the whole. It is empty for anybody else, and where nothing went.
 *
 *  Axes and periods are those of the facts that count and of every state of a figure that waits; what one state of a
 *  figure leaves undetermined beside another that states it refuses nothing. Withdrawn facts are never counted. It
 *  answers no total: a total is a calculation. */
// canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
// canon:rja616 — Transfers between funds are flagged when amounts are summed across a whole city
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:tnxf4b — The removal of cited material is never silent
export type Summable = {
  readonly chosen: SumChosen;
  readonly leftOut: readonly LeftOut[];
  readonly removed: readonly RemovedNote[];
} & (
  | {
      readonly summable: true;
      readonly counted: readonly MoneyFactId[];
      readonly transfersBetweenFunds: readonly MoneyFactId[];
    }
  | {
      readonly summable: "undetermined";
      readonly periodUndetermined: readonly MoneyFactId[];
      readonly waitsOn: readonly WaitsOn[];
    }
  | {
      readonly summable: false;
      readonly differs: readonly { readonly axis: SumAxis; readonly values: readonly string[] }[];
      readonly overlapping: readonly MoneyFactId[];
      readonly suggested: Suggested | null;
    }
);

/** More facts than one call takes (500). */
export type FactsOver = "facts_over";

/** Takes up to 500 facts and what was chosen (`null` for nothing), and answers whether they may be summed. Admitted to
 *  the scheduler's class too, for the housekeeping of a package whose work a sum bears on. */
// canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export const summable: Op<
  { readonly facts: readonly string[]; readonly chosen: SumChosenAsked | null },
  Summable,
  ArgumentsMalformed | FactsOver | FactUnknown | FactWithdrawn | VocabularyUnknown | PeriodMalformed | ChoiceUnknown,
  "look"
> = summableImpl;

/** A dimension two readings may differ in: `amount` where two figures stated at the same precision differ, `rounding`
 *  where two stated at different precisions differ beyond the coarser one's; `standing` where each source says how
 *  settled its figure is, and not alike: `undetermined` is no standing to differ from another. */
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
export type ReconcileDimension =
  "amount" | "basis" | "period" | "rounding" | "kind" | "phase" | "stage" | "currency" | "parties" | "standing";

/** How two readings stand to one another, by money's `statesOf`: states of one figure, as a member said, with the one
 *  that is the earlier by their sources' own dates, or `undetermined` where these don't tell, or one of the two is
 *  withdrawn; two figures, as a member said, and never by what the two state; or undetermined, nobody having said what
 *  they are: `one_or_two_unsaid`, they may state one figure, or one of them is withdrawn; `told_apart`, what is recorded
 *  of them differs, or they come from one document, so that they aren't taken for one, nor told as two. */
// canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:8ghvb1 — Undetermined is a first-class answer
export type ReadingsRelated =
  | { readonly figure: "one"; readonly earlier: MoneyFactId | "undetermined" }
  | { readonly figure: "two" }
  | { readonly figure: "undetermined"; readonly why: "one_or_two_unsaid" | "told_apart" };

/** Two readings set side by side, and how they stand as states of a figure (`related`). They are consistent (equal, or
 *  equal within the coarser one's precision), or each dimension that differs with the value on each side: figures
 *  stated at the same precision that differ are named `amount`, and `rounding` only where the two are stated at
 *  different precisions and differ beyond the coarser one's. `standing` is named only beside another dimension, as why
 *  they differ: two equal readings are consistent, whatever their standings. Or, where no other dimension differs but
 *  either reading's period is undetermined (`FiscalYearUnread`), undetermined, naming that reading or both. Never a
 *  contradiction, and no event is made to join them.
 *
 *  Where a side, the payer or the payee, is held only in words kept from the call (`membersOnly` of money's
 *  `MoneyFact`), whether it differs can't be told, and `membersOnly` says so. The other side is compared all the same:
 *  where it differs, `parties` names it, with `undetermined` in place of the side left open. Where nothing differs, the
 *  answer is undetermined. A figure whose print is kept is shown by its digits, after `~` where it is approximate.
 *  `removed` is told of the two as `Summable` tells it of what is summed. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:9yxrmk — Reconciling, of two readings
// canon:hbjsae — Differing readings are reconciled by naming the dimension that differs, and no event is created to join them
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
// canon:vg7kd8 — Amounts at different precision are not a contradiction
// canon:n8e337 — Two readings that disagree are answered with why
// canon:8ghvb1 — Undetermined is a first-class answer
export type Reconciled = {
  readonly related: ReadingsRelated;
  readonly membersOnly?: true;
  readonly removed: readonly RemovedNote[];
} & (
  | { readonly consistent: true }
  | { readonly consistent: "undetermined"; readonly periodUndetermined: readonly MoneyFactId[] }
  | {
      readonly consistent: false;
      readonly differs: readonly {
        readonly dimension: ReconcileDimension;
        readonly a: string;
        readonly b: string;
      }[];
    }
);

/** Takes two facts, and reconciles them. Admitted to the scheduler's class too, for the housekeeping of a package that
 *  sets readings side by side. */
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
export const reconcile: Op<
  { readonly a: string; readonly b: string },
  Reconciled,
  ArgumentsMalformed | FactUnknown,
  "look"
> = reconcileImpl;

// ---- what an act is given ----

/** What a parameter cites as an op is given it, unchecked: a held norm's passage, or the member's own word, which is
 *  the reason of the act and is refused as `text_malformed` where it begins with a web address, since nothing can cut it
 *  later. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type CitesAsked = { readonly passage: PassageAsked } | { readonly memberWord: string };

/** A detector's population as an op is given it, unchecked: its subject, and the kinds and phases of its facts, each
 *  `null` for all and never an empty list (`Population`). */
export type PopulationAsked = {
  readonly subject: string;
  readonly kinds: readonly string[] | null;
  readonly phases: readonly string[] | null;
};

/** A detector's condition as an op is given it, unchecked: a recipe in `found/calc`'s closed grammar. Its inputs are
 *  the tables `facts` and `population` and the detector's parameters as figures, the tables holding only facts that
 *  count (rule: which facts a sum counts), and its output a comparison whose first operand is a ratio or a share. */
// canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
export type ConditionAsked = AsJson<Recipe>;

/** A detector's parameter as an op is given it, unchecked: its name, by which the condition reads it (a lower-case letter,
 *  then lower-case letters, digits and underscores, at most 64 characters, given once, and neither `facts` nor
 *  `population`, which name the tables), its value as a figure, and what it cites. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export type ParameterAsked = { readonly name: string; readonly value: string; readonly cites: CitesAsked };

// ---- what authorized the spending ----

/** One hop of a chain of authority: the event authorized, the event authorizing it, the relation's id and the
 *  content it cites, and its grade. */
// canon:1h5dck — Chain of authority
export type AuthorityHop = {
  readonly to: EventId;
  readonly from: EventId;
  readonly relation: Id<string>;
  readonly cites: readonly Id<string>[];
  readonly grade: Grade;
};

/** The chain of authority read from each event a fact concerns: the authorizing events held toward it, each hop cited
 *  and graded, with the level searched; where none is held it says so, never "unauthorized". A walk cut by a bound
 *  says which: `nodes` where it stopped at the node bound, `fanout` or `hub` where an event's set was left unwalked
 *  (past the fan-out bound, or too common to walk) while the rest was walked, `depth` where its last level was left
 *  unexpanded; where several met it, the first of these. `removed` is what the call is told went of the chains' events,
 *  or of what said that one authorizes another. */
// canon:fhgtbq — The chain of authority is read with the level searched, and never answers "unauthorized"
// canon:bh5774 — A payment's chain of authority is read through the events that authorize it, each hop cited and graded
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export type AuthorityChain = {
  readonly fact: MoneyFactId;
  readonly chains: readonly {
    readonly event: EventId;
    readonly hops: readonly AuthorityHop[];
    readonly held: boolean;
    readonly cut: "depth" | "fanout" | "hub" | "nodes" | null;
  }[];
  readonly level: SearchLevel;
  readonly removed: readonly RemovedNote[];
};

/** Takes a fact, and answers its chain of authority: the `authorizes` relations that `substrate/time` holds, walked by
 *  traverse's `walk` within its bounds from each event the fact concerns, and only up, to what authorized it. */
// canon:fhgtbq — The chain of authority is read with the level searched, and never answers "unauthorized"
export const authorityChain: Op<{ readonly fact: string }, AuthorityChain, ArgumentsMalformed | FactUnknown, "look"> =
  authorityChainImpl;

// ---- amount checks ----

/** What every check and detector answers through: "Noticed", the machine's, as a hypothesis, with its derivation and
 *  denominator, and the facts it read; never a fact, a finding about a person, or a verdict. `version` is the version
 *  of the detector whose run raised it, so that what was decided on one version's result is not taken for another's.
 *  `found` is when a run first raised it as it stands, and stays while each run since raises the same: a result over
 *  other facts, one that answers otherwise over the same facts, and one that comes back after a run that did not raise
 *  it are each found anew. Both are `null` for an amount check, which has no versions and is worked out at each read. */
// canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
// canon:183v1s — Committed against paid states what was found and at what level, and concludes nothing
// canon:yfa4h2 — Nothing a check produces is a fact, a finding about a person or a score standing for a judgment
// canon:sj6f3n — Everything "Noticed" carries the mark "Hint · machine work", and is called a hint, never a signal
// canon:jtskk7 — "Improper" is never a stored state
export type Noticed = {
  readonly check: string;
  readonly version: number | null;
  readonly subject: Id<string>;
  readonly derivation: string;
  readonly denominator: string;
  readonly facts: readonly MoneyFactId[];
  readonly level: SearchLevel;
  readonly found: Instant | null;
};

/** A threshold or share a check reads: its value and its citation, a held norm's passage or the member's own word; or
 *  `null` where the call may not see the document cited. Once that document is deleted the value is `null`, and the
 *  cites `sourceGone` to a call that could see it: it states nothing then, nor does an earlier one in its place, and
 *  what reads it is undetermined, `no_threshold_stated`, until a member states it again from another source; and what a
 *  detector had noticed by it is shown no more. Of a passage read in a file of the document that has given way since to
 *  a copy without a passage (`readBefore` of `kernel/passages`), both are `null` from then on, to everybody, with the
 *  same effect, until a member states it again, from the copy too. `removed` tells whoever may see that document, till
 *  then, that a passage of it was removed with what was stated, and the day (`removedNotes` of `kernel/passages`); it is
 *  empty for anybody else, and wherever nothing went. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export type CheckParameter = {
  readonly check: string;
  readonly name: string;
  readonly value: AsJson<Figure> | null;
  readonly cites:
    | { readonly passage: HeldPassage }
    | { readonly memberWord: string }
    | { readonly sourceGone: true }
    | null;
  readonly contract: EntityId | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly removed: readonly RemovedNote[];
};

/** The amount checks, a closed list: committed against paid, a signed amount against its award, and change orders
 *  against a stated share of the award (one contract); and a signed amount against the award and amendments past a
 *  stated share (one instance of a declared flow). Checks with no amount stay with declared flows. */
// canon:gdeste — An amount check compares held facts on one contract or one declared flow
// canon:dxpbgh — Checks that involve no amount stay with declared flows
// canon:3n6xha — Amount check
export type AmountCheckName =
  | "committed_against_paid"
  | "signed_against_award"
  | "change_orders_against_award"
  | "flow_signed_against_award"
  | "flow_amendments_against_award";

/** Why an amount check is undetermined: no share is stated for it; no fact is held of a side it compares, or each that is
 *  held is left out, since the amount that it adjusts doesn't count (`nothing_counts`); the walk
 *  to the events its facts concern was cut by a hub or a bound; a fact's period is undetermined, or a side's facts are
 *  not summed, by the axis they differ in, or since their own periods overlap; a side waits for a member to say whether
 *  facts are one payment or two, or to choose among the states of a figure; the period asked for can't be placed, or
 *  holds no fact of a side; or the two amounts can't be set one against the other, their readings overlapping, one
 *  approximate, their currencies unlike, or one not a figure that can be read. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type AmountCheckUndetermined =
  | "no_threshold_stated"
  | "no_paid_held"
  | "no_committed_held"
  | "no_signed_held"
  | "no_award_held"
  | "no_change_order_held"
  | "nothing_counts"
  | "concerning_events_cut"
  | "period_undetermined"
  | "sum_mixed_kind"
  | "sum_mixed_stage"
  | "sum_mixed_basis"
  | "sum_mixed_currency"
  | "sum_mixed_period"
  | "sum_periods_overlap"
  | "one_or_two_unsaid"
  | "states_to_choose"
  | "period_asked_unread"
  | "nothing_in_period"
  | "readings_overlap"
  | "approximate_unsettled"
  | "unit_mismatch"
  | "figure_invalid";

/** The two sums that a check set side by side: its first side's, and what that was measured against, being the stated share
 *  of the other side's where the check is measured by one; and how the first stands to it. */
// canon:183v1s — Committed against paid states what was found and at what level, and concludes nothing
export type SumsCompared = {
  readonly first: AsJson<Figure>;
  readonly against: AsJson<Figure>;
  readonly relation: "lower" | "higher";
};

/** An amount check's answer, with what was chosen for its sums, the facts that these counted, each side's that was
 *  summed, and those they left out: noticed, nothing noticed, or undetermined with why (no threshold stated among
 *  them), all that its sums wait for, and, where a side's facts could be added over a longer period, the shortest that
 *  holds both sides' facts whole, or where none does, the shortest that serves every such side. `shareSourceGone` is
 *  there only where the share it is measured against reads `sourceGone` (`CheckParameter`), beside `no_threshold_stated`;
 *  and `shareRemoved` is what that share's `removed` tells, empty where the check reads no share. `removed` is told of
 *  the facts of both sides as `Summable` tells it, and of any that went since it was read in the letter, or was found by
 *  an event that did, and so counts on neither side; no detector's result has it, since that is kept.
 *
 *  `untied` is of `committed_against_paid` alone, and there only where there are any: the facts committed on the contract
 *  that the call may see and that go with no award of it, nor with a change to one, that the call may see either, but for
 *  those that state the figure of a fact which either side reads. They are in neither sum, whatever the check answers,
 *  and are never added up here: two of them may state one figure. One that the call may not see is left out of them and
 *  nothing tells of it; and there are none where the walk to the events was cut, since it can't be told then which go
 *  with one. */
// canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:tnxf4b — The removal of cited material is never silent
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export type AmountCheck = {
  readonly check: AmountCheckName;
  readonly chosen: SumChosen;
  readonly counted: readonly MoneyFactId[];
  readonly leftOut: readonly LeftOut[];
  readonly shareSourceGone?: true;
  readonly shareRemoved: readonly RemovedNote[];
  readonly removed: readonly RemovedNote[];
  readonly untied?: readonly MoneyFactId[];
} & (
  | { readonly noticed: Noticed; readonly compared: SumsCompared }
  | { readonly noticed: null }
  | {
      readonly undetermined: AmountCheckUndetermined;
      readonly waitsOn: readonly WaitsOn[];
      readonly suggested: Suggested | null;
    }
);

/** The parameter is not one the check reads. */
export type ParameterUnknown = "parameter_unknown";

/** Takes a check, a parameter's name and value, its citation, and the contract it is stated for (or `null` for every
 *  contract), and states it, as the caller's act; the latest governs. It records what the source cited says. It carries
 *  no rung, on the ground of an observation. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export const stateCheckParameter: Op<
  {
    readonly check: string;
    readonly name: string;
    readonly value: string;
    readonly cites: CitesAsked;
    readonly contract: string | null;
  },
  CheckParameter,
  | ArgumentsMalformed
  | NotAMember
  | TextMalformed
  | VocabularyUnknown
  | ParameterUnknown
  | FigureMalformed
  | CitationRefused
  | NotAContract
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = stateCheckParameterImpl;

/** Takes a contract and what was chosen for the sums (`null` for nothing), and answers its amount checks, derived on
 *  every read and never stored. A check that read a fact the call's sight may not see is withheld from the answer and
 *  not counted. */
// canon:gdeste — An amount check compares held facts on one contract or one declared flow
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const contractChecks: Op<
  { readonly contract: string; readonly chosen: SumChosenAsked | null },
  readonly AmountCheck[],
  ArgumentsMalformed | NotAContract | VocabularyUnknown | PeriodMalformed | ChoiceUnknown,
  "look"
> = contractChecksImpl;

/** No instance of that flow is held for the entity. */
export type InstanceUnknown = "instance_unknown";

/** Takes a declared flow's key, the entity of its instance and what was chosen for the sums (`null` for nothing), and
 *  answers its amount checks, read over the instance `substrate/calendar` derives, never stored. A check that read a
 *  fact or an event the call's sight may not see is withheld from the answer and not counted. */
// canon:gdeste — An amount check compares held facts on one contract or one declared flow
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const flowChecks: Op<
  { readonly progression: string; readonly entity: string; readonly chosen: SumChosenAsked | null },
  readonly AmountCheck[],
  ArgumentsMalformed | InstanceUnknown | VocabularyUnknown | PeriodMalformed | ChoiceUnknown,
  "look"
> = flowChecksImpl;

// ---- detectors ----

/** A detector's id: lower-case words joined by hyphens, as its definer names it. */
export type DetectorId = Branded<string, "DetectorId">;

/** What a detector runs over: the facts of the kinds and phases named, the contracts or sets named, or every fact. Its
 *  subject is a fact, a set, a contract or a pattern over facts, never a person. */
// canon:qqdv3m — A detector's subject is never a person, and no result says "violation", "breach", "conflict" or "suspicious"
export type Population = {
  readonly subject: "fact" | "set" | "contract" | "pattern";
  readonly kinds: readonly MoneyKind[] | null;
  readonly phases: readonly Phase[] | null;
};

/** A detector's version: its id and version, label, population, condition (a recipe in `found/calc`'s closed
 *  grammar), cited parameters, denominator and derivation; who defined it and when; whether the machine ships it; and
 *  its gate, the false-alarm rate recorded on a named gold set, or `null` while unmeasured. */
// canon:0w6bmd — Detector
// canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
// canon:wt8fms — No detector is shown before its false-alarm rate is measured
// canon:76c1rv — The detectors named over contracts
export type Detector = {
  readonly id: DetectorId;
  readonly version: number;
  readonly label: string;
  readonly population: Population;
  readonly condition: AsJson<Recipe>;
  readonly parameters: readonly CheckParameter[];
  readonly denominator: string;
  readonly derivation: string;
  readonly shipped: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly gate: { readonly goldSet: string; readonly falseAlarmRate: number; readonly by: Actor } | null;
};

/** No detector has that id, or that version. */
export type DetectorUnknown = "detector_unknown";

/** The condition is not a recipe in the closed grammar; the detail carries `found/calc`'s faults. */
export type RecipeMalformed = "recipe_malformed";

/** The population names a person, or a kind or phase not of its list. */
export type PopulationRefused = "population_refused";

/** The caller has not joined the project, or does not hold contribute. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export type NotAContributor = "not_a_contributor";

/** The position reader is not registered yet, so no one can be shown to have joined. */
export type PositionsUnreadable = "positions_unreadable";

/** The caller does not administer. */
export type NotAnAdministrator = "not_an_administrator";

/** The rate is not a share from 0 to 1, or the gold set is not named. */
export type GateMalformed = "gate_malformed";

/** Takes a detector's id (or `null` for a new one), a label, a population, a condition, its parameters, a denominator
 *  and a derivation, and defines it, or its next version, as the caller's act. A member may add a detector. */
// canon:wj61f9 — Detectors run on their own in every project; a member taking part may switch one off
// canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
export const defineDetector: Op<
  {
    readonly detector: string | null;
    readonly label: string;
    readonly population: PopulationAsked;
    readonly condition: ConditionAsked;
    readonly parameters: readonly ParameterAsked[];
    readonly denominator: string;
    readonly derivation: string;
  },
  { readonly detector: DetectorId; readonly version: number },
  | ArgumentsMalformed
  | NotAMember
  | TextMalformed
  | DetectorUnknown
  | PopulationRefused
  | RecipeMalformed
  | CitationRefused
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = defineDetectorImpl;

/** Takes a detector, a project and on or off, and switches the detector for that project, as the caller's act, kept as
 *  a row keyed by the project; the latest act governs, and with no act a detector is on. Admitted to a joined
 *  participant holding contribute, by the caller's own position in the project and never by their sight of it. Rung:
 *  reversible, by switching it again. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
// canon:wj61f9 — Detectors run on their own in every project; a member taking part may switch one off
export const switchDetector: Op<
  { readonly detector: string; readonly project: string; readonly on: boolean },
  { readonly detector: DetectorId; readonly project: Id<string>; readonly on: boolean },
  ArgumentsMalformed | DetectorUnknown | NotAContributor | PositionsUnreadable,
  "authored"
> = switchDetectorImpl;

/** Takes a detector's version, a named gold set and the false-alarm rate measured on it, and records the version's
 *  gate, as an administrator's act; a later measurement governs, the earlier kept. It carries no rung, on the ground of
 *  an observation. */
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
export const recordDetectorGate: Op<
  { readonly detector: string; readonly version: number; readonly goldSet: string; readonly falseAlarmRate: number },
  { readonly detector: DetectorId; readonly version: number },
  ArgumentsMalformed | NotAnAdministrator | DetectorUnknown | GateMalformed,
  "authored"
> = recordDetectorGateImpl;

/** Takes nothing, and answers every detector's current version. */
export const detectors: Op<Record<never, never>, readonly Detector[], never, "look"> = detectorsImpl;

/** Takes a project, a position and a limit (at most 500), and answers a page of what detectors switched on for it
 *  noticed, with the number of their evaluations that were undetermined (refused by the summation rule, unsettled by
 *  `found/calc`, or resting on states of one figure that differ in amount, or on facts of which nobody has said whether
 *  they are one payment), counted apart: only from a version whose recorded false-alarm rate is at most 20%, only where
 *  the call may see all that the result read (rule: sight); every other result withheld and not counted. A position is
 *  the last result's key, so it tells nothing of those withheld; one naming a result not shown to the call, or no
 *  longer raised, is refused as one never made. A detector evaluates a subject's facts within one kind, phase or stage,
 *  basis, currency and period at a time, as a sum must. */
// canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const detectorResults: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  Page<Noticed> & { readonly undetermined: number },
  ArgumentsMalformed | PositionMalformed,
  "look"
> = detectorResultsImpl;

/** Takes the handle, the call's context, a project, one detector at one version, a position and a limit (at most 500),
 *  and answers a page of what that version noticed, exactly those that `detectorResults` answers the call for the
 *  project, the latest `found` first, and those found at one instant in one order that stays. The position tells
 *  nothing of those withheld; one naming a result not shown to the call, or no longer raised, is refused as one never
 *  made. Read by `slice/understanding`, for all that one finding gathers. */
// canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:m3nb22 — A count is a disclosure
export const detectorNoticedBy: (
  sums: MoneySums,
  ctx: CallContext,
  asked: {
    readonly project: Id<string>;
    readonly detector: DetectorId;
    readonly version: number;
    readonly after: string | null;
    readonly limit: number;
  },
) => Outcome<Page<Noticed>, ArgumentsMalformed | DetectorUnknown | PositionMalformed> = detectorNoticedByImpl;
