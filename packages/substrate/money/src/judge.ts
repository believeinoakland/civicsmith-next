// A money fact as given from outside, judged before anything is written: its figure exact and signed with a currency,
// its closed axes, its period, how settled its source says it is, its parties, its balance class, what it buys, what it concerns, its one source, the fact
// it adjusts and the inquiry it was recorded while asking. Written at one site, in money's own transaction, where the
// one-source, exact-figure, no-hypothesis and no-obligation rules are kept: a fact is a row, and no row passes the
// record's gate.
import { type Figure, parseFigure } from "@civicsmith/found-calc";
import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { Id, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { allocateId, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { eventKnownAs, eventOf } from "@civicsmith/substrate-time";
import type {
  BalanceClass,
  CitationRefused,
  DebtPart,
  DocumentNotInUse,
  FactSource,
  FactStanding,
  FigureInText,
  MoneyFactId,
  MoneyKind,
  MoneyProposal,
  Party,
  PassageUnknown,
  Phase,
  Stage,
} from "../contract.ts";
import { citePassage, documentsInUse, type OfNow, versionNow } from "./citations.ts";
import {
  BALANCE_CLASSES,
  BALANCE_FAMILIES,
  BASES,
  DEBT_PARTS,
  METHODS,
  MONEY_FACT_ID,
  MONEY_KINDS,
  oneOf,
  PHASES,
  STAGE_FAMILIES,
  STAGES,
} from "./declare.ts";
import { seenRow, tablePassage } from "./facts.ts";
import { nextPosition } from "./feed.ts";
import { fundTypeNow } from "./funds.ts";
import { accept, must, refuse } from "./outcome.ts";
import { type HeldPeriod, readPeriod } from "./period.ts";
import {
  idText,
  isObject,
  keysAre,
  memberText,
  NAME_MAX,
  passage as passageOf,
  stringsIn,
  text,
  textOrNull,
} from "./shapes.ts";
import {
  readStanding,
  type StandingCode,
  type StandingJudged,
  standingColumns,
  standingDocument,
  standingInUse,
} from "./standing.ts";
import { type MoneyState, runIn } from "./state.ts";
import { CONCERN, FACT } from "./tables.ts";
import { calcFault, type Field, fault, field as fieldTold, tells, textTold } from "./told.ts";

/** The id prefix of `substrate/obligations`' obligations, which money imports not: a fact never concerns one. */
// canon:zs4t9w — A money fact never concerns an obligation; the link lives on the obligation
const OBLIGATION_PREFIX = "DUT-";

/** The prefixes of the ids a fact may concern beside an entity's: an event, a line. */
const EVENT_PREFIX = "EVT-";
const LINE_PREFIX = "LIN-";

/** Why an amount is refused by its figure, its axes or its period. */
type AmountCode =
  | "arguments_malformed"
  | "figure_malformed"
  | "vocabulary_unknown"
  | "stage_mismatch"
  | "period_malformed"
  | "entity_unknown";

/** Why a proposed fact is refused: it states an amount, a standing and a passage, and nothing else to refuse. */
export type ProposedCode = AmountCode | StandingCode | "hypothesis_cited" | "hypotheses_unreadable";

export type JudgeCode =
  | ProposedCode
  | "balance_class_refused"
  | "source_not_one"
  | "fact_unknown"
  | "binding_refused"
  | "bindings_unreadable"
  | "event_unknown"
  | "line_unknown"
  | "lines_unreadable"
  | "concerns_obligation"
  | "inquiry_unseen";

/** A fact judged and ready to hold; `isOfNow` asks also whether each fact it names still stands. */
export type Judged = OfNow & {
  readonly figure: Figure;
  readonly kind: MoneyKind;
  readonly phase: Phase;
  readonly stage: Stage | null;
  readonly adjusts: MoneyFactId | null;
  readonly basis: string;
  readonly period: HeldPeriod;
  /** As its source or its row says it; `null` where nobody has said. */
  readonly standing: FactStanding | null;
  readonly debtPart: DebtPart | null;
  readonly payer: Party;
  readonly payee: Party;
  readonly balanceClass: BalanceClass | null;
  readonly buys: { readonly what: string; readonly quantity: Figure | null } | null;
  readonly concerns: readonly Id<string>[];
  readonly source: FactSource;
  readonly sight: {
    readonly document: string | null;
    readonly table: string | null;
    readonly binding: string | null;
    readonly tableDocument: string | null;
  };
  readonly sourceFact: string | null;
  readonly sourceDocument: string | null;
  /** The document the source rests on in the end, or `null` where none is named. */
  readonly restsOn: string | null;
  readonly method: string;
  readonly inquiry: string | null;
};

export type Judging<T, C extends string = JudgeCode> = T | Refused<C, OffendingItems>;
export const refused = <T, C extends string>(value: Judging<T, C>): value is Refused<C, OffendingItems> =>
  isObject(value) && value.ok === false && typeof value.code === "string";

/** The hypothesis fence: until the test is registered every write is refused; a value naming a hypothesis is refused
 *  with the id named. */
// canon:zz9akh — No hypothesis appears in a money fact, or in a check or detector
export function hypothesisFence(
  state: MoneyState,
  values: readonly unknown[],
): Refused<"hypothesis_cited" | "hypotheses_unreadable", OffendingItems> | null {
  const test = state.slots.hypothesis;
  if (test === null) return refuse("hypotheses_unreadable");
  const cited = stringsIn(values).find((value) => idText(value) !== null && test(value as Id<string>));
  return cited === undefined ? null : refuse("hypothesis_cited", { items: [cited as Id<string>] });
}

const badFigure = (code: Field, ...why: readonly RefusalFact[]) =>
  refuse("figure_malformed", tells(fieldTold(code), ...why));
const notListed = (axis: Field) => refuse("vocabulary_unknown", tells(fieldTold(axis)));

/** A figure as printed: one `found/calc` reads, carrying a currency and no other unit, kept with its text. Where the
 *  text states no currency it is read in the one given, if any, and the text kept is still what was printed. The refusal
 *  tells what is wrong with it, by `found/calc`'s fault where it cannot be read. */
// canon:qfmd7w — An amount is an exact decimal with a currency; no floating-point arithmetic on money
// canon:zmnmcn — Every amount keeps the figure as the source printed it
// canon:vhcgef — Every amount has an explicit sign
// canon:y0t5qf — Every amount states its precision: exact, rounded, approximate or a range
export function readFigure(value: unknown, currency: string | null = null): Judging<Figure, "figure_malformed"> {
  if (typeof value !== "string") return badFigure("figure", calcFault("empty"));
  if (value.length > NAME_MAX)
    return badFigure("figure", { name: "size", value: value.length }, { name: "bound", value: NAME_MAX });
  const printed = parseFigure(value);
  if (!printed.ok) return badFigure("figure", calcFault(printed.fault));
  const parsed =
    printed.currency === undefined && currency !== null ? parseFigure(`${currency} ${value.trim()}`) : printed;
  if (!parsed.ok) return badFigure("figure", calcFault(parsed.fault));
  if (parsed.unit !== undefined) return badFigure("figure", fault("not_money"));
  if (parsed.currency === undefined) return badFigure("figure", fault("currency_missing"));
  const { ok: _ok, ...figure } = parsed;
  return { ...figure, asRead: value } as Figure;
}

/** One side from outside: `{ stated: false }`, or what the source states of it, at least one thing named. */
// canon:6cneqw — A party the source does not state reads "not stated in this source"
// canon:dnfzmn — Funds and accounts are entities with scheme identifiers; a party held only as written joins nothing
function readParty(state: MoneyState, ctx: CallContext, side: "payer" | "payee", value: unknown): Judging<Party> {
  if (!isObject(value) || typeof value.stated !== "boolean") return refuse("arguments_malformed");
  if (!value.stated) return keysAre(value, ["stated"]) ? { stated: false } : refuse("arguments_malformed");
  if (!keysAre(value, ["stated"], ["entity", "fund", "account", "asWritten", "identifier"]))
    return refuse("arguments_malformed");
  const ids: Record<"entity" | "fund" | "account", EntityId | null> = { entity: null, fund: null, account: null };
  let isOrganization = false;
  for (const field of ["entity", "fund", "account"] as const) {
    const given = value[field] ?? null;
    if (given === null) continue;
    const id = idText(given);
    const held = id === null ? null : entityOf(state.entities, ctx, id);
    if (held === null || !held.ok) return refuse("entity_unknown", id === null ? {} : { items: [id as Id<string>] });
    if (field === "fund" && held.value.kind !== "fund") return refuse("entity_unknown", { items: [held.value.id] });
    ids[field] = held.value.id;
    if (held.value.kind !== "person" && held.value.kind !== "source") isOrganization = true;
  }
  const writtenGiven = value.asWritten ?? null;
  const asWritten = writtenGiven === null ? null : memberText(writtenGiven, NAME_MAX);
  if (writtenGiven !== null && asWritten === null)
    return refuse("text_malformed", textTold(`${side}_written`, writtenGiven, NAME_MAX));
  const idGiven = value.identifier ?? null;
  let identifier: { readonly space: string; readonly value: string } | null = null;
  if (idGiven !== null) {
    if (!isObject(idGiven) || !keysAre(idGiven, ["space", "value"])) return refuse("arguments_malformed");
    const space = memberText(idGiven.space, NAME_MAX);
    const held = memberText(idGiven.value, NAME_MAX);
    if (space === null) return refuse("text_malformed", textTold(`${side}_identifier_kind`, idGiven.space, NAME_MAX));
    if (held === null) return refuse("text_malformed", textTold(`${side}_identifier`, idGiven.value, NAME_MAX));
    identifier = { space, value: held };
  }
  // A party written as its identifier alone is that number, however like a telephone number it reads; and an
  // organization's number and address are nobody's own.
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  if (asWritten !== null && asWritten !== identifier?.value && !isOrganization) {
    const [contact] = contactFinder(state.jurisdiction().view).in(asWritten);
    if (contact !== undefined) return refuse(`${contact.is}_in_text` as const, tells(fieldTold(`${side}_written`)));
  }
  if (ids.entity === null && ids.fund === null && ids.account === null && asWritten === null && identifier === null)
    return refuse("arguments_malformed");
  return { stated: true, ...ids, asWritten, identifier };
}

/** What a fact concerns: events and lines the call may see, and entities; never an obligation. */
function readConcerns(state: MoneyState, ctx: CallContext, given: readonly string[]): Judging<readonly Id<string>[]> {
  if (given.length > 500) return refuse("arguments_malformed");
  const out: Id<string>[] = [];
  for (const raw of given) {
    const id = idText(raw);
    if (id === null) return refuse("arguments_malformed");
    if (id.startsWith(OBLIGATION_PREFIX)) return refuse("concerns_obligation", { items: [id as Id<string>] });
    if (id.startsWith(EVENT_PREFIX)) {
      if (!eventOf(state.time, ctx, id).ok) return refuse("event_unknown", { items: [id as Id<string>] });
    } else if (id.startsWith(LINE_PREFIX)) {
      const reader = state.slots.lines;
      if (reader === null) return refuse("lines_unreadable");
      if (!reader(ctx, id as Id<string>)) return refuse("line_unknown", { items: [id as Id<string>] });
    } else if (!entityOf(state.entities, ctx, id).ok) return refuse("entity_unknown", { items: [id as Id<string>] });
    // Kept by the id that the member knew, so that it is theirs still where two that were joined are parted again.
    const named = id.startsWith(EVENT_PREFIX) ? eventKnownAs(state.time, ctx, id as Id<string>) : (id as Id<string>);
    if (!out.includes(named)) out.push(named);
  }
  return out;
}

/** The document a held fact rests on in the end, by the passage or the table at the root of what it cites; `null` where
 *  the table's binding names none to the call. */
function restsOn(state: MoneyState, ctx: CallContext, row: Row): string | null {
  return row.sight_document !== null ? text(row.sight_document) : (tablePassage(state, ctx, row)?.document ?? null);
}

/** What a fact holds of its source. */
type Sourced = Pick<Judged, "source" | "sight" | "sourceFact" | "sourceDocument" | "restsOn" | "isOfNow">;

/** A passage as the one source: of a document the call may see that is in use, and inside it. */
async function readPassageSource(
  state: MoneyState,
  ctx: CallContext,
  value: unknown,
): Promise<Judging<Sourced, "arguments_malformed" | CitationRefused>> {
  const given = passageOf(value);
  if (given === null) return refuse("arguments_malformed");
  const cited = await citePassage(state, ctx, given);
  if (!cited.ok) return cited;
  const { passage, isOfNow } = cited.value;
  return {
    source: { passage },
    sight: { document: given.document, table: null, binding: null, tableDocument: null },
    sourceFact: null,
    sourceDocument: given.document,
    restsOn: given.document,
    isOfNow,
  };
}

/** The one source: a passage the call may see, a row of a table under a binding a member adopted, or a fact the call
 *  may see, whose sight the new fact then follows. Whatever document it rests on must be in use. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:gcc1fk — Each money fact cites exactly one source
// canon:9t1783 — A money fact's source is never a calculation
async function readSource(state: MoneyState, ctx: CallContext, value: unknown): Promise<Judging<Sourced>> {
  if (!isObject(value) || Object.keys(value).length !== 1) return refuse("source_not_one");
  if ("passage" in value) return readPassageSource(state, ctx, value.passage);
  if ("tableRow" in value) {
    const row = value.tableRow;
    if (!isObject(row) || !keysAre(row, ["table", "row", "binding"], ["use"])) return refuse("arguments_malformed");
    const table = typeof row.table === "string" && /^[0-9a-f]{64}$/.test(row.table) ? row.table : null;
    const binding = typeof row.binding === "string" && /^[0-9a-f]{64}$/.test(row.binding) ? row.binding : null;
    const key = typeof row.row === "string" && /^(0|[1-9]\d{0,9})$/.test(row.row) ? row.row : null;
    if (table === null || binding === null || key === null) return refuse("arguments_malformed");
    const resolver = state.slots.bindings;
    if (resolver === null) return refuse("bindings_unreadable");
    const adopted = resolver(ctx, table as never, binding as never);
    if (!adopted.ok || adopted.value === null) return refuse("binding_refused");
    const document = adopted.value.passage?.document ?? null;
    const used = documentsInUse(state.record, ctx, document === null ? [] : [document]);
    if (!used.ok) return used;
    const cited = { table: table as never, row: key, binding: binding as never };
    return {
      // Where no document is named, no one can say whether it is in use, and the source says so.
      // canon:8ghvb1 — Undetermined is a first-class answer
      source: { tableRow: document === null ? { ...cited, use: "undetermined" } : cited },
      sight: { document: null, table, binding, tableDocument: document },
      sourceFact: null,
      sourceDocument: null,
      restsOn: document,
      isOfNow: document === null ? () => true : versionNow(state, ctx, document),
    };
  }
  if ("fact" in value) {
    const held = seenRow(state, ctx, value.fact);
    if (held === null) return refuse("fact_unknown");
    const document = restsOn(state, ctx, held);
    const used = documentsInUse(state.record, ctx, document === null ? [] : [document]);
    if (!used.ok) return used;
    return {
      source: { fact: text(held.id) as MoneyFactId },
      sight: {
        document: textOrNull(held.sight_document),
        table: textOrNull(held.sight_table),
        binding: textOrNull(held.sight_binding),
        tableDocument: held.sight_document === null ? document : null,
      },
      sourceFact: text(held.id),
      sourceDocument: null,
      restsOn: document,
      isOfNow: () => seenRow(state, ctx, held.id) !== null,
    };
  }
  return refuse("source_not_one");
}

/** What a fact buys: what, and the quantity as a figure with no currency, or `null` where unstated. */
// canon:ankyqb — What money buys: purchases and quantities, with unit costs as calculations
function readBuys(value: unknown): Judging<Judged["buys"]> {
  if (value === null) return null;
  if (!isObject(value) || !keysAre(value, ["what", "quantity"])) return refuse("arguments_malformed");
  const what = memberText(value.what, NAME_MAX);
  if (what === null) return refuse("text_malformed", textTold("buys", value.what, NAME_MAX));
  if (value.quantity === null) return { what, quantity: null };
  if (typeof value.quantity !== "string") return refuse("arguments_malformed");
  const parsed = parseFigure(value.quantity);
  if (!parsed.ok) return badFigure("quantity", calcFault(parsed.fault));
  if (parsed.currency !== undefined) return badFigure("quantity", fault("not_a_quantity"));
  const { ok: _ok, ...quantity } = parsed;
  return { what, quantity: quantity as Figure };
}

/** What a fact states of its amount alone. */
type Amount = Pick<
  Judged,
  "figure" | "kind" | "phase" | "stage" | "basis" | "period" | "debtPart" | "balanceClass" | "method"
>;

/** An amount from outside: its figure and how it was read, its axes each from its closed list, and its period. Whether
 *  its fund takes the balance class is judged with the parties. */
// canon:s1c80z — Every amount names its kind, phase or stage, basis, currency and period
// canon:16881y — Which kinds take which stage family
function readAmount(
  state: MoneyState,
  ctx: CallContext,
  args: {
    readonly figure: string;
    readonly kind: string;
    readonly phase: string;
    readonly stage: string | null;
    readonly basis: string;
    readonly period: unknown;
    readonly debtPart: string | null;
    readonly balanceClass: string | null;
    readonly method: string;
  },
  currency: string | null = null,
): Judging<Amount, AmountCode> {
  const { kind, phase, stage, basis, debtPart, balanceClass, method } = args;
  const figure = readFigure(args.figure, currency);
  if (refused(figure)) return figure;
  if (!oneOf(MONEY_KINDS, kind)) return notListed("kind");
  if (!oneOf(PHASES, phase)) return notListed("phase");
  if (!oneOf(BASES, basis)) return notListed("basis");
  if (!oneOf(METHODS, method)) return notListed("method");
  if (stage !== null && !oneOf(STAGES, stage)) return notListed("stage");
  if (debtPart !== null && !oneOf(DEBT_PARTS, debtPart)) return notListed("debt_part");
  if (balanceClass !== null && !oneOf(BALANCE_CLASSES, balanceClass)) return notListed("balance_class");
  if ((phase === "actual") !== (stage !== null)) return refuse("stage_mismatch");
  if (stage !== null && !STAGE_FAMILIES[kind].includes(stage)) return refuse("stage_mismatch");
  if (debtPart !== null && kind !== "debt") return refuse("arguments_malformed");
  const period = readPeriod(state, ctx, args.period, method);
  if (refused(period)) return period;
  return { figure, kind, phase, stage, basis, period, debtPart, balanceClass, method };
}

/** A proposed fact's standing, judged as a member's is, but that a machine may give no words for it (`mayBeSilent`). One
 *  that says why it is undetermined says it as it stands. */
export const readProposed = async (
  state: MoneyState,
  ctx: CallContext,
  given: FactStanding,
  mayBeSilent = false,
): Promise<Judging<StandingJudged, StandingCode>> =>
  given.standing === "undetermined"
    ? { standing: given, isOfNow: () => true }
    : readStanding(state, ctx, given, false, mayBeSilent);

/** Judges a fact the assistant proposed, as the member who takes it up sends it: an amount read by a machine from a
 *  passage, which states no party, purchase, thing concerned, adjusted fact or inquiry. */
export async function judgeProposed(
  state: MoneyState,
  ctx: CallContext,
  given: Extract<MoneyProposal, { readonly fact: unknown }>["fact"],
): Promise<Outcome<Judged, ProposedCode, OffendingItems>> {
  const fence = hypothesisFence(state, Object.values(given));
  if (fence !== null) return fence;
  const amount = readAmount(state, ctx, { ...given, debtPart: null, balanceClass: null, method: "reader" });
  if (refused(amount)) return amount;
  const source = await readPassageSource(state, ctx, given.passage);
  if (refused(source)) return source;
  const standing = await readProposed(state, ctx, given.standing);
  if (refused(standing)) return standing;
  return accept({
    ...amount,
    ...source,
    standing: standing.standing,
    isOfNow: () => source.isOfNow() && standing.isOfNow(),
    adjusts: null,
    payer: { stated: false },
    payee: { stated: false },
    buys: null,
    concerns: [],
    inquiry: null,
  });
}

/** What a bound row of a table states in columns of its own: the currency of a figure that is printed without one, and
 *  what its cell says of the figure's standing, `null` for either where the row gives none. */
export type InRow = { readonly currency: string | null; readonly standing: FactStanding | null };

/** Judges a fact as given from outside, in the order its refusals are listed, and answers it ready to hold; one read
 *  from a row of a bound table with what the row's own columns state (`InRow`). */
// canon:bg0ks5 — A fund's balance uses the classes of its fund type's family
export async function judgeFact(
  state: MoneyState,
  ctx: CallContext,
  args: {
    readonly figure: string;
    readonly kind: string;
    readonly phase: string;
    readonly stage: string | null;
    readonly adjusts: string | null;
    readonly basis: string;
    readonly period: unknown;
    readonly standing: unknown;
    readonly debtPart: string | null;
    readonly payer: unknown;
    readonly payee: unknown;
    readonly balanceClass: string | null;
    readonly buys: unknown;
    readonly concerns: readonly string[];
    readonly source: unknown;
    readonly method: string;
    readonly inquiry: unknown;
  },
  row: InRow | null = null,
): Promise<Outcome<Judged, JudgeCode, OffendingItems>> {
  const fence = hypothesisFence(state, Object.values(args));
  if (fence !== null) return fence;
  const amount = readAmount(state, ctx, args, row?.currency ?? null);
  if (refused(amount)) return amount;
  const { kind, balanceClass } = amount;
  const payer = readParty(state, ctx, "payer", args.payer);
  if (refused(payer)) return payer;
  const payee = readParty(state, ctx, "payee", args.payee);
  if (refused(payee)) return payee;
  if (balanceClass !== null) {
    const fund = [payee, payer].map((party) => (party.stated ? party.fund : null)).find((one) => one !== null) ?? null;
    const type = kind === "balance" && fund !== null ? fundTypeNow(state, fund) : null;
    if (type === null || !BALANCE_FAMILIES[type].includes(balanceClass)) return refuse("balance_class_refused");
  }
  const buys = readBuys(args.buys);
  if (refused(buys)) return buys;
  const concerns = readConcerns(state, ctx, args.concerns);
  if (refused(concerns)) return concerns;
  const source = await readSource(state, ctx, args.source);
  if (refused(source)) return source;
  const given = args.standing ?? null;
  const said = given === null ? null : await readStanding(state, ctx, given, "tableRow" in source.source);
  if (said !== null && refused(said)) return said;
  const standing = said === null ? (row?.standing ?? null) : said.standing;
  let adjusts: MoneyFactId | null = null;
  if (args.adjusts !== null) {
    const held = seenRow(state, ctx, args.adjusts);
    if (held === null) return refuse("fact_unknown");
    adjusts = text(held.id) as MoneyFactId;
  }
  let inquiry: string | null = null;
  if (args.inquiry !== null) {
    const id = idText(args.inquiry);
    if (id === null || !state.sees(ctx, id)) return refuse("inquiry_unseen");
    inquiry = id;
  }
  return accept({
    ...amount,
    adjusts,
    payer,
    payee,
    buys,
    concerns,
    ...source,
    standing,
    inquiry,
    isOfNow: () =>
      source.isOfNow() && (said?.isOfNow() ?? true) && (adjusts === null || seenRow(state, ctx, adjusts) !== null),
  });
}

const partyIds = (party: Party) =>
  party.stated ? [party.entity, party.fund, party.account] : ([null, null, null] as const);

/** Which sides' identifiers resolved, through entities, to the entity the side names when the fact was written. */
export type Matched = { readonly payer: boolean; readonly payee: boolean };

/** Holds a judged fact in the transaction under a new id, as the actor's, with which sides an identifier matched;
 *  answers its id, or refuses where the document it rests on, or the one its standing is read from, went out of use
 *  since it was judged; `inText` is what its passage was found to have. Whoever calls it asked `isOfNow` in this turn. The figure is held as `found/calc` read it,
 *  never as a number. Every fact enters here, and is given its place in the feed of what was recorded. */
// canon:3ztqd4 — Each fact has one owner, and the one-owner rule is a check at the record's gate
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function holdFact(
  state: MoneyState,
  ctx: CallContext,
  tx: Transaction,
  fact: Judged,
  by: string,
  machine: boolean,
  rowKey: string | null,
  matched: Matched,
  inText: FigureInText | null = null,
): Outcome<MoneyFactId, PassageUnknown | DocumentNotInUse, OffendingItems> {
  const used = documentsInUse(state.record, ctx, fact.restsOn === null ? [] : [fact.restsOn]);
  if (!used.ok) return used;
  const said = standingInUse(state, ctx, fact.standing);
  if (!said.ok) return said;
  const id = must(allocateId(tx, MONEY_FACT_ID, state.year(), null), "a fact's id") as MoneyFactId;
  const [payerEntity, payerFund, payerAccount] = partyIds(fact.payer);
  const [payeeEntity, payeeFund, payeeAccount] = partyIds(fact.payee);
  const fiscal = fact.period.period.fiscal;
  const [standing, why, words, passage] = standingColumns(fact.standing);
  const at = state.readAt(fact.restsOn, standingDocument(fact.standing));
  runIn(
    tx,
    sql`INSERT INTO ${FACT} (id, figure, currency, kind, phase, stage, adjusts, basis, period, period_start, period_end, fiscal_label, fiscal_body, debt_part, payer, payee, payer_entity, payer_fund, payer_account, payee_entity, payee_fund, payee_account, balance_class, buys, source, source_document, source_fact, sight_document, sight_table, sight_binding, row_key, payer_matched, payee_matched, method, inquiry, author, made_at, machine, position, standing, standing_why, standing_words, standing_passage, table_document, in_text) VALUES (${id}, ${JSON.stringify(fact.figure)}, ${fact.figure.currency ?? ""}, ${fact.kind}, ${fact.phase}, ${fact.stage}, ${fact.adjusts}, ${fact.basis}, ${JSON.stringify(fact.period.period)}, ${fact.period.start}, ${fact.period.end}, ${fiscal?.label ?? null}, ${fiscal?.body ?? null}, ${fact.debtPart}, ${JSON.stringify(fact.payer)}, ${JSON.stringify(fact.payee)}, ${payerEntity}, ${payerFund}, ${payerAccount}, ${payeeEntity}, ${payeeFund}, ${payeeAccount}, ${fact.balanceClass}, ${fact.buys === null ? null : JSON.stringify(fact.buys)}, ${JSON.stringify(fact.source)}, ${fact.sourceDocument}, ${fact.sourceFact}, ${fact.sight.document}, ${fact.sight.table}, ${fact.sight.binding}, ${rowKey}, ${matched.payer ? 1 : 0}, ${matched.payee ? 1 : 0}, ${fact.method}, ${fact.inquiry}, ${by}, ${at}, ${machine ? 1 : 0}, ${nextPosition(state, tx)}, ${standing}, ${why}, ${words}, ${passage}, ${fact.sight.tableDocument}, ${inText === null ? null : JSON.stringify(inText)})`,
  );
  for (const target of fact.concerns) must(append(tx, CONCERN, { fact: id, target }), "a fact's concern");
  return accept(id);
}
