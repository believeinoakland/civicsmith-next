// What here rests on documents about to be limited to some projects, by no edge of the record, and how a fact would then
// stand. A fact is seen with its one source, so it goes with the document that source is in, the captured one its table
// was read from included. Where a table's binding names no document, what turns on it can't be told, and is `null`.
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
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
import { concernsOf, factRow, tablePassage } from "./facts.ts";
import { text } from "./shapes.ts";
import { MoneyState } from "./state.ts";
import { CHECK_PARAMETER, CONCERN, DETECTOR_VERSION, FACT, FUND_TYPE, SET_ACT, WITHDRAWAL } from "./tables.ts";

/** Something still seen outside the projects, part of which goes with the documents. */
const LEFT_BEHIND: readonly StandsOutside[] = ["apart", "goes"];

const listed = (ids: Iterable<string>): string => canonicalJson([...new Set(ids)] as JsonValue);

/** Whether two facts are rows read through one binding of one table, so that they stand alike whatever it names. */
const ofOneTable = (a: Row, b: Row): boolean =>
  a.sight_table !== null && a.sight_table === b.sight_table && a.sight_binding === b.sight_binding;

/** How facts stand once the documents asked are limited. */
class Outside {
  readonly #state: MoneyState;
  readonly #whole: () => CallContext;
  readonly #document: (bundle: Id<string>) => StandsOutside;
  readonly #tables = new Map<string, StandsOutside | null>();
  readonly event: (event: Id<string>) => StandsOutside;

  constructor(state: MoneyState, whole: () => CallContext, asked: LimitAsked) {
    this.#state = state;
    this.#whole = whole;
    this.#document = documentOutside(state.record, asked);
    this.event = eventsOutside(state.time, asked);
  }

  /** A fact as its source shows it; `null` where the document of its table is not told. */
  // canon:m6svhy — A money fact follows its source's visibility
  source(row: Row): StandsOutside | null {
    if (row.sight_document !== null) return this.#document(text(row.sight_document) as Id<string>);
    const key = `${row.sight_table}:${row.sight_binding}`;
    const known = this.#tables.get(key);
    if (known !== undefined) return known;
    const passage = tablePassage(this.#state, this.#whole(), row);
    const stands = passage === null ? null : this.#document(passage.document as Id<string>);
    this.#tables.set(key, stands);
    return stands;
  }

  /** What a fact names beside its source: the fact it adjusts, and each event it concerns. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  named(row: Row): "loses" | "apart" | null {
    const adjusted = factRow(this.#state, row.adjusts);
    const beneath = adjusted === null || ofOneTable(adjusted, row) ? "apart" : this.source(adjusted);
    if (beneath === "goes") return "loses";
    const events = concernsOf(this.#state, text(row.id)).filter((id) => id.startsWith("EVT-"));
    if (events.some((id) => this.event(id) === "goes")) return "loses";
    return beneath === null ? null : "apart";
  }
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function factsOutside(
  money: Money,
  whole: () => CallContext,
  asked: LimitAsked,
): (fact: Id<string>) => StandsOutside | null {
  const state = MoneyState.of(money).serve();
  const outside = new Outside(state, whole, asked);
  return (id) => {
    const row = factRow(state, id);
    if (row === null) return "apart";
    const source = outside.source(row);
    return source === "apart" ? outside.named(row) : source;
  };
}

/** How many kept things the record is asked of at once: it binds their ids to one statement, which holds fewer than a
 *  ledger may have. */
const ASKED_AT_ONCE = 20_000;

/** What rests on the documents of all that is kept: each kept thing is judged by itself, so the parts add up. */
function restingAll(state: MoneyState, asked: LimitAsked, kept: readonly KeptOnDocuments[]): readonly Id<string>[] {
  const told: Id<string>[] = [];
  for (let from = 0; from < kept.length; from += ASKED_AT_ONCE)
    for (const id of restingOutside(state.record, asked, kept.slice(from, from + ASKED_AT_ONCE))) told.push(id);
  return told;
}

/** What governs for the whole team by a passage of the documents listed, as JSON: a fund's type, told by the fund; a
 *  check's parameter, by the contract it is stated for, or by the check where it is for every contract; and a detector's
 *  current version. One that a later act replaced governs nothing, and is read by nobody. */
// canon:44bnqh — A fund's type is held by the money dimension, set by a member's act
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
// canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
const statedBy = (state: MoneyState, limited: string): readonly string[] =>
  state
    .rows(
      sql`SELECT fund AS id FROM ${FUND_TYPE} WHERE seq IN (SELECT max(seq) FROM ${FUND_TYPE} GROUP BY fund) AND json_extract(basis, '$.passage.document') IN (SELECT value FROM json_each(${limited})) UNION SELECT CASE contract WHEN '' THEN check_name ELSE contract END FROM ${CHECK_PARAMETER} WHERE seq IN (SELECT max(seq) FROM ${CHECK_PARAMETER} GROUP BY check_name, name, contract) AND json_extract(cites, '$.passage.document') IN (SELECT value FROM json_each(${limited})) UNION SELECT v.detector FROM ${DETECTOR_VERSION} v, json_each(v.parameters) p WHERE v.version = (SELECT max(x.version) FROM ${DETECTOR_VERSION} x WHERE x.detector = v.detector) AND json_extract(p.value, '$.cites.passage.document') IN (SELECT value FROM json_each(${limited}))`,
    )
    .map((row) => text(row.id));

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:m6svhy — A money fact follows its source's visibility
export function factsResting(money: Money, whole: () => CallContext): RestingReader {
  const state = MoneyState.of(money);
  return (documents, within, projects) => {
    state.serve();
    const asked = { documents, within, projects };
    const outside = new Outside(state, whole, asked);
    const limited = listed(documents);
    const kept: KeptOnDocuments[] = [];
    const doubtful: KeptOnDocuments[] = [];
    // A document's own facts, and those of each table by the binding it was read through. A ledger's facts may be more
    // than one statement can be given, so no list of them all is bound.
    for (const group of state.rows(
      sql`SELECT DISTINCT sight_document, sight_table, sight_binding FROM ${FACT} WHERE sight_document IS NULL OR sight_document IN (SELECT value FROM json_each(${limited}))`,
    )) {
      const stands = outside.source(group);
      if (stands !== "goes" && stands !== null) continue;
      const into = stands === null ? doubtful : kept;
      for (const row of state.rows(
        sql`SELECT id FROM ${FACT} WHERE sight_document IS ${group.sight_document ?? null} AND sight_table IS ${group.sight_table ?? null} AND sight_binding IS ${group.sight_binding ?? null}`,
      ))
        into.push({ id: text(row.id) as Id<string>, on: ["goes"] });
    }
    const left = new Set<string>();
    for (const act of state.rows(
      sql`SELECT DISTINCT s.money_set, f.sight_document, f.sight_table, f.sight_binding FROM ${SET_ACT} s JOIN ${FACT} f ON f.id = s.fact WHERE f.sight_document IS NULL OR f.sight_document IN (SELECT value FROM json_each(${limited}))`,
    )) {
      const stands = outside.source(act);
      if (stands === null) return null;
      if (stands === "goes") left.add(text(act.money_set));
    }
    const events = state
      .rows(sql`SELECT DISTINCT target FROM ${CONCERN} WHERE target LIKE 'EVT-%'`)
      .map((row) => text(row.target) as Id<string>)
      .filter((event) => outside.event(event) === "goes");
    for (const row of state.rows(
      sql`SELECT f.id, f.adjusts, f.sight_document, f.sight_table, f.sight_binding FROM ${FACT} f LEFT JOIN ${FACT} a ON a.id = f.adjusts WHERE f.id NOT IN (SELECT fact FROM ${WITHDRAWAL}) AND ((a.id IS NOT NULL AND (a.sight_document IS NULL OR a.sight_document IN (SELECT value FROM json_each(${limited})))) OR f.id IN (SELECT fact FROM ${CONCERN} WHERE target IN (SELECT value FROM json_each(${listed(events)}))))`,
    )) {
      const source = outside.source(row);
      if (source === "goes" || source === "hidden") continue;
      const named = outside.named(row);
      if (named === "apart") continue;
      if (source === null || named === null) return null;
      left.add(text(row.id));
    }
    for (const id of statedBy(state, limited)) left.add(id);
    for (const id of left) kept.push({ id: id as Id<string>, on: LEFT_BEHIND });
    // What cites a fact that may go with the documents may rest on them.
    if (restingAll(state, asked, doubtful).length > 0) return null;
    return restingAll(state, asked, kept);
  };
}

export function factsConcerning(money: Money, targets: readonly Id<string>[]): readonly MoneyFactId[] {
  return MoneyState.of(money)
    .serve()
    .rows(
      sql`SELECT DISTINCT fact FROM ${CONCERN} WHERE target IN (SELECT value FROM json_each(${listed(targets)})) AND fact NOT IN (SELECT fact FROM ${WITHDRAWAL}) ORDER BY fact`,
    )
    .map((row) => text(row.fact) as MoneyFactId);
}
