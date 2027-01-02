// What money answers to a search: its standing facts, oldest recorded first, each as the call's sight allows.
import { decimalText, type Figure, figureStandings, parseDecimal, relate } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import { type Holding, instantHeld, keysHeld, validDuring } from "@civicsmith/found-query";
import {
  type FindDeclaration,
  type FindField,
  type FindRecord,
  type FindSource,
  findField,
  findParts,
  type RecordedAt,
  recordedWithin,
  searchOver,
} from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { eventKnownAs } from "@civicsmith/substrate-time";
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
import {
  concernsSeen,
  concernsTold,
  factRow,
  factSeen,
  figureOf,
  foundOf,
  isEvent,
  isUnquoted,
  partiesGrade,
  passageUnder,
  readingGrade,
  recordedAt,
  withdrawnOf,
} from "./facts.ts";
import { inTextOf } from "./in-text.ts";
import { markOf, unprinted, unwritten } from "./kept.ts";
import { rowNow, validityOf } from "./period.ts";
import { json, text, textOrNull } from "./shapes.ts";
import { standingOf } from "./standing.ts";
import type { MoneyState } from "./state.ts";
import { FACT } from "./tables.ts";

export const MONEY_LOOK_MAX = 2000 as const;

/** How many rows one statement of a look reads. */
const ROWS = 200;

export const MONEY_FIND_FIELDS: readonly FindField[] = Object.freeze([
  findField("amount", "number"),
  findField("currency", "id"),
  findField("kind", "closed", { values: MONEY_KINDS }),
  findField("phase", "closed", { values: PHASES }),
  findField("stage", "closed", { values: STAGES }),
  findField("basis", "closed", { values: BASES }),
  findField("standing", "closed", { values: figureStandings }),
  findField("debt_part", "closed", { values: DEBT_PARTS }),
  findField("balance_class", "closed", { values: BALANCE_CLASSES }),
  findField("method", "closed", { values: METHODS }),
  findField("payer", "id", { sortable: false }),
  findField("payee", "id", { sortable: false }),
  findField("event", "id", { sortable: false }),
  findField("line", "id", { sortable: false }),
  findField("grade", "grade"),
  findField("recorded", "date"),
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
  party.stated ? keysHeld(party.entity, party.fund, party.account) : null;
const written = (party: Party): readonly (string | null)[] =>
  party.stated ? [party.asWritten, party.identifier?.value ?? null] : [];
const partIn = <T>(value: T | null): T | undefined => value ?? undefined;

/** A fact as a search looks at it: the words it was read from, where they are kept from the call, are neither searched
 *  nor shown, since a word that finds the fact is told to stand there. Its period is read afresh, so one placed since it
 *  was recorded is judged by where it now lies. */
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
// canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function candidate(state: MoneyState, ctx: CallContext, held: Row): FindRecord {
  const row = rowNow(state, ctx, held);
  const id = text(row.id);
  const isKept = isUnquoted(state, ctx, row);
  const [payer, payee] = [row.payer, row.payee].map((held) =>
    isKept ? unwritten(json<Party>(held)) : json<Party>(held),
  ) as [Party, Party];
  const figure = isKept ? unprinted(figureOf(row)) : figureOf(row);
  // Beside the figure as printed its digits need say no more; without it they say whether they are approximate.
  const isPrinted = inTextOf(row).inText?.amount !== false;
  const mark = isKept || !isPrinted ? markOf(figure) : "";
  const buys = isKept || row.buys === null ? null : json<NonNullable<MoneyFact["buys"]>>(row.buys);
  const { period, fiscal } = json<AccountingPeriod>(row.period);
  const concerned = () => concernsSeen(state, ctx, id);
  // An event by the id that stands, and by each other by which the call knew it before it was one with another.
  const eventsNamed = () =>
    concernsTold(state, ctx, id).events.flatMap((event) => [
      event.id,
      ...event.aliases.filter((one) => isEvent(one) && eventKnownAs(state.time, ctx, one as Id<string>) === one),
    ]);
  const concerning = (prefix: string) => keysHeld(...concerned().filter((one) => one.startsWith(prefix)));
  const under = passageUnder(state, ctx, row);
  const concerns = () => {
    const parties = [payer, payee].flatMap((one) => (one.stated ? [one.entity, one.fund, one.account] : []));
    const entities = concerned().filter((one) => !one.startsWith("EVT-") && !one.startsWith("LIN-"));
    return [...new Set([...parties.filter((one) => one !== null), ...entities])] as readonly Id<string>[];
  };
  const cites = () =>
    under === null ? [] : [{ document: under.document as Id<string>, extent: under.extent as never }];
  const standing = () => standingOf(state, ctx, row).standing;
  const valid = () => validityOf(period as DateTime | null);
  return {
    place: { at: recordedAt(state, ctx, row), id },
    type: MONEY_FACT_TYPE,
    concerns,
    cites,
    texts: () =>
      [...written(payer), ...written(payee), buys?.what, figure.asRead, fiscal?.label].filter(
        (one): one is string => typeof one === "string",
      ),
    field: (name) => {
      switch (name) {
        case "amount":
          return amountHolding(figure);
        case "basis":
          return row.basis === "undetermined" ? { holds: "undetermined" } : keysHeld(text(row.basis));
        case "standing":
          return standing() === "undetermined" ? { holds: "undetermined" } : keysHeld(standing());
        case "currency":
        case "kind":
        case "phase":
        case "stage":
        case "debt_part":
        case "balance_class":
        case "method":
          return keysHeld(textOrNull(row[name]));
        case "payer":
          return partyKeys(payer);
        case "payee":
          return partyKeys(payee);
        case "event":
          return keysHeld(...eventsNamed());
        case "line":
          return concerning("LIN-");
        case "grade":
          return { holds: "grade", letter: readingGrade(state, row).letter };
        case "recorded":
          return instantHeld(recordedAt(state, ctx, row));
        default:
          return null;
      }
    },
    during: (on, zone) => validDuring(valid(), on, zone),
    item: () => {
      const ends = partiesGrade(state, ctx, row);
      const { inText, beneath } = isKept ? {} : foundOf(state, row);
      return {
        record: id as Id<string>,
        type: MONEY_FACT_TYPE,
        shown: findParts({
          ...("low" in figure
            ? { amount_low: `${mark}${figure.low}`, amount_high: `${mark}${figure.high}` }
            : { amount: `${mark}${signed(figure)}` }),
          // What its passage wasn't found to print stands as its digits alone.
          as_printed: isPrinted ? figure.asRead : undefined,
          // Said only of what was not found, and never that it can't be told: then the figure stands as it does elsewhere.
          // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
          amount_unfound: inText?.amount === false ? true : undefined,
          period_unfound: inText?.period === false ? true : undefined,
          // Of the figure that this one was read from, its amount or its year or day.
          beneath_unfound: beneath?.amount === false || beneath?.period === false ? true : undefined,
          currency: text(row.currency),
          kind: text(row.kind),
          phase: text(row.phase),
          stage: partIn(textOrNull(row.stage)),
          basis: row.basis === "undetermined" ? null : text(row.basis),
          standing: standing() === "undetermined" ? null : standing(),
          debt_part: partIn(textOrNull(row.debt_part)),
          balance_class: partIn(textOrNull(row.balance_class)),
          fiscal_label: fiscal?.label,
          payer_as_written: payer.stated ? partIn(payer.asWritten) : undefined,
          payer_identifier: payer.stated ? payer.identifier?.value : undefined,
          payee_as_written: payee.stated ? partIn(payee.asWritten) : undefined,
          payee_identifier: payee.stated ? payee.identifier?.value : undefined,
          buys: buys?.what,
          method: text(row.method),
          recorded: recordedAt(state, ctx, row),
          members_only: isKept ? true : undefined,
        }),
        concerns: concerns(),
        cites: cites(),
        grounds: {
          basis: { cites: under === null ? [] : [under.document as Id<string>] },
          grade: readingGrade(state, row),
          ...(ends === null ? {} : { ends }),
        },
        valid: valid(),
      };
    },
  };
}

/** The standing facts the call may see, in the order recorded, read a few at a time so a look stops where it is told
 *  to. A place says when its fact was recorded as the call is told that (`recordedAt`), since a page names it; the look goes
 *  on from when it was. */
// canon:m6svhy — A money fact follows its source's visibility
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
function facts(state: MoneyState, ctx: CallContext): FindSource {
  return function* (after) {
    const stands = state.standing();
    let { at, id } = after ?? { at: "", id: "" };
    const from = after === null ? null : factRow(state, id);
    if (from !== null && factSeen(state, ctx, from, stands)) at = text(from.made_at);
    for (;;) {
      const rows = state.rows(
        sql`SELECT * FROM ${FACT} WHERE (made_at, id) > (${at}, ${id}) ORDER BY made_at, id LIMIT ${ROWS}`,
      );
      for (const row of rows)
        if (withdrawnOf(state, text(row.id)) === null && factSeen(state, ctx, row, stands))
          yield candidate(state, ctx, row);
      const last = rows.at(-1);
      if (last === undefined || rows.length < ROWS) return;
      [at, id] = [text(last.made_at), text(last.id)];
    }
  };
}

/** The standing facts whose own source is a passage of a document the call may see, with who recorded each. */
function* recordedIn(state: MoneyState, ctx: CallContext, document: string): Iterable<RecordedAt> {
  if (!state.sees(ctx, document)) return;
  const stands = state.standing();
  for (const row of state.rows(sql`SELECT * FROM ${FACT} WHERE source_document = ${document} ORDER BY made_at, id`)) {
    if (!stands(document, text(row.made_at) as Instant)) continue;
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
  ...searchOver(
    MONEY_FIND_FIELDS,
    () => ({ zone: state.zone(), most: MONEY_LOOK_MAX, places: /^\d{4}-/ }),
    (ctx) => facts(state.serve(), ctx),
  ),
  recordedAt: (ctx, ask) => ({
    ok: true,
    value: recordedWithin(recordedIn(state.serve(), ctx, ask.document), ask, MONEY_LOOK_MAX),
  }),
});
