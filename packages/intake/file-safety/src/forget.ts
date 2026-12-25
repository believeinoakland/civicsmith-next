// Forgetting what is held of a document that is expunged, in the transaction of the package that removes it. The bytes
// of copies go at the next run.
import type { Id } from "@civicsmith/kernel-grammar";
import { joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import type { FileSafety } from "../contract.ts";
import { runIn, SafetyState } from "./state.ts";
import { COPY, DERIVED, TABLES } from "./tables.ts";

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function forgetDocument(safety: FileSafety, open: Transaction, document: Id<string>): void {
  const state = SafetyState.of(safety);
  const tx = joinTransaction(open, state.given.store);
  // A copy goes at the next run, where nothing else names the same bytes by then.
  runIn(
    tx,
    sql`UPDATE ${DERIVED} SET loose_from = ${state.now()} WHERE digest IN (SELECT digest FROM ${COPY} WHERE document = ${document})`,
  );
  for (const table of TABLES)
    if (table.bundleColumn !== null) runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
}
