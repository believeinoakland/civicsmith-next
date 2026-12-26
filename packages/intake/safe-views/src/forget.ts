// Forgetting the view of a document that is expunged, or of an inbox item whose file waits no longer, in the
// transaction of the package that removes it. The bytes go at the next run.
import type { Id } from "@civicsmith/kernel-grammar";
import { joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import type { SafeViews } from "../contract.ts";
import { runIn, ViewsState } from "./state.ts";
import { DERIVED, VIEW } from "./tables.ts";

/** Removes the views of a document or of an item, and lets their bytes go where no other view names the same by the
 *  next run. */
function forget(views: SafeViews, open: Transaction, document: string | null, item: string | null): void {
  const state = ViewsState.of(views);
  const tx = joinTransaction(open, state.given.store);
  runIn(
    tx,
    sql`UPDATE ${DERIVED} SET loose_from = ${state.now()} WHERE digest IN (SELECT digest FROM ${VIEW} WHERE document = ${document} OR item = ${item})`,
  );
  runIn(tx, sql`DELETE FROM ${VIEW} WHERE document = ${document} OR item = ${item}`);
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetDocument = (views: SafeViews, open: Transaction, document: Id<string>): void =>
  forget(views, open, document, null);

export const forgetWaiting = (views: SafeViews, open: Transaction, item: Id<string>): void =>
  forget(views, open, null, item);
