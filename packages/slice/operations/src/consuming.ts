// What operations hangs on the alarm: the turns of watches, requests and sweeps, the archive fallback, and the settling
// of what waited, which fetches nothing. Each asks its own rows when it is next wanted, and wants no wake for an act
// that does not run, so that none can hold the alarm open.

import { type CaptureFeedPosition, type InformationId } from "@civicsmith/intake-capture";
import { type SafetyFeedPosition, useChangesAfter } from "@civicsmith/intake-file-safety";
import { requestsEnded } from "@civicsmith/intake-gathering";
import { type AcquisitionFeedPosition, readingsAfter } from "@civicsmith/intake-text";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import { acquireClaim, type Row, releaseClaim, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ActId, OperationsConsumer, SweepFields } from "../contract.ts";
import { fieldsOf } from "./acting.ts";
import { backlogOf } from "./backlog.ts";
import { recordStop } from "./bundles.ts";
import { noteServed } from "./fetching.ts";
import type { ActKind } from "./ids.ts";
import { noteKind } from "./judging.ts";
import { judgeAgain, noteIdle, noteMissed, takeTurn, takeUp } from "./looking.ts";
import { ITSELF } from "./names.ts";
import { must } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { beginRun, endRun, goOn, goOnWaiting, noteHeld, openRun, takeUpForRun } from "./running.ts";
import { isOverdue, plan, whyNot } from "./schedule.ts";
import { actRow } from "./sight.ts";
import { asked, type OperationsState, runIn, setReached } from "./state.ts";
import { ACT, ADDRESS, LOOK, OPEN, RUN } from "./tables.ts";
import { at, DAY, MINUTE, numberOrNull, textOrNull } from "./values.ts";

const PHASE: Phase = must(parsePhase(4), "the phase of operations' consumers");
/** How long one run works before it leaves the rest to the next. */
const RUN_MS = 20_000;
/** How long a claim lasts: longer than the platform lets its holder run. */
// canon:amzw46 — A claim carries its time and expires by itself
const TERM_MS = 15 * MINUTE;
/** The most acts one run takes up, and the most it weighs to choose them. */
const BATCH = 25;
const WEIGHED = 200;

const sooner = (...times: readonly (number | null)[]): number | null => {
  const held = times.filter((one) => one !== null);
  return held.length === 0 ? null : Math.min(...held);
};
const instant = (ms: number | null): Instant | null => (ms === null ? null : at(ms));

// ---- which acts are due ----

/** The due acts of some kinds that run, and the earliest turn to come. One that does not run is passed over: it wants
 *  no wake, and whatever sets it going has the alarm armed anew. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function turns(
  state: OperationsState,
  kinds: string,
  most: number,
): { readonly due: readonly Row[]; readonly next: number | null } {
  if (pauseNow(state) !== null) return { due: [], next: null };
  const now = state.now();
  const due: Row[] = [];
  for (let [turn, seq] = [-1, 0]; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${ACT} WHERE kind IN (SELECT value FROM json_each(${kinds})) AND due IS NOT NULL AND (due > ${turn} OR (due = ${turn} AND seq > ${seq})) ORDER BY due, seq LIMIT 100`,
    );
    for (const row of rows) {
      const isDue = Number(row.due) <= now;
      // Whether a sweep is held at its ceiling is asked once its turn has come.
      if (whyNot(state, row, isDue).length > 0) continue;
      if (!isDue) return { due, next: Number(row.due) };
      due.push(row);
      if (due.length >= most) return { due, next: now };
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < 100) return { due, next: null };
    [turn, seq] = [Number(last.due), Number(last.seq)];
  }
}

const dueNext = (state: OperationsState, kinds: string): number | null => {
  const { due, next } = turns(state, kinds, 1);
  return due.length > 0 ? state.now() : next;
};

/** Orders due acts: what waited longer than its own interval, then what serves an open gap, then what serves an
 *  aspiration, then the rest; within each, what has waited longest. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function ordered(state: OperationsState, due: readonly Row[]): readonly Row[] {
  if (due.length <= BATCH) return due;
  const rank = (act: Row): number => {
    if (isOverdue(state, act)) return 0;
    const serves = asked(() =>
      state.slots.order?.({
        act: String(act.act) as ActId,
        project: textOrNull<Id<string>>(act.project),
        over: textOrNull(act.against) as InformationId | null,
      }),
    );
    return serves === "objective_gap" ? 1 : serves === "aspiration" ? 2 : 3;
  };
  return due
    .map((act) => ({ act, rank: rank(act) }))
    .sort((a, b) => a.rank - b.rank || Number(a.act.due) - Number(b.act.due))
    .slice(0, BATCH)
    .map(({ act }) => act);
}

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
const holdAct = (state: OperationsState, act: string) => (tx: Transaction, until: number) => {
  runIn(tx, sql`UPDATE ${ACT} SET hold_ms = ${until} WHERE act = ${act}`);
  plan(state, tx, act);
};

/** Takes the due turns of watches or of requests. */
async function lookAtDue(state: OperationsState, ctx: CallContext, kind: ActKind): Promise<boolean> {
  const until = state.now() + RUN_MS;
  let did = false;
  for (const row of ordered(state, turns(state, JSON.stringify([kind]), WEIGHED).due)) {
    if (state.now() >= until) break;
    const act = String(row.act);
    const work = async () => {
      const now = actRow(state, act);
      if (now === null || now.due === null || Number(now.due) > state.now()) return;
      noteMissed(state, now);
      await takeTurn(state, ctx, act, "due", numberOrNull(now.resume) ?? 0);
    };
    did = await claimed(state, `look:${act}`, work, holdAct(state, act));
  }
  return did;
}

const turnsOf = (state: OperationsState, name: OperationsConsumer, kind: ActKind): ConsumerSpec => ({
  name,
  phase: PHASE,
  holdsItself: false,
  wake: () => instant(dueNext(state, JSON.stringify([kind]))),
  due: () => instant(dueNext(state, JSON.stringify([kind]))),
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

const sweepsNext = (state: OperationsState): number | null => sooner(dueNext(state, '["sweep"]'), runsReady(state));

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
  for (const row of ordered(state, turns(state, '["sweep"]', WEIGHED).due)) {
    if (state.now() >= until) return did;
    const sweep = String(row.act);
    const work = async () => {
      const act = actRow(state, sweep);
      if (act === null || act.due === null || Number(act.due) > state.now()) return;
      // The next turn never waits behind a run that still does.
      const open = openRun(state, sweep);
      if (open !== null) endRun(state, open, "next_turn_came");
      noteMissed(state, act);
      await goOn(state, ctx, sweep, beginRun(state, act), until);
    };
    did = await claimed(state, `run:${sweep}`, work, holdAct(state, sweep));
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
      sql`SELECT a.*, d.place, d.fallback FROM ${ADDRESS} d JOIN ${ACT} a ON a.act = d.act WHERE d.fallback IS NOT NULL AND a.state = 'standing' AND (d.fallback, a.seq, d.place) > (${from}, ${seq}, ${place}) ORDER BY d.fallback, a.seq, d.place LIMIT ${WEIGHED}`,
    );
    for (const act of rows) if (whyNot(state, act).length === 0) yield act;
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

/** When the watches and requests were last gone over for what nothing tells of: turns that pass, and what a document is
 *  once it can be told. */
const SWEPT_OVER = "gone_over";
const goneOverNext = (state: OperationsState): number | null => {
  const some = state.row(sql`SELECT 1 AS some FROM ${ACT} WHERE state IN ('standing', 'in_force') LIMIT 1`);
  return some === null ? null : state.reached(SWEPT_OVER) + DAY;
};

/** Whether a watch was made of a document nothing could be told of yet. */
const unread = sql`SELECT act FROM ${ACT} WHERE state = 'standing' AND against IS NOT NULL AND watching IS NULL LIMIT 200`;

/** The acts whose turn came and was not taken, for a reason not noted yet, and when the next turn of any comes. Why one
 *  does not run is told by no feed, and may have ended by the time it runs again, so it is noted as the turn passes,
 *  once. While fetching is paused nothing is: the pause itself is kept. */
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
function unexplained(state: OperationsState): { readonly acts: readonly Row[]; readonly next: number | null } {
  const paused = pauseNow(state);
  if (paused !== null && paused !== "pause_unread") return { acts: [], next: null };
  const now = state.now();
  const acts = state
    .rows(sql`SELECT * FROM ${ACT} WHERE due <= ${now} AND idle IS NULL ORDER BY due`)
    .filter((act) => whyNot(state, act).length > 0);
  const [after] = state.rows(sql`SELECT MIN(due) AS next FROM ${ACT} WHERE due > ${now} AND idle IS NULL`);
  return { acts, next: numberOrNull(after?.next) };
}

const oweRecord = sql`SELECT * FROM ${ACT} WHERE recorded = 0 LIMIT 200`;

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function findingsNext(state: OperationsState): number | null {
  const now = state.now();
  if (state.row(oweRecord) !== null) return now;
  const { judged, captured } = waitsOn(state);
  if (captured && moved(state, "ended")) return now;
  const isUnread = state.row(unread) !== null;
  if ((judged || isUnread) && moved(state, "uses", "readings")) return now;
  const { acts, next } = unexplained(state);
  if (acts.length > 0) return now;
  const least = (row: Row | null): number | null => numberOrNull(row?.next);
  return sooner(
    least(state.row(sql`SELECT MIN(check_ms) AS next FROM ${LOOK} WHERE settled = 0 AND document IS NOT NULL`)),
    least(state.row(sql`SELECT MIN(check_ms) AS next FROM ${OPEN}`)),
    least(state.row(sql`SELECT MIN(check_ms) AS next FROM ${RUN} WHERE ended IS NULL`)),
    goneOverNext(state),
    next,
  );
}

/** Goes over every act that stands: notes why a turn that came was not taken, asks anew what a document is and when a
 *  body next meets, and since when a sweep is held. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function goOver(state: OperationsState, ctx: CallContext): void {
  for (let from = 0; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${ACT} WHERE state IN ('standing', 'in_force') AND seq > ${from} ORDER BY seq LIMIT 100`,
    );
    for (const act of rows) {
      const why = act.due !== null && Number(act.due) <= state.now() ? whyNot(state, act) : [];
      const waiting = act.kind === "sweep" ? backlogOf(state, String(act.act)) : 0;
      state.write(null, (tx) => {
        noteIdle(state, tx, act, why);
        if (act.kind === "watch") noteKind(state, tx, ctx, String(act.act));
        if (act.kind === "sweep")
          noteHeld(tx, String(act.act), waiting, fieldsOf<SweepFields>(act).budget.backlog, state.instant());
        // A browser is read by any act of its member's, which nothing tells of here.
        if (act.blocked !== null && Number(act.blocked) <= state.now() - DAY)
          runIn(tx, sql`UPDATE ${ACT} SET blocked = NULL WHERE act = ${String(act.act)}`);
        plan(state, tx, String(act.act));
      });
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < 100) break;
    from = Number(last.seq);
  }
  state.write(null, (tx) => setReached(tx, SWEPT_OVER, state.now()));
}

async function settleWaiting(state: OperationsState, ctx: CallContext): Promise<boolean> {
  const until = state.now() + RUN_MS;
  let did = false;
  for (const act of state.rows(oweRecord)) {
    did = true;
    state.write(null, (tx) => recordStop(state, tx, ctx, act));
  }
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
    for (const { act } of state.rows(unread))
      state.write(null, (tx) => {
        noteKind(state, tx, ctx, String(act));
        plan(state, tx, String(act));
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
  for (const act of unexplained(state).acts) {
    did = true;
    state.write(null, (tx) => noteIdle(state, tx, act, whyNot(state, act)));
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
