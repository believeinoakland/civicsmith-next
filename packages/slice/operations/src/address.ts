// Addresses: what one's host is, and which are closed. Two are compared by the key that `slice/standing-acts` gives
// (`addressKey`).
import { type PublicAddress, readPublicAddress } from "@civicsmith/intake-fetch";
import { addressClosed, addressKey } from "@civicsmith/slice-standing-acts";
import type { OperationsState } from "./state.ts";

export const hostOf = (address: string): string => /^[a-z]+:\/\/([^/?#]*)/i.exec(addressKey(address))?.[1] ?? "";
export const isPublic = (address: string): address is PublicAddress => readPublicAddress(address).ok;

/** Whether an address is closed now: a document the whole team could see was expunged there, and nothing a member asked
 *  for since has brought one in. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const isClosed = (state: OperationsState, address: string): boolean => addressClosed(state.given.acts, address);
