// The opaque positions of what may hold rows the caller does not see: a row's number, permuted under a key bias keeps,
// with a mark by which a position made under another key, of another read, or by nobody is told.
import { sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { textOrNull } from "./shapes.ts";
import { type BiasState, runIn } from "./state.ts";
import { POSITION_KEY } from "./tables.ts";

const HALF = 2 ** 24;
const ROUNDS = 6;
const MARK = 16;

/** Draws the key where none is held. Called as a set is made, since every row a position names comes of some set, so
 *  that a read never writes; and again in a copy put back, where it never comes. A purge of the whole store clears the key
 *  with those rows, so no position given before one is taken for a position after; one of a set leaves it. */
// canon:xrdpye — A member's standing question that runs without a member's act only reads
export function drawKey(state: BiasState, tx: Transaction): void {
  if (runIn(tx, sql`SELECT one FROM ${POSITION_KEY} WHERE one = 1`).length > 0) return;
  const bytes = new Uint8Array(32);
  state.randomness.fill(bytes);
  const value = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  runIn(tx, sql`INSERT INTO ${POSITION_KEY} (one, value) VALUES (1, ${value})`);
}

/** The key, or `null` where no set was made yet and so no position was. */
function keyOf(state: BiasState): string | null {
  return textOrNull(state.row(sql`SELECT value FROM ${POSITION_KEY} WHERE one = 1`)?.value);
}

const round = (key: string, i: number, half: number): number =>
  Number.parseInt(sha256(`${key}:${i}:${half}`).slice(0, 6), 16);

const markOf = (key: string, hidden: number): string => sha256(`${key}:mark:${hidden}`).slice(0, MARK);

/** The position of the row numbered so in the read named. */
// canon:bws1me — A debt a viewer may not see answers as absent
export function positionAt(state: BiasState, read: string, n: number): string {
  const held = keyOf(state);
  if (held === null) throw new TypeError("bias: a row stands with no set ever made");
  const key = `${held}:${read}`;
  let left = Math.floor(n / HALF);
  let right = n % HALF;
  for (let i = 0; i < ROUNDS; i++) [left, right] = [right, (left ^ round(key, i, right)) >>> 0];
  const hidden = left * HALF + right;
  return `${hidden.toString(36)}-${markOf(key, hidden)}`;
}

/** The number of the row a position of the read named stands at, or `null` for text that is no such position. */
export function numberAt(state: BiasState, read: string, position: string): number | null {
  const match = /^([0-9a-z]{1,11})-([0-9a-f]{16})$/.exec(position);
  const held = keyOf(state);
  if (match === null || held === null) return null;
  const hidden = Number.parseInt(match[1] as string, 36);
  const key = `${held}:${read}`;
  if (!Number.isSafeInteger(hidden) || hidden >= HALF * HALF || markOf(key, hidden) !== match[2]) return null;
  let left = Math.floor(hidden / HALF);
  let right = hidden % HALF;
  for (let i = ROUNDS - 1; i >= 0; i--) [left, right] = [(right ^ round(key, i, left)) >>> 0, left];
  return left * HALF + right;
}
