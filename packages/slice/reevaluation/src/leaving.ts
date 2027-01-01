// Removing notes for good: by a member's act, or once a document or an account that one may repeat was expunged. What a
// litigation hold keeps waits in `leaving`, and is answered to nobody meanwhile (`actRead`).

import type { Outcome } from "@civicsmith/kernel-grammar";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { notesOn } from "./closed.ts";
import { runIn, type State } from "./state.ts";
import { LEAVING, NOTE } from "./tables.ts";
import { tellUnderHold } from "./telling.ts";
import { accept, readBack, refuse, written } from "./values.ts";

/** What the hold is asked of: the whole team's store, since a question belongs to no project. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const EVERYTHING = { form: "whole" } as const;

/** Expunges the notes of acts, each leaving its tombstone, and tells once that a hold stood or couldn't be asked. One the
 *  hold keeps keeps them all. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function removeNotes(
  state: State,
  tx: Transaction,
  acts: readonly string[],
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Outcome<true, HoldInPlace | HoldUnknown> {
  for (const act of acts) {
    const done = expunge(tx, NOTE, { act }, ground, by, hold);
    if (done.ok) continue;
    if (done.code === "hold_in_place" || done.code === "hold_unknown") return refuse(done.code);
    throw new TypeError(`reevaluation: an expunging was refused (${done.code})`);
  }
  if (acts.length > 0 && hold.stands !== false)
    tellUnderHold(state, tx, ground.ground, by, hold.stands === null ? "unknown" : "in_place");
  return accept(true);
}

/** Keeps that the notes on something expunged are to go, on its ground and in the name of whoever expunged it. */
export function leave(state: State, tx: Transaction, id: string, ground: ExpungeGround, by: Actor): void {
  if (notesOn(state, id).length === 0) return;
  runIn(
    tx,
    sql`INSERT INTO ${LEAVING} (id, ground, by_actor) VALUES (${id}, ${written(ground)}, ${by}) ON CONFLICT (id) DO NOTHING`,
  );
}
/** When the consumer is next wanted to remove something: at once for what was never tried. Nothing tells that a hold was
 *  released, so what one keeps is tried again after a while. */
export function nextLeaving(state: State, now: Instant, again: number): Instant | null {
  const [row] = state.rows(sql`SELECT count(*) AS held, count(tried) AS tried, min(tried) AS first FROM ${LEAVING}`);
  if (row === undefined || Number(row.held) === 0) return null;
  return Number(row.tried) < Number(row.held) ? now : instantAt(Date.parse(String(row.first)) + again, "millisecond");
}
/** Removes the notes on what was expunged, but for what a hold keeps. Answers whether any went. */
export async function removeLeaving(state: State, before: Instant): Promise<boolean> {
  let went = false;
  const all = state.rows(sql`SELECT * FROM ${LEAVING} WHERE tried IS NULL OR tried <= ${before} ORDER BY id`);
  for (const { id, ground, by_actor } of all) {
    const on = readBack<ExpungeGround>(ground);
    // They go the way that what they may repeat went.
    const asking = { over: EVERYTHING, ground: on.ground, follows: String(id) as Id<string> };
    const done = await askHoldOf(state.given.store, asking, (hold) =>
      state.transact(null, (tx) => {
        const removed = removeNotes(
          state,
          tx,
          notesOn(state, String(id)),
          on,
          by_actor as Actor,
          hold,
        );
        if (!removed.ok) return removed;
        runIn(tx, sql`DELETE FROM ${LEAVING} WHERE id = ${id as string}`);
        return accept(true);
      }),
    );
    went ||= done.ok;
    if (!done.ok)
      state.transact(null, (tx) => {
        runIn(tx, sql`UPDATE ${LEAVING} SET tried = ${state.instant()} WHERE id = ${id as string}`);
        return accept(true);
      });
  }
  return went;
}
