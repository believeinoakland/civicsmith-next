// Positions as a reader is shown them: each row's order in its list, passed through a permutation keyed by the scope's
// key, so that two positions tell nothing of how many rows lie between them, and only the record, holding the key,
// reads one back. The change feed, the feed of cascades and each package's own lists are keyed apart.
import { sha256 } from "@civicsmith/kernel-grammar";
import { type Randomness, sql } from "@civicsmith/kernel-store";
import type { RecordHold } from "../contract.ts";
import { Hold } from "./kernel.ts";
import { query, type Reach } from "./rows.ts";
import { CASCADES, FEED, FEED_KEYS } from "./tables.ts";
import { readReach, write } from "./write.ts";

/** The bits of each half of a position; a feed's order is below 2 to the power of twice this. */
const HALF = 26;
const SPAN = 2 ** HALF;
const ROUNDS = 8;

/** The key the feed's positions are made under where the reach is, or `null` before its first change. */
export function feedKey(reach: Reach): string | null {
  const [row] = query(reach, sql`SELECT key FROM ${FEED_KEYS} WHERE project IS ${reach.project}`);
  return row === undefined ? null : String(row.key);
}

/** Makes the key where the reach is, from the randomness the record was given, if none is held yet, in the
 *  commit of the scope's first change or cascade. No position is given then, but in a copy put back from one that did
 *  not carry the last: there the count goes on past the greatest its rows hold. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function keepFeedKey(reach: Reach, randomness: Randomness): void {
  if (feedKey(reach) !== null) return;
  const bytes = new Uint8Array(32);
  randomness.fill(bytes);
  startFeed(reach, [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join(""));
}

/** Makes the key where a copy put back holds changes or cascades and did not carry one, as an export that is not for
 *  administrators does not: its feeds are then read, and written on, as any scope's are, though a place kept in one
 *  before no longer reads. The work of putting a copy back is given the store's handles and no randomness of its own,
 *  so the key is drawn by the database it is written in. */
// canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
export function restartFeed(reach: Reach): void {
  if (feedKey(reach) !== null) return;
  const [row] = query(
    reach,
    sql`SELECT lower(hex(randomblob(32))) AS key WHERE EXISTS (SELECT 1 FROM ${FEED} WHERE project IS ${reach.project}) OR (${reach.project} IS NULL AND EXISTS (SELECT 1 FROM ${CASCADES}))`,
  );
  if (row !== undefined) startFeed(reach, String(row.key));
}

function startFeed(reach: Reach, key: string): void {
  write(
    reach,
    sql`INSERT INTO ${FEED_KEYS} (project, key, last) VALUES (${reach.project}, ${key}, max(
      (SELECT coalesce(max(position), 0) FROM ${FEED} WHERE project IS ${reach.project}),
      (SELECT coalesce(max(position), 0) FROM ${CASCADES})))`,
  );
}

/** The next position where the reach is, taken in the commit of the change or the cascade it is given to: one past the
 *  last given, whatever a purge or an expunging has removed since. */
export function nextPosition(reach: Reach): number {
  write(reach, sql`UPDATE ${FEED_KEYS} SET last = last + 1 WHERE project IS ${reach.project}`);
  const [row] = query(reach, sql`SELECT last FROM ${FEED_KEYS} WHERE project IS ${reach.project}`);
  if (row === undefined) throw new Error("record: a scope's first change or cascade makes its feed's key");
  return Number(row.last);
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

/** The key of one list's positions where the reach is, no other list's, or `null` before the scope's first change. */
export function listKey(reach: Reach, list: string): string | null {
  const key = feedKey(reach);
  return key === null ? null : sha256(`${key}:${list}`);
}

const ownKey = (given: RecordHold): string | null => {
  const hold = Hold.of(given);
  const reach = readReach(hold);
  return reach === null ? null : listKey(reach, hold.owner);
};

export function positionShown(hold: RecordHold, order: number): number | null {
  if (!Number.isSafeInteger(order) || order < 0 || order >= SPAN * SPAN) {
    throw new TypeError("record: a row's order is a whole number from 0");
  }
  const key = ownKey(hold);
  return key === null ? null : hidePosition(key, order);
}

export function positionRead(hold: RecordHold, position: number): number | null {
  const key = ownKey(hold);
  return key === null ? null : readPosition(key, position);
}
