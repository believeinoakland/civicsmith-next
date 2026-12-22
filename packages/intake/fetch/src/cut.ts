// An address cut back: a paid result's holds what a member searched for, so everything kept under it here is kept under
// the shorter one, or not at all.
import type { Transaction } from "@civicsmith/kernel-store";
import { joinTransaction, sql } from "@civicsmith/kernel-store";
import type { Fetching, PublicAddress } from "../contract.ts";
import { keyOf } from "./attempts.ts";
import { FetchState, runIn } from "./state.ts";
import {
  ATTEMPT,
  ATTESTATION,
  HAND_OVER,
  HELD_ADDRESS,
  HELD_INDEX_ROW,
  INDEX_READ,
  INDEX_ROW,
  REACH,
  TEAM_RECEIPT,
  VISIT,
} from "./tables.ts";

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function cutAddress(fetching: Fetching, tx: Transaction, address: PublicAddress, kept: PublicAddress): void {
  const own = joinTransaction(tx, FetchState.of(fetching).store);
  const [from, to] = [keyOf(address), keyOf(kept)];
  if (from === to) return;
  runIn(own, sql`UPDATE ${ATTEMPT} SET key = ${to}, address = ${kept}, moved_to = NULL WHERE key = ${from}`);
  runIn(own, sql`UPDATE ${ATTEMPT} SET moved_to = NULL WHERE moved_to = ${address}`);
  runIn(own, sql`DELETE FROM ${REACH} WHERE key = ${from}`);
  for (const table of [INDEX_ROW, INDEX_READ]) runIn(own, sql`DELETE FROM ${table} WHERE key = ${from}`);
  // A document's index rows are of the address it was held from, which it is held from no more.
  runIn(
    own,
    sql`DELETE FROM ${HELD_INDEX_ROW} WHERE document IN (SELECT document FROM ${HELD_ADDRESS} WHERE key = ${from})`,
  );
  runIn(own, sql`DELETE FROM ${HELD_ADDRESS} WHERE key = ${from}`);
  for (const table of [VISIT, HAND_OVER]) runIn(own, sql`DELETE FROM ${table} WHERE address = ${address}`);
  // An archive's copy and the team's receipt of one name the address within the archive's own.
  const within = address.replace(/^https:\/\//, "");
  runIn(own, sql`DELETE FROM ${ATTESTATION} WHERE copy IS NOT NULL AND instr(copy, ${within}) > 0`);
  runIn(own, sql`DELETE FROM ${TEAM_RECEIPT} WHERE instr(fetched_from, ${within}) > 0`);
}
