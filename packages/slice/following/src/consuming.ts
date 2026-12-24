// What following hangs on the alarm: the turns of what is followed and of the policies' watches, which fetch; and the
// settling and handing on of what they found, and the day's upkeep, which do not. Each asks its own rows when it is next
// wanted, and wants no wake for what is not read, so that none can hold the alarm open.

import { type CaptureFeedPosition, filesArrived } from "@civicsmith/intake-capture";
import { type SafetyFeedPosition, useChangesAfter } from "@civicsmith/intake-file-safety";
import { requestsEnded } from "@civicsmith/intake-gathering";
import { type AcquisitionFeedPosition, readingsAfter } from "@civicsmith/intake-text";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import { acquireClaim, type Row, releaseClaim, sql, type Transaction } from "@civicsmith/kernel-store";
import type { FollowedId, FollowingConsumer, StatedInterest } from "../contract.ts";
import { handOn } from "./handing.ts";
import { note } from "./history.ts";
import { holdInterest, interestsDue, meetInterests, takeInterest } from "./interests.ts";
import { namesAny, workOutMeetings } from "./meetings.ts";
import { ITSELF } from "./names.ts";
import { must } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { syncPolicies } from "./policies.ts";
import {
  begin,
  cutShort,
  goOn,
  hasMore,
  isNoted,
  judgeAgain,
  noteIdle,
  noteMissed,
  READING_TERM_MS,
  readingClaim,
  takeUp,
  underWay,
} from "./reading.ts";
import { barredBy, isOverdue, plan, whyNot } from "./schedule.ts";
import { clearShelves } from "./shelving.ts";
import { followedRow } from "./sight.ts";
import { asked, type FollowingState, runIn, setReached } from "./state.ts";
import { FOLLOWED, LOOK, OPEN, READING } from "./tables.ts";
import { at, DAY, HOUR, msOf, nextCheck, numberOrNull, SECOND, sooner, textOrNull, WEEK } from "./values.ts";

const PHASE: Phase = must(parsePhase(4), "the phase of following's consumers");
/** How long one run works before it leaves the rest to the next. */
const RUN_MS = 20 * SECOND;
/** The most that one run reads, and the most it weighs to choose them. */
const BATCH = 25;
const WEIGHED = 200;

const instant = (ms: number | null): Instant | null => (ms === null ? null : at(ms));

// ---- what is due ----

type Of = "follows" | "policies";

/** What is due and read, and the earliest turn to come. What is not read is passed over: it wants no wake, and whatever
 *  ends that has the alarm armed anew. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function turns(
  state: FollowingState,
  of: Of,
  most: number,
): { readonly due: readonly Row[]; readonly next: number | null } {
  if (pauseNow(state) !== null) return { due: [], next: null };
  const now = state.now();
  const isPolicies = of === "policies" ? 1 : 0;
  const due: Row[] = [];
  for (let [turn, seq] = [-1, 0]; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${FOLLOWED} WHERE (kind = 'policy') = ${isPolicies} AND due IS NOT NULL AND (due > ${turn} OR (due = ${turn} AND seq > ${seq})) ORDER BY due, seq LIMIT 100`,
    );
    for (const row of rows) {
      if (whyNot(state, row, null).length > 0) continue;
      if (Number(row.due) > now) return { due, next: Number(row.due) };
      due.push(row);
      if (due.length >= most) return { due, next: now };
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < 100) return { due, next: null };
    [turn, seq] = [Number(last.due), Number(last.seq)];
  }
}

const dueNext = (state: FollowingState, of: Of): number | null => {
  const { due, next } = turns(state, of, 1);
  if (due.length > 0) return state.now();
  if (of === "policies" || pauseNow(state) !== null) return next;
  const interests = interestsDue(state);
  return interests.due.length + interests.unmet.length > 0 ? state.now() : sooner(next, interests.next);
};

/** One turn that is due: a follow's, a policy's watch's, or a stated interest's. */
type Turn = {
  readonly id: string;
  readonly project: Id<string> | null;
  readonly over: Id<string> | null;
  readonly due: number;
  readonly isOverdue: boolean;
  readonly interest: StatedInterest | null;
};

function turnsDue(state: FollowingState, of: Of): readonly Turn[] {
  const own = turns(state, of, WEIGHED).due.map(
    (row): Turn => ({
      id: String(row.followed),
      project: textOrNull(row.project),
      over: textOrNull(row.about),
      due: Number(row.due),
      isOverdue: isOverdue(state, row),
      interest: null,
    }),
  );
  if (of === "policies" || pauseNow(state) !== null) return own;
  const interests = interestsDue(state).due.map(
    ({ stated, due }): Turn => ({
      id: stated.interest,
      project: stated.project,
      over: null,
      due,
      isOverdue: state.now() - due > WEEK,
      interest: stated,
    }),
  );
  return [...own, ...interests].sort((a, b) => a.due - b.due);
}

/** Orders what is due: what waited longer than its own cadence, then what serves an open gap, then what serves an
 *  aspiration, then the rest; within each, what has waited longest. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function ordered(state: FollowingState, due: readonly Turn[]): readonly Turn[] {
  if (due.length <= BATCH) return due;
  const rank = ({ id, project, over, isOverdue: isLate }: Turn): number => {
    if (isLate) return 0;
    const serves = asked(() => state.slots.order?.({ followed: id as FollowedId, project, over }) ?? null);
    return serves === "objective_gap" ? 1 : serves === "aspiration" ? 2 : 3;
  };
  return due
    .map((turn) => ({ turn, rank: rank(turn) }))
    .sort((a, b) => a.rank - b.rank || a.turn.due - b.turn.due)
    .slice(0, BATCH)
    .map(({ turn }) => turn);
}

/** Does a piece of work under a claim; or, while another run holds it, has it wait until that claim has expired, so that
 *  the wake moves on. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function claimed(
  state: FollowingState,
  key: string,
  work: () => Promise<void>,
  postpone: (tx: Transaction, until: number) => void,
): Promise<true> {
  const claim = acquireClaim(state.given.store, key, ITSELF, READING_TERM_MS);
  if (!claim.ok) {
    const until = claim.until === undefined ? state.now() + READING_TERM_MS : msOf(claim.until) + 1;
    state.write(null, (tx) => postpone(tx, until));
    return true;
  }
  await work();
  releaseClaim(state.given.store, claim.value);
  return true;
}

/** Has something's next turn wait until the instant given. */
const holdTurn = (state: FollowingState, followed: string) => (tx: Transaction, until: number) => {
  runIn(tx, sql`UPDATE ${FOLLOWED} SET hold_ms = ${until} WHERE followed = ${followed}`);
  plan(state, tx, followed);
};

/** Takes one turn: goes on with the reading under way, or begins one. */
async function takeTurn(state: FollowingState, ctx: CallContext, followed: string, until: number): Promise<void> {
  const row = followedRow(state, followed);
  if (row === null || row.due === null || Number(row.due) > state.now()) return;
  const why = whyNot(state, row, ctx);
  if (why.length > 0) {
    // What only a call finds is kept, so that the turn wants no wake until it is asked about again.
    state.write(null, (tx) => {
      noteIdle(tx, row, why);
      runIn(tx, sql`UPDATE ${FOLLOWED} SET barred = ${barredBy(state, ctx, row)} WHERE followed = ${followed}`);
    });
    return;
  }
  const open = underWay(state, row);
  if (open !== null && !hasMore(state, Number(open.reading))) {
    // Its pages wait for their safety check, or a capture goes on by itself: no other reading is begun beside it.
    state.write(null, (tx) => holdTurn(state, followed)(tx, nextCheck(state.now(), Number(open.began_ms))));
    return;
  }
  state.write(null, (tx) => noteMissed(state, tx, row));
  const reading = numberOrNull(open?.reading) ?? begin(state, ctx, row, String(row.behind), "due");
  if (reading !== null) await goOn(state, ctx, followed, reading, "due", until);
}

async function readDue(state: FollowingState, ctx: CallContext, of: Of): Promise<boolean> {
  const until = state.now() + RUN_MS;
  let did = false;
  if (of === "follows" && pauseNow(state) === null) {
    const { unmet } = interestsDue(state);
    meetInterests(state, unmet);
    did = unmet.length > 0;
  }
  for (const { id, interest } of ordered(state, turnsDue(state, of))) {
    if (state.now() >= until) break;
    did =
      interest === null
        ? await claimed(state, readingClaim(id), () => takeTurn(state, ctx, id, until), holdTurn(state, id))
        : await claimed(
            state,
            readingClaim(id),
            () => takeInterest(state, ctx, interest),
            (_, later) => holdInterest(state, id, later),
          );
  }
  return did;
}

const turnsOf = (state: FollowingState, name: FollowingConsumer, of: Of): ConsumerSpec => ({
  name,
  phase: PHASE,
  holdsItself: false,
  wake: () => instant(dueNext(state, of)),
  due: () => instant(dueNext(state, of)),
  run: async (ctx) => ({ endedRows: await readDue(state, ctx, of) }),
});

// ---- what waited, and what is handed on ----

const FEEDS = { ended: "ended", uses: "uses", readings: "readings" } as const;
type FeedName = keyof typeof FEEDS;
const FEED_PAGE = 200;

type Feed = (after: number, limit: number) => { readonly count: number; readonly next: number | null };
const feedsOf = (state: FollowingState): Readonly<Record<FeedName, Feed>> => {
  const from = <P>(after: number): P | null => (after === 0 ? null : (after as unknown as P));
  const told = (items: readonly unknown[], next: unknown) => ({
    count: items.length,
    next: next === null ? null : Number(next),
  });
  return {
    ended: (after, limit) => {
      const { ended, next } = requestsEnded(state.given.capturing, from<CaptureFeedPosition>(after), limit);
      return told(ended, next);
    },
    uses: (after, limit) => {
      const { changes, next } = useChangesAfter(state.given.safety, from<SafetyFeedPosition>(after), limit);
      return told(changes, next);
    },
    readings: (after, limit) => {
      const { readings, next } = readingsAfter(state.given.acquiring, from<AcquisitionFeedPosition>(after), limit);
      return told(readings, next);
    },
  };
};

const moved = (state: FollowingState, ...names: readonly FeedName[]): boolean => {
  const feeds = feedsOf(state);
  return names.some((name) => feeds[name](state.reached(name), 1).count > 0);
};

/** Reads the feeds named to their ends. What they told of has been marked as due by then, so that whatever a run leaves
 *  is taken up by the next. */
function drain(state: FollowingState, ...names: readonly FeedName[]): void {
  const feeds = feedsOf(state);
  for (const name of names)
    for (;;) {
      const { count, next } = feeds[name](state.reached(name), FEED_PAGE);
      if (count === 0 || next === null) break;
      state.write(null, (tx) => setReached(tx, name, next));
      if (count < FEED_PAGE) break;
    }
}

const least = (row: Row | null): number | null => numberOrNull(row?.next);

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function findingsNext(state: FollowingState): number | null {
  const now = state.now();
  const judging = least(
    state.row(sql`SELECT MIN(check_ms) AS next FROM ${LOOK} WHERE settled = 0 AND document IS NOT NULL`),
  );
  const capturing = least(state.row(sql`SELECT MIN(check_ms) AS next FROM ${OPEN}`));
  if (capturing !== null && moved(state, "ended")) return now;
  if (judging !== null && moved(state, "uses", "readings")) return now;
  const handing = least(state.row(sql`SELECT MIN(hand_ms) AS next FROM ${READING} WHERE hand_ms IS NOT NULL`));
  return sooner(judging, capturing, handing);
}

async function settleWaiting(state: FollowingState, ctx: CallContext): Promise<boolean> {
  const until = state.now() + RUN_MS;
  let did = false;
  const now = state.now();
  if (moved(state, "ended")) {
    state.write(null, (tx) => runIn(tx, sql`UPDATE ${OPEN} SET check_ms = ${now} WHERE check_ms > ${now}`));
    drain(state, "ended");
  }
  for (const open of state.rows(sql`SELECT * FROM ${OPEN} WHERE check_ms <= ${now} ORDER BY check_ms LIMIT 500`)) {
    if (state.now() >= until) return true;
    await claimed(
      state,
      readingClaim(String(open.followed)),
      () => takeUp(state, ctx, open),
      (tx, later) => {
        runIn(tx, sql`UPDATE ${OPEN} SET check_ms = ${later} WHERE request = ${String(open.request)}`);
      },
    );
    did = true;
  }
  if (moved(state, "uses", "readings")) {
    state.write(null, (tx) =>
      runIn(
        tx,
        sql`UPDATE ${LOOK} SET check_ms = ${now} WHERE settled = 0 AND document IS NOT NULL AND check_ms > ${now}`,
      ),
    );
    drain(state, "uses", "readings");
  }
  for (const look of state.rows(
    sql`SELECT * FROM ${LOOK} WHERE settled = 0 AND document IS NOT NULL AND check_ms <= ${now} ORDER BY look LIMIT 500`,
  )) {
    if (state.now() >= until) return true;
    const number = Number(look.look);
    await claimed(
      state,
      `settle:${number}`,
      () => judgeAgain(state, ctx, look),
      (tx, later) => {
        runIn(tx, sql`UPDATE ${LOOK} SET check_ms = ${later} WHERE look = ${number}`);
      },
    );
    did = true;
  }
  for (const reading of state.rows(
    sql`SELECT * FROM ${READING} WHERE hand_ms <= ${state.now()} ORDER BY reading LIMIT 50`,
  )) {
    if (state.now() >= until) return true;
    const number = Number(reading.reading);
    const later = (tx: Transaction, when: number) =>
      void runIn(tx, sql`UPDATE ${READING} SET hand_ms = ${when} WHERE reading = ${number} AND settled IS NULL`);
    const work = async () => {
      // Should handing on throw, the reading waits a while, so that it cannot hold the alarm open.
      state.write(null, (tx) => later(tx, state.now() + HOUR));
      if (!(await handOn(state, ctx, reading, until))) state.write(null, (tx) => later(tx, state.now()));
    };
    await claimed(state, `hand:${number}`, work, later);
    did = true;
  }
  return did;
}

// ---- the day's upkeep ----

/** When what following does once a day was last done. */
const UPKEPT = "upkept";

/** Whether there is anything to look after: something followed, a document whose body was named, or a document held, on
 *  which a policy may come to rest; no feed tells of a policy newly declared. */
const hasUpkeep = (state: FollowingState): boolean =>
  state.row(sql`SELECT 1 AS some FROM ${FOLLOWED} WHERE state = 'standing' LIMIT 1`) !== null ||
  namesAny(state) ||
  filesArrived(state.given.capturing, null, 1).files.length > 0;

/** What has a turn that came and was not taken, for a reason not noted yet. Why something is not read is told by no
 *  feed, and may have ended by the time it is read again, so each reason is noted as the turn passes, once. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
function unexplained(state: FollowingState): { readonly rows: readonly Row[]; readonly next: number | null } {
  const now = state.now();
  const rows = state
    .rows(sql`SELECT * FROM ${FOLLOWED} WHERE due <= ${now} ORDER BY due`)
    .filter((row) => whyNot(state, row, null).some((why) => !isNoted(row, why)));
  return {
    rows,
    next: least(state.row(sql`SELECT MIN(due) AS next FROM ${FOLLOWED} WHERE due > ${now} AND idle IS NULL`)),
  };
}

function upkeepNext(state: FollowingState): number | null {
  const daily = hasUpkeep(state) ? state.reached(UPKEPT) + DAY : null;
  const ends = least(
    state.row(sql`SELECT MIN(ended_ms) AS next FROM ${FOLLOWED} WHERE state = 'standing' AND ended_noted = 0`),
  );
  const { rows, next } = unexplained(state);
  return rows.length > 0 ? state.now() : sooner(daily, ends, next);
}

/** Records as ended, once, whatever's last day has passed. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
function noteEnds(state: FollowingState): boolean {
  const rows = state.rows(
    sql`SELECT followed FROM ${FOLLOWED} WHERE state = 'standing' AND ended_noted = 0 AND ended_ms <= ${state.now()}`,
  );
  for (const { followed } of rows)
    state.write(null, (tx) => {
      runIn(tx, sql`UPDATE ${FOLLOWED} SET ended_noted = 1, idle = NULL WHERE followed = ${followed ?? null}`);
      note(state, tx, String(followed), null, { did: "ended", why: "last_day" });
      cutShort(state, tx, String(followed));
      plan(state, tx, String(followed));
    });
  return rows.length > 0;
}

/** Asks anew, of everything that stands, what no feed tells of: a body's identifier, a browser read since. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function askAnew(state: FollowingState, ctx: CallContext): void {
  for (const row of state.rows(sql`SELECT * FROM ${FOLLOWED} WHERE state = 'standing' ORDER BY seq`)) {
    const barred = barredBy(state, ctx, row);
    // A browser is told to be read only by a turn that asks for it, so what is not due stays as it was found.
    const isDue = row.due !== null && Number(row.due) <= state.now();
    const isStale = isDue && row.blocked !== null && Number(row.blocked) <= state.now() - DAY;
    if (barred === textOrNull(row.barred) && !isStale) continue;
    state.write(null, (tx) => {
      runIn(
        tx,
        sql`UPDATE ${FOLLOWED} SET barred = ${barred}, blocked = ${isStale ? null : (row.blocked ?? null)} WHERE followed = ${String(row.followed)}`,
      );
      plan(state, tx, String(row.followed));
    });
  }
}

async function keepUp(state: FollowingState, ctx: CallContext): Promise<boolean> {
  let did = noteEnds(state);
  for (const row of unexplained(state).rows) {
    state.write(null, (tx) => noteIdle(tx, row, whyNot(state, row, null)));
    did = true;
  }
  if (!hasUpkeep(state) || state.reached(UPKEPT) + DAY > state.now()) return did;
  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  syncPolicies(state, ctx);
  clearShelves(state);
  askAnew(state, ctx);
  await workOutMeetings(state, ctx);
  state.write(null, (tx) => setReached(tx, UPKEPT, state.now()));
  return true;
}

// canon:m7q03v — What hangs on the alarm
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const consumersOf = (state: FollowingState): readonly ConsumerSpec[] => [
  turnsOf(state, "following", "follows"),
  turnsOf(state, "policy-watch", "policies"),
  {
    name: "following-findings" satisfies FollowingConsumer,
    phase: PHASE,
    holdsItself: false,
    wake: () => instant(findingsNext(state)),
    due: () => instant(findingsNext(state)),
    run: async (ctx) => ({ endedRows: await settleWaiting(state, ctx) }),
  },
  {
    name: "following-upkeep" satisfies FollowingConsumer,
    phase: PHASE,
    holdsItself: false,
    wake: () => instant(upkeepNext(state)),
    due: () => instant(upkeepNext(state)),
    run: async (ctx) => ({ endedRows: await keepUp(state, ctx) }),
  },
];
