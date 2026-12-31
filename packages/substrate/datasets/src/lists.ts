// Lists that may be too long for one value of a row, which the store refuses past about 2 MB: each is held in runs, read
// back whole or from a place on. A list is written once, with what it is of, and never changed.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";
import { json } from "./shapes.ts";
import type { DatasetsState } from "./state.ts";
import { HELD_LIST } from "./tables.ts";

/** Each list by what it is of: a set's ids, by its key; what a draw drew, by its key; the rows an ingest was asked for,
 *  by its key; by the number of a declaration, the acts a frozen table of acts holds, each with its grade, and
 *  what states each thing its rows tell, what each power among these rests on, which documents of all these had gone before it was made, and the places its quotations were read in; and, by an expunged document, or by one whose file gave way and when, the declarations of such
 *  tables found to have gone with it, since what a power rested on may be told no more by the time their rows may go. */
export const listOf = {
  ids: (set: string) => `ids ${set}`,
  drawn: (draw: string) => `drawn ${draw}`,
  asked: (ingest: string) => `asked ${ingest}`,
  uses: (declaration: number) => `uses ${declaration}`,
  rests: (declaration: number) => `rests ${declaration}`,
  powers: (declaration: number) => `powers ${declaration}`,
  gone: (declaration: number) => `gone ${declaration}`,
  places: (declaration: number) => `places ${declaration}`,
  went: (document: string, until: string | null) => `went ${document}${until === null ? "" : ` ${until}`}`,
} as const;

/** The most characters of JSON one run holds, well under the store's bound whatever its characters are. */
const RUN_MAX = 100_000;

/** Holds a list, in the caller's transaction; one that is held already stays as it is. An item alone longer than a run
 *  is a run of its own. */
export function holdList(tx: Transaction, list: string, items: readonly JsonValue[]): void {
  let run: string[] = [];
  let length = 0;
  let first = 0;
  const end = (next: number) => {
    if (run.length === 0) return;
    must(append(tx, HELD_LIST, { list, first, count: run.length, items: `[${run.join(",")}]` }), "a run of a list");
    run = [];
    length = 0;
    first = next;
  };
  for (const [i, item] of items.entries()) {
    const text = JSON.stringify(item);
    if (length + text.length > RUN_MAX) end(i);
    run.push(text);
    length += text.length + 1;
  }
  end(items.length);
}

/** A list whole, in its order; one that is empty, or is not held, has nothing. */
export const heldList = <T>(state: DatasetsState, list: string): readonly T[] =>
  state
    .rows(sql`SELECT items FROM ${HELD_LIST} WHERE list = ${list} ORDER BY first`)
    .flatMap((run) => json<readonly T[]>(run.items));

/** As many of a list's items as asked, from a place on, reading only the runs that hold them. */
export const heldFrom = <T>(state: DatasetsState, list: string, from: number, count: number): readonly T[] =>
  state
    .rows(
      sql`SELECT first, items FROM ${HELD_LIST} WHERE list = ${list} AND first < ${from + count} AND first + count > ${from} ORDER BY first`,
    )
    .flatMap((run) => {
      const first = Number(run.first);
      return json<readonly T[]>(run.items).slice(Math.max(0, from - first), from + count - first);
    });
