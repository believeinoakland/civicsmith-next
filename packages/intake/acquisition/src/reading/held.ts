// The reading a document has now, in the shape `found/reading` begins another from.
import type { HeldReading, ReadingProvenance } from "@civicsmith/found-reading";
import { comeOf, isFurther, pagesAfter } from "../body.ts";
import { chainOf, type DocumentRow, hasEnded, landedFirst, readingLong, standingText } from "../documents.ts";
import { isOwed } from "../queue.ts";
import type { HeldText } from "../standing.ts";
import type { State } from "../state.ts";

/** The text whose pages a reading keeps: the one that stands; or, while a first reading goes on, that of its bodies which
 *  had come furthest. Begun again more than once it may have landed less, by then, than a body that it took the place of,
 *  which is held until its pages are read anew. It is told by what is held alone, so a copy put back finds the same. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function furthest(state: State, row: DocumentRow): HeldText | null {
  const { document } = row;
  const text = standingText(row);
  if (text === null) return null;
  const others = hasEnded(row)
    ? []
    : landedFirst(state, document).filter(
        ({ body }) => body !== text.body && !isOwed(state, document, "clearing", `body:${body}`),
      );
  const come = (one: { readonly body: number }) => comeOf(state, { document, body: one.body });
  const held = others.reduce((most, one) => (isFurther(come(one), come(most)) ? one : most), text);
  return { document, row, ...held };
}

export function heldReading(state: State, of: HeldText): HeldReading {
  const pages = pagesAfter(state, of, -1, Number.MAX_SAFE_INTEGER);
  return {
    pages: pages.map(({ record, units, words }) => ({ ...record, units, words })),
    chain: chainOf(state, of.document, of.reading),
    texts: pages.flatMap(({ record, ownText }) => (ownText === null ? [] : [{ page: record.page, text: ownText }])),
    provenance: readingLong(state, of.document, of.reading, "provenance") as ReadingProvenance | null,
  };
}
