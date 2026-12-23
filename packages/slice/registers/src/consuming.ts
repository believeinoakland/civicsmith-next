// The work registers leaves for the alarm: readings and counts under way, the rows of files that came into use, the
// alerts, and once a day what has ended and what is let go of.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, type Phase, parsePhase } from "@civicsmith/kernel-scheduler";
import type { Actor } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type { RegistersConsumer } from "../contract.ts";
import { alertsNext, askAlerts } from "./alerting.ts";
import { describe, noteDescribed } from "./describing.ts";
import { looseDue, sweepLoose } from "./files.ts";
import { rowsNext, takeRows } from "./indexing.ts";
import { must } from "./outcome.ts";
import { cutReading, goOn } from "./reading.ts";
import { barGone, isBarring } from "./removing.ts";
import { type RegistersState, runIn, setReached } from "./state.ts";
import { ALERT, FILE, IMPORT, KNOWN, PLAN, READING, SEGMENT } from "./tables.ts";
import { at, DAY, numberOrNull, PLAN_KEPT, RUN_MS, sooner } from "./values.ts";
import { pauseNow } from "./watching.ts";

/** Rows follow the scan in a firing, and whatever fetches comes first. */
const PHASE: Phase = must(parsePhase(6), "the phase of registers' consumers");
const instant = (ms: number | null) => (ms === null ? null : at(ms));

// ---- readings and counts ----

/** The readings under way that may go on: those a member began first, then those a watch did, which a pause holds. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
const readings = (state: RegistersState) =>
  state
    .rows(
      sql`SELECT reading, because, as_member, due, import FROM ${READING} WHERE doing IN ('waiting', 'reading') AND due IS NOT NULL ORDER BY because = 'watched', due, reading`,
    )
    // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
    .filter((row) => state.given.activeMember(String(row.as_member) as Actor) === true || row.import === null)
    .filter((row) => row.because !== "watched" || pauseNow(state) === null);

const importsNext = (state: RegistersState): number | null =>
  sooner(...readings(state).map(({ due }) => numberOrNull(due)));

async function goOnAll(state: RegistersState, ctx: CallContext): Promise<boolean> {
  const until = state.now() + RUN_MS;
  let did = false;
  for (const row of readings(state)) {
    if (Number(row.due) > state.now()) continue;
    if (state.now() >= until && did) break;
    const reading = Number(row.reading);
    // A count is its maker's alone, so it ends where they left.
    if (row.import === null && state.given.activeMember(String(row.as_member) as Actor) !== true) {
      state.write(null, (tx) => cutReading(state, tx, reading, { why: "member_gone" } as never));
      did = true;
      continue;
    }
    did = (await goOn(state, ctx, reading, until, row.because === "watched")) || did;
  }
  return did;
}

// ---- the day's upkeep ----

const UPKEPT = "upkept";
const hasUpkeep = (state: RegistersState): boolean =>
  state.row(
    sql`SELECT 1 AS some FROM ${SEGMENT} UNION ALL SELECT 1 FROM ${PLAN} UNION ALL SELECT 1 FROM ${IMPORT} LIMIT 1`,
  ) !== null;

function upkeepNext(state: RegistersState): number | null {
  if (isBarring(state)) return state.now();
  const ends = numberOrNull(
    state.row(sql`SELECT MIN(ended_ms) AS next FROM ${ALERT} WHERE state = 'standing' AND due IS NOT NULL`)?.next,
  );
  return sooner(hasUpkeep(state) ? state.reached(UPKEPT) + DAY : null, ends, looseDue(state));
}

async function keepUp(state: RegistersState): Promise<boolean> {
  const until = state.now() + RUN_MS;
  let did = await barGone(state);
  // canon:7mrdfh — A follow may carry an end date, after which it ends by itself
  const ended = state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${ALERT} SET due = NULL WHERE state = 'standing' AND due IS NOT NULL AND ended_ms <= ${state.now()} RETURNING alert`,
    ),
  );
  did ||= ended.length > 0;
  if ((looseDue(state) ?? Number.POSITIVE_INFINITY) <= state.now()) {
    await sweepLoose(state, until);
    did = true;
  }
  if (!hasUpkeep(state) || state.reached(UPKEPT) + DAY > state.now()) return did;
  state.write(null, (tx) => {
    for (const row of runIn(
      tx,
      sql`DELETE FROM ${PLAN} WHERE made_ms <= ${state.now() - PLAN_KEPT} RETURNING reading`,
    )) {
      const reading = numberOrNull(row.reading);
      if (reading === null) continue;
      runIn(tx, sql`DELETE FROM ${FILE} WHERE reading = ${reading}`);
      cutReading(state, tx, reading, { why: "member_gone" } as never);
      runIn(tx, sql`DELETE FROM ${READING} WHERE reading = ${reading}`);
    }
    for (const { register } of runIn(tx, sql`SELECT register FROM ${KNOWN} WHERE described IS NOT NULL`)) {
      const now = describe(state, String(register));
      if (now !== null) noteDescribed(state, tx, now);
    }
    setReached(tx, UPKEPT, state.now());
  });
  return true;
}

// ---- the consumers ----

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export function consumersOf(state: RegistersState): readonly ConsumerSpec[] {
  const consumer = (
    name: RegistersConsumer,
    next: () => number | null,
    run: (ctx: CallContext) => Promise<boolean>,
  ): ConsumerSpec => ({
    name,
    phase: PHASE,
    holdsItself: false,
    wake: () => instant(next()),
    due: () => instant(next()),
    run: async (ctx) => ({ endedRows: await run(ctx) }),
  });
  return [
    consumer(
      "register-imports",
      () => importsNext(state),
      (ctx) => goOnAll(state, ctx),
    ),
    consumer(
      "register-rows",
      () => rowsNext(state),
      (ctx) => takeRows(state, ctx, state.now() + RUN_MS),
    ),
    consumer(
      "register-alerts",
      () => alertsNext(state),
      (ctx) => askAlerts(state, ctx, state.now() + RUN_MS),
    ),
    consumer(
      "register-upkeep",
      () => upkeepNext(state),
      () => keepUp(state),
    ),
  ];
}
