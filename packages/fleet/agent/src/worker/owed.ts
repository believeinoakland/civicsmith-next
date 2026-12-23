// Calls still to be told of by their ids, as storage holds them.

import type { CallTold, CallToldNow } from "../../contract.ts";
import type { Sent } from "./send.ts";
import { withoutResults } from "./told.ts";

/** A call still to be told of by its id: from when, how often it was tried, and the gateway's name for what it may have
 *  written of it, while who paid is not known. */
export type Owed = {
  readonly told: CallTold;
  readonly due: number;
  readonly tries: number;
  readonly log: string | null;
};
export const OWED = "owed:";

/** When the gateway is asked who paid, after a call and after each time it could not say. */
export const ASKED_AFTER = [5 * 60_000, 30 * 60_000, 6 * 60 * 60_000] as const;

/** What storage holds so that a call is told of. It is written with whatever else is known of the call, in one writing,
 *  so that no stop between two can lose it. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function owedAs(told: CallTold | CallToldNow, due: number, log: string | null = null): Record<string, Owed> {
  // Who paid is told apart from what the call came to, which it must not be put in the place of.
  const key = `${OWED}${told.call}${log === null ? "" : ":paid"}`;
  return { [key]: { told: withoutResults(told), due, tries: 0, log } };
}

/** What has the gateway asked, a while after a call, who paid for it. Nothing, where it gave the call no name. */
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
export const chargeOwed = (told: CallTold | CallToldNow, { log }: Sent, now: number): Record<string, Owed> =>
  log === null ? {} : owedAs(told, now + ASKED_AFTER[0], log);
