// The two consumers. What each has to do is found from the tables whenever it is asked, and each marks when it began
// before it does anything, so one that fails or is cut short waits its turn and never keeps the alarm firing.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { goOnAtGateway, nextAtGateway } from "./at-gateway.ts";
import { judgeShipped, takeList } from "./catalog.ts";
import { DAY_MS, instantOf } from "./days.ts";
import { type MarkName, mark, setMark } from "./marks.ts";
import { must } from "./outcome.ts";
import { followTest } from "./own-ai.ts";
import type { AiState } from "./state.ts";
import { OWN_AI_TEST } from "./tables.ts";

/** How often a running test is read, and how soon again one whose tester cannot be reached. */
const READ_TESTS = 60_000;
const RETRY = 15 * 60_000;

const PHASE = must(parsePhase(0), "the consumers' phase");

const ranAt = (state: AiState, name: MarkName): number | null => {
  const held = mark(state, name);
  return held === null ? null : Number(held);
};

/** A consumer that is due when it next has something to do. */
function consumer(
  state: AiState,
  name: string,
  ran: MarkName,
  next: (state: AiState, ran: number | null) => number | null,
  run: (state: AiState, ctx: CallContext) => Promise<void>,
): ConsumerSpec {
  const when = (now: Instant): Instant | null => {
    const at = next(state, ranAt(state, ran));
    return at === null ? null : instantOf(Math.max(at, Date.parse(now)));
  };
  return {
    name,
    phase: PHASE,
    wake: when,
    due: when,
    run: async (ctx) => {
      setMark(state, ran, String(state.nowMs()));
      await run(state, ctx);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}

// ---- the list of AIs ----

/** Once a day, while there is anywhere to fetch the list from. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
export const listConsumer = (state: AiState): ConsumerSpec =>
  consumer(
    state,
    "ai-list",
    "list_ran",
    (_, ran) => (state.given.reach.fetchList === null ? null : (ran ?? -DAY_MS) + DAY_MS),
    async (_, ctx) => {
      await judgeShipped(state);
      // The request says nothing of the team, and an address that does not answer is asked again tomorrow.
      const fetched = await state.given.reach.fetchList?.();
      if (fetched) await takeList(state, fetched, "fetched", ctx);
    },
  );

// ---- the upkeep ----

/** When there is next a test to read, or `null`. */
function nextTest(state: AiState, ran: number | null): number | null {
  const newest = state.row(
    sql`SELECT MAX(made_ms) AS ms FROM ${OWN_AI_TEST} WHERE state IN (${"running"}, ${"stopping"})`,
  )?.ms;
  if (state.given.reach.tester === null || newest == null) return null;
  // A test is over within a day, so one still followed after that has a tester that cannot be reached.
  return ran === null ? 0 : ran + (state.nowMs() - Number(newest) > DAY_MS ? RETRY : READ_TESTS);
}

/** When there is next something to finish, a test or what the gateway is told, or `null`. */
function nextUpkeep(state: AiState, ran: number | null): number | null {
  const wants = [nextTest(state, ran), nextAtGateway(state)].filter((at) => at !== null);
  return wants.length === 0 ? null : Math.min(...wants);
}

// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const upkeepConsumer = (state: AiState): ConsumerSpec =>
  consumer(state, "ai-catalog-upkeep", "upkeep_ran", nextUpkeep, async () => {
    for (const row of state.rows(
      sql`SELECT test FROM ${OWN_AI_TEST} WHERE state IN (${"running"}, ${"stopping"}) ORDER BY made_ms`,
    ))
      await followTest(state, row.test as C.AiTestId);
    await goOnAtGateway(state);
  });
