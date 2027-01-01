// Steps' work on the scheduler's alarm. Each consumer does a piece before it marks it done, so that one stopped at any
// instant does the same again to the same end, and wants no wake with nothing to do.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, askHold, type Row, sql } from "@civicsmith/kernel-store";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { type AnsweredPosition, answeredAfter, carryLook, type LookId } from "@civicsmith/slice-looks";
import { shareCost } from "./costs.ts";
import { STEPS_PACKAGE } from "./declare.ts";
import { bringFind, bringKnown, keptWhole } from "./finds.ts";
import { DAY_MS } from "./limits.ts";
import { must } from "./outcome.ts";
import { runIn, type StepsState, setReached } from "./state.ts";
import { servedBy } from "./step.ts";
import { ACT, ANSWERED, LOOK, PROPOSAL, PROPOSAL_ON, REFERENCE, STEP, WORDS } from "./tables.ts";
import { idOf, textOrNull } from "./values.ts";
import { ITS_OWN, removeProposal, removeStep } from "./write.ts";

/** After the packages whose questions and looks they follow. */
const PHASE = must(parsePhase(6), "the phase of steps' consumers");
const HOUR = 3_600_000;
/** The most pieces one run does before it leaves the rest to the next. No piece awaits anything, and the platform's clock
 *  stands still meanwhile, so it is their number that bounds a run. */
const PIECES = 200;

const at = (ms: number): Instant => instantAt(ms, "millisecond");

/** Does what is waiting, a piece at a time, until there is none or a run has done its share; and says whether it did
 *  any. */
function until(piece: () => boolean): boolean {
  let done = 0;
  while (done < PIECES && piece()) done += 1;
  return done > 0;
}

const consumer = (
  name: string,
  dueAt: () => Instant | null,
  run: (ctx: CallContext) => boolean | Promise<boolean>,
): ConsumerSpec => ({
  name,
  phase: PHASE,
  holdsItself: false,
  wake: dueAt,
  due: dueAt,
  run: async (ctx) => ({ endedRows: await run(ctx) }),
});

/** The first of what waits: what has waited longer than a whole cadence, then what serves most, by the best of a step's
 *  questions, and of those alike what has waited longest. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function firstOf(state: StepsState, waiting: readonly Row[], cadence: number): Row | null {
  const rank = (row: Row): number => {
    if (Number(row.since) < state.now() - cadence) return 0;
    const serves = servedBy(state, String(row.step)).map((question) => state.order?.(question as QuestionId) ?? null);
    return serves.includes("objective_gap") ? 1 : serves.includes("aspiration") ? 2 : 3;
  };
  const [first] = waiting
    .map((row) => ({ row, rank: rank(row) }))
    .sort((one, other) => one.rank - other.rank || Number(one.row.since) - Number(other.row.since));
  return first?.row ?? null;
}

// ---- looks handed to the log, and later finds ----

/** Hands a look to the log and keeps its answer; or, once its words are gone, never does. That it is offered is written
 *  first, so that an expunging after a stop between the two asks the log before it takes the look for this step's own. */
// canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
export function handOver(state: StepsState, ctx: CallContext | null, row: Row): void {
  const [n, look] = [Number(row.n), String(row.look)];
  const kept = keptWhole(state, row);
  const tries = Number(row.tries) + 1;
  // The next try is set before this one is made, so that one that fails keeps nothing behind it from its turn.
  const again = state.now() + Math.min(2 ** tries * 60_000, DAY_MS);
  state.write(ctx, (tx) =>
    kept === null
      ? runIn(tx, sql`UPDATE ${LOOK} SET gone = 1, due = NULL WHERE n = ${n}`)
      : runIn(tx, sql`UPDATE ${LOOK} SET handing = 1, tries = ${tries}, due = ${again} WHERE n = ${n}`),
  );
  if (kept === null) return;
  const by = { by: String(row.by_actor) as Actor, class: "interface", run: null } as const;
  const { at: made, level, subject, state: looked, result } = kept;
  const taken = carryLook(state.given.looks, STEPS_PACKAGE, look, by, {
    at: made,
    level,
    authority: { kind: "step", act: idOf(row.step) },
    subject,
    state: looked,
    governed: false,
    condition: null,
    bound: null,
    result,
    change: null,
    detail: null,
  });
  if (!taken.ok || taken.value.logged !== "row")
    throw new TypeError(`steps: the log did not take a look it was promised (${taken.ok ? "counted" : taken.code})`);
  const logged: LookId = taken.value.look;
  state.write(ctx, (tx) => {
    runIn(tx, sql`UPDATE ${LOOK} SET logged = ${logged}, given = NULL, handing = 0, due = NULL WHERE n = ${n}`);
    runIn(tx, sql`DELETE FROM ${WORDS} WHERE act = ${look}`);
    bringKnown(state, tx, look);
  });
}

const FEED = "answered looks";
const nextAnswered = (state: StepsState, limit: number) =>
  answeredAfter(state.given.looks, state.reached(FEED) as AnsweredPosition | null, limit);

/** Reads on in the log's feed of answered looks: each made under a step or a run is kept, and brought to every step it
 *  stands on. */
// canon:txwjk4 — Data a step looked for and found later is brought to the step and its questions, and the earlier look stays
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:18rb1g — The marker that says a piece of work is complete is written last
function takeAnswered(state: StepsState, ctx: CallContext): boolean {
  const { answered, next } = nextAnswered(state, 100);
  if (answered.length === 0 || next === null) return false;
  state.write(ctx, (tx) => {
    for (const { earlier, authority, found, foundAt } of answered) {
      if (authority.kind !== "step" && authority.kind !== "run") continue;
      runIn(
        tx,
        sql`INSERT OR IGNORE INTO ${ANSWERED} (earlier, found, found_at) VALUES (${earlier}, ${found}, ${foundAt})`,
      );
      for (const row of runIn(tx, sql`SELECT * FROM ${LOOK} WHERE logged = ${earlier}`))
        bringFind(state, tx, row, found, foundAt);
    }
    setReached(tx, FEED, next);
  });
  return true;
}

function looksConsumer(state: StepsState): ConsumerSpec {
  const dueAt = (): Instant | null => {
    if (nextAnswered(state, 1).answered.length > 0) return state.instant();
    const row = state.row(sql`SELECT min(due) AS due FROM ${LOOK} WHERE due IS NOT NULL`);
    return row === null || row.due === null ? null : at(Number(row.due));
  };
  return consumer("steps-looks", dueAt, (ctx) =>
    until(() => {
      const took = takeAnswered(state, ctx);
      const waiting = state.rows(sql`SELECT * FROM ${LOOK} WHERE due <= ${state.now()} ORDER BY since LIMIT 500`);
      const next = firstOf(state, waiting, HOUR);
      if (next !== null) handOver(state, ctx, next);
      return took || next !== null;
    }),
  );
}

// ---- what a purge leaves the rest of ----

/** The first step on questions that is left with none, `null` where there is none. */
const orphan = (state: StepsState): string | null =>
  textOrNull(
    state.row(
      sql`SELECT s.step FROM ${STEP} s WHERE s.place = 'questions' AND NOT EXISTS (SELECT 1 FROM ${REFERENCE} r WHERE r.step = s.step) ORDER BY s.n LIMIT 1`,
    )?.step,
  );
/** The first proposal one of whose questions, or the hidden project its run was over, went. */
const proposalLeft = (state: StepsState): string | null =>
  textOrNull(
    state.row(
      sql`SELECT p.proposal FROM ${PROPOSAL} p WHERE p.stands_on > (SELECT count(*) FROM ${PROPOSAL_ON} o WHERE o.proposal = p.proposal) ORDER BY p.n LIMIT 1`,
    )?.proposal,
  );
/** The first expunging one of whose acts went, which nobody is told of any more. */
const expungingLeft = (state: StepsState): string | null =>
  textOrNull(
    state.row(
      sql`SELECT a.act FROM ${ACT} a, json_each(a.said, '$.went') w WHERE a.did = 'expunged' AND NOT EXISTS (SELECT 1 FROM ${ACT} o WHERE o.act = w.value) ORDER BY a.n LIMIT 1`,
    )?.act,
  );

/** Removes one thing a purge left the rest of, and says whether there was any. */
function tidyOne(state: StepsState, ctx: CallContext): boolean {
  const [step, proposal, expunging] = [orphan(state), proposalLeft(state), expungingLeft(state)];
  if (step === null && proposal === null && expunging === null) return false;
  state.write(ctx, (tx) => {
    if (step !== null) removeStep(state, tx, step, ITS_OWN);
    if (proposal !== null) removeProposal(tx, proposal);
    for (const table of expunging === null ? [] : [WORDS, ACT])
      runIn(tx, sql`DELETE FROM ${table} WHERE act = ${expunging}`);
  });
  return true;
}

// canon:a19qth — Purge clears declared tables only, and names the store it clears
const orphansConsumer = (state: StepsState): ConsumerSpec =>
  consumer(
    "steps-orphans",
    () => ((orphan(state) ?? proposalLeft(state) ?? expungingLeft(state)) === null ? null : state.instant()),
    (ctx) => until(() => tidyOne(state, ctx)),
  );

// ---- costs that projects share ----

// canon:26b6nt — Owners of projects sharing a costed step are told the total and who shares, unless any sharing project is hidden
function costsConsumer(state: StepsState): ConsumerSpec {
  const dueAt = (): Instant | null => {
    const row = state.row(sql`SELECT min(cost_due) AS due FROM ${STEP} WHERE cost_due IS NOT NULL`);
    return row === null || row.due === null ? null : at(Number(row.due));
  };
  // What the owners wrote is cleared here once it stands no longer: under a litigation hold into a locked copy; and it waits
  // where the holds can't be read.
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  return consumer("steps-costs", dueAt, (ctx) =>
    askHold(state.given.store, { form: "whole" }, ({ stands }) =>
      until(() => {
        const waiting = state.rows(
          sql`SELECT step, cost_due AS since FROM ${STEP} WHERE cost_due <= ${state.now()} ORDER BY cost_due LIMIT 500`,
        );
        const next = firstOf(state, waiting, DAY_MS);
        if (next !== null) shareCost(state, ctx, String(next.step), stands === false);
        return next !== null;
      }),
    ),
  );
}

// canon:m7q03v — What hangs on the alarm
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const consumersOf = (state: StepsState): readonly ConsumerSpec[] => [
  looksConsumer(state),
  orphansConsumer(state),
  costsConsumer(state),
];
