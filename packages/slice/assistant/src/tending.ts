// The consumers that move each run which nobody else moves: one that is silent or whose time is over, one that waited
// for something nobody tells of, one whose captures have ended; and that repeat what is still to be told of an end.
// Each asks afresh what waits, and does a bounded batch of it.
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
import { requestsEnded } from "@civicsmith/intake-gathering";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, type CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Statement, sql } from "@civicsmith/kernel-store";
import { carryOwedLooks } from "@civicsmith/slice-run-web";
import type * as C from "../contract.ts";
import { giveUpUntold, silentFrom, UNTOLD_AFTER } from "./calls.ts";
import { capturesAfter, takeEnds, waitsFor } from "./captures.ts";
import { chooses } from "./choosing.ts";
import type { AtWork } from "./composed.ts";
import { ASSISTANT_LIMITS } from "./declare.ts";
import { ends } from "./entering.ts";
import { move, type RunEvent, SILENCES } from "./moves.ts";
import { inOrder } from "./order.ts";
import { carryOn, owing } from "./owed.ts";
import { attended, barred, type Run, runAt, type Work } from "./runs.ts";
import { STANDING_DAYS } from "./standing.ts";
import { runIn, type State } from "./state.ts";
import { CALLED, WORK } from "./tables.ts";
import { accept, asText, must, orNothing, refuse } from "./values.ts";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const BATCH = 20;
/** How often a provider that is down is asked for again, and whether a run may still go on at all, while it waits and
 *  while it stands between readings. */
const ANEW = { provider: 5 * MINUTE, waiting: HOUR, between: DAY } as const;

/** Every run that has not ended, those that began first before the others. */
const openRuns = (state: State): readonly (Run & { readonly work: Work })[] =>
  state.rows(sql`SELECT n FROM ${WORK} ORDER BY n`).flatMap(({ n }) => {
    const run = runAt(state, Number(n));
    return run === null || run.work === null ? [] : [{ ...run, work: run.work }];
  });

/** When the credential of a run is over, whatever became of it. */
const overAt = ({ opened, openedBy }: Run): number =>
  Date.parse(opened) + (openedBy === "standing" ? STANDING_DAYS : ASSISTANT_LIMITS.days) * DAY;

/** When a run is next to be looked at here, if nothing else moves it; `null` for one being opened now. */
function dueAt(state: State, run: Run & { readonly work: Work }): number | null {
  const { work } = run;
  const heard = Date.parse(work.heard ?? work.since);
  switch (work.state) {
    case "opening":
      return state.opening.has(run.n) ? null : Date.parse(work.since);
    case "working": {
      const silent = silentFrom(state, run) ?? heard;
      return work.bearerEnds === null ? silent : Math.min(silent, Date.parse(work.bearerEnds));
    }
    case "between":
      return Math.min(overAt(run), heard + ANEW.between);
    case "waiting": {
      const { wait } = work;
      const next =
        wait?.for === "until"
          ? wait.until === null
            ? heard + MINUTE
            : Date.parse(wait.until)
          : wait?.for === "provider_down" || wait?.for === "paused"
            ? Math.min(
                heard + ANEW.provider,
                work.moves === null ? Number.POSITIVE_INFINITY : Date.parse(work.moves.at),
              )
            : heard + ANEW.waiting;
      return Math.min(overAt(run), heard + ANEW.waiting, next);
    }
  }
}

/** Moves a run by an event, where it still stands as it did, and has the rest of it told. */
async function moves(
  state: State,
  ctx: CallContext,
  run: Run & { readonly work: Work },
  event: RunEvent,
  writes: readonly Statement[] = [],
): Promise<void> {
  const moved = state.transact(null, (tx) => {
    const now = runAt(state, run.n);
    if (now?.work?.state !== run.work.state || now.work.since !== run.work.since) return refuse("not_so");
    if (now.work.stretch !== run.work.stretch) return refuse("not_so");
    for (const statement of writes) runIn(tx, statement);
    // What stands of an answer is given with the end, however that came.
    return "end" in event && now.run !== null && now.work.state !== "between"
      ? ends(state, tx, now as AtWork, event.end, event.event)
      : move(state, tx, run.n, event);
  });
  if (moved.ok) await carryOn(state, run.n, ctx);
}

/** Judges a run that waits, or stands between readings, under its own context, as nobody else does meanwhile: whether
 *  it may go on at all and, of one whose provider is down, whether an account serves it now. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
async function judgesAnew(state: State, run: Run & { readonly work: Work }): Promise<C.RunEnd | "serves" | "waits"> {
  if (run.run === null) return "waits";
  const { bearers, ops, accounts } = state.given;
  const issued = bearers.issue(run.run);
  if (!issued.ok) return { why: "credential_ended" };
  try {
    const admitted = await admitPackageCaller(ops, issued.value.bearer);
    if (!admitted.ok) return "waits";
    const bar = barred(state, admitted.value, run);
    if (bar !== null) return "end" in bar ? bar.end : "waits";
    const { wait } = run.work;
    if (wait?.for !== "provider_down" && wait?.for !== "paused") return "waits";
    const choice = await chooses(state, admitted.value, run, attended(state, run));
    if (!("chosen" in choice)) return "waits";
    accounts.end(choice.chosen.hold);
    return "serves";
  } finally {
    bearers.end(run.run);
  }
}

// canon:trqgam — Partial results survive, and a resumed run continues from its own log
// canon:amzw46 — A claim carries its time and expires by itself
async function tends(state: State, ctx: CallContext, run: Run & { readonly work: Work }): Promise<void> {
  const { work } = run;
  const now = state.now();
  const past = (at: Instant | null) => at !== null && Date.parse(at) <= now;
  // Its credential's name stays with it, by which its member's next start revokes that.
  if (work.state === "opening") return moves(state, ctx, run, { event: "cut_short" });
  if (work.state === "working") {
    if (past(work.bearerEnds)) return moves(state, ctx, run, { event: "hour_over" });
    return work.silences >= SILENCES
      ? moves(state, ctx, run, { event: "over", end: { why: "no_sign_of_life" } })
      : moves(state, ctx, run, { event: "silent" });
  }
  if (overAt(run) <= now) return moves(state, ctx, run, { event: "ended", end: { why: "credential_ended" } });
  const { wait } = work;
  if (work.moves !== null && past(work.moves.at))
    return moves(state, ctx, run, { event: "resumed" }, [
      sql`UPDATE ${WORK} SET picked = ${work.moves.to} WHERE n = ${run.n}`,
    ]);
  if (wait?.for === "until" && (wait.until === null || past(wait.until)))
    return moves(state, ctx, run, { event: "resumed" });
  const judged = await judgesAnew(state, run);
  if (judged === "serves") return moves(state, ctx, run, { event: "resumed" });
  if (judged !== "waits") return moves(state, ctx, run, { event: "ended", end: judged });
  state.transact(null, (tx) => {
    runIn(tx, sql`UPDATE ${WORK} SET heard = ${state.instant()} WHERE n = ${run.n}`);
    return accept(true);
  });
}

/** What is owed is told again a minute after it was last tried. */
const owedNow = (state: State) =>
  owing(state, BATCH).map((one) => ({
    ...one,
    due: one.tried === null ? Date.parse(one.at) : Date.parse(one.tried) + MINUTE,
  }));
const earliest = (those: readonly (number | null)[]): Instant | null => {
  const left = those.filter((at) => at !== null && at !== Number.POSITIVE_INFINITY) as readonly number[];
  return left.length === 0
    ? null
    : instantAt(
        left.reduce((a, b) => Math.min(a, b)),
        "millisecond",
      );
};
const LOOKS = 50;

export const runsConsumer = (state: State): ConsumerSpec => {
  const wanted = (): Instant | null => {
    const [left] = state.rows(sql`SELECT min(at) AS at FROM ${CALLED} WHERE state = 'left'`);
    const untold = orNothing(left?.at, asText);
    return earliest([
      untold === null ? null : Date.parse(untold) + UNTOLD_AFTER,
      ...owedNow(state).map(({ due }) => due),
      ...openRuns(state).map((run) => dueAt(state, run)),
      carryOwedLooks(state.given.web, 0) > 0 ? state.now() : null,
    ]);
  };
  return {
    name: "assistant-runs",
    phase: must(parsePhase(4), "the phase"),
    wake: wanted,
    due: wanted,
    holdsItself: false,
    async run(ctx) {
      giveUpUntold(state);
      const looks = carryOwedLooks(state.given.web, 0);
      if (looks > 0) carryOwedLooks(state.given.web, LOOKS);
      const owed = owedNow(state).filter(({ due }) => due <= state.now());
      for (const { n } of owed) await carryOn(state, n, ctx);
      const due = openRuns(state).flatMap((run) => {
        const since = dueAt(state, run);
        return since === null || since > state.now() ? [] : [{ run, over: run.over, since }];
      });
      const batch = inOrder(state, due, ANEW.waiting).slice(0, BATCH);
      for (const { run } of batch) await tends(state, ctx, run);
      return { endedRows: looks + owed.length + batch.length > 0 };
    },
  };
};

/** The runs that wait for captures all of which have ended. */
const captured = (state: State) =>
  openRuns(state).filter((run) => run.work.wait?.for === "captures" && waitsFor(state, run) === null);
// canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
export const wakesConsumer = (state: State): ConsumerSpec => {
  const wanted = (now: Instant): Instant | null =>
    requestsEnded(state.given.gathering, capturesAfter(state), 1).ended.length > 0 || captured(state).length > 0
      ? now
      : null;
  return {
    name: "assistant-wakes",
    // After the one that ends requests, in the same firing.
    phase: must(parsePhase(4), "the phase"),
    wake: wanted,
    due: wanted,
    holdsItself: false,
    async run(ctx) {
      takeEnds(state);
      const batch = inOrder(
        state,
        captured(state).map((run) => ({ run, over: run.over, since: Date.parse(run.work.since) })),
        HOUR,
      ).slice(0, BATCH);
      for (const { run } of batch) await moves(state, ctx, run, { event: "resumed" });
      return { endedRows: true };
    },
  };
};
