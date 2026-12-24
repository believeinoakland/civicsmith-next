// The reading a document has now, in the shape `found/reading` begins another from.
import type { HeldReading, ReadingProvenance } from "@civicsmith/found-reading";
import { pagesAfter } from "../body.ts";
import { chainOf, readingLong } from "../documents.ts";
import type { HeldText } from "../standing.ts";
import type { State } from "../state.ts";

export function heldReading(state: State, of: HeldText): HeldReading {
  const pages = pagesAfter(state, of, -1, Number.MAX_SAFE_INTEGER);
  return {
    pages: pages.map(({ record, units, words }) => ({ ...record, units, words })),
    chain: chainOf(state, of.document, of.reading),
    texts: pages.flatMap(({ record, ownText }) => (ownText === null ? [] : [{ page: record.page, text: ownText }])),
    provenance: readingLong(state, of.document, of.reading, "provenance") as ReadingProvenance | null,
  };
}
