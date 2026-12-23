// The day by which a step is wanted, and each member's own reminder of one.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ActRefused, act } from "./acting.ts";
import { isDayAhead } from "./days.ts";
import { stepId } from "./ids.ts";
import { STEP_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { shownOf } from "./shown.ts";
import { Eyes } from "./sight.ts";
import { isSession, runIn, type StepsState } from "./state.ts";
import { REMINDER, STEP } from "./tables.ts";
import { textOrLeft } from "./values.ts";
import { asMember, keepAct, newAct } from "./write.ts";

// canon:2227vx — A step's date changes only how the step looks as it nears, and an overdue one is reported once
// canon:343836 — A write over a stale base is never silently applied
export async function setDayRun(
  state: StepsState,
  ctx: CallContext,
  args: {
    readonly step: string;
    readonly day: string | null;
    readonly why: string | null;
    readonly was: string | null;
  },
): Answer<{ readonly step: C.StepShown }, ActRefused | C.StepClosed | C.DayMalformed | C.TextMalformed | C.StepMoved> {
  const done = await act(state, ctx, args.step, (tx, step) => {
    if (step.state === "ended" || step.state === "set_aside") return refuse("step_closed");
    const { day } = args;
    if (day !== null && !isDayAhead(state, day)) return refuse("day_malformed");
    const why = textOrLeft(args.why, STEP_TEXT_MAX.note);
    if (why === undefined) return refuse("text_malformed");
    if ((step.day?.day ?? null) !== args.was) return refuse("step_moved");
    const set = newAct(state);
    runIn(
      tx,
      sql`UPDATE ${STEP} SET day = ${day}, day_act = ${day === null ? null : set}, day_why = ${why === null ? 0 : 1}, day_by = ${day === null ? null : ctx.caller} WHERE step = ${step.id}`,
    );
    keepAct(state, tx, step, { did: "day_set", doing: asMember(ctx), act: set, wrote: why, said: { day } });
    return accept(step.id);
  });
  return done.ok ? accept({ step: await shownOf(state, ctx, done.value) }) : done;
}

// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
export async function remindRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly on: string | null },
): Answer<{ readonly on: string | null }, "not_a_session" | C.StepUnknown | C.DayMalformed> {
  if (!isSession(ctx)) return refuse("not_a_session");
  return state.transact(ctx, (tx) => {
    const id = stepId(args.step);
    const step = id === null ? null : new Eyes(state, ctx).step(id);
    if (step === null) return refuse("step_unknown");
    const { on } = args;
    if (on !== null && !isDayAhead(state, on)) return refuse("day_malformed");
    runIn(tx, sql`DELETE FROM ${REMINDER} WHERE step = ${step.id} AND member = ${ctx.caller}`);
    if (on !== null)
      runIn(
        tx,
        sql`INSERT INTO ${REMINDER} (step, bundle, member, on_day) VALUES (${step.id}, ${step.bundle}, ${ctx.caller}, ${on})`,
      );
    return accept({ on });
  });
}
