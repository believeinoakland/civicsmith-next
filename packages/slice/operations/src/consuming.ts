// What operations hangs on the alarm: the turns of watches, requests and sweeps, the archive fallback, and the settling
// of what waited, which fetches nothing. Each asks its own rows when it is next wanted, and wants no wake for an act
// that does not run, so that none can hold the alarm open.

import { type CaptureFeedPosition } from "@civicsmith/intake-capture";
import { type SafetyFeedPosition, useChangesAfter } from "@civicsmith/intake-file-safety";
import { requestsEnded } from "@civicsmith/intake-gathering";
import { type AcquisitionFeedPosition, readingsAfter } from "@civicsmith/intake-text";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import { acquireClaim, type Row, releaseClaim, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import { type ActKind, actRunning, dueActs, noteTurn, type StandingAct } from "@civicsmith/slice-standing-acts";
import type { OperationsConsumer, SweepFields } from "../contract.ts";
import { backlogOf } from "./backlog.ts";
import { noteServed } from "./fetching.ts";
import { noteKind } from "./judging.ts";
import { judgeAgain, takeTurn, takeUp } from "./looking.ts";
import { ITSELF } from "./names.ts";
import { must } from "./outcome.ts";
import { beginRun, endRun, goOn, goOnWaiting, noteHeld, openRun, takeUpForRun } from "./running.ts";
import { fieldsOf, heldAct, stands } from "./sight.ts";
import { type OperationsState, pauseNow, plan, runIn, setReached } from "./state.ts";
import { ADDRESS, LOOK, OPEN, RUN, SOURCE, SWEEP } from "./tables.ts";
import { at, DAY, MINUTE, msOf, numberOrNull } from "./values.ts";

const PHASE: Phase = must(parsePhase(4), "the phase of operations' consumers");
/** How long one run works before it leaves the rest to the next. */
const RUN_MS = 20_000;
/** How long a claim lasts: longer than the platform lets its holder run. */
// canon:amzw46 — A claim carries its time and expires by itself
const TERM_MS = 15 * MINUTE;
/** The most acts one run takes up, and how many addresses are read at once to choose them. */
const BATCH = 25;
const WEIGHED = 200;

const sooner = (...times: readonly (number | null)[]): number | null => {
  const held = times.filter((one) => one !== null);
  return held.length === 0 ? null : Math.min(...held);
};
const instant = (ms: number | null): Instant | null => (ms === null ? null : at(ms));

const dueNext = (state: OperationsState, kind: ActKind): number | null => {
  const { next } = dueActs(state.hold(kind), 0);
  return next === null ? null : msOf(next);
};

/** Does a piece of work under a claim; or, while another run holds it, has it wait until that claim has expired, so that
 *  the wake moves on. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function claimed(
  state: OperationsState,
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

/** Has an act's next turn wait until the instant given. */
const putOff = (state: OperationsState, act: StandingAct) => (tx: Transaction, until: number) =>
  noteTurn(state.hold(act.kind), tx, act, { turn: "put_off", next: at(until) });

/** An act whose turn has come still, now that its claim is held. */
const dueStill = (state: OperationsState, name: string): StandingAct | null => {
  const act = heldAct(state, name);
  return act !== null && actRunning(state.given.acts, act).due ? act : null;
};

/** Takes the due turns of watches or of requests. */
async function lookAtDue(state: OperationsState, ctx: CallContext, kind: ActKind): Promise<boolean> {
  const until = state.now() + RUN_MS;
  let did = false;
  for (const act of dueActs(state.hold(kind), BATCH).due) {
    if (state.now() >= until) break;
    const name = act.act;
    const work = async () => {
      if (dueStill(state, name) === null) return;
      const resume = state.row(sql`SELECT resume FROM ${SOURCE} WHERE act = ${name}`)?.resume;
      await takeTurn(state, ctx, name, "due", numberOrNull(resume) ?? 0);
    };
    did = await claimed(state, `look:${name}`, work, putOff(state, act));
  }
  return did;
}

const turnsOf = (state: OperationsState, name: OperationsConsumer, kind: ActKind): ConsumerSpec => ({
  name,
  phase: PHASE,
  holdsItself: false,
  wake: () => instant(dueNext(state, kind)),
  due: () => instant(dueNext(state, kind)),
  run: async (ctx) => ({ endedRows: await lookAtDue(state, ctx, kind) }),
});

// ---- sweeps ----

/** When a run that is under way has something to fetch. */
const runsReady = (state: OperationsState): number | null =>
  pauseNow(state) !== null
    ? null
    : numberOrNull(
        state.row(sql`SELECT MIN(fetch_ms) AS ready FROM ${RUN} WHERE ended IS NULL AND fetch_ms IS NOT NULL`)?.ready,
      );

const sweepsNext = (state: OperationsState): number | null => sooner(dueNext(state, "sweep"), runsReady(state));

async function runSweeps(state: OperationsState, ctx: CallContext): Promise<boolean> {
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
  for (const act of dueActs(state.hold("sweep"), BATCH).due) {
    if (state.now() >= until) return did;
    const sweep = act.act;
    const work = async () => {
      const now = dueStill(state, sweep);
      if (now === null) return;
      // The next turn never waits behind a run that still does.
      const open = openRun(state, sweep);
      if (open !== null) endRun(state, open, "next_turn_came");
      await goOn(state, ctx, sweep, beginRun(state, now), until);
    };
    did = await claimed(state, `run:${sweep}`, work, putOff(state, act));
  }
  return did;
}

// ---- the archive fallback ----

/** The addresses whose archive fallback falls due by their act's own looks and was not asked for since, soonest first,
 *  those of acts that don't run passed over. */
function* fallbacks(state: OperationsState): Generator<Row> {
  if (pauseNow(state) !== null) return;
  for (let [from, seq, place] = [-1, 0, 0]; ; ) {
    const rows = state.rows(
      sql`SELECT d.act, d.place, d.fallback, s.seq FROM ${ADDRESS} d JOIN ${SOURCE} s ON s.act = d.act WHERE d.fallback IS NOT NULL AND (d.fallback, s.seq, d.place) > (${from}, ${seq}, ${place}) ORDER BY d.fallback, s.seq, d.place LIMIT ${WEIGHED}`,
    );
    for (const row of rows) {
      const act = heldAct(state, String(row.act));
      if (act !== null && actRunning(state.given.acts, act).runs) yield row;
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < WEIGHED) return;
    [from, seq, place] = [Number(last.fallback), Number(last.seq), Number(last.place)];
  }
}

function fallbackNext(state: OperationsState): number | null {
  const [first] = fallbacks(state);
  return numberOrNull(first?.fallback);
}

// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
async function askArchives(state: OperationsState, ctx: CallContext): Promise<boolean> {
  const until = state.now() + RUN_MS;
  let did = false;
  let asked = 0;
  for (const row of fallbacks(state)) {
    if (asked >= BATCH) break;
    asked += 1;
    if (Number(row.fallback) > state.now() || state.now() >= until) break;
    const act = String(row.act);
    const place = Number(row.place);
    const work = async () => {
      // Asked for once in each run of failures: said before it is asked, so that a stop never asks twice.
      state.write(null, (tx) =>
        runIn(
          tx,
          sql`UPDATE ${ADDRESS} SET fallback = NULL, fallback_asked = 1 WHERE act = ${act} AND place = ${place}`,
        ),
      );
      await takeTurn(state, ctx, act, "archive_due", place);
    };
    did = await claimed(state, `look:${act}`, work, (tx, later) => {
      runIn(tx, sql`UPDATE ${ADDRESS} SET fallback = ${later} WHERE act = ${act} AND place = ${place}`);
    });
  }
  return did;
}

// ---- what waited ----

const FEEDS = { ended: "ended", uses: "uses", readings: "readings" } as const;
const FEED_PAGE = 200;

/** What waits on another package: a look or a listing page on a safety check or a reading, or either on a capture. */
const waitsOn = (state: OperationsState): { readonly judged: boolean; readonly captured: boolean } => ({
  judged:
    state.row(
      sql`SELECT 1 AS waits FROM ${LOOK} WHERE settled = 0 AND document IS NOT NULL UNION ALL SELECT 1 FROM ${RUN} WHERE ended IS NULL AND check_ms IS NOT NULL LIMIT 1`,
    ) !== null,
  captured: state.row(sql`SELECT 1 AS waits FROM ${OPEN} LIMIT 1`) !== null,
});

/** One page of a feed: how much it held, where the next begins, and what is kept of it as it is read. */
type Feed = (
  after: number,
  limit: number,
) => { readonly count: number; readonly next: number | null; readonly keep?: (tx: Transaction) => void };
const feedsOf = (state: OperationsState): Readonly<Record<keyof typeof FEEDS, Feed>> => {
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
    readings: (after, limit) => {
      const { readings, next } = readingsAfter(state.given.text, from<AcquisitionFeedPosition>(after), limit);
      return told(readings, next);
    },
  };
};

const moved = (state: OperationsState, ...names: readonly (keyof typeof FEEDS)[]): boolean => {
  const feeds = feedsOf(state);
  return names.some((name) => feeds[name](state.reached(name), 1).count > 0);
};

/** Reads the feeds named to their ends. */
function drain(state: OperationsState, ...names: readonly (keyof typeof FEEDS)[]): void {
  const feeds = feedsOf(state);
  for (const name of names)
    for (;;) {
      const { count, next, keep } = feeds[name](state.reached(name), FEED_PAGE);
      if (count === 0 || next === null) break;
      state.write(null, (tx) => {
        keep?.(tx);
        setReached(tx, name, next);
      });
      if (count < FEED_PAGE) break;
    }
}

/** When the watches and the sweeps were last gone over for what nothing tells of: what a watch's document is once it can
 *  be told, when its body next meets, and that a sweep is held. */
const GONE_OVER = "gone_over";

/** The acts of a table here that stand, in the order made. */
function* standing(state: OperationsState, rows: Statement): Generator<StandingAct> {
  for (const { act } of state.rows(rows)) {
    const held = heldAct(state, String(act));
    if (held !== null && stands(held)) yield held;
  }
}

const WATCHES = sql`SELECT act FROM ${SOURCE} WHERE kind = 'watch' ORDER BY seq`;
const SWEEPS = sql`SELECT sweep AS act FROM ${SWEEP} ORDER BY seq`;
/** The watches and requests of whose document nothing could be told yet. */
const UNTOLD = sql`SELECT act FROM ${SOURCE} WHERE against IS NOT NULL AND watching IS NULL ORDER BY seq`;

const some = (state: OperationsState, rows: Statement): boolean => standing(state, rows).next().done !== true;

const goneOverNext = (state: OperationsState): number | null =>
  some(state, WATCHES) || some(state, SWEEPS) ? state.reached(GONE_OVER) + DAY : null;

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function findingsNext(state: OperationsState): number | null {
  const now = state.now();
  const { judged, captured } = waitsOn(state);
  if (captured && moved(state, "ended")) return now;
  if ((judged || some(state, UNTOLD)) && moved(state, "uses", "readings")) return now;
  const least = (row: Row | null): number | null => numberOrNull(row?.next);
  return sooner(
    least(state.row(sql`SELECT MIN(check_ms) AS next FROM ${LOOK} WHERE settled = 0 AND document IS NOT NULL`)),
    least(state.row(sql`SELECT MIN(check_ms) AS next FROM ${OPEN}`)),
    least(state.row(sql`SELECT MIN(check_ms) AS next FROM ${RUN} WHERE ended IS NULL`)),
    goneOverNext(state),
  );
}

/** Goes over every watch and sweep that stands: asks anew what a watch's document is, and since when a sweep is held, and
 *  has the next turn of the first worked out by it. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function goOver(state: OperationsState, ctx: CallContext): void {
  for (const act of standing(state, WATCHES))
    state.write(null, (tx) => {
      noteKind(state, tx, ctx, act.act);
      plan(state, tx, act);
    });
  for (const act of standing(state, SWEEPS)) {
    const waiting = backlogOf(state, act.act);
    state.write(null, (tx) =>
      noteHeld(tx, act.act, waiting, fieldsOf<SweepFields>(act).budget.backlog, state.instant()),
    );
  }
  state.write(null, (tx) => setReached(tx, GONE_OVER, state.now()));
}

async function settleWaiting(state: OperationsState, ctx: CallContext): Promise<boolean> {
  const until = state.now() + RUN_MS;
  let did = false;
  const now = state.now();
  const captureEnded = moved(state, "ended");
  if (captureEnded) drain(state, "ended");
  for (const open of state.rows(
    sql`SELECT * FROM ${OPEN} WHERE ${captureEnded ? 1 : 0} = 1 OR check_ms <= ${now} ORDER BY check_ms LIMIT 500`,
  )) {
    if (state.now() >= until) return true;
    did = true;
    const [name, isLook] = [String(open.act), open.n === null];
    const work = async () => (isLook ? await takeUp(state, ctx, open) : takeUpForRun(state, ctx, open));
    await claimed(state, `${isLook ? "look" : "run"}:${name}`, work, (tx, later) => {
      runIn(tx, sql`UPDATE ${OPEN} SET check_ms = ${later} WHERE request = ${String(open.request)}`);
    });
  }
  const read = moved(state, "uses", "readings");
  if (read) drain(state, "uses", "readings");
  const anew = read ? 1 : 0;
  if (read)
    for (const act of standing(state, UNTOLD))
      state.write(null, (tx) => {
        noteKind(state, tx, ctx, act.act);
        plan(state, tx, act);
      });
  for (const look of state.rows(
    sql`SELECT * FROM ${LOOK} WHERE settled = 0 AND document IS NOT NULL AND (${anew} = 1 OR check_ms <= ${now}) ORDER BY look LIMIT 200`,
  )) {
    if (state.now() >= until) return true;
    did = true;
    const number = Number(look.look);
    const work = () => judgeAgain(state, ctx, look);
    await claimed(state, `settle:${number}`, work, (tx, later) => {
      runIn(tx, sql`UPDATE ${LOOK} SET check_ms = ${later} WHERE look = ${number}`);
    });
  }
  for (const run of state.rows(
    sql`SELECT * FROM ${RUN} WHERE ended IS NULL AND check_ms IS NOT NULL AND (${anew} = 1 OR check_ms <= ${now}) ORDER BY check_ms LIMIT 100`,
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
  if (over !== null && over <= state.now()) goOver(state, ctx);
  return did;
}

// canon:m7q03v — What hangs on the alarm
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const consumersOf = (state: OperationsState): readonly ConsumerSpec[] => [
  // canon:tk9pk1 — Watched addresses
  turnsOf(state, "monitoring-cadence", "watch"),
  // canon:39a4cx — Keep named requests and ratified sweeps running
  turnsOf(state, "named-requests", "request"),
  {
    name: "gathering-sweep" satisfies OperationsConsumer,
    phase: PHASE,
    holdsItself: false,
    wake: () => instant(sweepsNext(state)),
    due: () => instant(sweepsNext(state)),
    run: async (ctx) => ({ endedRows: await runSweeps(state, ctx) }),
  },
  {
    name: "archive-fallback" satisfies OperationsConsumer,
    phase: PHASE,
    holdsItself: false,
    wake: () => instant(fallbackNext(state)),
    due: () => instant(fallbackNext(state)),
    run: async (ctx) => ({ endedRows: await askArchives(state, ctx) }),
  },
  {
    name: "standing-findings" satisfies OperationsConsumer,
    phase: PHASE,
    holdsItself: false,
    wake: () => instant(findingsNext(state)),
    due: () => instant(findingsNext(state)),
    run: async (ctx) => ({ endedRows: await settleWaiting(state, ctx) }),
  },
];
