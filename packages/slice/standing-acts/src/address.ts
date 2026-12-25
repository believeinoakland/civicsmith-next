// Addresses: the form two are compared in, and those that are closed because a document there was removed.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { broughtByMember } from "@civicsmith/intake-capture";
import { readPublicAddress } from "@civicsmith/intake-fetch";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { ActKindHold, StandingActs } from "../contract.ts";
import { ActsState, KindHold, runIn } from "./state.ts";
import { CLOSED } from "./tables.ts";

/** The form two addresses are compared in: normalized, and the same whether it is given in http or in https. */
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
export function addressKey(address: string): string {
  const read = readPublicAddress(address);
  return normalizeAddress((read.ok ? read.value : address).replace(/^http:/i, "https:"));
}

/** An address of one key in each of the two schemes. */
const bothSchemes = (key: string): readonly string[] => [key, key.replace(/^https:/, "http:")];
const digestOf = (key: string): string => sha256(`closed address ${key}`);

/** Whether an address is closed now: a document the whole team could see was expunged there, and nothing a member asked
 *  for since has brought one in. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function isClosed(state: ActsState, address: string): boolean {
  const key = addressKey(address);
  const row = state.row(sql`SELECT at FROM ${CLOSED} WHERE digest = ${digestOf(key)}`);
  if (row === null) return false;
  const since = String(row.at) as Instant;
  return !bothSchemes(key).some((one) => broughtByMember(state.given.capturing, one, since));
}

export function closeAddress(hold: ActKindHold, tx: Transaction, address: string): void {
  const { state } = KindHold.of(hold);
  const digest = digestOf(addressKey(address));
  runIn(state.join(tx), sql`INSERT OR REPLACE INTO ${CLOSED} (digest, at) VALUES (${digest}, ${state.instant()})`);
}

export const addressClosed = (acts: StandingActs, address: string): boolean => isClosed(ActsState.of(acts), address);
