// Whether a fetch may be made: by whose act, for which member, over which addresses and signed in with what. Everything
// is read at the fetch itself, from the packages that keep it, and nothing is taken from the caller's word.
import type { Presenting } from "@civicsmith/fleet-browser";
import { addressVaried } from "@civicsmith/intake-addresses";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { AddressVaried, DirectingActKind, Fetch as FetchMade } from "@civicsmith/kernel-provenance";
import type { Actor } from "@civicsmith/kernel-store";
import type {
  ActNotInForce,
  AddressNotCovered,
  BrowserRefusal,
  Fetching,
  FetchNotCallers,
  FetchPurpose,
  Mandate,
  MandateReader,
  MandateReaderRegistered,
  NotCoveredWhy,
  Order,
  OrderCode,
  PlaceHeld,
  PublicAddress,
  SecretOther,
  UnattendedGate,
  UnattendedGateRegistered,
} from "../contract.ts";
import { heldOwn, hostOf, inBothSchemes } from "./address.ts";
import { presentingAs } from "./browsers.ts";
import { accept, refuse } from "./outcome.ts";
import { asked, opened, placeHeld, type Session, standsFor } from "./signed-in.ts";
import { FetchState } from "./state.ts";

// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export function registerMandateReader(
  fetching: Fetching,
  kind: DirectingActKind,
  reader: MandateReader,
): Outcome<true, MandateReaderRegistered> {
  const { mandates } = FetchState.of(fetching);
  if (mandates.has(kind)) return refuse("mandate_reader_registered");
  mandates.set(kind, reader);
  return accept(true);
}

// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
export function registerUnattendedGate(
  fetching: Fetching,
  gate: UnattendedGate,
): Outcome<true, UnattendedGateRegistered> {
  const { slots } = FetchState.of(fetching);
  if (slots.gate !== null) return refuse("unattended_gate_registered");
  slots.gate = gate;
  return accept(true);
}

/** An order judged fit to be made now. */
export type Judged = {
  readonly order: Order;
  readonly member: Actor;
  readonly mandate: Mandate | null;
  /** How a run made the address from one it had found, `null` for any other. */
  readonly varied: AddressVaried | null;
  readonly presenting: Presenting;
  /** The place it is signed in at, `null` where it is not. */
  readonly place: PlaceHeld | null;
};

/** What the fetch is for: an order that doesn't say is for a capture, of which more is asked. */
const purposeOf = ({ purpose }: Order): FetchPurpose => purpose ?? "capture";

/** How the act that directs the fetch comes to cover the address, over https or http: `named`, as is every address that
 *  no act directs; made by a run from one it had found; or `null` for not at all. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
function coverage(
  { mandate, order }: Pick<Judged, "mandate" | "order">,
  address: PublicAddress,
  reached: "asked" | "by_redirect",
): "named" | AddressVaried | null {
  if (mandate === null) return "named";
  const schemes = inBothSchemes(address);
  const purpose = purposeOf(order);
  if (schemes.some((either) => asked(() => mandate.covers(either, reached, purpose)) === true)) return "named";
  if (order.directedBy.directed === "none" || order.directedBy.kind !== "run") return null;
  for (const either of schemes) {
    const found = asked(() => mandate.variedFrom?.(either, reached) ?? null);
    const varied = found === null ? null : addressVaried(found, either);
    if (varied !== null) return varied;
  }
  return null;
}

/** Why the order's own address is not covered: in a run's own call as the run's owner lets it be told, and in no other,
 *  since what a run read is its member's alone. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
function uncovered(ctx: CallContext, mandate: Mandate | null, order: Order): AddressNotCovered | NotCoveredWhy {
  if (ctx.class !== "assistant") return "address_not_covered";
  for (const either of inBothSchemes(order.address)) {
    const why = asked(() => mandate?.whyNot?.(either, purposeOf(order)) ?? null);
    if (why !== null) return why;
  }
  return "address_not_covered";
}

/** Whether the act that directs the fetch covers the address. */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
export const covers = (...given: Parameters<typeof coverage>): boolean => coverage(...given) !== null;
/** Whether the act names the address itself, as it must one that is asked beside the order's own: a receipt says how a
 *  run made the order's address, and of no other. */
export const names = (judged: Judged, address: PublicAddress): boolean =>
  coverage(judged, address, "asked") === "named";

/** The act's mandate, once the call may direct such a fetch at all; `null` where the member named the address in this
 *  very call. */
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
// canon:drdgpk — Supply your own source login so a refused capture can succeed
function mandateOf(
  state: FetchState,
  ctx: CallContext,
  { directedBy, signIn }: Order,
): Outcome<Mandate | null, FetchNotCallers | ActNotInForce> {
  if (directedBy.directed === "none")
    return ctx.class === "interface" && ctx.session !== null ? accept(null) : refuse("fetch_not_callers");
  const { kind, act } = directedBy;
  // What is read for a member who is away asks no source in their name.
  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  if (ctx.away) return refuse("fetch_not_callers");
  switch (ctx.class) {
    case "interface":
      if (signIn !== null && kind !== "request") return refuse("fetch_not_callers");
      break;
    case "assistant":
      if (kind !== "run" || String(ctx.run?.id) !== String(act)) return refuse("fetch_not_callers");
      break;
    case "scheduler":
      if (signIn !== null) return refuse("fetch_not_callers");
      break;
    default:
      return refuse("fetch_not_callers");
  }
  const mandate = asked(() => state.mandates.get(kind)?.(ctx, act) ?? null);
  if (mandate === null) return refuse("act_not_in_force");
  // A sign-in is used only by the member whose request it is.
  if (signIn !== null && ctx.class === "interface" && mandate.member !== ctx.caller) return refuse("fetch_not_callers");
  return accept(mandate);
}

// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
function signedInAt(
  state: FetchState,
  ctx: CallContext,
  { address, directedBy, signIn }: Order,
  mandate: Mandate | null,
  member: Actor,
): Outcome<PlaceHeld | null, Exclude<OrderCode, SecretOther>> {
  if (signIn === null) return accept(null);
  const found = placeHeld(state, ctx, member, signIn.place, hostOf(address));
  if (!found.ok) return found;
  const { place, charge } = found.value;
  if ("secret" in signIn) return charge !== null && signIn.chargeShown !== charge ? refuse("charge_unshown") : found;
  if (charge !== null) return refuse("charge_members_act");
  if (asked(() => mandate?.directsLogin(place)) !== true) return refuse("login_not_directed");
  if (directedBy.directed === "none") return refuse("opening_over");
  const stands = standsFor(state, signIn.opening, member, place, directedBy.act);
  if (stands === null) return refuse("not_remembered");
  return stands ? found : refuse("opening_over");
}

/** Whether unattended fetching may not run now, as while that cannot be told. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export const isPaused = (state: FetchState): boolean => asked(() => state.slots.gate?.() ?? null) !== true;

/** Judges an order as it stands now, sending, booking and writing nothing. */
// canon:f5meeh — Fetching is governed by policy, never by the caller
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export function judge(
  state: FetchState,
  ctx: CallContext,
  order: Order,
): Outcome<Judged, Exclude<OrderCode, SecretOther>> {
  // A member's own call opens a place with their secret, and a run's by the opening their page made for it.
  if (order.signIn !== null && "secret" in order.signIn !== (ctx.class === "interface"))
    return refuse("fetch_not_callers");
  const directed = mandateOf(state, ctx, order);
  if (!directed.ok) return directed;
  const mandate = directed.value;
  const covered = coverage({ mandate, order }, order.address, "asked");
  if (covered === null) return refuse(uncovered(ctx, mandate, order));
  if (ctx.class === "scheduler" && mandate?.finishes !== true && isPaused(state)) return refuse("unattended_paused");
  const member = mandate?.member ?? ctx.caller;
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  if (asked(() => state.activeMember(member)) !== true) return refuse("member_gone");
  const presenting = presentingAs(state, ctx, member);
  if (presenting === null) return refuse("browser_unread");
  if (heldOwn(state, hostOf(order.address))) return refuse("own_host");
  const place = signedInAt(state, ctx, order, mandate, member);
  if (!place.ok) return place;
  const varied = covered === "named" ? null : covered;
  return accept({ order, member, mandate, varied, presenting, place: place.value });
}

export function judgeOrder(
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
): Outcome<true, Exclude<OrderCode, SecretOther>> {
  const judged = judge(FetchState.of(fetching), ctx, order);
  return judged.ok ? accept(true) : judged;
}

/** An order judged fit, with its place opened for this one call, `null` where it is not signed in. Whoever readies one
 *  ends the session. */
export type Ready = Judged & { readonly session: Session | null };

export async function readied(
  state: FetchState,
  ctx: CallContext,
  order: Order,
): Promise<Outcome<Ready, OrderCode> | BrowserRefusal> {
  const judged = judge(state, ctx, order);
  if (!judged.ok) return judged;
  const { place, member } = judged.value;
  if (place === null || order.signIn === null) return accept({ ...judged.value, session: null });
  const got = await opened(state, member, order.signIn, hostOf(order.address));
  return got.ok ? accept({ ...judged.value, session: got.value }) : got;
}

/** How a fetch under the order was made, as provenance records it. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const madeOf = (
  { order: { directedBy }, member, varied }: Judged,
  retrievedFrom: string,
  session: Session | null,
): FetchMade => ({
  retrievedFrom,
  onBehalfOf: member,
  directedBy:
    varied === null || directedBy.directed === "none"
      ? directedBy
      : { directed: "act", kind: "run", act: directedBy.act, varied },
  signedInAs: session === null ? null : session.whose === "own" ? "member" : "team",
});
