// What `slice/action-dates` offers this package and has no code for yet: the dates of an action, each as a test gives
// it. The suites put it in that package's place (`../suite.ts`); its code takes it over by the same names.
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as Dates from "@civicsmith/slice-action-dates";
import { refuse } from "../../src/values.ts";

/** A date as a test has it; `hides` says from which call the event it goes by is kept. */
export type Dated = { readonly held: Dates.ClockHeld; readonly hides?: (ctx: CallContext) => boolean };
/** The stand-in's handle: the dates of every action, which a test changes at any moment. */
export type DatesGiven = { dates: readonly Dated[] };

const shown = (ctx: CallContext, { held, hides }: Dated): Dates.ClockHeld =>
  hides?.(ctx) === true ? { ...held, basis: null, due: null, withheld: true } : held;
const given = (handle: Dates.ActionDates): readonly Dated[] => (handle as unknown as DatesGiven).dates;

export const courseOf: typeof Dates.courseOf = (handle, ctx, action) => {
  const dates = given(handle).filter(({ held }) => held.action === action);
  return { ok: true, value: { entries: [], dates: dates.map((one) => shown(ctx, one)) } };
};
export const clockOf: typeof Dates.clockOf = (handle, ctx, id) => {
  const found = given(handle).find(({ held }) => held.clock === id);
  return found === undefined ? refuse("clock_unknown") : { ok: true, value: shown(ctx, found) };
};
