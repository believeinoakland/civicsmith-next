// The one reading of an address. What is stored to be told is what was written or served; what two addresses are
// compared by is `norm`, and nothing else is ever compared.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import { type AddressCode, type PublicAddress, readPublicAddress } from "@civicsmith/intake-fetch";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { accept, lineOf } from "./values.ts";

export type AddressRead = { readonly raw: string; readonly address: PublicAddress; readonly norm: string };

/** An address from outside, as it was written, as it is asked and as it is compared; or why it is none. */
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
export function addressOf(raw: string): Outcome<AddressRead, AddressCode> {
  const read = readPublicAddress(raw);
  return read.ok ? accept({ raw, address: read.value, norm: compared(read.value) }) : read;
}
/** What an address is compared by; `null` for one that is no public address. */
export function normOf(address: string): string | null {
  const read = readPublicAddress(address);
  return read.ok ? compared(read.value) : null;
}
/** A page asked over http and over https is one page: a site that offers both serves one document at them. */
const compared = (address: PublicAddress): string => normalizeAddress(address).replace(/^http:/i, "https:");

/** The name a file is given by the end of its address, or `null`. A cut of the address takes it away again. */
export function nameFrom(address: PublicAddress): string | null {
  const last =
    address
      .replace(/[?#].*$/s, "")
      .replace(/^[a-z]+:\/\/[^/]*/i, "")
      .split("/")
      .at(-1) ?? "";
  try {
    return lineOf(decodeURIComponent(last), NAME_MAX);
  } catch {
    return lineOf(last, NAME_MAX);
  }
}
const NAME_MAX = 255;
