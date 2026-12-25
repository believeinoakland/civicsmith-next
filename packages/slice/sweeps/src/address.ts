// Addresses: what a sweep's scope takes in, and which are closed. Two are compared by the key that `slice/standing-acts`
// gives (`addressKey`).
import { addressClosed, addressKey } from "@civicsmith/slice-standing-acts";
import type { SweepsState } from "./state.ts";

/** An address of one key in each of the two schemes. */
export const bothSchemes = (key: string): readonly string[] => [key, key.replace(/^https:/, "http:")];

/** Whether an address equals one of the prefixes, or goes on from it at a `/`. */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
export function isUnder(address: string, prefixes: readonly string[]): boolean {
  const key = addressKey(address);
  return prefixes.some((prefix) => {
    const from = addressKey(prefix);
    return key === from || (key.startsWith(from) && (from.endsWith("/") || key[from.length] === "/"));
  });
}

/** Whether an address is closed now: a document the whole team could see was expunged there, and nothing a member asked
 *  for since has brought one in. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const isClosed = (state: SweepsState, address: string): boolean => addressClosed(state.given.acts, address);
