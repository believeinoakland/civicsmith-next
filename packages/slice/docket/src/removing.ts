// Section D: expunging what the docket holds.
import type { InboxId } from "@civicsmith/intake-sources";
import type { Actor, ExpungeGround, HoldAnswer, Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { addTo, type Run, type State } from "./state.ts";
import { UNDER_HOLD } from "./tables.ts";

const notBuilt = (): never => {
  throw new Error("not built");
};

export const expungeFromDocketRun: Run<typeof C.expungeFromDocket> = notBuilt;

/** Keeps that something was expunged, or deleted from the published record, while a hold stood or couldn't be told. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function underHoldIn(
  state: State,
  tx: Transaction,
  what:
    | { readonly filing: C.FilingId }
    | { readonly suggestion: WorkProposalId }
    | { readonly placing: C.PlacingId }
    | { readonly claim: InboxId },
  ground: ExpungeGround["ground"],
  by: Actor,
  hold: HoldAnswer,
): void {
  if (hold.stands === false) return;
  addTo(tx, UNDER_HOLD, {
    what: JSON.stringify(what),
    ground,
    by_actor: by,
    at: state.instant(),
    hold: hold.stands === null ? "unknown" : "in_place",
  });
}
