// The clearing of one item, and what is kept of one that came from a team's copy, so that no part of it brings the item
// again.
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { sayChanged } from "./feed.ts";
import { stopWaiting } from "./inbox.ts";
import { gaveOpenly } from "./senders.ts";
import { type InboxState, runIn } from "./state.ts";
import { CLEARED, CONTENT, ITEM } from "./tables.ts";

/** That an item was cleared, and when: its columns are those by which it is judged who could see it. */
export type Cleared = {
  readonly item: string;
  readonly kind: string;
  readonly about: string | null;
  readonly source: string | null;
  readonly answer_to: string | null;
  readonly at: string;
};

/** Keeps that an item was cleared, once. */
export const keepCleared = (tx: Transaction, one: Cleared): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${CLEARED} (item, kind, about, source, answer_to, at) VALUES (${one.item}, ${one.kind}, ${one.about}, ${one.source}, ${one.answer_to}, ${one.at}) ON CONFLICT (item) DO NOTHING`,
  );

/** Clears an item with all it held, saying so before it goes. */
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export function clearItem(state: InboxState, tx: Transaction, row: Row): void {
  const { kind, about, source, answer_to } = row as unknown as Cleared;
  const item = String(row.item);
  sayChanged(tx, item);
  stopWaiting(state, tx, runIn(tx, sql`SELECT * FROM ${CONTENT} WHERE item = ${item}`)[0] ?? null);
  runIn(tx, sql`DELETE FROM ${CONTENT} WHERE item = ${item}`);
  runIn(tx, sql`DELETE FROM ${ITEM} WHERE item = ${item}`);
  if (kind === "knock") gaveOpenly(tx, String(source));
  if (row.opened !== null) keepCleared(tx, { item, kind, about, source, answer_to, at: state.instant() });
}
