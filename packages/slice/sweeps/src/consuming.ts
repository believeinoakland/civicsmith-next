// What sweeps hangs on the alarm: the turns of those in force and the runs that have something to fetch; and the settling
// of what a run waited for, which fetches nothing. Each asks its own rows when it is next wanted, and wants no wake for
// a sweep that does not run, so that none can hold the alarm open.
import type { CaptureFeedPosition } from "@civicsmith/intake-capture";
import { type SafetyFeedPosition, useChangesAfter } from "@civicsmith/intake-file-safety";
import { requestsEnded } from "@civicsmith/intake-gathering";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import { acquireClaim, releaseClaim, sql, type Transaction } from "@civicsmith/kernel-store";
import { actRunning, dueActs, noteTurn, type StandingAct } from "@civicsmith/slice-standing-acts";
import type { SweepFields, SweepsConsumer } from "../contract.ts";
import { backlogOf } from "./backlog.ts";
import { expungedNext, settleExpunged } from "./free-words.ts";
import { ITSELF } from "./names.ts";
import { must } from "./outcome.ts";
import { beginRun, endRun, goOn, goOnWaiting, noteHeld, noteServed, openRun, takeUpForRun } from "./running.ts";
import { fieldsOf, heldSweep, inForce } from "./sight.ts";
import { pauseNow, runIn, type SweepsState, setReached } from "./state.ts";
import { OPEN, RUN, SWEEP } from "./tables.ts";
import { at, DAY, MINUTE, msOf, numberOrNull } from "./values.ts";

const PHASE: Phase = must(parsePhase(4), "the phase of sweeps' consumers");
/** How long one run of a consumer works before it leaves the rest to the next. */
const RUN_MS = 20_000;
/** How long a claim lasts: longer than the platform lets its holder run. */
// canon:amzw46 — A claim carries its time and expires by itself
const TERM_MS = 15 * MINUTE;
/** The most sweeps one run takes up. */
const BATCH = 25;

const sooner = (...times: readonly (number | null)[]): number | null => {
  const held = times.filter((one) => one !== null);
  return held.length === 0 ? null : Math.min(...held);
};
const instant = (ms: number | null): Instant | null => (ms === null ? null : at(ms));

/** Does a piece of work under a claim; or, while another run holds it, has it wait until that claim has expired, so that
 *  the wake moves on. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function claimed(
  state: SweepsState,
  key: string,
  work: () => Promise<void>,
  postpone: (tx: Transaction, until: number) => void,
): Promise<true> {
  const claim = acquireClaim(state.given.store, key, ITSELF, TERM_MS);
  if (!claim.ok) {
    const until = claim.until === undefined ? state.now() + TERM_MS : Date.parse(claim.until) + 1;
    state.write(null, (tx) => postpone(tx, until));
    return true;
  }
  await work();
  releaseClaim(state.given.store, claim.value);
  return true;
}

/** Has a sweep's next turn wait until the instant given. */
const putOff = (state: SweepsState, act: StandingAct) => (tx: Transaction, until: number) =>
  noteTurn(state.hold, tx, act, { turn: "put_off", next: at(until) });

/** A sweep whose turn has come still, now that its claim is held. */
const dueStill = (state: SweepsState, sweep: string): StandingAct | null => {
  const act = heldSweep(state, sweep);
  return act !== null && actRunning(state.given.acts, act).due ? act : null;
};

// ---- the runs ----

/** When a run that is under way has something to fetch. */
const runsReady = (state: SweepsState): number | null =>
  pauseNow(state) !== null
    ? null
    : numberOrNull(
        state.row(sql`SELECT MIN(fetch_ms) AS ready FROM ${RUN} WHERE ended IS NULL AND fetch_ms IS NOT NULL`)?.ready,
      );

const turnsNext = (state: SweepsState): number | null => {
  const { next } = dueActs(state.hold, 0);
  return sooner(next === null ? null : msOf(next), runsReady(state));
};

async function runSweeps(state: SweepsState, ctx: CallContext): Promise<boolean> {
  const until = state.now() + RUN_MS;
  let did = false;
  for (const { sweep, n } of state.rows(
    sql`SELECT sweep, n FROM ${RUN} WHERE ended IS NULL AND fetch_ms <= ${state.now()} ORDER BY fetch_ms LIMIT ${BATCH}`,
  )) {
    if (state.now() >= until) return did;
    const work = () => goOn(state, ctx, String(sweep), Number(n), until);
    did = await claimed(state, `run:${String(sweep)}`, work, (tx, later) => {
      runIn(tx, sql`UPDATE ${RUN} SET fetch_ms = ${later} WHERE sweep = ${sweep ?? null} AND n = ${n ?? null}`);
    });
  }
  for (const act of dueActs(state.hold, BATCH).due) {
    if (state.now() >= until) return did;
    const sweep = act.act;
    const work = async () => {
      const now = dueStill(state, sweep);
      if (now === null) return;
      // The next turn never waits behind a run that still does.
      const open = openRun(state, sweep);
      if (open !== null) endRun(state, ctx, { act: now, run: open, cut: "next_turn_came" });
      await goOn(state, ctx, sweep, beginRun(state, now), until);
    };
    did = await claimed(state, `run:${sweep}`, work, putOff(state, act));
  }
  return did;
}

// ---- what waited ----

const FEED_PAGE = 200;

/** One page of a feed: how much it held, where the next begins, and what is kept of it as it is read. */
type Feed = (
  after: number,
  limit: number,
) => { readonly count: number; readonly next: number | null; readonly keep?: (tx: Transaction) => void };

/** The feeds by which a run that waits is told: of captures that ended, and of files that came into use or went out. */
const feedsOf = (state: SweepsState): Readonly<Record<"ended" | "uses", Feed>> => {
  const from = <P>(after: number): P | null => (after === 0 ? null : (after as unknown as P));
  const told = (items: readonly unknown[], next: unknown) => ({
    count: items.length,
    next: next === null ? null : Number(next),
  });
  return {
    ended: (after, limit) => {
      const { ended, next } = requestsEnded(state.given.gathering, from<CaptureFeedPosition>(after), limit);
      const keep = (tx: Transaction): void => {
        for (const { request, served } of ended) if (served !== null) noteServed(tx, request, served);
      };
      return { ...told(ended, next), keep };
    },
    uses: (after, limit) => {
      const { changes, next } = useChangesAfter(state.given.safety, from<SafetyFeedPosition>(after), limit);
      return told(changes, next);
    },
  };
};

const hasMoved = (state: SweepsState, name: "ended" | "uses"): boolean =>
  feedsOf(state)[name](state.reached(name), 1).count > 0;

/** Reads a feed to its end. */
function drain(state: SweepsState, name: "ended" | "uses"): void {
  const feed = feedsOf(state)[name];
  for (;;) {
    const { count, next, keep } = feed(state.reached(name), FEED_PAGE);
    if (count === 0 || next === null) return;
    state.write(null, (tx) => {
      keep?.(tx);
      setReached(tx, name, next);
    });
    if (count < FEED_PAGE) return;
  }
}

/** When the sweeps in force were last gone over for since when each is held at its ceiling, which nothing tells of. */
const GONE_OVER = "gone_over";

const sweepsInForce = (state: SweepsState): readonly StandingAct[] =>
  state
    .rows(sql`SELECT sweep FROM ${SWEEP} ORDER BY seq`)
    .map(({ sweep }) => heldSweep(state, String(sweep)))
    .filter((act) => act !== null)
    .filter(inForce);

const goneOverNext = (state: SweepsState): number | null =>
  sweepsInForce(state).length > 0 ? state.reached(GONE_OVER) + DAY : null;

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function findingsNext(state: SweepsState): number | null {
  const captures = numberOrNull(state.row(sql`SELECT MIN(check_ms) AS next FROM ${OPEN}`)?.next);
  const runs = numberOrNull(state.row(sql`SELECT MIN(check_ms) AS next FROM ${RUN} WHERE ended IS NULL`)?.next);
  if ((captures !== null && hasMoved(state, "ended")) || (runs !== null && hasMoved(state, "uses"))) return state.now();
  return sooner(captures, runs, goneOverNext(state), expungedNext(state));
}

// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function goOver(state: SweepsState): void {
  for (const act of sweepsInForce(state)) {
    const waiting = backlogOf(state, act.act);
    state.write(null, (tx) =>
      noteHeld(tx, act.act, waiting, fieldsOf<SweepFields>(act).budget.backlog, state.instant()),
    );
  }
  state.write(null, (tx) => setReached(tx, GONE_OVER, state.now()));
}

async function settleWaiting(state: SweepsState, ctx: CallContext): Promise<boolean> {
  let did = await settleExpunged(state);
  const until = state.now() + RUN_MS;
  const now = state.now();
  const captureEnded = hasMoved(state, "ended");
  if (captureEnded) drain(state, "ended");
  for (const open of state.rows(
    sql`SELECT * FROM ${OPEN} WHERE ${captureEnded ? 1 : 0} = 1 OR check_ms <= ${now} ORDER BY check_ms LIMIT 500`,
  )) {
    if (state.now() >= until) return true;
    did = true;
    await claimed(
      state,
      `run:${String(open.sweep)}`,
      async () => takeUpForRun(state, ctx, open),
      (tx, later) => {
        runIn(tx, sql`UPDATE ${OPEN} SET check_ms = ${later} WHERE request = ${String(open.request)}`);
      },
    );
  }
  const used = hasMoved(state, "uses");
  if (used) drain(state, "uses");
  for (const run of state.rows(
    sql`SELECT * FROM ${RUN} WHERE ended IS NULL AND check_ms IS NOT NULL AND (${used ? 1 : 0} = 1 OR check_ms <= ${now}) ORDER BY check_ms LIMIT 100`,
  )) {
    if (state.now() >= until) return true;
    did = true;
    const [sweep, n] = [String(run.sweep), Number(run.n)];
    const work = () => goOnWaiting(state, ctx, run);
    await claimed(state, `run:${sweep}`, work, (tx, later) => {
      runIn(tx, sql`UPDATE ${RUN} SET check_ms = ${later} WHERE sweep = ${sweep} AND n = ${n}`);
    });
  }
  const over = goneOverNext(state);
  if (over !== null && over <= state.now()) goOver(state);
  return did;
}

const consumer = (
  name: SweepsConsumer,
  next: () => number | null,
  work: (ctx: CallContext) => Promise<boolean>,
): ConsumerSpec => ({
  name,
  phase: PHASE,
  holdsItself: false,
  wake: () => instant(next()),
  due: () => instant(next()),
  run: async (ctx) => ({ endedRows: await work(ctx) }),
});

// canon:m7q03v — What hangs on the alarm
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const consumersOf = (state: SweepsState): readonly ConsumerSpec[] => [
  // canon:39a4cx — Keep named requests and ratified sweeps running
  consumer(
    "gathering-sweep",
    () => turnsNext(state),
    (ctx) => runSweeps(state, ctx),
  ),
  consumer(
    "sweep-findings",
    () => findingsNext(state),
    (ctx) => settleWaiting(state, ctx),
  ),
];
