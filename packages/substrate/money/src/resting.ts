// What of money rests on documents that are about to be limited to some projects. A fact is seen as its one source is,
// so it goes with its document; what a member did with it, and what else names it, may stay behind.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  documentOutside,
  type KeptOnDocuments,
  type LimitAsked,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { eventsOutside } from "@civicsmith/substrate-time";
import type { Money, MoneyFactId } from "../contract.ts";
import { factRow, tablePassage } from "./facts.ts";
import { text } from "./shapes.ts";
import { MoneyState } from "./state.ts";
import { CONCERN, FACT, SET_ACT, WITHDRAWAL } from "./tables.ts";

const listed = (ids: Iterable<string>): string => JSON.stringify([...ids]);

/** How a fact's row stands, `null` where the document of its table is not told. */
// canon:m6svhy — A money fact follows its source's visibility
function standsBy(state: MoneyState, ctx: CallContext, document: (bundle: Id<string>) => StandsOutside) {
  const tables = new Map<string, StandsOutside | null>();
  return (row: Row): StandsOutside | null => {
    if (row.sight_document !== null) return document(text(row.sight_document) as Id<string>);
    const key = `${row.sight_table} ${row.sight_binding}`;
    let stands = tables.get(key);
    if (stands === undefined) {
      const passage = tablePassage(state, ctx, row);
      stands = passage === null ? null : document(passage.document as Id<string>);
      tables.set(key, stands);
    }
    return stands;
  };
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function factsOutside(
  money: Money,
  whole: () => CallContext,
  asked: LimitAsked,
): (fact: Id<string>) => StandsOutside | null {
  const state = MoneyState.of(money);
  const stands = standsBy(state, whole(), documentOutside(state.record, asked));
  return (fact) => {
    const row = factRow(state, fact);
    return row === null ? "apart" : stands(row);
  };
}

export const factsConcerning = (money: Money, targets: readonly Id<string>[]): readonly MoneyFactId[] =>
  MoneyState.of(money)
    .rows(
      sql`SELECT DISTINCT fact FROM ${CONCERN} WHERE target IN (SELECT value FROM json_each(${listed(targets)})) AND fact NOT IN (SELECT fact FROM ${WITHDRAWAL}) ORDER BY fact`,
    )
    .map((row) => text(row.fact) as MoneyFactId);

/** The events a standing fact concerns that go with the documents. */
function goingEvents(state: MoneyState, asked: LimitAsked): readonly Id<string>[] {
  const outside = eventsOutside(state.time, asked);
  return state
    .rows(sql`SELECT DISTINCT target FROM ${CONCERN} WHERE target LIKE 'EVT-%'`)
    .map((row) => text(row.target) as Id<string>)
    .filter((event) => outside(event) === "goes");
}

/** What rests on facts that go with their documents: what cites one, each trail or attribution a member put one in or
 *  left one out of, and each standing fact that adjusts one; and, of the events given that go, each standing fact
 *  that concerns one. `null` where one of those facts itself stands no one can tell how. */
function restingOn(
  money: Money,
  asked: LimitAsked,
  stands: (row: Row) => StandsOutside | null,
  going: ReadonlySet<string>,
  events: readonly Id<string>[],
): readonly Id<string>[] | null {
  const state = MoneyState.of(money);
  const kept: KeptOnDocuments[] = [...going].map((id) => ({ id: id as Id<string>, on: ["goes"] }));
  const naming = [
    ...state
      .rows(
        sql`SELECT id FROM ${FACT} WHERE adjusts IN (SELECT value FROM json_each(${listed(going)})) AND id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
      )
      .map((row) => text(row.id)),
    ...factsConcerning(money, events),
  ];
  for (const id of new Set(naming)) {
    const row = factRow(state, id);
    const its = row === null ? "hidden" : stands(row);
    if (its === null) return null;
    if (its !== "goes") kept.push({ id: id as Id<string>, on: [its, "goes"] });
  }
  for (const row of state.rows(
    sql`SELECT DISTINCT money_set FROM ${SET_ACT} WHERE fact IN (SELECT value FROM json_each(${listed(going)}))`,
  ))
    kept.push({ id: text(row.money_set) as Id<string>, on: ["goes", "apart"] });
  return restingOutside(state.record, asked, kept);
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const factsResting =
  (money: Money, whole: () => CallContext): RestingReader =>
  (documents, within, projects) => {
    const state = MoneyState.of(money);
    const asked = { documents, within, projects };
    const stands = standsBy(state, whole(), documentOutside(state.record, asked));
    const [going, untold] = [new Set<string>(), new Set<string>()];
    for (const row of state.rows(
      sql`SELECT id, sight_document, sight_table, sight_binding FROM ${FACT} WHERE sight_document IS NULL OR sight_document IN (SELECT value FROM json_each(${listed(documents)}))`,
    )) {
      const its = stands(row);
      if (its === "goes") going.add(text(row.id));
      else if (its === null) untold.add(text(row.id));
    }
    // A fact whose table names no document may be of one of these. That matters only where something rests on it.
    if (untold.size > 0 && restingOn(money, asked, stands, untold, [])?.length !== 0) return null;
    return restingOn(money, asked, stands, going, goingEvents(state, asked));
  };
