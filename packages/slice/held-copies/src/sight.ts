// Who sees a taking, who has a part in it, and what each reads of it: by the hold as it stands to the call, and never by a
// copy of that answer. To any other call neither is there.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { placeOf } from "@civicsmith/slice-action";
import { type LitigationHold, litigationHoldOf } from "@civicsmith/slice-litigation-holds";
import type * as C from "../contract.ts";
import { TAKING_ID } from "./declare.ts";
import type { State } from "./state.ts";
import { type Facts, goesOn, type Held, standsNow, takingsHeld } from "./states.ts";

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

/** The one way to a taking for a call, by an id from outside. */
export function takingFor(state: State, ctx: CallContext, id: unknown): Held | null {
  const read = parseId(TAKING_ID, id);
  const [held] = read.ok ? takingsHeld(state, { taking: read.value }) : [];
  if (held === undefined) return null;
  return hasPart(ctx, held) || holdSeen(state, ctx, held.hold) !== null ? held : null;
}

/** What of a taking lies outside its rows, asked only where it decides. */
export async function factsOf(state: State, held: Held): Promise<Facts> {
  const { asked, stopped, isNewest } = held;
  if (stopped !== null || !isNewest || !state.given.activeMember(asked.by)) return { askerSeesIt: false };
  const hold = await state.given.holdFor(asked.by, held.hold);
  return { askerSeesIt: hold !== null && hold.released === null };
}

/** A taking as the call reads it. */
export function shown(state: State, ctx: CallContext, held: Held, facts: Facts): C.Taking {
  const { stands, until } = standsNow(state, held, facts);
  const { taking, hold, asked, reason, agreed, deeds, stopped } = held;
  const isAsker = ctx.caller === asked.by;
  const administers = ctx.class === "interface" && ctx.sight.administers;
  return {
    taking,
    hold: holdSeen(state, ctx, hold) === null ? null : hold,
    asked: { ...asked, reason },
    agreed: agreed === null ? null : { by: agreed.by, at: agreed.at },
    stands,
    until,
    downloads: deeds.filter(({ did }) => did === "downloaded").map(({ by, at }) => ({ by, at })),
    stopped,
    may: {
      agree: stands === "asked" && administers && !isAsker,
      stop: goesOn(stands) && hasPart(ctx, held),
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
