// A fetch a member begins in their own browser: its one-time ticket, and what the hand-over of its bytes states.
import {
  type AddressCode,
  keepBrowser,
  type OwnHost,
  type PublicAddress,
  readPublicAddress,
} from "@civicsmith/intake-fetch";
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CopyStated } from "@civicsmith/kernel-provenance";
import { type Actor, joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  CostsUnshown,
  HandOver,
  HandOverAbsent,
  HandOverMeans,
  HandOverTicket,
  MemberSignIns,
  OwnBrowserAddress,
  OwnBrowserCost,
} from "../contract.ts";
import { heldOwn, isUnprotected } from "./address.ts";
import { accept, refuse } from "./outcome.ts";
import { MemberSignInsState, runIn } from "./state.ts";
import { HAND_OVER } from "./tables.ts";

const HOUR = 3_600_000;

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export const OWN_BROWSER_COSTS: readonly OwnBrowserCost[] = Object.freeze([
  "source_sees_your_address",
  "source_sees_your_sign_in",
  "record_names_you",
]);

type Begun = OwnBrowserAddress & { readonly ticket: HandOverTicket; readonly until: Instant };

/** The address as a member's own browser would be sent to it, in the scheme it is given in. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export function judgeOwnBrowser(
  state: MemberSignInsState,
  given: unknown,
): Outcome<OwnBrowserAddress, AddressCode | OwnHost> {
  const address = readPublicAddress(given);
  if (!address.ok) return address;
  if (heldOwn(state, address.value)) return refuse("own_host");
  return accept({ address: address.value, unprotected: isUnprotected(address.value) });
}

/** Writes the ticket of one hand-over and asks nobody, whether the interface opens the address after it or the browser
 *  holds the copy already. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
export function beginOwnBrowser(
  state: MemberSignInsState,
  ctx: CallContext,
  given: string,
  costsShown: readonly OwnBrowserCost[],
): Outcome<Begun, AddressCode | OwnHost | CostsUnshown> {
  const judged = judgeOwnBrowser(state, given);
  if (!judged.ok) return judged;
  if (!OWN_BROWSER_COSTS.every((cost) => costsShown.includes(cost))) return refuse("costs_unshown");
  const ticket = `hand-over-${state.drawn(24)}`;
  const now = state.now();
  const until = now + HOUR;
  state.write(ctx.caller, (tx) => {
    runIn(tx, sql`DELETE FROM ${HAND_OVER} WHERE until_ms <= ${now}`);
    runIn(
      tx,
      sql`INSERT INTO ${HAND_OVER} (ticket, address, member, began, until_ms) VALUES (${sha256(ticket)}, ${judged.value.address}, ${ctx.caller}, ${state.instant()}, ${until})`,
    );
  });
  keepBrowser(state.fetching, ctx);
  return accept({
    ...judged.value,
    ticket: ticket as HandOverTicket,
    until: instantAt(until, "millisecond"),
  });
}

// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
export function takeHandOver(
  signIns: MemberSignIns,
  tx: Transaction,
  ctx: CallContext,
  ticket: unknown,
  means: HandOverMeans,
  signedInAs: HandOver["signedInAs"],
  copy: CopyStated | null = null,
): Outcome<HandOver, HandOverAbsent> {
  const state = MemberSignInsState.of(signIns);
  if (typeof ticket !== "string" || ctx.class !== "interface" || ctx.session === null)
    return refuse("hand_over_absent");
  const [row] = runIn(
    joinTransaction(tx, state.store),
    sql`DELETE FROM ${HAND_OVER} WHERE ticket = ${sha256(ticket)} AND member = ${ctx.caller} AND until_ms > ${state.now()} RETURNING *`,
  );
  if (row === undefined) return refuse("hand_over_absent");
  const address = String(row.address) as PublicAddress;
  return accept({
    address,
    member: String(row.member) as Actor,
    began: String(row.began) as Instant,
    means,
    signedInAs,
    unprotected: isUnprotected(address),
    copy,
  });
}
