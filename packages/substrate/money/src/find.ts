// What money answers to a search: its standing facts, oldest recorded first, each as the call's sight allows.
import { decimalText, type Figure, parseDecimal, relate } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { FindDeclaration, FindField, RecordedAt } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { AccountingPeriod, FactSource, MoneyFact, Party } from "../contract.ts";
import {
  BALANCE_CLASSES,
  BASES,
  DEBT_PARTS,
  METHODS,
  MONEY_FACT_TYPE,
  MONEY_KINDS,
  PHASES,
  STAGES,
} from "./declare.ts";
import { concernsSeen, factSeen, figureOf, partiesGrade, passageUnder, readingGrade, withdrawnOf } from "./facts.ts";
import { rowNow, validityOf } from "./period.ts";
import {
  type Candidate,
  count,
  field,
  find,
  type Holding,
  keys,
  madeAt,
  parts,
  recordedAt,
  type Source,
} from "./search.ts";
import { json, text, textOrNull } from "./shapes.ts";
import type { MoneyState } from "./state.ts";
import { FACT } from "./tables.ts";

export const MONEY_LOOK_MAX = 2000 as const;

/** How many rows one statement of a look reads. */
const ROWS = 200;

export const MONEY_FIND_FIELDS: readonly FindField[] = Object.freeze([
  field("amount", "number"),
  field("currency", "id"),
  field("kind", "closed", { values: MONEY_KINDS }),
  field("phase", "closed", { values: PHASES }),
  field("stage", "closed", { values: STAGES }),
  field("basis", "closed", { values: BASES }),
  field("debt_part", "closed", { values: DEBT_PARTS }),
  field("balance_class", "closed", { values: BALANCE_CLASSES }),
  field("method", "closed", { values: METHODS }),
  field("payer", "id", { sortable: false }),
  field("payee", "id", { sortable: false }),
  field("event", "id", { sortable: false }),
  field("line", "id", { sortable: false }),
  field("grade", "grade"),
  field("recorded", "date"),
]);

/** A number's size as its decimal digits, without its sign and never in powers of ten. */
function digits(asked: number): string {
  const [mantissa = "0", power] = String(Math.abs(asked)).split("e");
  if (power === undefined) return mantissa;
  const [whole = "", part = ""] = mantissa.split(".");
  const at = whole.length + Number(power);
  const all = whole + part;
  return at <= 0
    ? `0.${"0".repeat(-at)}${all}`
    : at >= all.length
      ? all.padEnd(at, "0")
      : `${all.slice(0, at)}.${all.slice(at)}`;
}

/** A figure's value as a signed decimal, a range's by its low bound: a figure holds a single value unsigned, with its
 *  sign beside it, and a range's bounds signed. */
// canon:vhcgef — Every amount has an explicit sign
const signed = (figure: Figure): string =>
  "low" in figure ? figure.low : figure.sign === "-" ? `-${figure.value}` : figure.value;

/** How a figure stands to a number asked, in the figure's own currency and by the one comparison of figures. */
// canon:qfmd7w — An amount is an exact decimal with a currency; no floating-point arithmetic on money
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
function amountHolding(figure: Figure): Holding {
  return {
    holds: "number",
    order: Number(signed(figure)),
    stands: (asked) => {
      const exact = parseDecimal(digits(asked));
      if (exact === null) return "undetermined";
      const other = { value: decimalText(exact), sign: asked < 0 ? "-" : "+", precision: "exact" } as const;
      const stood = relate(figure, figure.currency === undefined ? other : { ...other, currency: figure.currency });
      return typeof stood === "string" ? stood : "undetermined";
    },
  };
}

const partyKeys = (party: Party): Holding | null =>
  party.stated ? keys(party.entity, party.fund, party.account) : null;
const written = (party: Party): readonly (string | null)[] =>
  party.stated ? [party.asWritten, party.identifier?.value ?? null] : [];
const partIn = <T>(value: T | null): T | undefined => value ?? undefined;

/** A fact as a search looks at it. Its period is read afresh, so one placed since it was recorded is judged by where it
 *  now lies. */
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
// canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
function candidate(state: MoneyState, ctx: CallContext, held: Row): Candidate {
  const row = rowNow(state, ctx, held);
  const id = text(row.id);
  const [payer, payee] = [json<Party>(row.payer), json<Party>(row.payee)];
  const figure = figureOf(row);
  const buys = row.buys === null ? null : json<NonNullable<MoneyFact["buys"]>>(row.buys);
  const { period, fiscal } = json<AccountingPeriod>(row.period);
  const concerned = () => concernsSeen(state, ctx, id);
  const concerning = (prefix: string) => keys(...concerned().filter((one) => one.startsWith(prefix)));
  const under = passageUnder(state, ctx, row);
  return {
    place: { at: text(row.made_at), id },
    type: MONEY_FACT_TYPE,
    concerns: () => {
      const parties = [payer, payee].flatMap((one) => (one.stated ? [one.entity, one.fund, one.account] : []));
      const entities = concerned().filter((one) => !one.startsWith("EVT-") && !one.startsWith("LIN-"));
      return [...new Set([...parties.filter((one) => one !== null), ...entities])] as readonly Id<string>[];
    },
    cites: () => (under === null ? [] : [{ document: under.document as Id<string>, extent: under.extent as never }]),
    texts: () =>
      [...written(payer), ...written(payee), buys?.what, figure.asRead, fiscal?.label].filter(
        (one): one is string => typeof one === "string",
      ),
    field: (name) => {
      switch (name) {
        case "amount":
          return amountHolding(figure);
        case "basis":
          return row.basis === "undetermined" ? { holds: "undetermined" } : keys(text(row.basis));
        case "currency":
        case "kind":
        case "phase":
        case "stage":
        case "debt_part":
        case "balance_class":
        case "method":
          return keys(textOrNull(row[name]));
        case "payer":
          return partyKeys(payer);
        case "payee":
          return partyKeys(payee);
        case "event":
          return concerning("EVT-");
        case "line":
          return concerning("LIN-");
        case "grade":
          return { holds: "grade", letter: readingGrade(state, row).letter };
        case "recorded":
          return madeAt(text(row.made_at));
        default:
          return null;
      }
    },
    valid: () => validityOf(period as DateTime | null),
    shown: () =>
      parts({
        ...("low" in figure ? { amount_low: figure.low, amount_high: figure.high } : { amount: signed(figure) }),
        as_printed: figure.asRead,
        currency: text(row.currency),
        kind: text(row.kind),
        phase: text(row.phase),
        stage: partIn(textOrNull(row.stage)),
        basis: row.basis === "undetermined" ? null : text(row.basis),
        debt_part: partIn(textOrNull(row.debt_part)),
        balance_class: partIn(textOrNull(row.balance_class)),
        fiscal_label: fiscal?.label,
        payer_as_written: payer.stated ? partIn(payer.asWritten) : undefined,
        payer_identifier: payer.stated ? payer.identifier?.value : undefined,
        payee_as_written: payee.stated ? partIn(payee.asWritten) : undefined,
        payee_identifier: payee.stated ? payee.identifier?.value : undefined,
        buys: buys?.what,
        method: text(row.method),
        recorded: text(row.made_at),
      }),
    grounds: () => {
      const ends = partiesGrade(state, ctx, row);
      return {
        basis: { cites: under === null ? [] : [under.document as Id<string>] },
        grade: readingGrade(state, row),
        ...(ends === null ? {} : { ends }),
      };
    },
  };
}

/** The standing facts the call may see, in the order recorded, read a few at a time so a look stops where it is told
 *  to. */
// canon:m6svhy — A money fact follows its source's visibility
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
function facts(state: MoneyState, ctx: CallContext): Source {
  return function* (after) {
    let { at, id } = after ?? { at: "", id: "" };
    for (;;) {
      const rows = state.rows(
        sql`SELECT * FROM ${FACT} WHERE (made_at, id) > (${at}, ${id}) ORDER BY made_at, id LIMIT ${ROWS}`,
      );
      for (const row of rows)
        if (withdrawnOf(state, text(row.id)) === null && factSeen(state, ctx, row)) yield candidate(state, ctx, row);
      const last = rows.at(-1);
      if (last === undefined || rows.length < ROWS) return;
      [at, id] = [text(last.made_at), text(last.id)];
    }
  };
}

/** The standing facts whose own source is a passage of a document the call may see, with who recorded each. */
function* recordedIn(state: MoneyState, ctx: CallContext, document: string): Iterable<RecordedAt> {
  if (!state.sees(ctx, document)) return;
  for (const row of state.rows(sql`SELECT * FROM ${FACT} WHERE source_document = ${document} ORDER BY made_at, id`)) {
    const source = json<FactSource>(row.source);
    if (!("passage" in source) || withdrawnOf(state, text(row.id)) !== null) continue;
    yield {
      record: text(row.id) as Id<string>,
      type: MONEY_FACT_TYPE,
      extent: source.passage.extent as never,
      recordedBy: text(row.author) as RecordedAt["recordedBy"],
    };
  }
}

/** What money declares to a search. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const moneyFind = (state: MoneyState): FindDeclaration => ({
  fields: MONEY_FIND_FIELDS,
  find: (ctx, ask) => find(facts(state.serve(), ctx), ask, state.zone(), MONEY_LOOK_MAX, /^\d{4}-/, MONEY_FIND_FIELDS),
  count: (ctx, ask) => ({ ok: true, value: count(facts(state.serve(), ctx), ask, state.zone(), MONEY_LOOK_MAX) }),
  recordedAt: (ctx, ask) => ({
    ok: true,
    value: recordedAt(recordedIn(state.serve(), ctx, ask.document), ask, MONEY_LOOK_MAX),
  }),
});
