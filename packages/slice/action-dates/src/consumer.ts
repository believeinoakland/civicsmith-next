// The consumer that notes once that a date passed, and what the place's profile says of a kind of action (`profile.ts`). It
// decides nothing: how a date stands is worked out at each read. The first note is
// a line of the action's history, and is itself the mark that it was made, so that it may be stopped at any instant and
// run twice; it keeps no position but that of a look not done yet, when it last looked, and what it then found of the days
// cited.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type { ActionDatesConsumer } from "../contract.ts";
import { goesOn } from "./dates.ts";
import { type Days, overAt } from "./days.ts";
import { endedOf } from "./ended.ts";
import { Eyes } from "./eyes.ts";
import { clocksCited, clocksOpen, type HeldClock } from "./held.ts";
import { papersOf } from "./passed.ts";
import { isToNote, noteProfile } from "./profile.ts";
import { readingOf, seenOf } from "./shown.ts";
import { daysDue, givenIn } from "./stands.ts";
import { keep, runIn, type State } from "./state.ts";
import { DAY_READ, DEED, KEPT } from "./tables.ts";
import { accept, must } from "./values.ts";
import { did } from "./write.ts";

const BATCH = 50;

/** The latest day of a date whose passing was told last, with when, or `null` where none was. */
function toldOf(state: State, clock: string): { readonly day: string; readonly at: Instant } | null {
  const [row] = state.rows(
    sql`SELECT day, at FROM ${DEED} WHERE clock = ${clock} AND did = 'date_passed' ORDER BY write_order DESC LIMIT 1`,
  );
  return row === undefined ? null : { day: String(row.day), at: row.at as Instant };
}

type Passing = { readonly date: HeldClock; readonly days: Days; readonly over: Instant };
/** What answers whether the law a date rests on ended before its day so that nobody reads the date as passed. Whoever sees
 *  no more than the action's own project may not see that end, though the whole record says it: the passing is told for
 *  them, and each reading keeps it from whoever does see the end. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function overForAll(whole: Eyes): (date: HeldClock, days: Days) => boolean {
  const { state, ctx } = whole;
  const inside = new Map<string | null, Eyes>();
  const within = (project: string | null): Eyes => {
    const sight = { projects: project === null ? [] : [project], skeleton: [], administers: false };
    const eyes = inside.get(project) ?? new Eyes(state, { ...ctx, sight } as unknown as CallContext);
    inside.set(project, eyes);
    return eyes;
  };
  return (date, days) => endedOf(whole, date, days) !== null && endedOf(within(date.project), date, days) !== null;
}
/** The dates whose passing is still to be told, the first to pass first: open, with a day later than any told before,
 *  of an action that goes on, whose law hadn't ended before that day for all to see, which is asked only once the day is
 *  over, since it is dear and may change till then. What nobody can tell the day of passes at no instant. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function* passing(state: State): Generator<Passing> {
  const eyes = new Eyes(state, state.given.whole());
  const running = clocksOpen(state)
    .flatMap((date) => {
      const seen = seenOf(eyes, date);
      const days = daysDue(seen.due);
      // How it stands may ask what a passage gives, so it isn't asked at each wake of one that was told.
      const told = days === null ? null : toldOf(state, date.clock);
      if (days === null || (told !== null && told.day >= days.last)) return [];
      const { stands } = readingOf(eyes, date, false, seen);
      return ["pending", "possibly_overdue", "overdue"].includes(stands) ? [{ date, days, over: overAt(days) }] : [];
    })
    .sort((a, b) => (a.over < b.over ? -1 : a.over > b.over ? 1 : 0));
  const isOver = overForAll(eyes);
  for (const one of running) {
    // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
    if (goesOn(eyes, one.date.action) && (one.over > state.instant() || !isOver(one.date, one.days))) yield one;
  }
}
/** Whether something beneath may move a date with nobody here told of it: the event it goes by; what a rule is counted
 *  by, which is the rule itself, a closure and the office's calendar; or the end of the law it rests on, by which it goes
 *  and, corrected, comes back. */
const isMovable = ({ event, basis, law }: HeldClock): boolean =>
  event !== null || law !== null || basis.basis === "rule";
const DAY = 24 * 60 * 60 * 1000;
const LOOKED = "dates looked at";
/** The last date that a look not done yet has gone through. */
const LOOKING = "look reached";
/** So while one is open the dates are looked at again: each day while it is still to be told, since it may be due earlier
 *  now; and one that was told, or of which nothing can be told, after as long again as that had stood at the last look,
 *  since it may be due anew, and is the less likely to be the longer nothing came of it. And they are each day while any
 *  date, whatever became of it, cites a passage, whose text may be read later, or anew, and lost again. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:aqe6nw — What a consumer costs a team
function lookAt(state: State, now: Instant, untold: readonly Passing[]): Instant | null {
  const running = new Set(untold.map(({ date }) => date.clock));
  const eyes = new Eyes(state, state.given.whole());
  const last = state.kept(LOOKED);
  const looked = Date.parse(last ?? now);
  const waits = clocksOpen(state)
    .filter((date) => isMovable(date) && goesOn(eyes, date.action))
    .map(({ clock, at }) =>
      running.has(clock) ? DAY : Math.max(DAY, looked - Date.parse(toldOf(state, clock)?.at ?? at)),
    );
  if (clocksCited(state, "", 1).length > 0) waits.push(DAY);
  if (waits.length === 0) return null;
  const at = last === null ? now : instantAt(looked + Math.min(...waits), "millisecond");
  return at < now ? now : at;
}
/** A batch of a look: what the passage that a date cites says now of its day is kept where it was found to give it or not
 *  to, and something else is kept, so that it holds once that can't be told. It goes through every date that cites one,
 *  told, met, waived or of an ended action too, since each is still read, or stated again by what is kept. It answers
 *  whether dates may be left. A read keeps nothing, whoever's it is. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function look(state: State, now: Instant): boolean {
  const batch = clocksCited(state, state.kept(LOOKING) ?? "", BATCH);
  const last = batch.length === BATCH ? batch.at(-1) : undefined;
  const anew = batch.filter((date) => givenIn(state, date.basis) === date.dayMissing);
  state.transact(null, (tx) => {
    for (const { clock, action, dayMissing } of anew)
      runIn(
        tx,
        sql`INSERT INTO ${DAY_READ} (clock, action, missing) VALUES (${clock}, ${action}, ${dayMissing ? 0 : 1}) ON CONFLICT (clock) DO UPDATE SET missing = excluded.missing`,
      );
    if (last !== undefined) keep(tx, LOOKING, last.clock);
    else {
      runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${LOOKING}`);
      keep(tx, LOOKED, now);
    }
    return accept(true);
  });
  return last !== undefined;
}
/** When there is something to do, asked afresh of what is held: now, where a date has passed, a look isn't done, or the
 *  profile says something else than was noted; or at the next look. */
function due(state: State, now: Instant): Instant | null {
  if (isToNote(state) || state.kept(LOOKING) !== null) return now;
  const untold = [...passing(state)];
  const [first, next] = [untold[0]?.over ?? null, lookAt(state, now, untold)];
  const at = first === null || (next !== null && next < first) ? next : first;
  return at !== null && at < now ? now : at;
}

// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const datesConsumer = (state: State): ConsumerSpec => ({
  name: "action-dates" satisfies ActionDatesConsumer,
  // After the packages beneath, whose events and duties these dates go by.
  phase: must(parsePhase(6), "the phase"),
  wake: (now) => due(state, now),
  due: (now) => due(state, now),
  holdsItself: false,
  async run() {
    const isNoted = isToNote(state);
    if (isNoted) noteProfile(state);
    const now = state.instant();
    const untold = [...passing(state)];
    const isLooking = (state.kept(LOOKING) !== null || lookAt(state, now, untold) === now) && look(state, now);
    const passed: Passing[] = [];
    for (const one of untold) {
      if (one.over > now || passed.length === BATCH) break;
      passed.push(one);
    }
    for (const { date, days } of passed)
      state.transact(null, (tx) => {
        // Kept with the line, since the event may lose the paper, or be parted from it, and the line stays.
        const papers = date.event === null ? null : papersOf(state, date.event);
        did(state, tx, null, date, { did: "date_passed", day: days.last, papers });
        return accept(true);
      });
    return { endedRows: isNoted || isLooking || passed.length > 0 };
  },
});
