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
import type * as States from "@civicsmith/slice-run-states";
import { carryOwedLooks } from "@civicsmith/slice-run-web";
import { giveUpUntold, silentFrom, UNTOLD_AFTER } from "./calls.ts";
import { capturesAfter, takeEnds, waitsFor } from "./captures.ts";
import { chooses } from "./choosing.ts";
import { ASSISTANT_LIMITS } from "./declare.ts";
import { endsAsFound } from "./entering.ts";
import { move, type RunEvent, SILENCES } from "./moves.ts";
import { inOrder } from "./order.ts";
import { carryOn, owing } from "./owed.ts";
import { attended, barred, type Run, runAt, type WaitKept, type Work } from "./runs.ts";
import { STANDING_DAYS } from "./standing.ts";
import { runIn, type State } from "./state.ts";
import { CALLED, WORK } from "./tables.ts";
import { accept, asText, must, orNothing, refuse, written } from "./values.ts";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const BATCH = 20;
/** How often a provider that is down is asked for again, and whether a run may still go on at all, while it waits and
 *  while it stands between readings. */
const ANEW = { provider: 5 * MINUTE, waiting: HOUR, between: DAY } as const;

type Open = Run & { readonly work: Work };
/** A run as it stands now, where it has not ended. */
const openRun = (state: State, n: number): Open | null => {
  const run = runAt(state, n);
  return run === null || run.work === null ? null : { ...run, work: run.work };
};
/** Every run that has not ended, those that began first before the others. */
const openRuns = (state: State): readonly Open[] =>
  state.rows(sql`SELECT n FROM ${WORK} ORDER BY n`).flatMap(({ n }) => openRun(state, Number(n)) ?? []);

/** When the credential of a run is over, whatever became of it. */
const overAt = ({ opened, openedBy }: Run): number =>
  Date.parse(opened) + (openedBy === "standing" ? STANDING_DAYS : ASSISTANT_LIMITS.days) * DAY;

/** When a run is next to be looked at here, if nothing else moves it; `null` for one being opened now. */
function dueAt(state: State, run: Open): number | null {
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
  run: Open,
  event: RunEvent,
  writes: readonly Statement[] = [],
): Promise<void> {
  const moved = state.transact(null, (tx) => {
    const now = runAt(state, run.n);
    if (now?.work?.state !== run.work.state || now.work.since !== run.work.since) return refuse("not_so");
    if (now.work.stretch !== run.work.stretch) return refuse("not_so");
    for (const statement of writes) runIn(tx, statement);
    return "end" in event ? endsAsFound(state, tx, now, event.end, event.event) : move(state, tx, run.n, event);
  });
  if (moved.ok) await carryOn(state, run.n, ctx);
}

/** What a run that waits, or stands between readings, comes to as it is judged anew: its end; that it goes on; or that
 *  it stays, with the wait it now has where that says anything new. */
type Anew = { readonly end: States.RunEnd } | "goes_on" | { readonly stays: WaitKept | null };
const STAYS: Anew = { stays: null };
/** Judges it under its own context, as nobody else does meanwhile: whether it may go on at all and, of one whose
 *  provider is down, whether that is so yet. Once it isn't, the run goes on, and the step it begins again is chosen for
 *  as any is: an account serves it, or it waits for something else, or ends. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
async function judgesAnew(state: State, run: Open): Promise<Anew> {
  if (run.run === null) return STAYS;
  const { bearers, ops, accounts } = state.given;
  const issued = bearers.issue(run.run);
  if (!issued.ok) return { end: { why: "credential_ended" } };
  try {
    const admitted = await admitPackageCaller(ops, issued.value.bearer);
    if (!admitted.ok) return STAYS;
    const bar = barred(state, admitted.value, run);
    if (bar !== null) return "end" in bar ? bar : STAYS;
    const { wait } = run.work;
    if (wait?.for !== "provider_down" && wait?.for !== "paused") return STAYS;
    const choice = await chooses(state, admitted.value, run, attended(state, run));
    if ("chosen" in choice) accounts.end(choice.chosen.hold);
    else if ("wait" in choice) {
      // A member who was asked stays asked though they are gone: an item they may answer isn't taken back.
      if (choice.wait.for === "paused") return STAYS;
      if (choice.wait.for === "provider_down" && wait.for === "provider_down") return { stays: choice.wait };
    }
    return "goes_on";
  } finally {
    bearers.end(run.run);
  }
}

// canon:trqgam — Partial results survive, and a resumed run continues from its own log
// canon:amzw46 — A claim carries its time and expires by itself
async function tends(state: State, ctx: CallContext, n: number): Promise<void> {
  const run = openRun(state, n);
  const now = state.now();
  // Others were waited for since the batch was read, and it may have been heard of or have moved meanwhile.
  const due = run === null ? null : dueAt(state, run);
  if (run === null || due === null || due > now) return;
  const { work } = run;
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
      sql`UPDATE ${WORK} SET picked = ${work.moves.to}, picked_payer = ${written(work.moves.payer)} WHERE n = ${run.n}`,
    ]);
  if (wait?.for === "until" && (wait.until === null || past(wait.until)))
    return moves(state, ctx, run, { event: "resumed" });
  const judged = await judgesAnew(state, run);
  if (judged === "goes_on") return moves(state, ctx, run, { event: "resumed" });
  if ("end" in judged) return moves(state, ctx, run, { event: "ended", end: judged.end });
  const { stays } = judged;
  state.transact(null, (tx) => {
    runIn(tx, sql`UPDATE ${WORK} SET heard = ${state.instant()} WHERE n = ${n}`);
    const now = runAt(state, n)?.work ?? null;
    // The others are as they are now; the instant the member set, if any, is theirs.
    if (stays?.for === "provider_down" && now?.since === work.since && now.wait?.for === "provider_down")
      runIn(tx, sql`UPDATE ${WORK} SET wait = ${written({ ...stays, movesAt: now.wait.movesAt })} WHERE n = ${n}`);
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
      for (const { run } of batch) await tends(state, ctx, run.n);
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
