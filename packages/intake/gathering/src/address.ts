// An address from outside, wherever one is asked for.
import { type AddressCode, type PublicAddress, readPublicAddress } from "@civicsmith/intake-fetch";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { refuse } from "./values.ts";

/** Whether an address carries a user name or a password within another address in it, however often that is escaped. In
 *  its query an address ends where its parameter does. */
const carriesLogin = (address: string): boolean =>
  address
    .split(/[?#]/)
    .flatMap((part, at) => (at === 0 ? part : part.split("&")))
    .some(holdsLogin);
function holdsLogin(piece: string): boolean {
  let text = piece;
  for (;;) {
    if (/[a-z][a-z0-9+.-]*:\/\/[^/?#\s]*@/i.test(text)) return true;
    const plain = text.replace(/(?:%[0-9a-f]{2})+/gi, (escaped) => {
      try {
        return decodeURIComponent(escaped);
      } catch {
        return " ";
      }
    });
    if (plain === text) return false;
    text = plain;
  }
}
/** An address from outside as one that may be asked for. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export function addressOf(given: string): Outcome<PublicAddress, AddressCode> {
  const address = readPublicAddress(given);
  return address.ok && carriesLogin(address.value) ? refuse("address_not_public") : address;
}
