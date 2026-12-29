// Closing a plan, for good and by a member alone, and the copy it keeps of where it stood.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { actOn, type DoorRefused } from "./acting.ts";
import { freeKeys, planAfter } from "./changing.ts";
import type { ArgsOf } from "./declare.ts";
import { DIFFERENTLY } from "./shown.ts";
import { gathered, type StoodHeld } from "./stands.ts";
import { appendTo, type State } from "./state.ts";
import { move } from "./surface.ts";
import { CLOSING } from "./tables.ts";
import { accept, PLAN_MAX, textOf } from "./values.ts";

/** What stood is gathered as the member sees it, before the transaction, since it has to be waited for; a plan changed
 *  meanwhile reads otherwise than they gave back, and is refused. */
// canon:wv4anf — An action plan's states
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
export async function closeRun(
  state: State,
  ctx: CallContext,
  { plan, seen, reason: why, differently: otherwise }: ArgsOf<typeof C.closePlan>,
): Promise<Outcome<{ readonly plan: C.PlanShown }, "text_malformed" | DoorRefused, OffendingItems>> {
  const done = await actOn<true, "text_malformed", StoodHeld>(state, ctx, {
    ...{ plan, seen },
    prepare: async (door) => accept(await gathered(door)),
    write: (working, stood) => {
      const { tx, rows } = working;
      const reason = textOf(why, PLAN_MAX.note, "reason");
      if (!reason.ok) return reason;
      const differently = otherwise === null ? null : textOf(otherwise, PLAN_MAX.long, "differently");
      if (differently !== null && !differently.ok) return differently;
      const act = working.begin();
      const at = act.write("reason", reason.value);
      if (differently !== null) act.write(DIFFERENTLY, differently.value);
      act.done("closed", { on: null, said: {}, why: at });
      appendTo(tx, CLOSING, { plan: rows.plan, act: act.act, stood: JSON.stringify(stood) });
      freeKeys(tx, rows.plan);
      move(tx, state, ctx, rows.plan, { did: "closed", act: act.act });
      return accept(true);
    },
  });
  return done.ok ? accept(await planAfter(state, ctx, plan)) : done;
}
