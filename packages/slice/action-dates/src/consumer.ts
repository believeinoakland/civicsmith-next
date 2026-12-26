// The consumer that notes once that a date passed. It decides nothing: how a date stands is worked out at each read. The
// note is a line of the action's history, and is itself the mark that it was made, so that it may be stopped at any
// instant and run twice; it keeps no position.
import { bounds } from "@civicsmith/found-civil-time";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type { ActionDatesConsumer } from "../contract.ts";
import { goesOn } from "./dates.ts";
import type { Days } from "./days.ts";
import { Eyes } from "./eyes.ts";
import { clocksOpen, type HeldClock } from "./held.ts";
import { readingOf } from "./shown.ts";
import type { State } from "./state.ts";
import { DEED } from "./tables.ts";
import { accept, must } from "./values.ts";
import { did } from "./write.ts";

const BATCH = 50;

/** The latest day of a date whose passing was told last, with when, or `null` where none was. */
export function toldOf(state: State, clock: string): { readonly day: string; readonly at: Instant } | null {
  const [row] = state.rows(
    sql`SELECT day, at FROM ${DEED} WHERE clock = ${clock} AND did = 'date_passed' ORDER BY write_order DESC LIMIT 1`,
  );
  return row === undefined ? null : { day: String(row.day), at: row.at as Instant };
}
/** The first instant after the last day a date may fall on, in its own zone. */
function overAt({ last, zone }: Days): Instant {
  const day = bounds({ value: last, precision: "day", zone });
  if ("refused" in day || day.latest === null) throw new TypeError("action-dates: a day of a calendar has no end");
  return instantAt(Date.parse(day.latest), "millisecond");
}

type Passing = { readonly date: HeldClock; readonly day: string; readonly over: Instant };
/** The dates whose passing is still to be told, the first to pass first: open, with a day later than any told before,
 *  of an action that goes on. What nobody can tell the day of passes at no instant. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function* passing(state: State): Generator<Passing> {
  const eyes = new Eyes(state, state.given.whole());
  const running = clocksOpen(state)
    .flatMap((date) => {
      const { days, stands } = readingOf(eyes, date);
      if (days === null || !["pending", "possibly_overdue", "overdue"].includes(stands)) return [];
      const told = toldOf(state, date.clock);
      return told !== null && told.day >= days.last ? [] : [{ date, day: days.last, over: overAt(days) }];
    })
    .sort((a, b) => (a.over < b.over ? -1 : a.over > b.over ? 1 : 0));
  for (const one of running) if (goesOn(eyes, one.date.action)) yield one;
}
/** When there is something to tell, asked afresh of what is held: now, where a date has passed. */
function due(state: State, now: Instant): Instant | null {
  for (const { over } of passing(state)) return over < now ? now : over;
  return null;
}
/** An event is moved by an act that nobody here is told of, and a date that goes by one is then due earlier, or again. So
 *  while one is open the dates are looked at each day, and with none there is no wake but for a date. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
const LOOK = 24 * 60 * 60 * 1000;
function wake(state: State, now: Instant): Instant | null {
  const first = due(state, now);
  const look = instantAt(Date.parse(now) + LOOK, "millisecond");
  if (first !== null && first <= look) return first;
  const eyes = new Eyes(state, state.given.whole());
  return clocksOpen(state).some(({ event, action }) => event !== null && goesOn(eyes, action)) ? look : first;
}

// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const datesConsumer = (state: State): ConsumerSpec => ({
  name: "action-dates" satisfies ActionDatesConsumer,
  // After the packages beneath, whose events and duties these dates go by.
  phase: must(parsePhase(6), "the phase"),
  wake: (now) => wake(state, now),
  due: (now) => due(state, now),
  holdsItself: false,
  async run() {
    const now = state.instant();
    const passed: Passing[] = [];
    for (const one of passing(state)) {
      if (one.over > now || passed.length === BATCH) break;
      passed.push(one);
    }
    for (const { date, day } of passed)
      state.transact(null, (tx) => {
        did(state, tx, null, date, { did: "date_passed", day });
        return accept(true);
      });
    return { endedRows: passed.length > 0 };
  },
});
