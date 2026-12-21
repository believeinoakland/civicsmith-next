// The change feed's positions as a read under a context gives them: each row's order in its scope's feed, passed
// through a keyed permutation, so that two positions a reader is shown tell nothing of how many changes lie between
// them, and only the record, holding the key, reads one back.
import { sha256 } from "@civicsmith/kernel-grammar";
import { type Randomness, sql } from "@civicsmith/kernel-store";
import { query, type Reach } from "./rows.ts";
import { FEED_KEYS } from "./tables.ts";
import { write } from "./write.ts";

/** The bits of each half of a position; a feed's order is below 2 to the power of twice this. */
const HALF = 26;
const SPAN = 2 ** HALF;
const ROUNDS = 8;

/** The key the feed's positions are made under where the reach is, or `null` before its first change. */
export function feedKey(reach: Reach): string | null {
  const [row] = query(reach, sql`SELECT key FROM ${FEED_KEYS} WHERE project IS ${reach.project}`);
  return row === undefined ? null : String(row.key);
}

/** Makes the key where the reach is, from the randomness the record was given, if none is held yet; in the commit of
 *  the feed's first change. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function keepFeedKey(reach: Reach, randomness: Randomness): void {
  if (feedKey(reach) !== null) return;
  const bytes = new Uint8Array(32);
  randomness.fill(bytes);
  const key = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  write(reach, sql`INSERT INTO ${FEED_KEYS} (project, key) VALUES (${reach.project}, ${key})`);
}

// One round's value: the leading bits of the digest of the key, the round and the half it is given.
const round = (key: string, i: number, half: number): number =>
  Number.parseInt(sha256(`${key}:${i}:${half}`).slice(0, 8), 16) % SPAN;

/** The position a reader is shown for a row of that order: a Feistel permutation of it under the key. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function hidePosition(key: string, order: number): number {
  let left = Math.floor(order / SPAN);
  let right = order % SPAN;
  for (let i = 0; i < ROUNDS; i++) [left, right] = [right, (left ^ round(key, i, right)) >>> 0];
  return left * SPAN + right;
}

/** The order of the row a position shown names, or `null` for a value that no position is. */
export function readPosition(key: string, position: number): number | null {
  if (!Number.isSafeInteger(position) || position < 0 || position >= SPAN * SPAN) return null;
  let left = Math.floor(position / SPAN);
  let right = position % SPAN;
  for (let i = ROUNDS - 1; i >= 0; i--) [left, right] = [(right ^ round(key, i, left)) >>> 0, left];
  return left * SPAN + right;
}
