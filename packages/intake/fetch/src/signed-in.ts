// What a fetch made signed in needs of the package that keeps members' sign-ins, by the slot it fills: which place a
// member may use now, and what opens one for a single call. And what that package needs here: whether a member directed a
// run to use a place, and what rules on each request of a sign-in.
import type { Leaving, Opening, Oversight, Ruling } from "@civicsmith/fleet-browser";
import { readPublicAddress } from "@civicsmith/intake-addresses";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type {
  ActNotInForce,
  BrowserRefusal,
  Fetching,
  FetchNotCallers,
  LoginAbsent,
  LoginNotDirected,
  LoginOtherHost,
  MemberPlaces,
  MemberPlacesRegistered,
  NotRemembered,
  OpeningOver,
  PlaceHeld,
  PlaceOpened,
  SecretOther,
  SignIn,
  SourcePlace,
} from "../contract.ts";
import { heldOwn, hostOf } from "./address.ts";
import { accept, refuse } from "./outcome.ts";
import { admit, cooling, heard } from "./pace.ts";
import { FetchState, ownSession } from "./state.ts";

/** What another package's reader answers, or `null` where it throws: what cannot be read authorizes nothing. */
export function asked<T>(reader: () => T): T | null {
  try {
    return reader();
  } catch {
    return null;
  }
}

export function registerMemberPlaces(fetching: Fetching, places: MemberPlaces): Outcome<true, MemberPlacesRegistered> {
  const { slots } = FetchState.of(fetching);
  if (slots.places !== null) return refuse("member_places_registered");
  slots.places = places;
  return accept(true);
}

// ---- a place for a fetch ----

/** A place opened for the work of one call, and whose account it is. `end` closes it, once, and never fails. */
export type Session = PlaceOpened & Pick<SourcePlace, "whose">;

/** Whether the call may use what is the team's: a member's session while they hold contribute, and an assistant's run
 *  while its member does. */
function mayUseTeams(state: FetchState, ctx: CallContext, member: Actor): boolean {
  if (ctx.class !== "assistant") return state.contribute(ctx);
  return asked(() => state.memberContributes(member)) === true;
}

/** The place a member may use now for an address on that host, judged by rows alone, so that it can be asked inside a
 *  transaction. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export function placeHeld(
  state: FetchState,
  ctx: CallContext,
  member: Actor,
  place: SourcePlace,
  host: string,
): Outcome<PlaceHeld, LoginAbsent | NotRemembered | LoginOtherHost> {
  if (place.whose === "team" && !mayUseTeams(state, ctx, member)) return refuse("login_absent");
  return asked(() => state.slots.places?.placeFor(member, place, host)) ?? refuse("not_remembered");
}

/** Whether an opening was made for the member, the place and the run, and has not ended; `null` where that can't be
 *  told. */
export const standsFor = (
  state: FetchState,
  opening: Opening,
  member: Actor,
  place: SourcePlace,
  run: Id<string>,
): boolean | null => asked(() => state.slots.places?.standsFor(opening, member, place, run) ?? null);

/** Opens the member's place for the call: with their secret, or by the opening their page made for the run. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export async function opened(
  state: FetchState,
  member: Actor,
  signIn: SignIn,
  host: string,
): Promise<Outcome<Session, NotRemembered | SecretOther | LoginOtherHost | OpeningOver> | BrowserRefusal> {
  const { places } = state.slots;
  if (places === null) return refuse("not_remembered");
  try {
    const got = await places.open(member, signIn, host);
    return got.ok ? accept({ ...got.value, whose: signIn.place.whose }) : got;
  } catch {
    return refuse("not_remembered");
  }
}

// ---- for the package that keeps sign-ins ----

// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export function loginDirected(
  fetching: Fetching,
  ctx: CallContext,
  run: Id<string>,
  place: SourcePlace,
): Outcome<true, ActNotInForce | FetchNotCallers | LoginNotDirected> {
  const state = FetchState.of(fetching);
  if (!ownSession(state, ctx)) return refuse("fetch_not_callers");
  const mandate = asked(() => state.mandates.get("run")?.(ctx, run) ?? null);
  if (mandate === null) return refuse("act_not_in_force");
  if (mandate.member !== ctx.caller) return refuse("fetch_not_callers");
  return asked(() => mandate.directsLogin(place)) === true ? accept(true) : refuse("login_not_directed");
}

/** Rules on what a sign-in asks, of which only each request's origin is told: the first page goes at its host's pace,
 *  and all else as a page's parts do. */
// canon:y0zxhv — How a fetch is admitted
export function signInOversight(fetching: Fetching): Oversight {
  const state = FetchState.of(fetching);
  return {
    async rule({ address, for: what, by }: Leaving): Promise<Ruling> {
      const read = readPublicAddress(address);
      if (!read.ok || heldOwn(state, hostOf(read.value))) return { go: false };
      const host = hostOf(read.value);
      const held = what === "document" && by === "asked" ? await admit(state, host) : cooling(state, host);
      return held === null ? { go: true, to: null } : { go: false };
    },
    answered: (host, status, retryAfter) => void heard(state, hostOf(`https://${host}/`), status, retryAfter),
  };
}
