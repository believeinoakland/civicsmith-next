// What a bringing in and a docket watch let a fetch ask, and for whom: the act is this package's own row, read at each
// fetch, and names one team's copy by its address.
import type { Mandate, MandateReader } from "@civicsmith/intake-fetch";
import type { ActReader } from "@civicsmith/kernel-provenance";
import { isPageOf } from "./addresses.ts";
import { bringingHeld } from "./bringings.ts";
import type { ArrivalsState } from "./state.ts";
import { behindOf, watchersOf, watchNamed } from "./watching.ts";

const over = (copy: string, member: Mandate["member"], finishes: boolean): Mandate => ({
  member,
  covers: (address) => isPageOf(copy, address),
  finishes,
  directsLogin: () => false,
});

/** A bringing in finishes what a member asked for in their own session, which a pause does not stop; a docket is read
 *  with nobody asking, or as the member who asks for it now. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export const mandates =
  (state: ArrivalsState): MandateReader =>
  (ctx, act) => {
    const bringing = bringingHeld(state, act);
    if (bringing !== null)
      return bringing.state !== "coming" || bringing.publisher === null
        ? null
        : over(bringing.publisher, bringing.member, true);
    const watch = watchNamed(state, act);
    if (watch === null) return null;
    const member = ctx.class === "interface" ? ctx.caller : behindOf(state, watchersOf(state, watch.imported))?.member;
    return member === undefined ? null : over(watch.address, member, false);
  };

/** Every member may see what brought a case in, or reads its docket. */
export const actsSeen =
  (state: ArrivalsState): ActReader =>
  (_ctx, act) =>
    bringingHeld(state, act) !== null || watchNamed(state, act) !== null;
