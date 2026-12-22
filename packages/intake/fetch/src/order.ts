// Whether a fetch may be made: by whose act, for which member, over which addresses and signed in with what. Everything
// is read at the fetch itself, from the packages that keep it, and nothing is taken from the caller's word.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DirectingActKind, Fetch as FetchMade } from "@civicsmith/kernel-provenance";
import type { Actor } from "@civicsmith/kernel-store";
import type {
  ActNotInForce,
  AddressNotCovered,
  Fetching,
  FetchNotCallers,
  LoginUnreadable,
  Mandate,
  MandateReader,
  MandateReaderRegistered,
  Order,
  OrderCode,
  PublicAddress,
  SourceLogin,
  UnattendedGate,
  UnattendedGateRegistered,
} from "../contract.ts";
import { heldOwn, hostOf } from "./address.ts";
import { presentingAs } from "./browsers.ts";
import { loginOf, openLogin, type Presented } from "./logins.ts";
import { accept, refuse } from "./outcome.ts";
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
  readonly identification: string | null;
  readonly login: SourceLogin | null;
};

/** What another package's reader answers, or `null` where it throws: what cannot be read authorizes nothing. */
function asked<T>(reader: () => T): T | null {
  try {
    return reader();
  } catch {
    return null;
  }
}

/** Whether the act that directs the fetch names the address; one no act directs is held to none. */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
export const covers = (
  { mandate }: Pick<Judged, "mandate">,
  address: PublicAddress,
  reached: "asked" | "by_redirect",
): boolean => mandate === null || asked(() => mandate.covers(address, reached)) === true;

/** The act's mandate, once the call may direct such a fetch at all; `null` where the member named the address in this
 *  very call. */
// canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does
// canon:drdgpk — Supply your own source login so a refused capture can succeed
function mandateOf(
  state: FetchState,
  ctx: CallContext,
  { directedBy, signIn }: Order,
): Outcome<Mandate | null, FetchNotCallers | ActNotInForce> {
  if (directedBy.directed === "none")
    return ctx.class === "interface" && ctx.session !== null ? accept(null) : refuse("fetch_not_callers");
  const { kind, act } = directedBy;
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
  // A login is used only by the member whose request it is.
  if (signIn !== null && ctx.class === "interface" && mandate.member !== ctx.caller) return refuse("fetch_not_callers");
  return accept(mandate);
}

// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
function loginFor(
  state: FetchState,
  ctx: CallContext,
  { address, signIn }: Order,
  mandate: Mandate | null,
  member: Actor,
): Outcome<SourceLogin | null, OrderCode> {
  if (signIn === null) return accept(null);
  const assistant = ctx.class === "assistant";
  const contributes = assistant ? asked(() => state.memberContributes(member)) === true : state.contribute(ctx);
  const login = loginOf(state, signIn.login, member, contributes);
  if (login === null || login.withdrawn !== null) return refuse("login_absent");
  if (login.host !== hostOf(address)) return refuse("login_other_host");
  if (assistant) {
    if (login.charge !== null) return refuse("charge_members_act");
    if (asked(() => mandate?.directsLogin(login.id)) !== true) return refuse("login_not_directed");
  } else if (login.charge !== null && signIn.chargeShown !== login.charge) return refuse("charge_unshown");
  return accept(login);
}

/** Judges an order as it stands now, sending, booking and writing nothing. */
// canon:f5meeh — Fetching is governed by policy, never by the caller
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export function judge(
  state: FetchState,
  ctx: CallContext,
  order: Order,
): Outcome<Judged, Exclude<OrderCode, LoginUnreadable>> {
  const directed = mandateOf(state, ctx, order);
  if (!directed.ok) return directed;
  const mandate = directed.value;
  if (!covers({ mandate }, order.address, "asked")) return refuse("address_not_covered" satisfies AddressNotCovered);
  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  if (ctx.class === "scheduler" && mandate?.finishes !== true && asked(() => state.slots.gate?.() ?? null) !== true)
    return refuse("unattended_paused");
  const member = mandate?.member ?? ctx.caller;
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  if (asked(() => state.activeMember(member)) !== true) return refuse("member_gone");
  const presenting = presentingAs(state, ctx, member);
  if (presenting === null) return refuse("browser_unread");
  if (heldOwn(state, hostOf(order.address))) return refuse("own_host");
  const login = loginFor(state, ctx, order, mandate, member);
  if (!login.ok) return login as ReturnType<typeof judge>;
  return accept({ order, member, mandate, identification: presenting.identification, login: login.value });
}

export function judgeOrder(
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
): Outcome<true, Exclude<OrderCode, LoginUnreadable>> {
  const judged = judge(FetchState.of(fetching), ctx, order);
  return judged.ok ? accept(true) : judged;
}

/** An order judged fit, with its login opened for this one call. */
export type Ready = Judged & { readonly presented: Presented | null };

export async function readied(state: FetchState, ctx: CallContext, order: Order): Promise<Outcome<Ready, OrderCode>> {
  const judged = judge(state, ctx, order);
  if (!judged.ok) return judged;
  if (judged.value.login === null) return accept({ ...judged.value, presented: null });
  const opened = await openLogin(state, ctx, judged.value.login);
  return opened.ok ? accept({ ...judged.value, presented: opened.value }) : opened;
}

/** How a fetch under the order was made, as provenance records it. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export const madeOf = ({ order, member }: Judged, retrievedFrom: string, presented: Presented | null): FetchMade => ({
  retrievedFrom,
  onBehalfOf: member,
  directedBy: order.directedBy,
  signedInAs: presented === null ? null : presented.whose === "own" ? "member" : "team",
});
