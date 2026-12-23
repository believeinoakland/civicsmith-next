// Addresses: the form two are compared in, what a sweep's scope takes in, and the addresses that are closed because a
// document there was removed.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { broughtByMember } from "@civicsmith/intake-capture";
import { type PublicAddress, readPublicAddress } from "@civicsmith/intake-fetch";
import { sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { Operating } from "../contract.ts";
import { OperationsState, runIn } from "./state.ts";
import { CLOSED } from "./tables.ts";

/** The form two addresses are compared in: normalized, and the same whether it is given in http or in https. */
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
export function keyOf(address: string): string {
  const read = readPublicAddress(address);
  return normalizeAddress((read.ok ? read.value : address).replace(/^http:/i, "https:"));
}

/** An address of one key in each of the two schemes. */
export const bothSchemes = (key: string): readonly string[] => [key, key.replace(/^https:/, "http:")];

export const hostOf = (address: string): string => /^[a-z]+:\/\/([^/?#]*)/i.exec(keyOf(address))?.[1] ?? "";

export const isPublic = (address: string): address is PublicAddress => readPublicAddress(address).ok;

/** Whether an address equals one of the prefixes, or goes on from it at a `/`. */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
export function isUnder(address: string, prefixes: readonly string[]): boolean {
  const key = keyOf(address);
  return prefixes.some((prefix) => {
    const from = keyOf(prefix);
    return key === from || (key.startsWith(from) && (from.endsWith("/") || key[from.length] === "/"));
  });
}

const digestOf = (key: string): string => sha256(`closed address ${key}`);

/** Whether an address is closed now: a document the whole team could see was expunged there, and nothing a member asked
 *  for since has brought one in. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function isClosed(state: OperationsState, address: string): boolean {
  const key = keyOf(address);
  const row = state.row(sql`SELECT at FROM ${CLOSED} WHERE digest = ${digestOf(key)}`);
  if (row === null) return false;
  return !bothSchemes(key).some((one) => broughtByMember(state.given.capturing, one, String(row.at) as never));
}

/** Closes an address from the present on. */
export function close(state: OperationsState, tx: Transaction, key: string): void {
  runIn(tx, sql`INSERT OR REPLACE INTO ${CLOSED} (digest, at) VALUES (${digestOf(key)}, ${state.instant()})`);
}

export const addressClosed = (operating: Operating, address: string): boolean =>
  isClosed(OperationsState.of(operating), address);
