// The contract of `substrate/money`: the money dimension. It holds money facts, each one source's reading of one
// amount with its closed axes (kind, phase or stage, basis, currency, period), its standing, parties and funds, and a
// grade in two parts; never a total nor a truth the machine asserts. It holds members' trails, their attributions of
// payments to a contract, what they said of facts that may state one figure, and a fund's type.
//
// What comes of taking facts together for a question is `substrate/money-sums`', which reads the facts here: whether
// they may be added, two readings reconciled, the amount checks and the detectors. So this one answers no sum, nor which
// state of a figure counts. It reaches a person only as an entity, and what higher packages know (whether a line may be
// concerned, how a table was bound, whether an id names a hypothesis) only through the slots below. Its facts carry no
// project. Team-wide, in the meaning scope.
//
// Rule: when two facts are one figure. One payment read from two documents is held as two facts, and only a member says
// whether they state one figure, each a state of it, or two (`sayWhetherSame`). The machine never does, however alike
// they are, and of two that nobody spoke of it is undetermined. How two facts stand, and what moves them on:
// - Nobody has said: until a member's act.
// - Said to be one figure, or to be two: until a later act says otherwise. The latest governs, and every act is kept.
// - Each said to be one with a third: linked through it, one figure too, unless a later act says that the two are two,
//   or they aren't alike.
// - Linked so, and then said to be two, or no longer alike: what was said last holds first, so the third stays with the
//   one that the later act made it one with. Where one act had said all three to be one, nobody has said which it goes
//   with: it is linked to neither, until a member says. What that act said of its other facts among themselves still
//   holds.
// - One of them withdrawn: it is no state any more, and the figure stands by those that are left, linked as they were.
// - An act that names a fact out of the call's sight, as once its document is limited: for that call it was never made.
//   What the acts that it does see say holds, and nothing tells that there was another.
// - Said to be one, and no longer alike, as when a fiscal year is stated otherwise: the act links them no more, until
//   they are alike again.
//
// Rule: which facts are alike. Those that nothing they state tells apart as readings of one amount: not their kind,
// phase, stage, basis, currency, period, debt part or balance class; not an entity, fund, account or identifier of one
// space that both name as payer, or as payee; and not what they adjust, which is nothing, or one fact, or facts that
// are one figure. What a source leaves open tells nothing apart: a debt part, a class or a side that isn't stated, a
// side held only as written, a basis that is undetermined, and a period that isn't placed, unless its fiscal label
// can't name the other's. So a fact is never alike to an adjustment. All states of a figure are alike.
//
// Rule: what is kept inside the team. The words that a fact was read from are its source's own: its figure as printed
// (`asRead`), each side as written with the identifier given for it, what was bought, and the words that say how settled
// it is. Where they stand in a text kept inside the team (`registerKeptReader`), by the fact's passage or that of the
// fact beneath it, or, of a table's row, where the table's words are kept by any place it was declared from
// (`membersOnly` of `AdoptedBinding`), no read here gives them to a caller that is no member, signed in or away, nor the
// scheduler's own call, and no search finds a fact by them for one; `membersOnly` says so. What the fact states by them
// is the record's own, and told to whoever sees it: the amount by its digits, the axes, the period with its fiscal year,
// the entities named, and where it was read. Digits given as text in place of a print follow `~` where the source calls
// the figure approximate; that one is rounded in print is said by its `precision` in a `MoneyFact` alone. Which facts may
// state one payment is told to such a caller without them too: a side held only in words or an identifier kept from it
// counts as one that its source leaves open. And so is how surely a side is who it is said to be: where anything of the
// fact's document, or its words, are kept from the call, its grade is the strongest mention's that isn't kept, and
// undetermined where there is none, whether or not a kept one names the entity.
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team

import type { Figure, FigureStanding } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type {
  DimensionHold,
  EndGrades,
  FindField,
  Grade,
  RelationshipKindName,
  SearchLevel,
} from "@civicsmith/kernel-dimension";
import type {
  Branded,
  Id,
  IdKind,
  Instant,
  JsonValue,
  ObjectTypeName,
  Outcome,
  Sha256Hex,
} from "@civicsmith/kernel-grammar";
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
  ExpungedDocument,
  LimitAsked,
  RemovedNote,
  RestingReader,
  StandsOutside,
} from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type {
  ConsumerName,
  ConsumerNameMalformed,
  ConsumerNameTaken,
  RegistryClosed,
  SchedulerHold,
} from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  FreeWords,
  OpenProposal,
  OwnWordsRequired,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type { HeldPassage } from "@civicsmith/substrate-contracts";
import type {
  AsJson,
  CitedPassage,
  DocumentUnknown,
  Entities,
  EntityId,
  JurisdictionReader,
  Page,
  PositionMalformed,
  Removed,
} from "@civicsmith/substrate-entities";
import type { EventId, Time, TimelineSource } from "@civicsmith/substrate-time";
import type { DepthOver, KindUnregistered, Traverse, Walked } from "@civicsmith/substrate-traverse";
import {
  acceptMoneyProposal as acceptMoneyProposalImpl,
  actInSet as actInSetImpl,
  attestFigure as attestFigureImpl,
  authorityChain as authorityChainImpl,
  BALANCE_FAMILIES as BALANCE_FAMILIESImpl,
  createSet as createSetImpl,
  factLabelsOf as factLabelsOfImpl,
  factsFromPassage as factsFromPassageImpl,
  factsRemoved as factsRemovedImpl,
  followFlow as followFlowImpl,
  fundTypeOf as fundTypeOfImpl,
  MONEY_FACT_ID as MONEY_FACT_IDImpl,
  MONEY_FACT_TYPE as MONEY_FACT_TYPEImpl,
  MONEY_FREE_WORDS as MONEY_FREE_WORDSImpl,
  MONEY_PACKAGE as MONEY_PACKAGEImpl,
  MONEY_SET_ID as MONEY_SET_IDImpl,
  MONEY_WORK_KINDS as MONEY_WORK_KINDSImpl,
  moneyOf as moneyOfImpl,
  openMoneyProposals as openMoneyProposalsImpl,
  proposeToMoney as proposeToMoneyImpl,
  readFact as readFactImpl,
  readSet as readSetImpl,
  recordFact as recordFactImpl,
  STAGE_FAMILIES as STAGE_FAMILIESImpl,
  sayWhetherSame as sayWhetherSameImpl,
  setAsideMoneyProposal as setAsideMoneyProposalImpl,
  setFundType as setFundTypeImpl,
  setsOf as setsOfImpl,
  stateStanding as stateStandingImpl,
  withdrawFact as withdrawFactImpl,
  writeFactsFromTable as writeFactsFromTableImpl,
} from "./src/declare.ts";
import {
  expungeTableFacts as expungeTableFactsImpl,
  moneyExpungedUnderHold as moneyExpungedUnderHoldImpl,
  registerMoneyExpunged as registerMoneyExpungedImpl,
} from "./src/expunged.ts";
import { factsChangedAfter as factsChangedAfterImpl } from "./src/feed.ts";
import { statesOf as statesOfImpl } from "./src/figures.ts";
import { MONEY_FIND_FIELDS as MONEY_FIND_FIELDSImpl, MONEY_LOOK_MAX as MONEY_LOOK_MAXImpl } from "./src/find.ts";
import {
  documentUnder as documentUnderImpl,
  factOf as factOfImpl,
  factsListed as factsListedImpl,
  factsOfParty as factsOfPartyImpl,
  flowKind as flowKindImpl,
  moneyLane as moneyLaneImpl,
  registerBindingResolver as registerBindingResolverImpl,
  registerHypothesisTest as registerHypothesisTestImpl,
  registerKeptReader as registerKeptReaderImpl,
  registerLineReader as registerLineReaderImpl,
} from "./src/handle.ts";
import { MONEY_READINGS as MONEY_READINGSImpl } from "./src/readings.ts";
import {
  factsConcerning as factsConcerningImpl,
  factsOutside as factsOutsideImpl,
  factsResting as factsRestingImpl,
} from "./src/resting.ts";
import { standingsPlaced as standingsPlacedImpl } from "./src/standing.ts";
import { startMoney as startMoneyImpl } from "./src/start.ts";
import {
  factsAttributed as factsAttributedImpl,
  factsWent as factsWentImpl,
  hypothesisNamed as hypothesisNamedImpl,
  moneyMoved as moneyMovedImpl,
  setsIncluding as setsIncludingImpl,
  standingFactsOn as standingFactsOnImpl,
} from "./src/together.ts";

// ---- ids ----

/** A money fact's id kind: prefix `MNY`, opaque, the old record's form, so every id already written stays valid and an
 *  id tells its reader nothing of how many facts were minted before it, on documents they may not see. */
// canon:a7ncz0 — The id grammar
// canon:m6svhy — A money fact follows its source's visibility
export const MONEY_FACT_ID: IdKind<"MNY"> = MONEY_FACT_IDImpl;

/** A money fact's id. */
export type MoneyFactId = Id<"MNY">;

/** A money set's id kind (a trail or an attribution): prefix `MSR`, sequential, the old record's form. A set is a record
 *  of the team, answered to every caller, only its focus and the acts on facts they may not see withheld, so a counter
 *  tells nothing hidden. */
// canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
export const MONEY_SET_ID: IdKind<"MSR"> = MONEY_SET_IDImpl;

/** A money set's id. */
export type MoneySetId = Id<"MSR">;

// ---- binding ----

/** What money declares to the store and to ops: its name, the meaning scope, its tables, its two id kinds and its
 *  dependencies. */
// canon:crd775 — Money facts carry no project
export const MONEY_PACKAGE: PackageDeclaration<MeaningScope> = MONEY_PACKAGEImpl;

/** What money's rows name, for an export, stated for each table: no history, file or text. The composition root
 *  registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const MONEY_READINGS: OwnerReadings = MONEY_READINGSImpl;

/** Money's handle: given by the composition root to the packages that depend on money, and used to fill the slots. */
export type Money = Branded<object, "Money">;

/** The fiscal year a team itself states, kept by `kernel/instance` beside its time zone: the first day (`MM-DD`) and
 *  whether a year is named by its start or its end; or `null` while the team states none. It places only a fiscal
 *  label that names no body (`AccountingPeriod`). Given by the composition root; read afresh at every call. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
export type TeamFiscalYearReader = () => { readonly start: string; readonly namedBy: "start" | "end" } | null;

/** Whether the caller holds the contribute capability: given by the composition root, from `kernel/authority`, to the
 *  packages above that own a project's switch, as `substrate/money-sums`. Money itself never asks. Whether they have
 *  joined a project is `PositionReader`'s to answer. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
export type ContributeReader = (ctx: CallContext) => boolean;

/** What money is given at startup. `authorityChain` and `followFlow` walk through `traverse`. */
export type MoneyStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly traverse: Traverse;
  readonly jurisdiction: JurisdictionReader;
  readonly fiscalYear: TeamFiscalYearReader;
  readonly clock: Clock;
};

/** A registration with a kernel package was refused; the detail names the package (`kernel`) and carries its code
 *  (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Money's two kinds of work, each received by `proposeToMoney`: a proposed fact (`money_fact_proposal`) and a proposed
 *  trail inclusion (`money_inclusion_proposal`). The composition root binds them to `kernel/work`'s
 *  `bindWorkPackage` with money's name, giving the hold `MoneyStart.work`. */
export const MONEY_WORK_KINDS: readonly [WorkKind<JsonValue, MoneyProposal>, WorkKind<JsonValue, MoneyProposal>] =
  MONEY_WORK_KINDSImpl;

/** Takes what money is given; registers its facts as a row kind with `kernel/record` (so a fact's id resolves as a
 *  citation's target), the flow kind (`money_flow`, payer to payee, graded, hub bound 1,000, each flow holding over its
 *  fact's accounting period; at a moment after it the flow is answered with its start alone, undetermined, and at one
 *  before it not at all; and never one from a withdrawn fact or one the call's sight may not see) and its read with
 *  `kernel/dimension`, with what money answers to a search; provides every op below; and returns the handle, or
 *  refuses. Called once, at startup. */
// canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
export const startMoney: (
  start: MoneyStart,
) => Outcome<
  Money,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startMoneyImpl;

/** Takes the handle and money's scheduler hold, and registers the consumer `money-expunged` (`whenExpunged`). A fact
 *  that follows an expunged document's sight stays, seen by nobody, without its figure, period, parties and words, and
 *  what else cites it without the passage; and so, where a document stays while its file gives way to a copy
 *  (`replaceOriginal` of `kernel/record`), does what was read up to then. What is read in the copy is held anew. From
 *  either moment no read here answers or counts any of it, though a hold may keep it a while. */
// canon:2fvj3r — Expunging
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const registerMoneyExpunged: (
  money: Money,
  scheduler: SchedulerHold,
) => Outcome<ConsumerName, ConsumerNameMalformed | ConsumerNameTaken | RegistryClosed> = registerMoneyExpungedImpl;

/** Takes the handle, the caller's open transaction, a table and a binding, and lets go of the facts written through it:
 *  with `null`, as the table's document is marked, it moves `moneyMoved`; else it takes out what they say, leaving a
 *  tombstone: with a file (`FileWent`), of those written up to when it gave way, since a later one is of the copy. For
 *  `substrate/datasets`, which knows the document. */
// canon:2fvj3r — Expunging
export const expungeTableFacts: (
  money: Money,
  tx: Transaction,
  of: { readonly table: TableKey; readonly binding: BindingKey },
  expunged: ExpungedDocument | null,
) => void = expungeTableFactsImpl;

/** A position in the feed of what money expunged under a litigation hold: it only increases, and is no count. */
export type MoneyUnderHoldPosition = Branded<number, "MoneyUnderHoldPosition">;

/** What was expunged here under a hold (`DespiteHold` of `kernel/passages`): what was read out of a file that gave way,
 *  once for the file and once for each table's facts, `over` the document, which stays; and a proposal's words. */
export type MoneyExpungedDespiteHold = DespiteHold<MoneyUnderHoldPosition>;

/** Answers each, in order, for the package that keeps the holds, as `despiteHold` of `kernel/passages` does. Internal. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const moneyExpungedUnderHold: (
  money: Money,
  after: MoneyUnderHoldPosition | null,
  limit: number,
) => { readonly expunged: readonly MoneyExpungedDespiteHold[]; readonly next: MoneyUnderHoldPosition | null } =
  moneyExpungedUnderHoldImpl;

// ---- the slots money declares ----

/** A slot was filled after money served its first call, or filled twice; registration is closed. */
export type SlotClosed = "slot_closed";

/** Tells what of a document is kept from a call, as `keptFrom` of `intake/text` has it, which the composition root binds
 *  with its handle: `null` for a document none of whose words are, else a test of a place in it. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type KeptReader = (ctx: CallContext) => (document: string) => ((place: Extent) => boolean) | null;

/** Registers the reader of what is kept inside the team, once, at startup. Until then the words of every source are
 *  kept from everybody but a member, signed in or away, and the scheduler's own call (rule: what is kept inside the
 *  team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const registerKeptReader: (money: Money, kept: KeptReader) => Outcome<true, SlotClosed> = registerKeptReaderImpl;

/** Whether a line is held, standing, and seen by the call, as organisations judges. */
export type LineReader = (ctx: CallContext, line: Id<string>) => boolean;

/** Registers the line reader, once, at startup: the composition root gives `substrate/organisations`' (`lineReader`),
 *  which money imports not. A fact may concern a line only where the reader finds it, and that line is shown only where
 *  it finds it for the call; until it is registered, no fact may concern a line. */
// canon:7y270s — Money does not depend on the people records or on obligations
export const registerLineReader: (money: Money, reader: LineReader) => Outcome<true, SlotClosed> =
  registerLineReaderImpl;

/** The caller's position in a project, as participation and never as sight; `null` where the caller cannot see the
 *  project or the id names none. An administrator who sees a project they never joined is `uninvited`. Shaped as
 *  `kernel/authority`'s `PositionReader`, which money imports not. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export type PositionReader = (
  ctx: CallContext,
  project: Id<string>,
) => "uninvited" | "invited" | "joined" | "owner" | null;

/** A table's key as `substrate/datasets` holds it: the fingerprint of its canonical bytes, its only identity. */
export type TableKey = Sha256Hex;

/** A binding's key as `substrate/datasets` holds it: a digest, under a secret of the team's, of its table and the roles
 *  adopted together, its only identity. */
export type BindingKey = Sha256Hex;

/** A binding of a table's columns to money's fields that a member adopted: the binding's key, the table's key, the
 *  passage of the captured document the table was read from, the member who adopted it and when. Datasets' own record,
 *  held opaque here but for the passage: no new fact is written from a table whose document is not in use, and a search
 *  finds the table's facts by it, for a call that sees that document. Absent, a search by document misses those facts,
 *  and each says that its document's use is undetermined (`FactSource`). `standing` is how settled the table's source
 *  says its data is as a whole, as datasets holds it now and the call may see it; absent, nobody has said, the source
 *  says it row by row, or it went (`standingRemoved`, as `Removed` has it). It is read afresh, so a correction there
 *  holds here at once. `dated` is the date that a member said the table's source was made or given out on, which counts
 *  only where the document states none itself, and orders the states of a figure (`FigureState`), never without
 *  `passage`. `membersOnly` says that the table's words are kept from the call, by any place it was declared from,
 *  which need not be the passage (rule: what is kept inside the team); a binding with no passage has them kept so too,
 *  since nothing tells where they stand. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type AdoptedBinding = {
  readonly binding: BindingKey;
  readonly table: TableKey;
  readonly passage?: CitedPassage;
  readonly standing?: FactStanding;
  readonly standingRemoved?: readonly RemovedNote[];
  readonly dated?: AsJson<DateTime>;
  readonly membersOnly?: true;
  readonly adoptedBy: Actor;
  readonly at: Instant;
};

/** Datasets' read of how a table is bound: answers the binding of that key that a member adopted for the table, or
 *  `null` where the call may see none; or refuses with datasets' own code. The binding only proves that a member adopted
 *  it: a fact's source stays the table's row. */
export type BindingResolver = (
  ctx: CallContext,
  table: TableKey,
  binding: BindingKey,
) => Outcome<AdoptedBinding | null, ForeignCode>;

/** Registers the resolver, once, at startup: the composition root gives `substrate/datasets`'. Until then no fact whose
 *  source is a table's row is written or seen. */
// canon:9t1783 — A money fact's source is never a calculation
// canon:5zrebd — The machine may write a fact from a table a member bound, with identifiers at both ends
export const registerBindingResolver: (money: Money, resolver: BindingResolver) => Outcome<true, SlotClosed> =
  registerBindingResolverImpl;

/** Whether an id names a hypothesis, as the inquiry judges. */
export type HypothesisTest = (id: Id<string>) => boolean;

/** Registers the test, once, at startup: the composition root gives `slice/understanding`'s, which judges an id by its
 *  form alone and reads no row. No fact, check's parameter or detector names a hypothesis in any field; until the test
 *  is registered, none of them is written. */
// canon:zz9akh — No hypothesis appears in a money fact, or in a check or detector
export const registerHypothesisTest: (money: Money, test: HypothesisTest) => Outcome<true, SlotClosed> =
  registerHypothesisTestImpl;

// ---- what money offers the slots of lower packages ----

/** Takes the handle, and answers the source `substrate/time`'s `registerTimelineSource` is filled with, under the name
 *  `money`: the standing facts concerning the set's events and entities, each placed at the governing when of the first
 *  dated event it concerns (an amount's date is its event's, never its period), or nowhere while that event is put off
 *  and its new day not known, or once it is canceled, with its parties, in "what they did". */
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
export const moneyLane: (money: Money) => TimelineSource = moneyLaneImpl;

// ---- the axes of an amount ----

/** A money fact's kind, a closed list. */
// canon:v97h2v — The axes are separate, and each is a closed list
// canon:8m75rd — Kind, of an amount
export type MoneyKind =
  | "revenue"
  | "expenditure"
  | "transfer"
  | "allocation"
  | "payment"
  | "contribution"
  | "gift"
  | "income"
  | "behested"
  | "settlement"
  | "debt"
  | "balance"
  | "fee_charged"
  | "other";

/** Where in the cycle a figure stands, a closed list. */
// canon:he8t97 — Phase, of an amount
export type Phase = "proposed" | "adopted" | "adjusted" | "actual";

/** How far an actual figure has gone: the outlay family (encumbered, incurred, paid) or the receipt family (assessed,
 *  collected). */
// canon:dt0tv0 — Stage, of an actual amount
export type Stage = "encumbered" | "incurred" | "paid" | "assessed" | "collected";

/** Which family of stages each kind takes: revenue, fee charged and income the receipt family; expenditure, payment,
 *  transfer, allocation, settlement and debt the outlay family; contribution, gift, behested, balance and other
 *  either. */
// canon:16881y — Which kinds take which stage family
export const STAGE_FAMILIES: Readonly<Record<MoneyKind, readonly Stage[]>> = STAGE_FAMILIESImpl;

/** The basis of accounting a figure is stated on, a closed list. */
// canon:mkt4dr — Basis, of an amount
export type Basis = "budgetary" | "cash" | "modified_accrual" | "accrual" | "undetermined";

/** Why a fiscal label's year cannot be read, with each fiscal year that bears on it, cited by the profiles that give
 *  it (none for the team's own statement): `body_year_unstated`, the profiles give no year for the body the label
 *  names, by its name or by the level they put it at, as where they don't know it, or they disagree (every year they
 *  give is cited: a body's; as `*` the one for where nobody is named; as `*` with a `level` that of every body of the
 *  level; and each profile's own where they disagree); `year_unstated`, the label names no
 *  body, the team states no year and the profiles give none; `years_differ`, the label names no body, the team states
 *  no year and the years the profiles give differ (each cited); `label_outside_year`, a year is read now, but the label
 *  names no period in it (answered only on a later read: at recording, such a label is refused as `period_malformed`).
 */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
// canon:8ghvb1 — Undetermined is a first-class answer
export type FiscalYearUnread = {
  readonly why: "body_year_unstated" | "year_unstated" | "years_differ" | "label_outside_year";
  readonly years: readonly {
    readonly body: string;
    readonly level?: string;
    readonly start: string;
    readonly namedBy: string;
    readonly profiles: readonly string[];
  }[];
};

/** The accounting period a figure belongs to, with its precision and zone (a band for a span of days), and, where the
 *  source names a fiscal year, its label and the body whose fiscal year it is, or `null` where the label names no
 *  body. A label naming a body is placed by that body's fiscal year in the profiles, whatever the team states; one
 *  naming no body by the team's own statement, else by the fiscal year the team's profiles give where they agree.
 *  The label is kept as the source prints it, and names the year that the body calls so; or, by two years written one
 *  after the other (`2026/27`), the one that begins in the first and ends in the second; or, by one year, the one that
 *  the body names by that year alone. Around the years stands nothing, or what stands there in the body's own name for
 *  the year, or the whole is a form in which the place's papers write one. No other label names a year, and it is refused
 *  with the names that the years near it go by. In a table's cell, digits that may as well be a month (`2011/12`) name
 *  one only where the body calls it so.
 *  Where no year can be read, the fact is held, not refused, with `undetermined`
 *  saying why and citing each profile's year, and its `period` is `null`: its period is undetermined, never placed
 *  by a guess, until the member names the body, or the profile or the team states the year. Such a period is read
 *  afresh at every read, so the fact is placed from the read after the year is stated. Where a date-time is stated
 *  beside such a label, the period is that date-time, and `undetermined` says why the label was not checked against
 *  it. Never the date of the occurrence. */
// canon:cypkr2 — Period, of an amount
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
// canon:8ghvb1 — Undetermined is a first-class answer
export type AccountingPeriod =
  | {
      readonly period: AsJson<DateTime>;
      readonly fiscal: { readonly label: string; readonly body: EntityId | null } | null;
    }
  | {
      readonly period: AsJson<DateTime> | null;
      readonly fiscal: { readonly label: string; readonly body: EntityId | null };
      readonly undetermined: FiscalYearUnread;
    };

/** For a fact of kind debt, the part of debt service it states: principal or interest; `null` for any other kind or
 *  where the source does not say. A debt instrument's schedule sets the two apart. */
// canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
export type DebtPart = "principal" | "interest";

// ---- parties and funds ----

/** One side of a money fact, as the source states it: the entity, fund and account it names (each an entity, funds and
 *  accounts with scheme identifiers), the words the source wrote, and the identifier the source gives, with how the
 *  side resolved. A party held only as written joins nothing. A side the source does not state is not stated, never
 *  filled from another fact, an event's participants or an entity's role. */
// canon:xp2zmd — Parties, of a money fact
// canon:dnfzmn — Funds and accounts are entities with scheme identifiers; a party held only as written joins nothing
// canon:6cneqw — A party the source does not state reads "not stated in this source"
// canon:gt5tke — A vendor is matched by an identifier at both ends, or by a member's attribution at the lowest grade, never by name alone
export type Party =
  | {
      readonly stated: true;
      readonly entity: EntityId | null;
      readonly fund: EntityId | null;
      readonly account: EntityId | null;
      readonly asWritten: string | null;
      readonly identifier: { readonly space: string; readonly value: string } | null;
    }
  | { readonly stated: false };

/** A fund's type, a closed list, setting the family of classes its balance uses. */
// canon:44bnqh — A fund's type is held by the money dimension, set by a member's act
export type FundType = "governmental" | "proprietary" | "fiduciary";

/** A balance's class: governmental funds' fund-balance classes, and proprietary and fiduciary funds' components of net
 *  position. */
// canon:bg0ks5 — A fund's balance uses the classes of its fund type's family
export type BalanceClass =
  | "nonspendable"
  | "restricted"
  | "committed"
  | "assigned"
  | "unassigned"
  | "net_investment_in_capital_assets"
  | "unrestricted";

/** The classes each fund type's family allows. */
// canon:bg0ks5 — A fund's balance uses the classes of its fund type's family
export const BALANCE_FAMILIES: Readonly<Record<FundType, readonly BalanceClass[]>> = BALANCE_FAMILIESImpl;

// ---- a money fact ----

/** A fact's one source, which is the basis it carries: a passage of captured content, a row of a table derived from
 *  captured bytes under a binding a member adopted, or another money fact. Never a calculation. A table's row carries
 *  `use` only where the binding named no document when the fact was written, so whether it was in use could not be
 *  asked; a row given to an act may carry it, and it is then set aside. */
// canon:gcc1fk — Each money fact cites exactly one source
// canon:9t1783 — A money fact's source is never a calculation
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:8ghvb1 — Undetermined is a first-class answer
export type FactSource =
  | { readonly passage: HeldPassage }
  | {
      readonly tableRow: {
        readonly table: TableKey;
        readonly row: string;
        readonly binding: BindingKey;
        readonly use?: "undetermined";
      };
    }
  | { readonly fact: MoneyFactId };

/** How the figure was read: typed by a member, or read by a machine (a reader, a scan, a table's binding), which is
 *  marked and never raises a grade. */
// canon:m37s4m — A figure read from a scan or by a machine is marked so, and that never raises a grade
export type ReadingMethod = "typed" | "reader" | "ocr" | "table_binding";

/** A fact's grade in two parts, kept apart: the reading (the capture scale), and the parties (how each side resolved,
 *  with the weaker beside them; `null` where neither side names an entity). A caller from whom something of the fact's
 *  document is kept is told a side by the mentions that aren't (rule: what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
export type MoneyGrade = { readonly reading: Grade; readonly parties: EndGrades | null };

/** A second member's attestation of a typed figure. */
// canon:gf8az9 — Until reading figures from PDFs is measured and passed, a PDF figure enters as a member's typed transcription, and a second member's attestation raises its grade
export type FigureAttestation = { readonly by: Actor; readonly at: Instant };

/** How settled a fact's source says that its figure is: the standing, the source's own words, and the passage they
 *  stand in, in whichever document says it, as a covering letter may; `null` where they stand in the table's row that
 *  is the fact's source. Or undetermined, never `final`, with why: a member found that the source says nothing, or the
 *  row's cell for it is empty (`not_stated`); nobody has said (`not_read`); or the row's own column says something else
 *  than a standing's name, which stands in the row (`row_says_other`). That a figure is wrong is no standing.
 *
 *  What members said of the fact (`stateStanding`) holds first, the latest before the earlier; then what it was
 *  recorded with, or its row says; then what its table's binding says (`AdoptedBinding`). A call that may not see the
 *  document of a standing's passage is answered by the next that it may see, else `not_read`, and nothing tells that
 *  there was another.
 *
 *  The words and the passage are `null`, and `membersOnly` says so, where they are kept from the call (rule: what is kept
 *  inside the team), as words in the row are where the table was read from such a place. The standing is told all the
 *  same. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type FactStanding =
  | {
      readonly standing: Exclude<FigureStanding, "undetermined">;
      readonly words: string;
      readonly passage: HeldPassage | null;
    }
  | {
      readonly standing: Exclude<FigureStanding, "undetermined">;
      readonly words: null;
      readonly passage: null;
      readonly membersOnly: true;
    }
  | { readonly standing: "undetermined"; readonly why: "not_stated" | "not_read" | "row_says_other" };

/** One thing said of a fact's standing, without its words: its place, the higher holding before the lower; what it says;
 *  and the document its passage stands in, `null` where it names none. */
export type StandingPlaced = {
  readonly place: number;
  readonly standing: FigureStanding;
  readonly why: Extract<FactStanding, { readonly why: string }>["why"] | null;
  readonly document: Id<string> | null;
};

/** What a member said of a held fact's standing (`stateStanding`), who and when. */
export type StandingSaid = { readonly standing: FactStanding; readonly by: Actor; readonly at: Instant };

/** A withdrawal: who, when and why. */
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
export type Withdrawal = { readonly by: Actor; readonly at: Instant; readonly reason: string };

/** A money fact: its id; its figure, exact, signed, at its precision, with its currency and as the source printed it;
 *  its kind, phase, stage (for an actual) and the fact it adjusts, if it is a signed adjustment; its basis and period;
 *  how settled its source says the figure is, and what went of that (`standingRemoved`, as `Removed` has it) until
 *  somebody says something later; its debt part; its payer and payee; a balance's class; what it buys; what it concerns
 *  (events, entities, lines); its source and method; its grade; its attestations; the inquiry it was recorded while
 *  asking, shown only to who may see it (`null` otherwise); who recorded it and when; and its withdrawal, or `null`. It is
 *  never a total, nor marked as the team's own. `membersOnly` says that the words it was read from are left out, being
 *  kept from the call (rule: what is kept inside the team). */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:m6baa1 — Money fact
// canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
// canon:s1c80z — Every amount names its kind, phase or stage, basis, currency and period
// canon:qfmd7w — An amount is an exact decimal with a currency; no floating-point arithmetic on money
// canon:zmnmcn — Every amount keeps the figure as the source printed it
// canon:vhcgef — Every amount has an explicit sign
// canon:y0t5qf — Every amount states its precision: exact, rounded, approximate or a range
// canon:2wmmkp — Payer and payee live on the money fact, once, and are never roles on an event
// canon:ankyqb — What money buys: purchases and quantities, with unit costs as calculations
// canon:ztmym0 — A fact recorded while asking an inquiry keeps that inquiry beside it, shown only to who may see the inquiry
// canon:1cztmj — The team's money is never marked as the team's, and there is no separate ledger of it
export type MoneyFact = {
  readonly id: MoneyFactId;
  readonly figure: AsJson<Figure>;
  readonly kind: MoneyKind;
  readonly phase: Phase;
  readonly stage: Stage | null;
  readonly adjusts: MoneyFactId | null;
  readonly basis: Basis;
  readonly period: AccountingPeriod;
  readonly standing: FactStanding;
  readonly standingRemoved: readonly RemovedNote[];
  readonly debtPart: DebtPart | null;
  readonly payer: Party;
  readonly payee: Party;
  readonly balanceClass: BalanceClass | null;
  readonly buys: { readonly what: string; readonly quantity: AsJson<Figure> | null } | null;
  readonly concerns: readonly Id<string>[];
  readonly source: FactSource;
  readonly method: ReadingMethod;
  readonly grade: MoneyGrade;
  readonly attestations: readonly FigureAttestation[];
  readonly inquiry: Id<string> | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly withdrawn: Withdrawal | null;
  readonly membersOnly?: true;
};

/** A fact as read, with the signed adjustments of it answered beside it, never netted into it; the figure it states,
 *  with its other states; the facts that may state the same payment, of all that the call may see; and what members
 *  said of its standing since it was recorded, oldest first, as far as the call may see it. `removed` is of the fact it
 *  adjusts and of its adjustments. */
// canon:1atyyt — A fact's adjustments are answered beside it, never netted into it
// canon:5nm0qr — A figure's revision history is evidence
export type FactRead = {
  readonly fact: MoneyFact;
  readonly adjustments: readonly MoneyFact[];
  readonly states: StatesHeld;
  readonly mayBeOne: MayBeOne;
  readonly standings: readonly StandingSaid[];
} & Removed;

// ---- what an act or a read is given ----

/** A passage as an op is given it, unchecked: its document, and where in it, an extent of `found/passages`' grammar. The
 *  mark of a held passage (`HeldPassage`) may stand beside them, and is set aside. */
export type PassageAsked = {
  readonly document: string;
  readonly extent: CitedPassage["extent"];
  readonly within?: string;
  readonly level?: string;
  readonly why?: string;
};

/** An accounting period as an op is given it, unchecked: a date-time with its precision (`day`, `minute`, `second` or
 *  `edtf`) and IANA zone, a fiscal label as written with the body whose year it is (`null` where the label names none),
 *  or both; one left out or `null` is not stated, and at least one is. A period read from a fact is given back without
 *  its `undetermined`. */
// canon:cypkr2 — Period, of an amount
export type PeriodAsked = {
  readonly period?: { readonly value: string; readonly precision: string; readonly zone: string } | null;
  readonly fiscal?: { readonly label: string; readonly body: string | null } | null;
};

/** One side of a fact as an op is given it, unchecked: not stated by the source, or what the source states of it, at
 *  least one of an entity, a fund, an account, its words and an identifier; one left out or `null` is not stated. */
// canon:xp2zmd — Parties, of a money fact
export type PartyAsked =
  | { readonly stated: false }
  | {
      readonly stated: true;
      readonly entity?: string | null;
      readonly fund?: string | null;
      readonly account?: string | null;
      readonly asWritten?: string | null;
      readonly identifier?: { readonly space: string; readonly value: string } | null;
    };

/** What a fact buys as an op is given it, unchecked: what, and the quantity as the source prints it, a figure with no
 *  currency, or `null` where unstated. */
// canon:ankyqb — What money buys: purchases and quantities, with unit costs as calculations
export type BuysAsked = { readonly what: string; readonly quantity: string | null };

/** A fact's one source as an op is given it, unchecked: a passage, a row of a table under a binding, or another fact. A
 *  row read from a held fact may carry its `use`, which is set aside. */
// canon:gcc1fk — Each money fact cites exactly one source
export type SourceAsked =
  | { readonly passage: PassageAsked }
  | {
      readonly tableRow: {
        readonly table: string;
        readonly row: string;
        readonly binding: string;
        readonly use?: string;
      };
    }
  | { readonly fact: string };

/** A fact's standing as an op is given it, unchecked: `partial`, `preliminary`, `final` or `amended`, with the source's
 *  words and the passage they stand in; or `undetermined` alone, which says that whoever gives it looked, and that the
 *  source says nothing. Where an op takes `null` in its place, nobody has looked. Of the four, words that are missing
 *  or blank are `text_malformed`, and a missing passage is `arguments_malformed`, but for a fact whose source is a
 *  table's row, where it may be left out for words that stand in that row. Words or a passage beside `undetermined` are
 *  `arguments_malformed`. */
export type StandingAsked = {
  readonly standing: string;
  readonly words?: string;
  readonly passage?: PassageAsked;
};

// ---- codes ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";

/** A reason, a label, a standing's words or words as written are blank or past their limit; a member's reason, which is
 *  kept for good, begins with a web address; or a detector's label, denominator or derivation uses a word no result
 *  says. The detail names it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type TextMalformed = "text_malformed";

/** A party's words hold what reads as a telephone number or a street address (`found/jurisdictions`' `contactFinder`),
 *  and may be a person's: it is not taken into the record, the party is named without it, and the source keeps it. A
 *  standing's words are judged alike, and are quoted without that part. Words that name an organization by its
 *  address are taken, as are those of a party whose entity, fund or account is held and is neither a person nor a
 *  source. A street is told only by the words of the active profiles' language: where they name none, no street is
 *  looked for. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type ContactInText = "phone_in_text" | "street_address_in_text";

/** The figure is not one `found/calc` reads, or carries no currency; the detail carries its fault. */
export type FigureMalformed = "figure_malformed";

/** A kind, phase, stage, basis, standing, debt part, fund type, balance class, set purpose or way of choosing is not
 *  one of its list; the detail names the axis. */
export type VocabularyUnknown = "vocabulary_unknown";

/** A stage is given for a phase other than actual, or none for an actual, or a stage outside the kind's family. */
export type StageMismatch = "stage_mismatch";

/** The period is not a real date or band, its zone is unknown, or its fiscal label is malformed (it carries no
 *  four-digit year, or names no period in the fiscal year read for it, or names a span other than the date-time
 *  stated beside it); the detail says which. A label whose fiscal year cannot be read is not refused: it is held
 *  undetermined (`FiscalYearUnread`). */
export type PeriodMalformed = "period_malformed";

/** A balance class is given for a fact of another kind than balance, or outside the family of its fund's type, or for a
 *  fund whose type is not held. */
export type BalanceClassRefused = "balance_class_refused";

/** No source, or more than one, is named. */
export type SourceNotOne = "source_not_one";

/** A passage lies in no document the call's sight may see. */
export type PassageUnknown = "passage_unknown";

/** The passage lies in a document that is held and that the call may see, and that is not released for use, or that no
 *  passage can be cited from now, so nothing new is cited from it; the detail names the document (`items`) and says why
 *  (`heldFor`). It is asked again as the act writes, so a document put out of use while the act waited is refused too.
 *  A fact already held on it is still read. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export type DocumentNotInUse = "document_not_in_use";

/** The passage's extent lies outside its document, as the record's passage reader judges it; the detail names the
 *  document (`items`), and what the passage is outside, with the figure (`outside`). */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PassageOutside = "passage_outside_document";

/** The record has no passage reader yet, so no passage can be judged and none is cited. */
export type PassagesUnreadable = "passages_unreadable";

/** Why an act that cites a passage is refused for that passage. */
export type CitationRefused = PassageUnknown | DocumentNotInUse | PassageOutside | PassagesUnreadable;

/** A source fact, an adjusted fact or a named fact is not held, or the call's sight may not see it. */
export type FactUnknown = "fact_unknown";

/** No binding of that key is adopted for the table, or the row's payer or payee resolves through no identifier. */
export type BindingRefused = "binding_refused";

/** The binding resolver is not registered yet. */
export type BindingsUnreadable = "bindings_unreadable";

/** An entity, a fund or an account named is unknown, or of a kind the field does not take. */
export type EntityUnknown = "entity_unknown";

/** An event named is unknown, or the call's sight may not see it. */
export type EventUnknown = "event_unknown";

/** A line named is not one the line reader finds. */
export type LineUnknown = "line_unknown";

/** The line reader is not registered yet. */
export type LinesUnreadable = "lines_unreadable";

/** The fact names an obligation among what it concerns: the link lives on the obligation. */
// canon:zs4t9w — A money fact never concerns an obligation; the link lives on the obligation
export type ConcernsObligation = "concerns_obligation";

/** The act names a hypothesis; the detail names it. */
export type HypothesisCited = "hypothesis_cited";

/** The hypothesis test is not registered yet. */
export type HypothesesUnreadable = "hypotheses_unreadable";

/** The caller is not a member acting in their own session. */
export type NotAMember = "not_a_member";

/** The fact is already withdrawn. */
export type FactWithdrawn = "fact_withdrawn";

/** The member attesting is the one who typed the figure, or has already attested it; or the fact was not typed. */
export type AttestationRefused = "attestation_refused";

/** The inquiry named is unknown, or the recording member may not see it. */
// canon:ztmym0 — A fact recorded while asking an inquiry keeps that inquiry beside it, shown only to who may see the inquiry
export type InquiryUnseen = "inquiry_unseen";

// ---- acts on facts ----

/** Takes a fact's figure as printed, its axes, period, standing (`null` where nobody looked for it), debt part,
 *  parties, balance class, what it buys, what it concerns, its one source and how it was read, and the inquiry it is
 *  recorded while asking (or `null`), and records it as the caller's act. A period's fiscal label is placed as
 *  `AccountingPeriod` states: by the fiscal year of the body it names, whatever the team states, else by the team's own
 *  statement or its jurisdiction's; where no year can be read, the fact is held with its period undetermined, stating
 *  why. Its grade is earned from its source and method, never given. A member's typed figure from a PDF enters at once,
 *  at a single typing's grade. Written at one site, in money's own transaction, which keeps one home per fact, one
 *  source, an exact signed figure, no hypothesis and no obligation concerned: a fact is a row, which the record's gate
 *  does not judge. What the source rests on must be in use: the passage's document, the document a table was read from,
 *  or whichever of these a source fact rests on. A passage must lie inside its document; where the record cannot tell,
 *  the fact is recorded and its source says so (`HeldPassage`). Rung: reversible, by `withdrawFact`. */
// canon:j63jg6 — Who does what in money: the member, the system and the assistant
// canon:s1c80z — Every amount names its kind, phase or stage, basis, currency and period
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:gcc1fk — Each money fact cites exactly one source
// canon:3ztqd4 — Each fact has one owner, and the one-owner rule is a check at the record's gate
// canon:gf8az9 — Until reading figures from PDFs is measured and passed, a PDF figure enters as a member's typed transcription, and a second member's attestation raises its grade
// canon:ttn97y — Money a person gave or received is a money fact with that person as payer or payee
export const recordFact: Op<
  {
    readonly figure: string;
    readonly kind: string;
    readonly phase: string;
    readonly stage: string | null;
    readonly adjusts: string | null;
    readonly basis: string;
    readonly period: PeriodAsked;
    readonly standing: StandingAsked | null;
    readonly debtPart: string | null;
    readonly payer: PartyAsked;
    readonly payee: PartyAsked;
    readonly balanceClass: string | null;
    readonly buys: BuysAsked | null;
    readonly concerns: readonly string[];
    readonly source: SourceAsked;
    readonly method: string;
    readonly inquiry: string | null;
  },
  { readonly fact: MoneyFactId },
  | ArgumentsMalformed
  | NotAMember
  | TextMalformed
  | ContactInText
  | FigureMalformed
  | VocabularyUnknown
  | StageMismatch
  | PeriodMalformed
  | BalanceClassRefused
  | SourceNotOne
  | CitationRefused
  | FactUnknown
  | BindingRefused
  | BindingsUnreadable
  | EntityUnknown
  | EventUnknown
  | LineUnknown
  | LinesUnreadable
  | ConcernsObligation
  | InquiryUnseen
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = recordFactImpl;

/** Takes a fact and a reason, and withdraws it, as the caller's act: nothing is deleted; it stays, shown withdrawn with
 *  who, when and why, and is never counted. */
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
export const withdrawFact: Op<
  { readonly fact: string; readonly reason: string },
  { readonly fact: MoneyFactId; readonly withdrawn: Withdrawal },
  ArgumentsMalformed | NotAMember | TextMalformed | FactUnknown | FactWithdrawn,
  "authored"
> = withdrawFactImpl;

/** Takes a typed fact, and records the caller's attestation that the figure is as its source prints it, raising its
 *  grade as any attestation raises a typing. Only a member other than the one who typed it attests. It carries no rung,
 *  on the ground of an observation. */
// canon:gf8az9 — Until reading figures from PDFs is measured and passed, a PDF figure enters as a member's typed transcription, and a second member's attestation raises its grade
export const attestFigure: Op<
  { readonly fact: string },
  { readonly fact: MoneyFactId; readonly grade: MoneyGrade },
  ArgumentsMalformed | NotAMember | FactUnknown | FactWithdrawn | AttestationRefused,
  "authored"
> = attestFigureImpl;

/** Takes a fact and its standing, and records what its source says of it, as the caller's act: where nobody had read
 *  it, it was read wrongly, or its row says it in another word. The latest governs (`FactStanding`), and every one is
 *  kept; nothing else of the fact changes. It carries no rung, on the ground of an observation. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export const stateStanding: Op<
  { readonly fact: string; readonly standing: StandingAsked },
  { readonly fact: MoneyFactId; readonly standing: FactStanding },
  | ArgumentsMalformed
  | NotAMember
  | TextMalformed
  | ContactInText
  | VocabularyUnknown
  | CitationRefused
  | FactUnknown
  | FactWithdrawn
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = stateStandingImpl;

/** One row of a bound table, as `substrate/datasets` gives it, unchecked: the row's key (the decimal form of the row
 *  number its sheet gave it, as every `row` below is), and the fact's fields its adopted column roles give, each as the
 *  table holds it, a cell held undetermined left out, but for one of `standing`, which is given in the words read
 *  there, so that the table's standing never takes its place: `amount`, `currency`, `kind`, `phase`, `stage`, `basis`,
 *  `standing` and `period` (a day, an EDTF band, or a fiscal year's label), and `payer` and `payee` (each the
 *  identifier as written) with `payerSpace` and `payeeSpace` (the identifier space its column resolves through); and,
 *  where the binding names a side's fund, `payerFund` or `payeeFund` (the fund's identifier as written) with
 *  `payerFundSpace` or `payeeFundSpace`, resolved as a party is. A cell of `standing` that is a standing's name, but
 *  for case and spacing, is the row's standing, in those words; one that says anything else leaves it undetermined
 *  (`row_says_other`), an empty one too (`not_stated`), and refuses no row. With no such cell given, the fact has the
 *  table's (`AdoptedBinding`). */
export type BoundRow = { readonly row: string; readonly fields: Readonly<Record<string, string>> };

/** Why one row was not written: its payer or payee resolves through no identifier, or a field its column roles give
 *  is refused as `recordFact` refuses it, or the table's document went out of use as the rows were written. */
export type RowRefusal =
  | BindingRefused
  | DocumentNotInUse
  | FigureMalformed
  | TextMalformed
  | VocabularyUnknown
  | StageMismatch
  | PeriodMalformed
  | BalanceClassRefused
  | EntityUnknown
  | EventUnknown
  | HypothesisCited;

/** One row's outcome: the fact written, or the live fact already held for that row (a withdrawn one does not block
 *  it), or the row's refusal with its detail. */
// canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
export type RowWritten =
  | { readonly row: string; readonly written: MoneyFactId }
  | { readonly row: string; readonly alreadyWritten: MoneyFactId }
  | { readonly row: string; readonly refused: RowRefusal; readonly detail: string | null };

/** More rows than one call takes (500). */
export type RowsOver = "rows_over";

/** Takes a table, the binding a member adopted for it and its rows (at most 500), and writes a fact from each row whose
 *  payer and payee each resolve through an identifier, citing its row, attributed to the machine and marked so; a row
 *  already written is listed with its held fact. Called by `substrate/datasets` at a member's request alone: reading a
 *  financial document writes nothing by itself. It carries no rung, on the ground of machinery. */
// canon:5zrebd — The machine may write a fact from a table a member bound, with identifiers at both ends
// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
// canon:eme5kh — A check over unread rows is a calculation, and writes money facts only when a member asks
// canon:883tks — Money facts are written from a table only at a member's request, from adopted column roles, for rows whose payer and payee resolve
// canon:t9qem8 — Money facts written from a table are attributed to the machine, and no row is written twice
export const writeFactsFromTable: Op<
  { readonly table: string; readonly binding: string; readonly rows: readonly BoundRow[] },
  readonly RowWritten[],
  | ArgumentsMalformed
  | RowsOver
  | BindingRefused
  | BindingsUnreadable
  | DocumentNotInUse
  | HypothesisCited
  | HypothesesUnreadable,
  "authored"
> = writeFactsFromTableImpl;

// ---- reads of facts ----

/** Takes a fact, and answers it with its adjustments and the states of its figure beside it, as the call's sight
 *  allows: a fact follows its source's visibility, and one whose source is a fact follows that fact's. */
// canon:m6svhy — A money fact follows its source's visibility
// canon:1atyyt — A fact's adjustments are answered beside it, never netted into it
export const readFact: Op<{ readonly fact: string }, FactRead, ArgumentsMalformed | FactUnknown, "look"> = readFactImpl;

/** Facts that may state the same payment as a fact, by the rule at `StatesAnswered`, though nobody has said whether
 *  they do: the first 100, in id order, and whether there are more. */
export type MayBeOne = { readonly facts: readonly MoneyFactId[]; readonly more: boolean };

/** A fact in a list, with the other states of its figure that the call may see, on the page or not, the later first;
 *  and those of the facts asked for that may state the same payment. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type FactListed = MoneyFact & {
  readonly otherStates: readonly MoneyFactId[];
  readonly mayBeOne: MayBeOne;
};

/** Takes an entity (a party, a fund, or a thing the facts concern), an optional period, kinds and phases (each `null`
 *  for all), whether withdrawn facts are listed, a position and a limit (at most 500), and answers a page of the facts
 *  that the call may see, oldest period first, and in a period the states of one figure together, the latest by their
 *  sources' own dates leading and those out of order last (`FigureState`), each naming the others. A fact whose period
 *  is undetermined can't be shown to lie outside any, so it is listed under each, after the placed facts, and says so;
 *  but beside a state of its figure that is placed there, where there is one. It answers facts, never a total. The
 *  first page says what went of all of them (`Removed`). */
// canon:tnxf4b — The removal of cited material is never silent
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:swmen6 — A total is a calculation, never entered again as a money fact; a read answers facts, never a total
export const moneyOf: Op<
  {
    readonly entity: string;
    readonly period: PeriodAsked | null;
    readonly kinds: readonly string[] | null;
    readonly phases: readonly string[] | null;
    readonly withdrawn: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<FactListed> & Removed,
  ArgumentsMalformed | EntityUnknown | PeriodMalformed | VocabularyUnknown | PositionMalformed,
  "look"
> = moneyOfImpl;

/** Takes a document, and answers what the call is told went from the facts read in it. */
// canon:tnxf4b — The removal of cited material is never silent
export const factsRemoved: Op<{ readonly document: string }, Removed, ArgumentsMalformed | DocumentUnknown, "look"> =
  factsRemovedImpl;

/** Takes a passage, and answers the standing facts whose source is that passage or lies inside it, for the slice that
 *  reads documents. It is a read, so a document out of use is answered as any other. */
export const factsFromPassage: Op<
  { readonly passage: PassageAsked; readonly limit: number },
  { readonly facts: readonly MoneyFactId[]; readonly more: boolean },
  ArgumentsMalformed | PassageUnknown,
  "look"
> = factsFromPassageImpl;

/** One side of a fact as a short name says it: the entity it names, or else the fund or the account it names; the
 *  words the source wrote where it names none of them, or its identifier where the source wrote only that, `null` where
 *  these are kept from the call; or not stated. */
// canon:6cneqw — A party the source does not state reads "not stated in this source"
export type SideLabel =
  | { readonly stated: true; readonly entity: EntityId }
  | { readonly stated: true; readonly asWritten: string | null }
  | { readonly stated: false };

/** What a short name of a fact is made of, as data: its figure as the source printed it, its currency, its kind, phase
 *  and stage, how settled its source says it is, each side, its period, which says where it is undetermined, and
 *  whether the fact was withdrawn. The words are the interface's. Where what the source printed is kept from the call the
 *  figure is its digits, after `~` where it is approximate, and `membersOnly` says so. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
// canon:zmnmcn — Every amount keeps the figure as the source printed it
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
export type FactLabel = {
  readonly figure: string;
  readonly currency: string;
  readonly kind: MoneyKind;
  readonly phase: Phase;
  readonly stage: Stage | null;
  readonly standing: FigureStanding;
  readonly payer: SideLabel;
  readonly payee: SideLabel;
  readonly period: AccountingPeriod;
  readonly withdrawn: boolean;
  readonly membersOnly?: true;
};

/** Takes up to 500 ids of any kind, more being malformed, and answers for each, in the order given, what a short name of
 *  that fact is made of, or `null`, alike for one that is not held and one that the call may not see. */
// canon:m6svhy — A money fact follows its source's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const factLabelsOf: Op<
  { readonly ids: readonly string[] },
  readonly { readonly id: string; readonly label: FactLabel | null }[],
  ArgumentsMalformed,
  "look"
> = factLabelsOfImpl;

/** Takes the handle, the call's context and a fact's id from outside, and answers the fact, or refuses. A package that
 *  works something out by the fact that must be the same whoever asks, as a digest, asks for the words it was read from
 *  with `all`: they are then given though they are kept from the call, `membersOnly` still says so, and that package
 *  gives them to no caller. Its grade is told as to the call all the same. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const factOf: (
  money: Money,
  ctx: CallContext,
  id: unknown,
  words?: "all",
) => Outcome<MoneyFact, ArgumentsMalformed | FactUnknown> = factOfImpl;

/** Takes the handle, the call's context and a fact's id, and answers the document the fact rests on in the end: its
 *  passage's, that of the fact it rests on, or the one its table was read from; `null` where the table's binding names
 *  none, or the call may not see the fact. The one way to learn a table's document, which `FactSource` doesn't tell. */
// canon:m6svhy — A money fact follows its source's visibility
export const documentUnder: (money: Money, ctx: CallContext, id: Id<string>) => Id<string> | null = documentUnderImpl;

/** Takes the handle and a function that gives the scheduler's own context, and returns the reader by which is told what
 *  here rests on documents that are about to be limited to some projects, by no edge of the record. A fact goes with
 *  the document its source is in, so what counts is what is left behind: each trail or attribution a member put such a
 *  fact in or left it out of; each standing fact from elsewhere that adjusts such a fact, or concerns an event that
 *  goes with the documents; each fact from elsewhere of which a member said, together with such a fact, whether they
 *  are one figure, where that governs; each whose standing a passage of the documents states; what cites such a fact
 *  outside those projects; and a fund's type that a passage of the documents states, told by the fund. What governs a
 *  check or a detector by such a passage is told by `substrate/money-sums`' `parametersResting`. It answers `null`
 *  where one of these rests on a fact from a table whose binding names no document. The context, which sees the whole
 *  record, only asks what document each table was read from. The composition root gives the reader to
 *  `intake/withholding`'s `registerRestingReader`, and names this package among `WithholdingStart.resting`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:m6svhy — A money fact follows its source's visibility
export const factsResting: (money: Money, whole: () => CallContext) => RestingReader = factsRestingImpl;

/** Takes the handle, the call's context and a fact, and answers all that is said of its standing whose passage the call
 *  may see, that which holds first (`FactStanding`) and then the rest in order; none for a fact it may not see. For a
 *  package that tells a caller whether the standing they read moved: with the whole record's context it learns what
 *  each reads, by the documents they see, and tells nobody of the others. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const standingsPlaced: (money: Money, ctx: CallContext, fact: Id<string>) => readonly StandingPlaced[] =
  standingsPlacedImpl;

/** Takes the handle, that function and what is asked, and returns how a fact stands with whoever sees none of the
 *  projects named once the documents are limited to them: `apart` for one not held, `null` where the document of its
 *  table is not told. For the packages above, whose own records name facts. Internal: it applies no sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const factsOutside: (
  money: Money,
  whole: () => CallContext,
  asked: LimitAsked,
) => (fact: Id<string>) => StandsOutside | null = factsOutsideImpl;

/** Takes the handle and ids, and answers the standing facts that name any of them as what they concern, in id order.
 *  Internal: it applies no sight; what a call is told went of them is `factsWent`'s to answer. */
export const factsConcerning: (money: Money, targets: readonly Id<string>[]) => readonly MoneyFactId[] =
  factsConcerningImpl;

/** Takes the handle, the call's context and what an answer rests on, and answers what the call is told went of it
 *  (`Removed`), as on a payment's parties: of the standing facts `concerning` any of the ids, which the call sees; of
 *  the facts that count `together`, as one payment's, withdrawn ones too, and of the events that date those left, but
 *  nothing unless the call sees every one, or did till it went; or of the standing facts that name a `party`. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const factsWent: (
  money: Money,
  ctx: CallContext,
  of:
    | { readonly concerning: readonly Id<string>[] }
    | { readonly together: readonly Id<string>[] }
    | { readonly party: EntityId },
) => readonly RemovedNote[] = factsWentImpl;

/** A position in the feed of facts recorded and withdrawn. Positions only increase, and those given to what is done
 *  follow the clock, so that a team's copy put back goes on past every position read before. */
export type FactPosition = Branded<number, "FactPosition">;

/** What was done to a fact, which of the two, and when. */
export type FactChanged = {
  readonly position: FactPosition;
  readonly fact: MoneyFactId;
  readonly did: "recorded" | "withdrawn";
  readonly at: Instant;
};

/** Takes the handle, a position to read after (`null` for the start) and a limit, of which at most 500 count, and returns
 *  in order each fact recorded, in whatever way it entered, and each withdrawal, so one withdrawn is told twice; and
 *  `next`, the position to read after: the one given where nothing followed. Only a purge of the whole store removes a
 *  fact, so none is told as gone; that a document a fact rests on was expunged or limited is told by the record and by
 *  `intake/capture`, never here. Internal: it applies no sight. */
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
export const factsChangedAfter: (
  money: Money,
  after: FactPosition | null,
  limit: number,
) => { readonly changes: readonly FactChanged[]; readonly next: FactPosition | null } = factsChangedAfterImpl;

/** Takes the handle, the call's context, the id to read after (or `null` for the start) and a limit (1 to 1,000), and
 *  answers a page of the standing facts the call may see, in the order of their ids as text, whatever the call's class:
 *  for an export's rendering, which cites each by its id. One it may not see, or withdrawn, is passed over unsaid; one
 *  recorded behind the position while the listing goes on is not in it. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
export const factsListed: (
  money: Money,
  ctx: CallContext,
  after: string | null,
  limit: number,
) => Outcome<Page<MoneyFact>, ArgumentsMalformed | PositionMalformed> = factsListedImpl;

/** Takes the handle, the call's context, an entity, its side, an optional period, a limit and, for what follows a read
 *  cut at it, the fact to read after, and answers the standing facts naming the entity there, oldest period first, one
 *  whose period is undetermined listed under every period, last; and whether more were held. A period that is itself
 *  undetermined, and a fact that the read does not list, are refused as malformed. */
// canon:ttn97y — Money a person gave or received is a money fact with that person as payer or payee
export const factsOfParty: (
  money: Money,
  ctx: CallContext,
  entity: EntityId,
  side: "payer" | "payee" | "either",
  period: AccountingPeriod | null,
  limit: number,
  after?: MoneyFactId | null,
) => Outcome<{ readonly facts: readonly MoneyFact[]; readonly more: boolean }, ArgumentsMalformed | EntityUnknown> =
  factsOfPartyImpl;

/** Takes the handle, and answers the name `kernel/dimension` gave the flow kind. */
export const flowKind: (money: Money) => RelationshipKindName = flowKindImpl;

// ---- facts that state one figure ----

/** What a member said of two facts or more: that they are states of one figure (`same`), or each a figure of its own;
 *  with the reason, who and when. It holds for every two of them, as far as no later act says otherwise, and only for a
 *  call that may see them all (rule: when two facts are one figure). */
export type SameSaid = {
  readonly facts: readonly MoneyFactId[];
  readonly same: boolean;
  readonly reason: string;
  readonly by: Actor;
  readonly at: Instant;
};

/** The facts can't be states of one figure, since two of them, or of the facts that are one figure with any of them as
 *  the call sees it, aren't alike (rule: which facts are alike); the detail names the two (`items`) and each thing they
 *  differ in, as a fact `axis`: `kind`, `phase`, `stage`, `basis`, `currency`, `period`, `debt_part`, `balance_class`,
 *  `payer`, `payee` or `adjusts`. */
export type NotOneFigure = "not_one_figure";

/** Of every two of the facts, as the call sees them, what is asked governs already. */
export type SameStanding = "same_standing";

/** Takes 2 to 100 facts, whether they are states of one figure or each a figure of its own, and the reason, and records
 *  it as the caller's act for every two of them. The latest act governs, and every one is kept (rule: when two facts
 *  are one figure). To be said one, they must be alike, with all that is one figure with any of them; any facts may be
 *  said to be two. It says nothing of which is right, and none of the facts changes. Rung: reversible, by saying
 *  otherwise. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
export const sayWhetherSame: Op<
  { readonly facts: readonly string[]; readonly same: boolean; readonly reason: string },
  SameSaid,
  ArgumentsMalformed | NotAMember | TextMalformed | FactUnknown | FactWithdrawn | NotOneFigure | SameStanding,
  "authored"
> = sayWhetherSameImpl;

/** One state of a figure: the fact, its figure and its standing; and its order by the sources' own dates, as
 *  `substrate/time`'s `statedOrder` tells it of each two documents, never by when they were brought in. `laterThan`
 *  names every other state whose source is told to be earlier, whatever a third says; of two that don't name each other
 *  it can't be told. `place` sets them in one row, for `found/calc`'s `statesCounted`: every state of a higher place is
 *  later than every one of a lower, in as many places as that allows, so two of one place may still be told apart. One
 *  that is told neither earlier nor later than any other, as where its source states no date or its document isn't
 *  known, stands out of order, with `null`. `membersOnly` says that its figure is without the text it was read from, as
 *  the fact is (`MoneyFact`). */
export type FigureState = {
  readonly fact: MoneyFactId;
  readonly figure: AsJson<Figure>;
  readonly standing: FactStanding;
  readonly standingRemoved: readonly RemovedNote[];
  readonly place: number | null;
  readonly laterThan: readonly MoneyFactId[];
  readonly membersOnly?: true;
};

/** The figure that a fact states, as the call sees it (rule: when two facts are one figure): its standing states, the
 *  fact among them unless it is withdrawn, the later first and those out of order last; the facts that a member said
 *  state another figure, with the other states of theirs (`others`); and what members said of any of these, oldest
 *  first. It never says which state counts. `removed` is of what a member's act named together with a state here. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type StatesHeld = {
  readonly states: readonly FigureState[];
  readonly others: readonly MoneyFactId[];
  readonly said: readonly SameSaid[];
} & Removed;

/** What `statesOf` answers: for each fact asked, in the order given, the figure it states, or `null` where no such fact
 *  is held or the call may not see it; `unsaid`, the facts asked, but for withdrawn ones, that may state one payment
 *  though nobody has said so, in groups; and `unseen`, whether a fact asked, another state of its figure, or a fact
 *  that an act on any of these names, was left out because the call may not see it; one gone (`registerMoneyExpunged`)
 *  is as if never entered. `unseen` is for the package that asks, which tells it to no caller of an op.
 *
 *  Two facts may state one payment where every state of the one's figure is alike to every state of the other's (rule:
 *  which facts are alike), no act that holds says that they are two, and they come from two documents, with nothing
 *  else that both state to tell them apart: the words for a side that neither of them names, but for case, spacing and
 *  punctuation; and what they concern, as the call sees it, events, entities and lines each by themselves. So may two
 *  that an act said to be one and a later one leaves open, whatever tells them apart so and wherever they come from.
 *  Two from tables whose bindings name no document come from two, unless the table is one. For a call that a fact's
 *  words are kept from, none of them tells it apart from another (rule: what is kept inside the team). */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:m3nb22 — A count is a disclosure
export type StatesAnswered = {
  readonly held: readonly (StatesHeld | null)[];
  readonly unsaid: readonly (readonly MoneyFactId[])[];
  readonly unseen: boolean;
};

/** Takes the handle, the call's context and facts' ids, and answers the figure each states and which of them may be one
 *  payment, called without waiting. It is the one holder of whether two facts are one figure or two, and of the order
 *  of a figure's states; which of them counts is for whoever uses them to have chosen (`found/calc`'s `statesCounted`).
 *  A package that asks whether what it worked out still stands, which must be the same whoever asks, gives `all`:
 *  `unsaid` then goes by the words kept from the call too, and that package tells it to no caller. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:5hqfdw — Whether two figures count as one is judged only when they are used, at the resolution asked for
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const statesOf: (money: Money, ctx: CallContext, facts: readonly Id<string>[], words?: "all") => StatesAnswered =
  statesOfImpl;

// ---- for the package that takes facts together ----

/** Facts read for a question: the standing ones the call may see, in id order; whether any other was left out because it
 *  may not (`unseen`, as at `StatesAnswered`), by which the package that asks withholds what rests on every fact;
 *  `removed`, of the facts asked for; and `eventsRemoved`, what went of the events that date those given, once asked. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type FactsGiven = {
  readonly facts: readonly MoneyFact[];
  readonly unseen: boolean;
  readonly eventsRemoved: () => readonly RemovedNote[];
} & Removed;

/** Takes the handle, the call's context, and ids with a phase, a stage (each `null` for any) and a kind (any if absent),
 *  and answers the standing facts of these that concern any of the ids. */
export const standingFactsOn: (
  money: Money,
  ctx: CallContext,
  asked: {
    readonly concerning: readonly Id<string>[];
    readonly phase: Phase | null;
    readonly stage: Stage | null;
    readonly kind?: MoneyKind;
  },
) => FactsGiven = standingFactsOnImpl;

/** Takes the handle, the call's context and a contract, and answers the standing paid actual facts that members count
 *  toward it: those that the latest act on them in an attribution of it includes. */
// canon:0htwma — Each payment counted toward a contract, or left out, is a member's act with a reason, and the latest act on a fact governs
export const factsAttributed: (money: Money, ctx: CallContext, contract: EntityId) => FactsGiven = factsAttributedImpl;

/** Takes the handle, the call's context and facts' ids, and answers each set, in id order, whose latest acts include
 *  any of these, with those of them that it includes, as far as they stand and the call may see them. */
export const setsIncluding: (
  money: Money,
  ctx: CallContext,
  facts: readonly Id<string>[],
) => readonly { readonly set: MoneySetId; readonly facts: readonly MoneyFactId[] }[] = setsIncludingImpl;

/** Takes the handle and a function that gives the scheduler's own context, by which a body's names are read, and
 *  answers a text that is another once anything here has moved that a pattern over facts may turn on: a fact recorded,
 *  withdrawn or gone with an expunged document or a file, an act on a fact in a set, what was said of facts that may be
 *  one figure, or a fiscal year by which a held fact's period is placed. Two texts have no order. Read before a run and
 *  kept with it, it tells afterward whether another is due. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const moneyMoved: (money: Money, whole: () => CallContext) => string = moneyMovedImpl;

/** Takes the handle and what an act was given, and judges by the test registered here, so that it is registered once, that
 *  no text in it, at any depth, is a hypothesis's id; the detail of `hypothesis_cited` names it (`items`). */
// canon:zz9akh — No hypothesis appears in a money fact, or in a check or detector
export const hypothesisNamed: (
  money: Money,
  given: JsonValue,
) => Outcome<true, HypothesisCited | HypothesesUnreadable, OffendingItems> = hypothesisNamedImpl;

// ---- what money answers to a search ----

/** The record type a money fact is answered to a search as. */
export const MONEY_FACT_TYPE: ObjectTypeName = MONEY_FACT_TYPEImpl;

/** The most facts the caller may see that one look of a search, a count or "find in this" goes through; past it the
 *  answer says it is bounded. Facts the caller may not see are never counted towards it. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export const MONEY_LOOK_MAX: 2000 = MONEY_LOOK_MAXImpl;

/** The fields a search may ask of a money fact: its `amount`, signed and compared exactly, undetermined where a range
 *  or a figure not exact in print does not settle it; its `currency`, `kind`, `phase`, `stage`, `basis`, `standing`,
 *  `debt_part`, `balance_class` and `method`; the entities, funds and accounts of its `payer` and `payee`; the `event`s
 *  and `line`s it concerns, as far as the call sees them; the `grade` of its reading; and when it was `recorded`.
 *
 *  Only standing facts are answered, each as the call's sight allows, and never a set, a check or a detector's result.
 *  Their texts are the parties and what was bought, as written, the figure as printed and the fiscal label; of a fact read
 *  from a text kept from the call the label alone, and the part `members_only` shows it, with `~` before the digits of an
 *  approximate amount. The days
 *  asked are set against the accounting period, which is undetermined where the fact's is; an amount's date is its
 *  event's, and is not searched here. A fact resting on another, or on a table, is answered as resting on the passage
 *  beneath it, and a search by document finds it. "Find in this" names only the facts read at a passage themselves,
 *  never one resting on another or on a table, whose one source is not a passage. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:m6svhy — A money fact follows its source's visibility
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
// canon:8ghvb1 — Undetermined is a first-class answer
export const MONEY_FIND_FIELDS: readonly FindField[] = MONEY_FIND_FIELDSImpl;

// ---- flows, trails and attribution ----

/** A money set's purpose: a trail, one flow followed across years and labels; or an attribution, payments counted
 *  toward one contract where no identifier joins them. */
// canon:qtwnqn — Money trail
// canon:ra05bn — Attribution, of a payment to a contract
export type SetPurpose = "trail" | "attribution";

/** One member's act on a fact in a set: included or excluded, with the reason, who and when; the latest act on a fact
 *  governs. */
// canon:frem8t — A money trail is declared by a member, each inclusion and exclusion with a reason
// canon:0htwma — Each payment counted toward a contract, or left out, is a member's act with a reason, and the latest act on a fact governs
export type SetAct = {
  readonly fact: MoneyFactId;
  readonly act: "include" | "exclude";
  readonly reason: string;
  readonly by: Actor;
  readonly at: Instant;
};

/** A set as read at a moment: its id, purpose and label; what it concerns (for an attribution, its one contract); the
 *  project it names as its focus, shown only to who may see the project; who made it, when and why (`null` for one made
 *  before a reason was asked); the facts it includes, each of an attribution read "attributed by a member" with its
 *  reason; every act, oldest first; and the machine's proposed inclusions, labeled, not yet decided, each with the
 *  proposal `acceptMoneyProposal` takes up. `removed` is of the facts it has acts on. */
// canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
// canon:b93jzv — Where no identifier joins a payment to a contract, a member may attribute it, and the read says so
// canon:te25x3 — An attribution concerns exactly one contract
// canon:g27nkw — The machine may propose trail inclusions, labeled
export type MoneySet = {
  readonly id: MoneySetId;
  readonly purpose: SetPurpose;
  readonly label: string;
  readonly concerns: EntityId | null;
  readonly focus: Id<string> | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string | null;
  readonly included: readonly SetAct[];
  readonly acts: readonly SetAct[];
  readonly proposed: readonly {
    readonly proposal: WorkProposalId;
    readonly fact: MoneyFactId;
    readonly at: Instant;
  }[];
} & Removed;

/** No set has that id. */
export type SetUnknown = "set_unknown";

/** An attribution names no contract, or one that is not of kind `contract`. */
export type NotAContract = "not_a_contract";

/** The fact's latest act in the set is already the one asked. */
export type ActStanding = "act_standing";

/** Takes a purpose, a label, what it concerns (an attribution's one contract; `null` for a trail), a project as its
 *  focus (or `null`) and a reason, and creates the set, as the caller's act, the reason kept with it. Rung: reasoned. */
// canon:frem8t — A money trail is declared by a member, each inclusion and exclusion with a reason
// canon:te25x3 — An attribution concerns exactly one contract
export const createSet: Op<
  {
    readonly purpose: string;
    readonly label: string;
    readonly concerns: string | null;
    readonly focus: string | null;
    readonly reason: string;
  },
  { readonly set: MoneySetId },
  ArgumentsMalformed | NotAMember | TextMalformed | VocabularyUnknown | NotAContract | EntityUnknown,
  "authored"
> = createSetImpl;

/** Takes a set, a fact, whether it is included or excluded, and the reason, and records the act as the caller's. For
 *  an attribution, only a paid actual fact is counted. */
// canon:frem8t — A money trail is declared by a member, each inclusion and exclusion with a reason
// canon:0htwma — Each payment counted toward a contract, or left out, is a member's act with a reason, and the latest act on a fact governs
export const actInSet: Op<
  { readonly set: string; readonly fact: string; readonly act: string; readonly reason: string },
  SetAct,
  ArgumentsMalformed | TextMalformed | NotAMember | SetUnknown | FactUnknown | VocabularyUnknown | ActStanding,
  "authored"
> = actInSetImpl;

/** Takes a set and a moment (or `null` for now), and answers it as it stood then. */
export const readSet: Op<
  { readonly set: string; readonly at: string | null },
  MoneySet,
  ArgumentsMalformed | SetUnknown | PeriodMalformed,
  "look"
> = readSetImpl;

/** Takes what the sets concern or the project they focus on (never both; with neither, those that concern nothing and
 *  focus on no project), a purpose (or `null`), a position and a limit (at most 500), and answers a page of sets. */
// canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
export const setsOf: Op<
  {
    readonly concerns: string | null;
    readonly focus: string | null;
    readonly purpose: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  Page<MoneySet>,
  ArgumentsMalformed | EntityUnknown | VocabularyUnknown | PositionMalformed,
  "look"
> = setsOfImpl;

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

/** Takes the entity a flow is followed from, the entity it must reach (or `null` for every flow within the depth), a
 *  moment, and a depth (or `null` for traverse's default), and answers traverse's
 *  `walk` over the flow kind alone, as of then: the one exploration, preset, each hop a money fact cited and graded. A fact
 *  whose period lies before that moment is a hop of it, undetermined then; one whose period begins later is none; and a
 *  hop is of any stage or phase, so that following one never says that money was paid. The
 *  flow kind's only read is money's own, which refuses nothing, so a walk refused with a foreign code or as
 *  nonconforming is a defect and throws. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
// canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
export const followFlow: Op<
  { readonly from: string; readonly to: string | null; readonly at: string; readonly depth: number | null },
  Walked,
  ArgumentsMalformed | EntityUnknown | DepthOver | KindUnregistered,
  "look"
> = followFlowImpl;

// ---- funds ----

/** No type is held for the fund. */
export type FundTypeAbsent = "fund_type_absent";

/** Takes a fund (an entity of kind `fund`), a type and the passage that states it (or `null` for the member's own
 *  word), and sets the fund's type, as the caller's act; the latest governs, and each is kept. It carries no rung, on
 *  the ground of an observation. */
// canon:44bnqh — A fund's type is held by the money dimension, set by a member's act
export const setFundType: Op<
  { readonly fund: string; readonly type: string; readonly basis: PassageAsked | null },
  { readonly fund: EntityId; readonly type: FundType },
  ArgumentsMalformed | NotAMember | EntityUnknown | VocabularyUnknown | CitationRefused,
  "authored"
> = setFundTypeImpl;

/** A fund's type as read, with who set it and when, and on what basis: the passage that states it, the
 *  member's own word, or `null` where the passage lies in a document the call's sight may not see, or went (`removed`). */
// canon:44bnqh — A fund's type is held by the money dimension, set by a member's act
export type FundTypeRead = {
  readonly fund: EntityId;
  readonly type: FundType;
  readonly by: Actor;
  readonly at: Instant;
  readonly basis: { readonly passage: HeldPassage } | { readonly memberWord: true } | null;
} & Removed;

/** Takes a fund, and answers its type. */
export const fundTypeOf: Op<
  { readonly fund: string },
  FundTypeRead,
  ArgumentsMalformed | EntityUnknown | FundTypeAbsent,
  "look"
> = fundTypeOfImpl;

// ---- what the assistant proposes ----

/** What the assistant proposes in money, labeled as its own until a member keeps it: a fact read from a passage, or a
 *  fact's inclusion in a trail (never an attribution) with the reason proposed for it; the member who takes it up gives
 *  their own. Never a sweep over every budget book. A proposed figure is given as printed; a call from which that is
 *  kept is told its currency and digits, after `~` where approximate, or an empty text where it doesn't read, and
 *  `membersOnly`. */
// canon:frem8t — A money trail is declared by a member, each inclusion and exclusion with a reason
// canon:j63jg6 — Who does what in money: the member, the system and the assistant
// canon:g27nkw — The machine may propose trail inclusions, labeled
export type MoneyProposal =
  | {
      readonly fact: {
        readonly figure: string;
        readonly kind: MoneyKind;
        readonly phase: Phase;
        readonly stage: Stage | null;
        readonly basis: Basis;
        readonly period: AccountingPeriod;
        readonly standing: FactStanding;
        readonly passage: HeldPassage;
        readonly membersOnly?: true;
      };
    }
  | { readonly inclusion: { readonly set: MoneySetId; readonly fact: MoneyFactId; readonly reason: string } };

/** Where a machine's own words stand in what it proposes (`FreeWords` of `kernel/work`): a label of a fiscal year is the
 *  fact's own; an inclusion's reason, and the words of a standing, beside it. */
export const MONEY_FREE_WORDS: FreeWords = MONEY_FREE_WORDSImpl;

/** Holds a proposal from the work route apart under its own new id, labeled, until a member's act decides; the same
 *  sent twice is held twice. The assistant's is told only to a call that sees the project its run is over; it may give
 *  no reason and no words of a standing, and its figure, axes and period must read. An inclusion's reason that a member
 *  gives, here or in an edit, is `text_malformed` where it begins with a web address; the assistant's is taken. */
// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeToMoney: Op<
  Proposed<MoneyProposal>,
  { readonly proposal: WorkProposalId },
  ArgumentsMalformed | TextMalformed | ContactInText | CitationRefused | SetUnknown | FactUnknown,
  "propose"
> = proposeToMoneyImpl;

/** Takes a request (or `null` for every one), the proposal to read after and a limit (at most 200), and answers a page
 *  of those not yet decided, or with `aside` of those set aside, oldest first, each with who proposed it and whether it
 *  is machine work, its words by what its run had read (rule of `kernel/work`); one that names anything the call may
 *  not see is neither listed nor counted. By `about`, those alone of runs over ids named; by `of`, a trail's inclusions
 *  alone, never a fact, none for an id of no trail. An inclusion that a member decided since by their own act in the
 *  trail is not undecided. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const openMoneyProposals: Op<
  ProposalsAsked & { readonly of?: string | null },
  Page<OpenProposal<MoneyProposal>>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = openMoneyProposalsImpl;

/** No proposal of that id is held, it is taken up, or set aside where the act would set it aside, or it names something
 *  the caller may not see. */
export type ProposalUnknown = "proposal_unknown";

/** Takes the acceptance of a proposal, set aside or not, and performs what it proposes as the member's own act: a fact
 *  through `recordFact`, with no parties, since a proposed fact states none; an inclusion through `actInSet`; each
 *  refusing as that act does, after `kernel/work`'s `judgeUptake`. The member's own reason is kept with the uptake, and
 *  as the inclusion's. Rung: reasoned, the heaviest of its acts. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
export const acceptMoneyProposal: Op<
  Acceptance<MoneyProposal> & { readonly reason: string },
  { readonly made: MoneyFactId | null },
  | ArgumentsMalformed
  | NotAMember
  | ProposalUnknown
  | OwnWordsRequired
  | TextMalformed
  | ContactInText
  | FigureMalformed
  | VocabularyUnknown
  | StageMismatch
  | PeriodMalformed
  | CitationRefused
  | FactUnknown
  | EntityUnknown
  | HypothesisCited
  | HypothesesUnreadable
  | SetUnknown
  | ActStanding,
  "authored"
> = acceptMoneyProposalImpl;

/** Takes a proposal and why, or `null` for no reason, and sets it aside as the member's own act: nothing it proposes
 *  is written; it is kept apart from those open until taken up. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const setAsideMoneyProposal: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotAMember | TextMalformed | ProposalUnknown,
  "authored"
> = setAsideMoneyProposalImpl;
