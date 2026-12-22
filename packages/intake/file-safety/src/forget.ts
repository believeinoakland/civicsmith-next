// Forgetting what is held of a document that is expunged, or of an inbox item whose file waits no longer, in the
// transaction of the package that removes it. The bytes of views and copies go at the next run.
import type { Id } from "@civicsmith/kernel-grammar";
import { joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import type { FileSafety } from "../contract.ts";
import { runIn, SafetyState } from "./state.ts";
import { COPY, DERIVED, TABLES, VIEW } from "./tables.ts";
import { forgetItem } from "./view.ts";

/** Lets a view or a copy go at the next run, where nothing else names the same bytes by then. */
const letGo = (state: SafetyState, tx: Transaction, document: string | null, item: string | null): void =>
  void runIn(
    tx,
    sql`UPDATE ${DERIVED} SET loose_from = ${state.now()} WHERE digest IN (SELECT digest FROM ${VIEW} WHERE document = ${document} OR item = ${item} UNION ALL SELECT digest FROM ${COPY} WHERE document = ${document})`,
  );

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function forgetDocument(safety: FileSafety, open: Transaction, document: Id<string>): void {
  const state = SafetyState.of(safety);
  const tx = joinTransaction(open, state.given.store);
  letGo(state, tx, document, null);
  for (const table of TABLES)
    if (table.bundleColumn !== null) runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
}

export function forgetWaiting(safety: FileSafety, open: Transaction, item: Id<string>): void {
  const state = SafetyState.of(safety);
  const tx = joinTransaction(open, state.given.store);
  letGo(state, tx, null, item);
  forgetItem(tx, item);
}
