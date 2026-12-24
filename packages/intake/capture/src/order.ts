// The one order a request is fetched by, for its page, its rendering and its parts alike.
import type { Order } from "@civicsmith/intake-fetch";
import type { Id } from "@civicsmith/kernel-grammar";
import type { DirectingAct } from "@civicsmith/kernel-provenance";
import { addressOf } from "./address.ts";
import type { SignInGiven } from "./state.ts";
import type { RequestRow } from "./tables.ts";
import { must } from "./values.ts";

/** The act a request directs its fetches by: itself, for a member's, whether or not they are there, so that the alarm
 *  may go on and file what came; else the run or the other package's act that asked. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export function actOf(row: RequestRow): DirectingAct {
  const by = (kind: DirectingAct["kind"], act: string | null): DirectingAct => {
    if (act === null) throw new TypeError("capture: a request names no act");
    return { directed: "act", kind, act: act as Id<string> };
  };
  if (row.asked_by === "member") return by("request", row.request);
  if (row.asked_by === "run") return by("run", row.run);
  if (row.act_kind === null) throw new TypeError("capture: a request names no act");
  return by(row.act_kind, row.act);
}
/** The order of a request now. One capture is all public or all signed in: what goes with a document that came
 *  publicly is asked for publicly, though the call is signed in. */
export const orderOf = (row: RequestRow, signIn: SignInGiven): Order => ({
  address: must(addressOf(row.address), "a request's address").address,
  directedBy: actOf(row),
  signIn: row.public_only === true ? null : signIn,
});
