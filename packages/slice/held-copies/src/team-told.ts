// What every member is told of a taking where nobody else would be, and the one stop that each of them has: the contract's
// rule "when every member is told". Nothing here answers which taking it is, whose acts it came by, or for which hold.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { hasPart } from "./sight.ts";
import { deed, type State, sessionRefused } from "./state.ts";
import { type Held, isTeamTold, mayStop, OPEN_FOR, standsByTime, takingsHeld, WAITS } from "./states.ts";
import { DEED } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** A taking as it is told to a member without a part in it: what they read, and of its rows what nobody else here may pass
 *  on to them. */
export type Told = {
  readonly held: Held;
  readonly agreedAt: Instant;
  readonly stoppedAt: Instant | null;
  readonly file: C.ToldFile;
};

/** Whether a member has stopped a file of this hold before, in whatever part they had then. */
const hasStoppedOne = (state: State, ctx: CallContext, { hold }: Held): boolean =>
  state.rows(sql`SELECT 1 FROM ${DEED} WHERE hold = ${hold} AND did = 'stopped' AND by_actor = ${ctx.caller} LIMIT 1`)
    .length > 0;

/** The takings that the caller is told of as every member is, the newest first. Once an act was written while it was so, it
 *  stays told. How one stands is read off its rows and the clock: that its hold was released, or that one of the two is
 *  lacking, would tell more. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function toldTo(state: State, ctx: CallContext): readonly Told[] {
  const since = ctx.class === "interface" ? state.given.memberSince(ctx.caller) : null;
  if (since === null) return [];
  return takingsHeld(state).flatMap((held): Told[] => {
    const { agreed, stopped, deeds } = held;
    const made = deeds.find(({ did }) => did === "agreed");
    if (agreed === null || made === undefined || hasPart(ctx, held)) return [];
    const { stands } = standsByTime(state, held);
    const isOn = mayStop(stands);
    if (!deeds.some(({ forTeam }) => forTeam) && !(isOn && isTeamTold(state, held, agreed.by))) return [];
    const opens = Date.parse(agreed.at) + WAITS;
    // Whoever joined once its time was over isn't told of it.
    if (Date.parse(since) >= opens + OPEN_FOR) return [];
    const file = {
      file: made.act,
      from: instantAt(opens, "millisecond"),
      until: instantAt(opens + OPEN_FOR, "millisecond"),
      stands,
      may: { stop: isOn && !hasStoppedOne(state, ctx, held) },
    };
    return [{ held, agreedAt: agreed.at, stoppedAt: stopped?.at ?? null, file }];
  });
}

export async function toldFilesRun(state: State, ctx: CallContext) {
  const none = sessionRefused(ctx);
  if (none !== null) return refuse(none);
  return accept({ files: toldTo(state, ctx).map(({ file }) => file) });
}

/** As with a stop by one who has a part, nothing hinders it but that it is over; and that the same member did it before,
 *  since one alone could else keep from a lawyer for good what a court asks for. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function stopToldRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.stopToldFile>) {
  return state.transact(ctx, (tx) => {
    const none = sessionRefused(ctx);
    if (none !== null) return refuse(none);
    const find = () => toldTo(state, ctx).find(({ file }) => file.file === args.file);
    const told = find();
    if (told === undefined) return refuse("told_file_unknown");
    if (!mayStop(told.file.stands)) return refuse("taking_over");
    if (!told.file.may.stop) return refuse("stopped_once");
    deed(state, tx, ctx, told.held, "stopped", { forTeam: true });
    const after = find();
    if (after === undefined) throw new TypeError("held-copies: a file just stopped isn't told any more");
    return accept({ file: after.file });
  });
}
