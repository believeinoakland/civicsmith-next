// Addresses: the form two are compared in, and what lies under a prefix.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { readPublicAddress } from "@civicsmith/intake-fetch";
import { addressClosed } from "@civicsmith/slice-standing-acts";
import type { FollowingState } from "./state.ts";

/** The form two addresses are compared in: normalized, and the same whether it is given in http or in https. */
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
export function keyOf(address: string): string {
  const read = readPublicAddress(address);
  return normalizeAddress((read.ok ? read.value : address).replace(/^http:/i, "https:"));
}

export const hostOf = (address: string): string => /^[a-z]+:\/\/([^/?#]*)/i.exec(keyOf(address))?.[1] ?? "";

/** Whether an address equals one of the prefixes, or goes on from it at a `/`. */
export function isUnder(address: string, prefixes: readonly string[]): boolean {
  const key = keyOf(address);
  return prefixes.some((prefix) => {
    const from = keyOf(prefix);
    return key === from || (key.startsWith(from) && (from.endsWith("/") || key[from.length] === "/"));
  });
}

/** Whether a document that the whole team could see was expunged at an address, and nothing a member asked for since has
 *  brought one in. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const isClosed = (state: FollowingState, address: string): boolean =>
  addressClosed(state.given.operating, address);

/** An address decoded for reading what it asks, its escapes and plus signs undone; as written where they don't
 *  decode. */
export function decoded(part: string): string {
  const spaced = part.replace(/\+/g, " ");
  try {
    return decodeURIComponent(spaced);
  } catch {
    return spaced;
  }
}
