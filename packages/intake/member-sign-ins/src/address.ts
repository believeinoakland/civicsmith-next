// What is read of an address or a host given here: the name a host has, whether it is one of the team's own, and whether
// an address is asked over a connection that is not protected.
import { fenceOf, readPublicAddress } from "@civicsmith/intake-fetch";
import type { MemberSignInsState } from "./state.ts";

/** Whether an address is asked over a connection that is not protected. */
export const isUnprotected = (address: string): boolean => /^http:/i.test(address);

/** A value from outside as a public host's name, in the one form hosts have here; `null` for anything else. */
export function hostName(value: unknown): string | null {
  if (typeof value !== "string" || value.trim() !== value || /[/:@?#\\]/.test(value)) return null;
  const read = readPublicAddress(`https://${value}/`);
  return read.ok ? read.value.slice("https://".length, -1) : null;
}

/** Whether nothing may be sent to a public address as an outside party's: its host is the team's own, or that cannot be
 *  told. */
export const heldOwn = (state: MemberSignInsState, address: string): boolean => !fenceOf(state.fetching)(address);
