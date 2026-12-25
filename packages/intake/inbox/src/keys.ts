// The keys that senders' secrets are digested under: this team's own, and those of the Civicsmiths its record came
// from, which a member's part of a copy brings back. An earlier one stands here only sealed, is opened for the call that
// needs it, and is kept by nothing beyond.
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { textOf } from "./platform.ts";
import { fromHex, keyed, markOf, parseKey } from "./secret.ts";
import { type InboxState, runIn } from "./state.ts";
import { EARLIER_KEY } from "./tables.ts";

/** A key and what tells it from any other. */
export type HeldKey = { readonly mark: string; readonly key: Uint8Array };

/** How many bytes one HMAC covers. */
const BLOCK = 32;

/** A key's bytes sealed under the team's own key, or sealed ones opened: the two are one act. It awaits nothing, since a
 *  part is read in one turn and put back in one transaction, which the runtime's own encryption can't be. No two texts
 *  digested here are alike: a secret's and a mark's begin otherwise, and each block of each key has a line of its own. */
// canon:t0cxsk — No secret is ever written into the record
function blended(own: Uint8Array, mark: string, bytes: Uint8Array): Uint8Array {
  const made = new Uint8Array(bytes);
  for (let start = 0; start < bytes.length; start += BLOCK) {
    const cover = fromHex(keyed(own, `an earlier key\n${mark}\n${start / BLOCK}`));
    const piece = bytes.subarray(start, start + BLOCK);
    made.set(
      cover.subarray(0, piece.length).map((byte, at) => byte ^ (piece[at] ?? 0)),
      start,
    );
  }
  return made;
}

/** The earlier key a row holds, or none. It counts only where what is opened is the key of its mark: one altered, or
 *  sealed under a key that was replaced since, is none. */
function opened(state: InboxState, row: Row): readonly HeldKey[] {
  const mark = String(row.mark);
  const key = blended(state.key, mark, row.sealed as Uint8Array);
  return markOf(key) === mark ? [{ mark, key }] : [];
}

/** Every key held, the team's own first. */
// canon:e7sb3z — A source with no account consents by presenting their secret
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const keysHeld = (state: InboxState): readonly HeldKey[] => [
  { mark: state.keyMark, key: state.key },
  ...state
    .rows(sql`SELECT mark, sealed FROM ${EARLIER_KEY} WHERE mark <> ${state.keyMark}`)
    .flatMap((row) => opened(state, row)),
];

/** Whether the key that a digest was made under is held. */
export const isKeyHeld = (state: InboxState, mark: string): boolean =>
  mark === state.keyMark ||
  state
    .rows(sql`SELECT mark, sealed FROM ${EARLIER_KEY} WHERE mark = ${mark}`)
    .some((row) => opened(state, row).length > 0);

/** The keys that some digests were made under, as a member's part holds them: each one's own text. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const keysOf = (state: InboxState, marks: ReadonlySet<unknown>): readonly Row[] =>
  keysHeld(state)
    .filter(({ mark }) => marks.has(mark))
    .map(({ mark, key }) => ({ mark, key: textOf(key) }));

/** Keeps a key that a part brings, sealed, unless it is the team's own; answers whether it is the key of its mark. One
 *  that stands here already is written as it stood, or anew where it could be opened no longer. */
// canon:t0cxsk — No secret is ever written into the record
// canon:e7sb3z — A source with no account consents by presenting their secret
export function putKey(state: InboxState, tx: Transaction, one: Row): boolean {
  const key = parseKey(one.key);
  if (key === null || markOf(key) !== one.mark) return false;
  if (one.mark === state.keyMark) return true;
  runIn(
    tx,
    sql`INSERT INTO ${EARLIER_KEY} (mark, sealed) VALUES (${one.mark}, ${blended(state.key, one.mark, key)}) ON CONFLICT (mark) DO UPDATE SET sealed = excluded.sealed`,
  );
  return true;
}
