// An address cut back: a paid result's holds what a member searched for, so no hand-over of it stays open.
import { namesAddress, type PublicAddress } from "@civicsmith/intake-fetch";
import { joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import type { MemberSignIns } from "../contract.ts";
import { MemberSignInsState, runIn } from "./state.ts";
import { HAND_OVER } from "./tables.ts";

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function cutHandOvers(
  signIns: MemberSignIns,
  tx: Transaction,
  address: PublicAddress,
  kept: PublicAddress,
): void {
  // The two are one but for the scheme.
  if (namesAddress(kept, address)) return;
  const own = joinTransaction(tx, MemberSignInsState.of(signIns).store);
  // The host alone narrows the rows read, since a statement cannot compare addresses in their one form.
  const host = (/^https?:\/\/([^/:?#]+)/.exec(address)?.[1] ?? "").replace(/^www\d*\./, "");
  for (const row of runIn(
    own,
    sql`SELECT DISTINCT address FROM ${HAND_OVER} WHERE instr(lower(address), ${host}) > 0`,
  )) {
    const held = String(row.address);
    if (namesAddress(held, address)) runIn(own, sql`DELETE FROM ${HAND_OVER} WHERE address = ${held}`);
  }
}
