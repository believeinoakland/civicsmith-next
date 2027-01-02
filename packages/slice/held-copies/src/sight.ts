// Who sees a taking, who has a part in it, and what each reads of it: by the hold as it stands to the call, and never by a
// copy of that answer. To any other call neither is there.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { placeOf } from "@civicsmith/slice-action";
import { type LitigationHold, litigationHoldOf } from "@civicsmith/slice-litigation-holds";
import type * as C from "../contract.ts";
import { TAKING_ID } from "./declare.ts";
import type { State } from "./state.ts";
import { areBothThere, type Facts, type Held, mayStop, standsNow, takingsHeld } from "./states.ts";

/** A hold as the call may see it, or `null`. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function holdSeen(state: State, ctx: CallContext, hold: unknown): LitigationHold | null {
  const read = litigationHoldOf(state.given.holds, ctx, hold);
  return read.ok ? read.value : null;
}
/** Whether the call is told of each step and may stop it: an administrator, or who placed the hold or asked, whether or
 *  not they see the hold. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const hasPart = (ctx: CallContext, { placedBy, asked }: Held): boolean =>
  ctx.class === "interface" && (ctx.sight.administers || ctx.caller === placedBy || ctx.caller === asked.by);

/** The one way to a taking for a call, by an id from outside. To an AI there is none, though it may see the hold. */
// canon:yeq2a5 — `slice/held-copies`: a litigation hold's locked copies, taken out for a lawyer
export function takingFor(state: State, ctx: CallContext, id: unknown): Held | null {
  if (ctx.class === "assistant") return null;
  const read = parseId(TAKING_ID, id);
  const [held] = read.ok ? takingsHeld(state, { taking: read.value }) : [];
  if (held === undefined) return null;
  return hasPart(ctx, held) || holdSeen(state, ctx, held.hold) !== null ? held : null;
}

/** The same by a hold as whoever asked sees it. */
export const factsIn = (hold: LitigationHold | null): Facts => ({
  askerSeesIt: hold !== null,
  isReleased: hold !== null && hold.released !== null,
});
/** What of a taking lies outside its rows, asked only where it decides. */
export async function factsOf(state: State, held: Held): Promise<Facts> {
  const { stopped, isNewest } = held;
  return stopped !== null || !isNewest ? { askerSeesIt: false, isReleased: false } : factsAnew(state, held);
}
/** The same of one that is over too. */
export const factsAnew = async (state: State, { asked, hold }: Held): Promise<Facts> =>
  factsIn(state.given.activeMember(asked.by) ? await state.given.holdFor(asked.by, hold) : null);

/** What ends a member's own file, or holds it up, as its member may know it: whether the hold beside it was released, and
 *  whether the taking lacks who asked for it or who agreed to it. */
export type OwnFacts = { readonly isOver: boolean; readonly isLacking: boolean };
/** The same as it is now. To a member who can't see the hold, that one of the two is lacking would tell who they were, as
 *  somebody leaves: so nothing says it, and their file goes on. Of the release anybody who sees the hold then tells. Where
 *  nobody does, nobody could say that it ended, and their file is over, as by a stop. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function ownFacts(state: State, ctx: CallContext, held: Held): Promise<OwnFacts> {
  const facts = await factsAnew(state, held);
  const seen = holdSeen(state, ctx, held.hold);
  if (seen !== null)
    return { isOver: seen.released !== null, isLacking: !facts.askerSeesIt || !areBothThere(state, held) };
  if (facts.askerSeesIt) return { isOver: facts.isReleased, isLacking: false };
  for (const member of state.given.activeMembers()) {
    const hold = await state.given.holdFor(member, held.hold);
    if (hold !== null) return { isOver: hold.released !== null, isLacking: false };
  }
  return { isOver: true, isLacking: false };
}

/** A taking as the call reads it. */
export function shown(state: State, ctx: CallContext, held: Held, facts: Facts): C.Taking {
  const { stands, until } = standsNow(state, held, facts);
  const { taking, hold, asked, reason, agreed, downloads, stopped } = held;
  const isAsker = ctx.caller === asked.by;
  const isHoldSeen = holdSeen(state, ctx, hold) !== null;
  const administers = ctx.class === "interface" && ctx.sight.administers;
  return {
    taking,
    hold: isHoldSeen ? hold : null,
    asked: { ...asked, reason },
    agreed: agreed === null ? null : { by: agreed.by, at: agreed.at },
    stands,
    until,
    // A part after the first tells how much is locked: that is for those alone who may know what the hold is.
    downloads: isHoldSeen ? downloads : downloads.map((one) => ({ ...one, part: null })),
    stopped,
    may: {
      agree: stands === "asked" && administers && !isAsker,
      stop: mayStop(stands) && hasPart(ctx, held),
      download: stands === "open" && isAsker,
    },
  };
}
export const shownNow = async (state: State, ctx: CallContext, held: Held): Promise<C.Taking> =>
  shown(state, ctx, held, await factsOf(state, held));

/** The project of what a hold is on, `null` for an action of none. */
export function projectOf(state: State, { on }: LitigationHold): Id<string> | null {
  if ("project" in on) return on.project;
  return placeOf(state.given.actions, on.action)?.project ?? null;
}
