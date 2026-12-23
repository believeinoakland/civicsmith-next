// Forgetting all that is held of a document that is expunged, in the transaction of the package that removes it, with a
// tombstone for each table that held any of it.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  joinTransaction,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { Acquiring, UnitNumber } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { AcquisitionState, runIn } from "./state.ts";
import { TABLES, UNIT } from "./tables.ts";

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function forgetText(
  acquiring: Acquiring,
  open: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Outcome<true, GroundIncomplete> {
  const state = AcquisitionState.of(acquiring);
  const tx = joinTransaction(open, state.given.store);
  const units = runIn(tx, sql`SELECT unit FROM ${UNIT} WHERE document = ${document}`);
  const { index } = state.slots;
  if (index !== null) {
    index.current(tx, document, null);
    if (units.length > 0)
      index.drop(
        tx,
        document,
        units.map(({ unit }) => Number(unit) as UnitNumber),
      );
  }
  for (const table of TABLES) {
    if (table.bundleColumn === null) continue;
    const [held] = runIn(tx, sql`SELECT 1 AS held FROM ${table} WHERE document = ${document} LIMIT 1`);
    if (held === undefined) continue;
    const removed = expunge(tx, table, { document }, ground, by, hold);
    if (removed.ok) continue;
    if (removed.code === "ground_incomplete") return refuse("ground_incomplete");
    // Whoever removes the document judged the hold before it called this, so no other refusal can arise.
    throw new TypeError(`acquisition: an expunging was refused (${removed.code})`);
  }
  return accept(true);
}
