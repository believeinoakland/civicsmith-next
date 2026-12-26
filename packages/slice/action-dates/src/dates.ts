// The acts and the reads of dates.
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { ACTION_TEXT_MAX, sightOf } from "@civicsmith/slice-action";
import { gate } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { dayIn, isDay } from "./days.ts";
import { PAGE_MAX } from "./declare.ts";
import { Eyes } from "./eyes.ts";
import { clockById, clocksOf, datedActions, type HeldClock } from "./held.ts";
import { datesProposed } from "./proposed.ts";
import { askReminder, endReminders } from "./reminders.ts";
import { clockShown, type Reading, readingOf, takenBack } from "./shown.ts";
import { actRefused, isSession, placeAfter, positionAt, type State } from "./state.ts";
import { accept, inField, limitOf, refuse } from "./values.ts";
import { settleIn, stateIn, wordsRefused } from "./write.ts";

/** A date as whoever just acted on it sees it. */
async function answered(state: State, ctx: CallContext, clock: string) {
  const eyes = new Eyes(state, ctx);
  const date = clockById(state, clock);
  const shown = date === null ? null : await clockShown(eyes, date);
  if (shown === null) throw new TypeError("action-dates: a date just written can't be read");
  return accept({ clock: shown });
}
/** A date the call may see, or `null`. */
const dateSeen = (state: State, ctx: CallContext, clock: string): HeldClock | null => {
  const date = clockById(state, clock);
  return date !== null && sightOf(state.given.actions, ctx, date.action) !== null ? date : null;
};

export async function stateClockRun(
  state: State,
  ctx: CallContext,
  args: { readonly action: string; readonly entry: string | null; readonly states: C.ClockAsked },
) {
  const done = state.transact(ctx, (tx) => stateIn(state, tx, ctx, args));
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return answered(state, ctx, done.value);
}

export async function settleClockRun(state: State, ctx: CallContext, { clock, as, why }: Settling) {
  const done = state.transact(ctx, (tx) => {
    // Who may act at all is told first; that there is no such date, before what stands in the way of acting on it.
    if (!isSession(ctx)) return refuse("not_a_session");
    if (!state.given.contribute(ctx)) return refuse("capability_missing");
    const date = dateSeen(state, ctx, clock);
    if (date === null) return refuse("clock_unknown");
    const refused = actRefused(state, ctx, date.action);
    if (refused !== null) return refuse(refused);
    const to = "met" in as ? "met" : "waived" in as ? "waived" : "open";
    // One whose letter was taken back counts for nothing, and there is nothing to settle.
    if ((to === "open") === (date.settled === null) || takenBack(new Eyes(state, ctx), date))
      return refuse("clock_settled");
    if (why === null && to !== "met") return refuse("text_malformed", inField("why"));
    const wrong = why === null ? null : wordsRefused("why", why, ACTION_TEXT_MAX.long);
    if (wrong !== null) return wrong;
    const day = "met" in as ? as.met : null;
    // It is a day of the place the date is due in, or the team's own where no day is told.
    const { days } = readingOf(new Eyes(state, ctx), date);
    const today = days === null ? state.today() : dayIn(state.instant(), days.zone);
    if (day !== null && (!isDay(day) || day > today)) return refuse("day_malformed", inField("met_on"));
    settleIn(state, tx, ctx, date, to, day, why);
    if (to !== "open") endReminders(tx, date.clock);
    return accept(date.clock);
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return answered(state, ctx, done.value);
}
type Settling = {
  readonly clock: string;
  readonly as: { readonly met: string } | { readonly waived: true } | { readonly open: true };
  readonly why: C.ClockAsked["says"] | null;
};

/** `null` is taken of any date the call may see, so that a reminder that came can always be answered. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
export async function remindMeRun(
  state: State,
  ctx: CallContext,
  { clock, on }: { readonly clock: string; readonly on: string | null },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const done = state.transact(ctx, (tx) => {
    const date = dateSeen(state, ctx, clock);
    if (date === null) return refuse("clock_unknown");
    if (on !== null) {
      if (date.settled !== null || takenBack(new Eyes(state, ctx), date)) return refuse("clock_settled");
      if (!isDay(on) || on <= state.today()) return refuse("day_malformed", inField("on"));
    }
    askReminder(state, tx, date, ctx.caller, on);
    return accept(date.clock);
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return answered(state, ctx, done.value);
}

// ---- reads ----

const LIST = "clocks";
type Listed = { readonly date: HeldClock; readonly reading: Reading; readonly by: string };
/** What dates are ordered by: the last day each may fall on, those with none after every other; then its own id, which
 *  tells nothing. */
const orderOf = (date: HeldClock, { days }: Reading): string => `${days?.last ?? "none"}|${date.clock}`;
/** The dates of the actions given that the call may see, the earliest due first. */
export const inOrder = (eyes: Eyes, actions: readonly string[]): readonly Listed[] =>
  actions
    .filter((id) => eyes.action(id) !== null)
    .flatMap((id) => clocksOf(eyes.state, id))
    .map((date) => {
      const reading = readingOf(eyes, date);
      return { date, reading, by: orderOf(date, reading) };
    })
    .sort((a, b) => (a.by < b.by ? -1 : 1));
/** Whether an action goes on: of one that has ended, dates are listed only where it is named. */
export const goesOn = (eyes: Eyes, id: string): boolean =>
  !["resolved", "abandoned", undefined].includes(eyes.action(id)?.state);

/** Why a call may not list by a project, or `null`. */
export function projectRefused(state: State, ctx: CallContext, project: string | null) {
  if (project === null) return null;
  const at = gate(state.given.stances, ctx, project);
  return at.ok ? null : at.code;
}

export async function clocksRun(
  state: State,
  ctx: CallContext,
  asked: {
    readonly project: string | null;
    readonly action: string | null;
    readonly owedBy: C.OwedBy | null;
    readonly stands: C.ClockStands | null;
    readonly after: string | null;
    readonly limit: number;
  },
) {
  const eyes = new Eyes(state, ctx);
  const refused = projectRefused(state, ctx, asked.project);
  if (refused !== null) return refuse(refused);
  const of = asked.action === null ? null : eyes.action(asked.action);
  if (asked.action !== null && of === null) return refuse("action_unknown");
  const from = placeAfter(state, LIST, asked.after);
  if (!from.ok) return from;
  const actions =
    of === null
      ? datedActions(state, asked.project).filter((id) => goesOn(eyes, id))
      : asked.project === null || of.project === asked.project
        ? [of.action]
        : [];
  const all = inOrder(eyes, actions).filter(
    ({ date, reading, by }) =>
      (asked.owedBy === null || date.owedBy === asked.owedBy) &&
      (asked.stands === null || reading.stands === asked.stands) &&
      (from.value === null || by > from.value),
  );
  const page = all.slice(0, limitOf(asked.limit, PAGE_MAX));
  const items: C.ClockShown[] = [];
  for (const { date } of page) {
    const shown = await clockShown(eyes, date);
    if (shown !== null) items.push(shown);
  }
  const last = page.at(-1);
  return accept({
    items,
    next: last !== undefined && all.length > page.length ? positionAt(state, LIST, last.by) : null,
  });
}

export async function clocksProposedRun(state: State, ctx: CallContext, { action }: { readonly action: string }) {
  const dates = datesProposed(new Eyes(state, ctx), action);
  return dates === null ? refuse("action_unknown") : accept({ dates });
}
