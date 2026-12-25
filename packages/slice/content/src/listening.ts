// What a new reading does to the pieces and attestations that rested on the earlier one, and the feed that tells the
// packages that cite.

import type { ContentAddress } from "@civicsmith/found-passages";
import type { CanonicalChain } from "@civicsmith/found-text-chain";
import type { ReadingChanged } from "@civicsmith/intake-text";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Contents, StalePosition } from "../contract.ts";
import type { Rests } from "./pieces.ts";
import { asText, keyOf } from "./places.ts";
import { add, ContentState, nextPosition, runIn } from "./state.ts";
import { ATTESTATION, ATTESTATION_STALE, PIECE, STALE } from "./tables.ts";
import { bit, FEED_MOST, idOf, limitOf } from "./values.ts";
import { canonicalOf } from "./viewer.ts";

/** Marks what rested on another chain than the one there is now, at one place or, with `null`, in the whole document's
 *  text; where its text was cleared (`now` is `null`), all that rested on any, a whole that holds no text included.
 *  What was stale already is marked anew where it was the reading before's again, which nothing is where there was none
 *  (`before` is `null`), as after a text was cleared. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
function markStale(
  state: ContentState,
  tx: Transaction,
  document: string,
  over: { readonly rests: Rests; readonly canon: string | null },
  before: { readonly chain: CanonicalChain | null } | null,
  now: { readonly chain: CanonicalChain | null } | null,
): void {
  const { rests, canon } = over;
  const [isCleared, chain] = [bit(now === null), now?.chain ?? null];
  const at = state.instant();
  const moved = runIn(
    tx,
    sql`SELECT p.address FROM ${PIECE} p LEFT JOIN ${STALE} s ON s.document = p.document AND s.address = p.address WHERE p.document = ${document} AND p.rests = ${rests} AND (${canon} IS NULL OR p.canon = ${canon}) AND (${isCleared} OR p.chain IS NOT ${chain}) AND (s.at IS NULL OR (${bit(before !== null)} AND p.chain IS ${before?.chain ?? null})) ORDER BY p.place_order, p.address`,
  );
  for (const { address = null } of moved)
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${STALE} (document, address, at, position) VALUES (${document}, ${address}, ${at}, ${nextPosition(state, tx, "stale")})`,
    );
  // canon:jzrssh — When the chain moves, an attestation becomes stale and is not deleted
  const attested = runIn(
    tx,
    sql`SELECT a.id FROM ${ATTESTATION} a LEFT JOIN ${ATTESTATION_STALE} s ON s.id = a.id WHERE a.document = ${document} AND a.rests = ${rests} AND (${canon} IS NULL OR a.canon = ${canon}) AND (${isCleared} OR a.chain IS NOT ${chain}) AND s.id IS NULL`,
  );
  for (const { id = null } of attested) add(tx, ATTESTATION_STALE, { id, document, at });
}

/** Joins the transaction in which a document's reading changes. The chains alone say what is marked: one reading may be
 *  told of again with another chain, as more of its pages land, and a piece is at an address of the whole chain,
 *  whichever pages those are. A reading that holds no text and took the earlier one's place marks what rested on that
 *  one's chain; one that failed took no place, and is never told of. A text cleared marks all that rested on it. */
export function readingChanged(state: ContentState, open: Transaction, changed: ReadingChanged): void {
  const tx = state.join(open);
  const { document, before, now, pictures } = changed;
  const chained = (one: ReadingChanged["now"]) => (one === null ? null : { chain: canonicalOf(one.chain) });
  markStale(state, tx, document, { rests: "reading", canon: null }, chained(before), chained(now));
  for (const { place, ...read } of pictures) {
    if (place.kind !== "image") continue;
    const canon = keyOf(asText(place));
    markStale(
      state,
      tx,
      document,
      { rests: "picture", canon },
      { chain: canonicalOf(read.before) },
      { chain: canonicalOf(read.now) },
    );
  }
}

// canon:0ksj1k — When a capture is read again, a reference keeps pointing at the content it pointed at
export function staleAfter(contents: Contents, after: StalePosition | null, limit: number) {
  const rows = ContentState.of(contents).rows(
    sql`SELECT * FROM ${STALE} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const stale = rows.map((row: Row) => ({
    position: Number(row.position) as StalePosition,
    document: idOf(row.document),
    address: String(row.address) as ContentAddress,
    at: String(row.at) as Instant,
  }));
  return { stale, next: stale.at(-1)?.position ?? after };
}
