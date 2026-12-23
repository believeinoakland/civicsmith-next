// One look at the documents or the team's items the index holds: rows read in an order through the call's sight, each
// judged; and, where words were asked and no field orders them, all those gone through put by relevance.
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { Call } from "./call.ts";
import type { Fragment } from "./gate.ts";
import { documentParts, meets, meetsAny, type Verdict } from "./judging.ts";
import { type Found, givenBefore, type Look, type Looked } from "./looking.ts";
import { type At, keyset, merged } from "./ordering.ts";
import type { Asked, Way } from "./plan.ts";
import { type Counted, countersOf, countsIn, relevances, soughtAll, soughtAny, soughtFor, termsOf } from "./tokens.ts";
import { byText, LOOK_CHARS, LOOK_THINGS } from "./values.ts";

/** How many rows are read, and judged, at once. */
const ROWS = 200;

export type Rows = {
  /** What the engine is asked for, `null` for every row. */
  readonly sought: string | null;
  readonly past: Fragment;
  readonly order: Fragment;
  readonly limit: number;
};

/** What a look needs to know of the rows of one table. */
export type Table<T> = {
  /** A column rows are ordered by and what a row holds there, or `null` for none of that name. */
  readonly column: (name: string) => { readonly by: Fragment; readonly of: (row: T) => string | number | null } | null;
  readonly idColumn: Fragment;
  readonly id: (row: T) => Id<string>;
  /** The rows the index has not caught up with. */
  readonly others: () => readonly T[];
  readonly rows: (asked: Rows) => readonly T[];
  /** Whether a row is where the call looks and what it is narrowed to. */
  readonly admits: (row: T) => boolean;
  readonly own: (call: Call, row: T, part: Asked) => Verdict;
  /** The documents a row rests on that the call sees; those of them by which it is looked for, whichever batch each is
   *  in; and those of this batch, of which it is asked. */
  readonly rests: (row: T) => readonly Id<string>[];
  readonly lookedFor: (row: T) => readonly Id<string>[];
  readonly documents: (row: T) => readonly Id<string>[];
  /** Its words as the index keeps them, and how much text it brings with it. */
  readonly kept: (row: T) => string;
  readonly size: (row: T) => number;
};

/** What the engine is asked for by several ways: the words every one of them needs. */
export const soughtByWays = (ways: readonly Way[]) =>
  soughtAny(ways.map((way) => soughtAll(way.map((part) => (part.by === "words" ? soughtFor(part.words) : null)))));

/** The words of ways that a thing's relevance is told by. */
export const countersIn = (ways: readonly Way[]): readonly string[] =>
  countersOf(ways.flatMap((way) => way.flatMap((part) => (part.by === "words" ? termsOf(part.words) : []))));

// canon:gtsnmp — The default order is relevance
// canon:13fwm1 — The tally is bounded and publishes its bound
export function indexLook<T>(call: Call, look: Look, table: Table<T>): Looked<T> {
  const { ask, ways, earlier } = look;
  const { order } = ask;
  const column = (order.by === "field" ? table.column(order.field) : null) ?? table.column("changed");
  if (column === null) throw new TypeError("find: a table has no order of its own");
  const descending = order.by === "field" ? order.descending : true;
  const at = (row: T): At => [column.of(row), table.id(row)];
  const sought = soughtByWays(ways)?.match ?? null;
  const rows = merged(
    (after, limit) => table.rows({ sought, ...keyset(column.by, table.idColumn, descending, after), limit }),
    table.others(),
    at,
    descending,
    look.from as At | null,
    ROWS,
  );

  const isRanked = order.by === "relevance";
  const counters = isRanked ? countersIn(ways) : [];
  const parts = documentParts([...ways, ...earlier]);
  const found: (Found<T> & { readonly counted: Counted | null })[] = [];
  let through = 0;
  let characters = 0;
  let last: At | null = null;
  /** Judges the rows read, stopping at one past what is enough; answers whether it stopped. */
  const judge = (group: readonly T[]): boolean => {
    if (parts.length > 0) call.facts.ready(parts, group.flatMap(table.rests));
    for (const row of group) {
      last = at(row);
      through += 1;
      characters += table.size(row);
      const own = (part: Asked): Verdict => table.own(call, row, part);
      const documents = table.documents(row);
      const verdict = meetsAny(ways, (way) => meets(call, way, own, documents));
      if (verdict === false) continue;
      const all = table.lookedFor(row);
      if (givenBefore(call, look, own, all)) continue;
      if (earlier.some((way) => meets(call, way, own, all) !== false)) continue;
      const kept = counters.length === 0 ? null : table.kept(row);
      const counted = kept === null ? null : { counts: countsIn(kept, counters), length: kept.split(" ").length };
      const place = isRanked ? {} : { at: last };
      found.push({ id: table.id(row), thing: row, undetermined: verdict, counted, ...place });
      if (!isRanked && found.length > look.enough) return true;
    }
    return false;
  };

  let group: T[] = [];
  let isEnough = false;
  let isCut = false;
  for (const row of rows) {
    if (through + group.length >= LOOK_THINGS || characters >= LOOK_CHARS) {
      isCut = true;
      break;
    }
    // One the call is not narrowed to costs a look nothing.
    if (!table.admits(row)) continue;
    group.push(row);
    if (group.length < ROWS) continue;
    isEnough = judge(group);
    group = [];
    if (isEnough) break;
  }
  if (!isEnough && group.length > 0) isEnough = judge(group);
  const next: JsonValue = isEnough || isCut ? last : null;
  return { found: isRanked ? ranked(found) : found, cut: isCut && !isEnough, next };
}

/** Things by relevance, those of equal relevance by their ids. */
// canon:ne30sk — Relevance is published as an order, never as a score
export function ranked<F extends { readonly id: string; readonly counted: Counted | null }>(
  found: readonly F[],
): readonly F[] {
  const scores = relevances(found.map(({ counted }) => counted ?? { counts: [], length: 0 }));
  return found
    .map((one, n) => ({ one, score: scores[n] ?? 0 }))
    .sort((a, b) => b.score - a.score || byText(a.one.id, b.one.id))
    .map(({ one }) => one);
}
