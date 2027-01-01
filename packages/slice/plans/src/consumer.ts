// The consumer. After each reply recorded it compares every plan the reply reaches and marks what changed (`marks.ts`); it
// moves a reminder asked for here to the action's clock once the date stands there; and once a day it asks whether what
// was promised in replies was kept, and whether the passages that dates cite give their days. It finishes what an
// expunging left. It decides nothing.
//
// Whatever it finds is written before the place it goes on from, or with it, so it may be stopped at any instant and run
// twice. What it is to do is asked afresh each time, of the feeds beneath from the places kept here and of its own rows.
//
// | Work | Due | Done once |
// |---|---|---|
// | noting how an option or a phase stands that was never compared: one taken up from a proposal, and all in a copy put back | at once | its row stands in `baseline` |
// | a reply, plan by plan | at once | its place is passed; until then `EXAMINED` names the plans gone through |
// | a date stated on an action, where a reminder is kept here of an option it was started from | at once | its place is passed |
// | the round: every reminder still here of an option started, the promises of every open plan under whose actions a reply holds a document, and the days of every plan not closed of which an option's date cites a passage | a day after the last one ended | `ENDED` |
// | an AI's words that an expunging left beside an option | at once; where a hold kept them, a day after | they are gone |
import { compareInstants, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type ActionPosition, type ResponseRecorded, responsesAfter } from "@civicsmith/slice-action";
import { type DatesPosition, datesChangedAfter } from "@civicsmith/slice-action-dates";
import type * as C from "../contract.ts";
import { supportsOf } from "./compared.ts";
import { leftDue, takeLeft } from "./forgetting.ts";
import { markPlan, type Ready } from "./marks.ts";
import { moveReminders, noteDays } from "./option-dates.ts";
import { waitFor, wantedOf } from "./phases.ts";
import { askPromises, asksPromises, notePromises } from "./promises.ts";
import { plansReached } from "./reached.ts";
import { rowsOf } from "./rows.ts";
import { wholeDoor } from "./sight.ts";
import { keep, runIn, type State } from "./state.ts";
import { ACT, BASELINE, KEPT, LAYOUT, OPTION, OPTION_VERSION, PLAN, REMINDER, SCENARIO } from "./tables.ts";
import { accept, must } from "./values.ts";

/** How many plans one firing goes through, whatever for. */
const BATCH = 50;
/** How much of a feed is read at once. */
const PAGE = 50;
const DAY = 24 * 60 * 60 * 1000;

// ---- where it goes on from ----

const REPLIES = "replies read";
const DATES = "dates read";
/** The reply being gone through, with the plans already compared. */
const EXAMINED = "reply examined";
/** The plan after which a round goes on, while one is under way; and when the last one ended. */
const ROUND = "round";
const ENDED = "round ended";
const forget = (tx: Transaction, name: string): void => void runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${name}`);
const write = (state: State, work: (tx: Transaction) => void): void =>
  void state.transact(null, (tx) => accept(work(tx)));
const placeIn = <T extends number>(state: State, name: string): T | null => {
  const kept = state.kept(name);
  return kept === null ? null : (Number(kept) as T);
};

// ---- one plan compared ----

/** Compares a plan after a reply, or notes what was never compared of it. What has to be waited for is asked first; where
 *  the plan was written meanwhile it is asked again, since it was asked of another plan than is compared. `also` is
 *  written in the same commit. */
async function compare(
  state: State,
  plan: string,
  reply: ResponseRecorded | null,
  also: (tx: Transaction) => void = () => undefined,
): Promise<void> {
  for (;;) {
    const before = wholeDoor(state, plan);
    if (before === null || before.rows.is === "closed") return write(state, also);
    const asOf = before.rows.lastAct;
    const inUse = before.rows.scenarios.filter(({ aside }) => aside === null);
    const [supports, waited] = await Promise.all([
      supportsOf(state, plan),
      Promise.all(inUse.map(async (one) => [one.scenario, await waitFor(before, wantedOf(before.rows, one))] as const)),
    ]);
    const ready: Ready = { supports, waited: new Map(waited) };
    const done = must(
      state.transact(null, (tx) => {
        const door = wholeDoor(state, plan);
        if (door === null || door.rows.lastAct !== asOf) return accept(false);
        markPlan(tx, door, ready, reply);
        also(tx);
        return accept(true);
      }),
      "comparing a plan",
    );
    if (done) return;
  }
}

/** The plans not closed of which an option, or a phase of a scenario in use, was never compared. */
const uncompared = (state: State, most: number): readonly string[] =>
  state
    .rows(
      sql`SELECT p.plan FROM ${PLAN} p JOIN ${ACT} a ON a.act = p.moved WHERE a.did <> 'closed' AND (EXISTS (SELECT 1 FROM ${OPTION} o WHERE o.plan = p.plan AND NOT EXISTS (SELECT 1 FROM ${BASELINE} b WHERE b.plan = o.plan AND b.compares = 'support' AND b.which = o.option)) OR EXISTS (SELECT 1 FROM ${SCENARIO} s JOIN ${LAYOUT} l ON l.scenario = s.scenario AND l.version = s.version WHERE s.plan = p.plan AND s.aside IS NULL AND json_array_length(l.phases) > (SELECT count(*) FROM ${BASELINE} b WHERE b.plan = s.plan AND b.compares = 'started' AND substr(b.which, 3, length(s.scenario)) = s.scenario))) ORDER BY p.n LIMIT ${most}`,
    )
    .map(({ plan }) => String(plan));
async function noteNew(state: State, most: number): Promise<number> {
  const plans = uncompared(state, most);
  for (const plan of plans) await compare(state, plan, null);
  return plans.length;
}

// ---- a reply ----

/** The next reply to go through, and the place after it, or `null` where none is left. */
function nextReply(state: State): { readonly reply: ResponseRecorded; readonly next: ActionPosition } | null {
  const { responses, next } = responsesAfter(state.given.actions, placeIn<ActionPosition>(state, REPLIES), 1);
  const [reply] = responses;
  return reply === undefined || next === null ? null : { reply, next };
}
type Examined = { readonly reply: string; readonly plans: readonly string[] };
const examined = (state: State, reply: string): readonly string[] => {
  const kept = state.kept(EXAMINED);
  const held = kept === null ? null : (JSON.parse(kept) as Examined);
  return held?.reply === reply ? held.plans : [];
};
/** Goes through the replies in the order recorded, and each through the plans it reaches but for those opened since. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
// canon:rmtktn — The consequences of a change are written before the record of the change
async function readReplies(state: State, most: number): Promise<number> {
  let done = 0;
  for (let at = nextReply(state); at !== null && done < most; at = nextReply(state)) {
    const { reply, next } = at;
    const passed = examined(state, reply.entry);
    const left = plansReached(state.handle, reply).filter((plan) => {
      const opened = rowsOf(state, plan)?.opening.at;
      return !passed.includes(plan) && opened !== undefined && compareInstants(opened, reply.at) <= 0;
    });
    const now = left.slice(0, most - done);
    for (const [n, plan] of now.entries())
      await compare(state, plan, reply, (tx) => {
        const plans = [...passed, ...now.slice(0, n + 1)];
        keep(tx, EXAMINED, JSON.stringify({ reply: reply.entry, plans } satisfies Examined));
      });
    done += now.length;
    if (now.length < left.length) return done;
    write(state, (tx) => {
      keep(tx, REPLIES, next);
      forget(tx, EXAMINED);
    });
    done += 1;
  }
  return done;
}

// ---- a date stated ----

/** The plans that keep a reminder of an option which started an action. */
const remindedBy = (state: State, action: string): readonly string[] =>
  state
    .rows(
      sql`SELECT DISTINCT r.plan FROM ${REMINDER} r JOIN ${OPTION} o ON o.option = r.option JOIN ${ACT} a ON a.act = o.started WHERE a.on_id = ${action}`,
    )
    .map(({ plan }) => String(plan));
/** A page of the feed of dates not read yet: the plans whose reminders may move by it, and whether it is worth passing,
 *  which one that tells nothing here is once it is full. */
function datesToRead(state: State) {
  const { changes, next } = datesChangedAfter(state.given.dates, placeIn<DatesPosition>(state, DATES), PAGE);
  const stated = new Set(changes.flatMap(({ did, action }) => (did === "date_stated" ? [action] : [])));
  const plans = [...new Set([...stated].flatMap((action) => remindedBy(state, action)))];
  return { plans, next, isWork: plans.length > 0 || changes.length === PAGE };
}
// canon:xenz0n — One date gives one reminder
function readDates(state: State): number {
  const { plans, next, isWork } = datesToRead(state);
  if (!isWork || next === null) return 0;
  write(state, (tx) => {
    for (const plan of plans) moveReminders(tx, state, plan);
    keep(tx, DATES, next);
  });
  return plans.length + 1;
}

// ---- the daily round ----

/** The plans a round goes to after a place: those with an option started that keep a reminder of one, or whose promises
 *  are to be asked; and those not closed with a date that cites a passage. */
function* roundFrom(state: State, after: number): Generator<{ readonly plan: string; readonly n: number }> {
  for (const row of state.rows(
    sql`SELECT p.n, p.plan, EXISTS (SELECT 1 FROM ${REMINDER} r JOIN ${OPTION} s ON s.option = r.option WHERE r.plan = p.plan AND s.started IS NOT NULL) AS reminds, a.did <> 'closed' AND EXISTS (SELECT 1 FROM ${OPTION} c JOIN ${OPTION_VERSION} v ON v.option = c.option AND v.version = c.version WHERE c.plan = p.plan AND instr(v.states, '"cites":') > 0) AS cites FROM ${PLAN} p JOIN ${ACT} a ON a.act = p.moved WHERE p.n > ${after} AND (cites OR EXISTS (SELECT 1 FROM ${OPTION} o WHERE o.plan = p.plan AND o.started IS NOT NULL)) ORDER BY p.n`,
  )) {
    const plan = String(row.plan);
    if (Number(row.cites) === 1 || Number(row.reminds) === 1 || asksPromises(state, plan))
      yield { plan, n: Number(row.n) };
  }
}
/** When a round is due, or goes on: `null` while there is nothing to ask of any plan. */
function roundDue(state: State, now: Instant): Instant | null {
  if (state.kept(ROUND) !== null) return now;
  if (roundFrom(state, 0).next().done === true) return null;
  const ended = state.kept(ENDED);
  const at = ended === null ? now : instantAt(Date.parse(ended) + DAY, "millisecond");
  return compareInstants(at, now) < 0 ? now : at;
}
/** Whether the round has waited longer than a whole day past the one it was due on. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
const isLate = (state: State, now: Instant): boolean => {
  const ended = state.kept(ENDED);
  return ended !== null && Date.parse(now) - Date.parse(ended) > 2 * DAY && roundDue(state, now) === now;
};
async function goRound(state: State, most: number): Promise<number> {
  const now = state.instant();
  if (most <= 0 || roundDue(state, now) !== now) return 0;
  let done = 0;
  for (const { plan, n } of roundFrom(state, Number(state.kept(ROUND) ?? 0))) {
    if (done === most) return done;
    const asked = asksPromises(state, plan) ? await askPromises(state, plan) : null;
    write(state, (tx) => {
      moveReminders(tx, state, plan);
      noteDays(tx, state, plan);
      if (asked !== null) notePromises(tx, state, plan, asked);
      keep(tx, ROUND, n);
    });
    done += 1;
  }
  write(state, (tx) => {
    forget(tx, ROUND);
    keep(tx, ENDED, state.instant());
  });
  return done + 1;
}

// ---- what an expunging left ----

/** Tried when it is due alone, since what a hold keeps would be tried at every firing. */
async function forgetLeft(state: State, most: number): Promise<number> {
  const due = leftDue(state);
  return due !== null && compareInstants(due, state.instant()) <= 0 ? takeLeft(state, most) : 0;
}

// ---- registered ----

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:aqe6nw — What a consumer costs a team
const next = (state: State, now: Instant): Instant | null =>
  uncompared(state, 1).length > 0 || nextReply(state) !== null || datesToRead(state).isWork
    ? now
    : earliest(roundDue(state, now), leftDue(state));
const earliest = (one: Instant | null, other: Instant | null): Instant | null =>
  one === null || (other !== null && compareInstants(other, one) < 0) ? other : one;

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const plansConsumer = (state: State): ConsumerSpec => ({
  name: "plan-reexamination" satisfies C.PlansConsumer,
  // After action-dates and escalation, by whose own work a date or a stage may move.
  phase: must(parsePhase(8), "the phase"),
  wake: (now) => next(state, now),
  due: (now) => next(state, now),
  holdsItself: false,
  async run() {
    let done = isLate(state, state.instant()) ? await goRound(state, BATCH) : 0;
    for (const work of [forgetLeft, noteNew, readReplies, readDates, goRound])
      if (done < BATCH) done += await work(state, BATCH - done);
    return { endedRows: done > 0 };
  },
});

/** Has the consumer go on from the end of each feed, page by page, in a copy put back; answers whether it is there. */
export function passFeeds(state: State): boolean {
  const { responses, next: reply } = responsesAfter(state.given.actions, placeIn<ActionPosition>(state, REPLIES), PAGE);
  const { changes, next: date } = datesChangedAfter(state.given.dates, placeIn<DatesPosition>(state, DATES), PAGE);
  write(state, (tx) => {
    if (reply !== null) keep(tx, REPLIES, reply);
    if (date !== null) keep(tx, DATES, date);
  });
  return responses.length === 0 && changes.length === 0;
}
/** Has it begun anew: nothing read, nothing compared, no promise asked about. */
export function beginAnew(tx: Transaction): void {
  for (const name of [REPLIES, DATES, EXAMINED, ROUND, ENDED]) forget(tx, name);
}
