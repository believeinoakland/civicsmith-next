// What a new reading does to the pieces and attestations that rested on the earlier one, and the feed that tells the
// packages that cite.

import type { ContentAddress } from "@civicsmith/found-passages";
import { type CanonicalChain, canonicalChain } from "@civicsmith/found-text-chain";
import type { ReadingChanged } from "@civicsmith/intake-acquisition";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Contents, StalePosition } from "../contract.ts";
import type { Rests } from "./pieces.ts";
import { asText, keyOf } from "./places.ts";
import { add, ContentState, nextPosition, runIn } from "./state.ts";
import { ATTESTATION, ATTESTATION_STALE, PIECE, STALE } from "./tables.ts";
import { FEED_MOST, idOf, limitOf } from "./values.ts";
import { canonicalOf } from "./viewer.ts";

/** Marks what rested on another chain than the one there is now, at one place or, with `null`, in the whole document's
 *  text. What was stale already is marked anew where it was the reading before's again. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
function markStale(
  state: ContentState,
  tx: Transaction,
  document: string,
  over: { readonly rests: Rests; readonly canon: string | null },
  before: CanonicalChain | null,
  now: CanonicalChain | null,
): void {
  const { rests, canon } = over;
  const at = state.instant();
  const moved = runIn(
    tx,
    sql`SELECT p.address FROM ${PIECE} p LEFT JOIN ${STALE} s ON s.document = p.document AND s.address = p.address WHERE p.document = ${document} AND p.rests = ${rests} AND (${canon} IS NULL OR p.canon = ${canon}) AND p.chain IS NOT ${now} AND (s.at IS NULL OR p.chain IS ${before}) ORDER BY p.place_order, p.address`,
  );
  for (const { address = null } of moved)
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${STALE} (document, address, at, position) VALUES (${document}, ${address}, ${at}, ${nextPosition(state, tx, "stale")})`,
    );
  // canon:jzrssh — When the chain moves, an attestation becomes stale and is not deleted
  const attested = runIn(
    tx,
    sql`SELECT a.id FROM ${ATTESTATION} a LEFT JOIN ${ATTESTATION_STALE} s ON s.id = a.id WHERE a.document = ${document} AND a.rests = ${rests} AND (${canon} IS NULL OR a.canon = ${canon}) AND a.chain IS NOT ${now} AND s.id IS NULL`,
  );
  for (const { id = null } of attested) add(tx, ATTESTATION_STALE, { id, document, at });
}

/** Joins the transaction in which acquisition changes a document's reading. A reading that gave no chain marks
 *  nothing: it found nothing better than what there was. */
export function readingChanged(state: ContentState, open: Transaction, changed: ReadingChanged): void {
  const tx = state.join(open);
  const { document, before, now, pictures } = changed;
  const chain = canonicalOf(now.chain);
  if (chain !== null)
    markStale(state, tx, document, { rests: "reading", canon: null }, canonicalOf(before?.chain ?? null), chain);
  for (const { place, ...read } of pictures) {
    if (place.kind !== "image") continue;
    const canon = keyOf(asText(place));
    const [was, is] = [read.before, read.now].map((one) => (one === null ? null : canonicalChain(one)));
    markStale(state, tx, document, { rests: "picture", canon }, was ?? null, is ?? null);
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
