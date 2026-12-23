// Removing what the index holds of a document that is expunged, in the transaction of whoever expunges it.
import type { Id } from "@civicsmith/kernel-grammar";
import type { Actor, ExpungeGround, Transaction } from "@civicsmith/kernel-store";
import type { Finding } from "../contract.ts";
import { dropDocument, letGoOver } from "./projecting.ts";
import { FindState } from "./state.ts";

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function forgetFound(
  finding: Finding,
  open: Transaction,
  document: Id<string>,
  _ground: ExpungeGround,
  _by: Actor,
): void {
  const tx = FindState.of(finding).join(open);
  dropDocument(tx, document, true);
  letGoOver(tx, [document]);
}
