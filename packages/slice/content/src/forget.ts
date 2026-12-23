// Removing all that is held of a document or an observation, in the transaction of whoever expunges it, with a
// tombstone for each table that held any of it. The files of its copies are removed by the consumer, once no row names
// them.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { Contents } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { ContentState, runIn } from "./state.ts";
import { TABLES } from "./tables.ts";

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function forgetRows(
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Outcome<true, GroundIncomplete> {
  for (const table of TABLES) {
    if (table.bundleColumn === null) continue;
    const [held] = runIn(tx, sql`SELECT 1 AS held FROM ${table} WHERE document = ${document} LIMIT 1`);
    if (held === undefined) continue;
    const removed = expunge(tx, table, { document }, ground, by, hold);
    if (removed.ok) continue;
    if (removed.code === "ground_incomplete") return refuse("ground_incomplete");
    // Whoever removes the document judged the hold before it called this, so no other refusal can arise.
    throw new TypeError(`content: an expunging was refused (${removed.code})`);
  }
  return accept(true);
}

export const forgetContent = (
  contents: Contents,
  open: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Outcome<true, GroundIncomplete> => forgetRows(ContentState.of(contents).join(open), document, ground, by, hold);
