// What a contract's money reads as, and the amount checks: committed (the encumbered actual facts concerning its award
// events and the change orders amending them) and paid (the paid actual facts concerning it, and those a member
// attributed to it), each summed under the summation rule and never stored; a debt instrument's schedule; and the
// checks over one contract or one declared flow, derived on every read and answered only as "Noticed".
import {
  type Decimal,
  decimalText,
  type Figure,
  multiply,
  parseDecimal,
  parseFigure,
  relate,
} from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  call,
  type ForeignCode,
  type OffendingItems,
  type RefusalFact,
} from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { readInstance } from "@civicsmith/substrate-calendar";
import type { ContractMoney, DebtService, MoneySide } from "@civicsmith/substrate-contracts";
import { type AsJson, type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { dateGiven, type Event, type EventId, eventOf } from "@civicsmith/substrate-time";
import type {
  AmountCheck,
  AmountCheckName,
  AmountCheckUndetermined,
  CheckParameter,
  CitationRefused,
  MoneyFactId,
  Noticed,
} from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import { documentsInUse, readCites } from "./citations.ts";
import { parseContractChecks, parseFlowChecks, parseStateParameter } from "./declare.ts";
import { factSeen, withdrawnOf } from "./facts.ts";
import { eventsConcerning, eventsRelated } from "./flows.ts";
import { hypothesisFence, type Judging, refused } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import { rowNow } from "./period.ts";
import { contractOf, latestActs } from "./sets.ts";
import { json, text } from "./shapes.ts";
import { type MoneyState, runIn } from "./state.ts";
import { sumOf } from "./sums.ts";
import { CHECK_PARAMETER, CONCERN, FACT, MONEY_SET } from "./tables.ts";
import { calcFault, fault, field, tells } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The checks, and the parameters each reads. */
// canon:3n6xha — Amount check
// canon:dxpbgh — Checks that involve no amount stay with declared flows
export const CHECK_PARAMETERS: Readonly<Record<AmountCheckName, readonly string[]>> = Object.freeze({
  committed_against_paid: [],
  signed_against_award: [],
  change_orders_against_award: ["share"],
  flow_signed_against_award: [],
  flow_amendments_against_award: ["share"],
});

// ---- the facts a contract's money is read over ----

/** The standing facts concerning any of the ids, of a phase and stage, each with its period read afresh. */
function concerning(
  state: MoneyState,
  ctx: CallContext,
  ids: readonly string[],
  phase: string,
  stage: string | null,
): readonly Row[] {
  const out = new Map<string, Row>();
  for (const id of ids)
    for (const row of state.rows(
      sql`SELECT f.* FROM ${FACT} f JOIN ${CONCERN} c ON c.fact = f.id WHERE c.target = ${id} AND f.phase = ${phase} ORDER BY f.id`,
    ))
      if ((stage === null || row.stage === stage) && withdrawnOf(state, text(row.id)) === null)
        out.set(text(row.id), rowNow(state, ctx, row));
  return [...out.values()].sort((a, b) => (text(a.id) < text(b.id) ? -1 : 1));
}

/** A contract's award events the call may see, and the change-order events amending them. */
export function awardEvents(
  state: MoneyState,
  ctx: CallContext,
  contract: string,
): { readonly awards: readonly EventId[]; readonly orders: readonly EventId[]; readonly cut: boolean } {
  const concerning = eventsConcerning(state, ctx, contract);
  let cut = concerning.cut;
  const awards = concerning.events.filter((id) => {
    const event = eventOf(state.time, ctx, id);
    return event.ok && event.value.kind === "award";
  });
  const orders = new Set<EventId>();
  for (const award of awards) {
    const amending = eventsRelated(state, ctx, award, "amends");
    cut ||= amending.cut;
    for (const order of amending.events) if (!awards.includes(order)) orders.add(order);
  }
  return { awards, orders: [...orders].sort(), cut };
}

/** The facts a contract's sides are read over: committed at its award, committed by its change orders, and paid. */
// canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
// canon:ff7mcn — What was paid on a contract is the paid actual money facts concerning it, and those a member counted toward it
export function contractFacts(
  state: MoneyState,
  ctx: CallContext,
  contract: string,
): {
  readonly award: readonly Row[];
  readonly orders: readonly Row[];
  readonly paid: readonly Row[];
  readonly awards: readonly EventId[];
  readonly cut: boolean;
} {
  const { awards, orders, cut } = awardEvents(state, ctx, contract);
  const award = concerning(state, ctx, awards, "actual", "encumbered");
  const atAward = new Set(award.map((row) => text(row.id)));
  const ordered = concerning(state, ctx, orders, "actual", "encumbered").filter((row) => !atAward.has(text(row.id)));
  const paid = new Map(concerning(state, ctx, [contract], "actual", "paid").map((row) => [text(row.id), row]));
  for (const set of state.rows(
    sql`SELECT id FROM ${MONEY_SET} WHERE purpose = ${"attribution"} AND concerns = ${contract} ORDER BY id`,
  ))
    for (const act of latestActs(state, null, text(set.id)).values()) {
      if (act.act !== "include" || paid.has(text(act.fact))) continue;
      const [row] = state.rows(sql`SELECT * FROM ${FACT} WHERE id = ${text(act.fact)}`);
      if (
        row !== undefined &&
        row.phase === "actual" &&
        row.stage === "paid" &&
        withdrawnOf(state, text(row.id)) === null
      )
        paid.set(text(row.id), rowNow(state, ctx, row));
    }
  return { award, orders: ordered, paid: [...paid.values()], awards, cut };
}

/** Why a side has no sum though no rule refused it: no fact the call may see is held for it, or the walk to the
 *  events its facts concern was cut by a hub or a bound. */
type SideAbsent = "no_committed_held" | "no_paid_held" | "no_fact_held" | "concerning_events_cut";

/** One side: its facts and their sum, or the summation rule's refusal with its facts; with no fact, or a cut walk,
 *  the reason, never a zero. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
function side(rows: readonly Row[], absent: SideAbsent): MoneySide {
  const facts = rows.map((row) => text(row.id) as Id<string>);
  if (rows.length === 0 || absent === "concerning_events_cut")
    return { refused: absent as string as ForeignCode, facts };
  const sum = sumOf(rows);
  return sum.ok ? { sum: sum.value as AsJson<Figure>, facts } : { refused: sum.code as ForeignCode, facts };
}

/** The reader `substrate/contracts` is filled with, reading with the call's sight. */
// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
export function contractMoney(
  state: MoneyState,
  ctx: CallContext,
  contract: EntityId,
): Outcome<ContractMoney, ForeignCode> {
  if (contractOf(state, ctx, contract) === "not_a_contract") return refuse("not_a_contract" as ForeignCode);
  const seen = (rows: readonly Row[]) => rows.filter((row) => factSeen(state, ctx, row));
  const facts = contractFacts(state, ctx, contract);
  return accept({
    committed: side(seen([...facts.award, ...facts.orders]), facts.cut ? "concerning_events_cut" : "no_committed_held"),
    paid: side(seen(facts.paid), "no_paid_held"),
  });
}

/** The event an amount is dated by, of those its fact concerns: the first dated one. */
const governingOf = (events: readonly Event[]): Event | undefined => events.find((event) => event.when !== null);

/** The when an amount is placed at, of the events its fact concerns in the order it names them: the first dated one
 *  governs, and while that one is put off and its new day not known, or once it is canceled, none does; another event
 *  never stands in. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
export function dateOf(events: readonly Event[]): DateTime | null {
  const governing = governingOf(events);
  return governing === undefined ? null : (dateGiven(governing) as DateTime | null);
}

/** A debt instrument's schedule: its standing debt facts the call may see, grouped by the governing when of the event
 *  each concerns (an amount's date is its event's, never its period), principal and interest apart, in date order.
 *  Where a fact concerns more than one dated event, the first it names governs, as in the money lane. A fact
 *  concerning no dated event, or whose governing event is put off or canceled, is placed in no row, and is answered
 *  apart with why. */
// canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
export function debtService(
  state: MoneyState,
  ctx: CallContext,
  contract: EntityId,
): Outcome<DebtService, ForeignCode> {
  if (contractOf(state, ctx, contract) === "not_a_contract") return refuse("not_a_contract" as ForeignCode);
  const rows = state
    .rows(
      sql`SELECT f.* FROM ${FACT} f JOIN ${CONCERN} c ON c.fact = f.id WHERE c.target = ${contract} AND f.kind = ${"debt"} ORDER BY f.id`,
    )
    .filter((row) => withdrawnOf(state, text(row.id)) === null && factSeen(state, ctx, row))
    .map((row) => rowNow(state, ctx, row));
  const byDate = new Map<string, { due: DateTime; rows: Row[] }>();
  const undated: DebtService["undated"][number][] = [];
  for (const row of rows) {
    const events = state
      .rows(sql`SELECT target FROM ${CONCERN} WHERE fact = ${text(row.id)} ORDER BY write_order`)
      .map((one) => eventOf(state.time, ctx, text(one.target)))
      .flatMap((event) => (event.ok ? [event.value] : []));
    const due = dateOf(events);
    if (due === null) {
      const governing = governingOf(events);
      const why =
        governing === undefined
          ? "no_dated_event"
          : governing.status === "canceled"
            ? "event_canceled"
            : "event_put_off";
      undated.push({ fact: text(row.id) as Id<string>, why });
      continue;
    }
    const key = JSON.stringify(due);
    const group = byDate.get(key) ?? { due, rows: [] };
    group.rows.push(row);
    byDate.set(key, group);
  }
  const part = (group: readonly Row[], debtPart: string) => {
    const of = group.filter((row) => row.debt_part === debtPart);
    return of.length === 0 ? null : side(of, "no_fact_held");
  };
  return accept({
    rows: [...byDate.values()]
      .sort((a, b) => (a.due.value < b.due.value ? -1 : a.due.value > b.due.value ? 1 : 0))
      .map((group) => ({
        due: group.due as AsJson<DateTime>,
        principal: part(group.rows, "principal"),
        interest: part(group.rows, "interest"),
        facts: group.rows.map((row) => text(row.id) as Id<string>),
      })),
    undated,
  });
}

// ---- parameters ----

/** A parameter's governing statement: the contract's own latest, else the latest for every contract; never a default. */
function parameterOf(state: MoneyState, check: string, name: string, contract: string | null): CheckParameter | null {
  const own =
    contract === null
      ? undefined
      : state.rows(
          sql`SELECT * FROM ${CHECK_PARAMETER} WHERE check_name = ${check} AND name = ${name} AND contract = ${contract} ORDER BY seq DESC LIMIT 1`,
        )[0];
  const row =
    own ??
    state.rows(
      sql`SELECT * FROM ${CHECK_PARAMETER} WHERE check_name = ${check} AND name = ${name} AND contract = ${""} ORDER BY seq DESC LIMIT 1`,
    )[0];
  return row === undefined ? null : parameterView(row);
}

const parameterView = (row: Row): CheckParameter => ({
  check: text(row.check_name),
  name: text(row.name),
  value: json(row.value),
  cites: json(row.cites),
  contract: row.contract === "" ? null : (text(row.contract) as EntityId),
  by: text(row.author) as CheckParameter["by"],
  at: text(row.made_at) as Instant,
});

/** A share as stated, as a proportion: `10%` reads as 0.1, `0.1` as itself; for anything else, what is wrong with it. */
function shareFigure(value: string): Judging<Figure, "figure_malformed"> {
  const wrong = (why: RefusalFact) => refuse("figure_malformed", tells(field("share"), why));
  const parsed = parseFigure(value);
  if (!parsed.ok) return wrong(calcFault(parsed.fault));
  if (parsed.precision === "range" || parsed.sign === "-" || parsed.currency !== undefined)
    return wrong(fault("not_a_share"));
  if (parsed.unit !== undefined && parsed.unit !== "percent") return wrong(fault("not_a_share"));
  if (parsed.unit === undefined) return { value: parsed.value, sign: "+", precision: parsed.precision };
  const decimal = parseDecimal(parsed.value);
  if (decimal === null) return wrong(fault("not_a_share"));
  const shifted = { n: decimal.n, s: decimal.s + 2 } as Decimal;
  return { value: decimalText(shifted), sign: "+", precision: parsed.precision };
}

/** States a check's parameter with its citation, for one contract or every contract, as the member's act. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
export async function stateParameterRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<
  CheckParameter,
  | "arguments_malformed"
  | "not_a_member"
  | "vocabulary_unknown"
  | "parameter_unknown"
  | "figure_malformed"
  | CitationRefused
  | "not_a_contract"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseStateParameter(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const fence = hypothesisFence(state, Object.values(args.value));
  if (fence !== null) return fence;
  const { check, name, cites } = args.value;
  if (!Object.hasOwn(CHECK_PARAMETERS, check)) return refuse("vocabulary_unknown", tells(field("check")));
  if (!CHECK_PARAMETERS[check as AmountCheckName].includes(name)) return refuse("parameter_unknown");
  const value = shareFigure(args.value.value);
  if (refused(value)) return value;
  const read = await readCites(state.record, ctx, cites);
  if (!read.ok) return read;
  const cited = read.value;
  const contract = args.value.contract === null ? null : contractOf(state, ctx, args.value.contract);
  if (contract === "not_a_contract") return refuse("not_a_contract");
  const at = state.now();
  const done = inTransaction(state, ctx, (tx) => {
    const used = documentsInUse(state.record, ctx, "passage" in cited ? [cited.passage.document] : []);
    if (!used.ok) return used;
    runIn(
      tx,
      sql`INSERT INTO ${CHECK_PARAMETER} (check_name, name, value, cites, contract, author, made_at) VALUES (${check}, ${name}, ${JSON.stringify(value)}, ${JSON.stringify(cited)}, ${contract ?? ""}, ${ctx.caller}, ${at})`,
    );
    return accept(true);
  });
  if (!done.ok) return done;
  return accept({
    check,
    name,
    value: value as AsJson<Figure>,
    cites: cited,
    contract,
    by: ctx.caller as CheckParameter["by"],
    at,
  });
}

// ---- the checks ----

/** One check's answer over the facts it read, or `null` where the call may not see one of them, so it is withheld. */
type Judged = { readonly answer: AmountCheck; readonly read: readonly Row[] };

const shown = (figure: Figure): string =>
  "low" in figure
    ? `${figure.currency ?? ""} ${figure.low}..${figure.high}`.trim()
    : `${figure.currency ?? ""} ${figure.sign}${figure.value}`.trim();

/** A sum, or why it is undetermined. */
function summed(rows: readonly Row[], empty: AmountCheckUndetermined): Figure | AmountCheckUndetermined {
  const sum = sumOf(rows);
  return sum.ok ? sum.value : sum.code === "no_fact_held" ? empty : sum.code;
}

/** Sets a figure against another: noticed where `notice` holds of how the first stands to the second, nothing noticed
 *  where it does not, undetermined where the readings overlap. Never a violation, and never "overpaid". */
// canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
// canon:183v1s — Committed against paid states what was found and at what level, and concludes nothing
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
function setAgainst(
  check: AmountCheckName,
  subject: string,
  a: { readonly name: string; readonly sum: Figure | AmountCheckUndetermined },
  b: { readonly name: string; readonly sum: Figure | AmountCheckUndetermined },
  notice: (relation: "lower" | "equal" | "higher") => boolean,
  read: readonly Row[],
): AmountCheck {
  if (typeof a.sum === "string") return { check, undetermined: a.sum };
  if (typeof b.sum === "string") return { check, undetermined: b.sum };
  const relation = relate(a.sum, b.sum);
  if (typeof relation !== "string") {
    if ("code" in relation) return { check, undetermined: relation.code };
    // Of its own, a comparison is undetermined for one of two reasons.
    return {
      check,
      undetermined: relation.why === "approximate_unsettled" ? "approximate_unsettled" : "readings_overlap",
    };
  }
  if (!notice(relation)) return { check, noticed: null };
  const noticed: Noticed = {
    check,
    version: null,
    subject: subject as Id<string>,
    derivation: `${a.name}=${shown(a.sum)};${b.name}=${shown(b.sum)};relation=${relation}`,
    denominator: b.name,
    facts: read.map((row) => text(row.id) as MoneyFactId),
    level: "meaning",
    found: null,
  };
  return { check, noticed };
}

/** The change orders against a stated share of the award. */
function changeOrdersCheck(
  state: MoneyState,
  check: AmountCheckName,
  subject: string,
  contract: string | null,
  award: readonly Row[],
  orders: readonly Row[],
): AmountCheck {
  const share = parameterOf(state, check, "share", contract);
  if (share === null) return { check, undetermined: "no_threshold_stated" };
  const awardSum = summed(award, "no_award_held");
  if (typeof awardSum === "string") return { check, undetermined: awardSum };
  const limit = multiply(awardSum, share.value as Figure);
  if ("ok" in limit) return { check, undetermined: limit.code };
  return setAgainst(
    check,
    subject,
    { name: "change_orders", sum: summed(orders, "no_change_order_held") },
    { name: "share_of_award", sum: limit },
    (relation) => relation === "higher",
    [...award, ...orders],
  );
}

/** Where the walk to the events a check reads was cut by a hub or a bound, each check is undetermined with that
 *  reason, never answered over the events the walk happened to reach. */
// canon:r6qz6p — A statement of absence names the search level it was found at
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
const cutWhere = (cut: boolean, checks: readonly Judged[]): readonly Judged[] =>
  cut
    ? checks.map((one) => ({
        answer: { check: one.answer.check, undetermined: "concerning_events_cut" },
        read: one.read,
      }))
    : checks;

/** Withholds a check that read a fact the call may not see; the rest are answered. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
const answered = (state: MoneyState, ctx: CallContext, checks: readonly Judged[]): readonly AmountCheck[] =>
  checks.filter((one) => one.read.every((row) => factSeen(state, ctx, row))).map((one) => one.answer);

/** A contract's amount checks: committed against paid, a signed amount against its award, change orders against a
 *  stated share of the award. */
// canon:gdeste — An amount check compares held facts on one contract or one declared flow
export async function contractChecksRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly AmountCheck[], "arguments_malformed" | "not_a_contract"> {
  const args = parseContractChecks(given);
  if (!args.ok) return args;
  const contract = contractOf(state, ctx, args.value.contract);
  if (contract === "not_a_contract") return refuse("not_a_contract");
  const facts = contractFacts(state, ctx, contract);
  const committed = [...facts.award, ...facts.orders];
  const adopted = concerning(state, ctx, facts.awards, "adopted", null);
  return accept(
    answered(
      state,
      ctx,
      cutWhere(facts.cut, [
        {
          answer: setAgainst(
            "committed_against_paid",
            contract,
            { name: "paid", sum: summed(facts.paid, "no_paid_held") },
            { name: "committed", sum: summed(committed, "no_committed_held") },
            (relation) => relation === "higher",
            [...committed, ...facts.paid],
          ),
          read: [...committed, ...facts.paid],
        },
        {
          answer: setAgainst(
            "signed_against_award",
            contract,
            { name: "signed", sum: summed(facts.award, "no_signed_held") },
            { name: "award", sum: summed(adopted, "no_award_held") },
            (relation) => relation !== "equal",
            [...adopted, ...facts.award],
          ),
          read: [...adopted, ...facts.award],
        },
        {
          answer: changeOrdersCheck(
            state,
            "change_orders_against_award",
            contract,
            contract,
            facts.award,
            facts.orders,
          ),
          read: [...facts.award, ...facts.orders],
        },
      ]),
    ),
  );
}

/** A declared flow's amount checks over the instance `substrate/calendar` derives: the facts concerning the signing events
 *  placed in it against those concerning its award events, and the facts concerning events amending its award events
 *  against a stated share of the award. */
// canon:gdeste — An amount check compares held facts on one contract or one declared flow
export async function flowChecksRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly AmountCheck[], "arguments_malformed" | "instance_unknown"> {
  const args = parseFlowChecks(given);
  if (!args.ok) return args;
  const instance = await call(state.ops, ctx, readInstance, {
    progression: args.value.progression,
    entity: args.value.entity,
  });
  if (!instance.ok) return refuse(instance.code === "arguments_malformed" ? "arguments_malformed" : "instance_unknown");
  const placed = instance.value.stages.flatMap((stage) => stage.placed);
  const ofKind = (kind: string) =>
    placed.filter((id) => {
      const event = eventOf(state.time, ctx, id);
      return event.ok && event.value.kind === kind;
    });
  const awards = ofKind("award");
  const signed = ofKind("signing");
  const amending = awards.map((award) => eventsRelated(state, ctx, award, "amends"));
  const amenders = [...new Set(amending.flatMap((one) => one.events))].filter((id) => !awards.includes(id as never));
  const award = concerning(state, ctx, awards, "actual", null);
  const signedRows = concerning(state, ctx, signed, "actual", null);
  const amendments = concerning(state, ctx, amenders, "actual", null);
  const entity = instance.value.entity;
  const held = entityOf(state.entities, ctx, entity);
  const contract = held.ok && held.value.kind === "contract" ? entity : null;
  return accept(
    answered(state, ctx, [
      {
        answer: setAgainst(
          "flow_signed_against_award",
          entity,
          { name: "signed", sum: summed(signedRows, "no_signed_held") },
          { name: "award", sum: summed(award, "no_award_held") },
          (relation) => relation !== "equal",
          [...award, ...signedRows],
        ),
        read: [...award, ...signedRows],
      },
      ...cutWhere(
        amending.some((one) => one.cut),
        [
          {
            answer: changeOrdersCheck(state, "flow_amendments_against_award", entity, contract, award, amendments),
            read: [...award, ...amendments],
          },
        ],
      ),
    ]),
  );
}
