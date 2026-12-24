// How an arrival stands as to what a member paid for or signed in to: the one judgment of it, by which its letter is
// lowered, its address cut back or kept whole, and the source asked again by it.

import { paidOf } from "./slots.ts";
import type { State } from "./state.ts";
import type { ArrivalRow } from "./tables.ts";

/** Whether the system asked for it with nobody signed in, so that it is public by what it is. */
export const fetchedPublicly = ({
  came,
  signed_in,
}: Pick<ArrivalRow, "came"> & Partial<Pick<ArrivalRow, "signed_in">>): boolean =>
  came === "fetched" && signed_in === false;

/** What an arrival counts as. */
export type PaidStanding =
  /** Nobody was signed in, and nobody marked it. */
  | "public"
  /** It is marked, or may be, or came signed in where nobody keeps marks. */
  | "paid"
  /** It came signed in, or that can't be told, and it is known to be no paid result. */
  | "not_marked";
/** How an arrival stands. A file from a member's own browser may be marked, signed in or not. What else came with nobody
 *  signed in is public, and is never asked about. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
export function paidStanding(state: State, arrival: ArrivalRow): PaidStanding {
  const { document, by_actor: by, at, came, signed_in: signedIn } = arrival;
  if (signedIn === false && came !== "own_browser") return "public";
  const said = by === null ? undefined : paidOf(state, document, { by, at });
  if (said === undefined ? signedIn === true : said !== false) return "paid";
  return signedIn === false ? "public" : "not_marked";
}
