// The consumer `register-rows`: it takes released files into their index, and finishes, a part at a time, what an act or
// a stop left to do. It asks no source and no AI anything, and what is left is asked afresh of the tables each time.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { isUnnamed, nameCopies } from "./copies.ts";
import { hasNews, noteDescribed, noteRecut, recut } from "./held.ts";
import { jobStep, partsLeft } from "./jobs.ts";
import { begunSince, endKeeping, letGo } from "./keeping.ts";
import { takeIn } from "./searched.ts";
import type { State } from "./state.ts";
import { KEPT_FILE, LET_GO } from "./tables.ts";
import { type KeptRow, keptOfRow } from "./texts.ts";
import { must } from "./values.ts";

/** How long a file that is meant waits for its reading to come back for it, which it does at its next turn. */
const LEFT_ALONE = 20 * 60_000;
const STEPS = 20;

/** The released files that have no index yet. One that is held or still judged asks for no turn: file safety's own run,
 *  which judges it, comes before this one in the same firing. */
const released = (state: State): readonly KeptRow[] =>
  state
    .rows(sql`SELECT * FROM ${KEPT_FILE} WHERE stands IN ('waits', 'taking') ORDER BY n`)
    .map(keptOfRow)
    .filter(
      ({ document, sha256 }) => document !== null && sha256 !== null && state.heldFrom(document, sha256) === null,
    );
const leftAt = (state: State): string | null => {
  const begun = begunSince(state).map(({ at }) => new Date(Date.parse(at) + LEFT_ALONE).toISOString());
  const later = state.one(sql`SELECT min(at) AS at FROM ${LET_GO}`)?.at ?? null;
  return [...begun, ...(later === null ? [] : [String(later)])].sort()[0] ?? null;
};
/** Registers of which something is said otherwise than was last told: nobody tells when the profiles change. */
const described = (state: State): readonly string[] =>
  state
    .rows(sql`SELECT DISTINCT register FROM ${KEPT_FILE} WHERE stands <> 'gone'`)
    .map(({ register }) => String(register))
    .filter((register) => hasNews(state, register));
const isOwed = (state: State): boolean =>
  partsLeft(state, 1).length > 0 ||
  described(state).length > 0 ||
  recut(state).length > 0 ||
  isUnnamed(state) ||
  state.one(sql`SELECT 1 AS held FROM ${LET_GO} WHERE at <= ${state.instant()} LIMIT 1`) !== null ||
  released(state).length > 0;

// canon:aqe6nw — What a consumer costs a team
export const rowsConsumer = (state: State): ConsumerSpec => ({
  name: "register-rows",
  // After file safety, whose verdict a kept file waits for.
  phase: must(parsePhase(7), "the phase"),
  // With nothing owed it wants no alarm, and asks no more than its own tables to tell.
  wake: (now: Instant) => (isOwed(state) ? now : (leftAt(state) as Instant | null)),
  due: () => (isOwed(state) ? "every_firing" : (leftAt(state) as Instant | null)),
  holdsItself: false,
  async run(ctx, began) {
    let hasEnded = false;
    for (const register of described(state)) noteDescribed(state, register);
    noteRecut(state);
    for (const { register, part } of partsLeft(state, STEPS))
      for (let step = 0; step < STEPS; step += 1) {
        if (!(await jobStep(state, ctx, register, part))) break;
        hasEnded = true;
      }
    const left = new Date(Date.parse(began) - LEFT_ALONE).toISOString();
    const [begun] = begunSince(state);
    if (begun !== undefined && begun.at <= left)
      hasEnded = (await endKeeping(state, ctx, begun.reading, begun.file)) || hasEnded;
    if (isUnnamed(state)) nameCopies(state, ctx);
    const [file] = released(state);
    if (file !== undefined) hasEnded = (await takeIn(state, ctx, file)) || hasEnded;
    return { endedRows: (await letGo(state, STEPS)) || hasEnded };
  },
});
