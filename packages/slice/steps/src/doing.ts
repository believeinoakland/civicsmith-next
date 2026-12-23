// Doing a step: who does it, how it ends, and what it did for each question, which only a member says.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, CallerRun, ForeignCode, RunId } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ActRefused, act, actedOn, type Barred } from "./acting.ts";
import { STEP_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { outcomeOf, shownOf } from "./shown.ts";
import { Eyes, limitedTo } from "./sight.ts";
import { runIn, StepsState } from "./state.ts";
import type { Step } from "./step.ts";
import { DOING, OUTCOME, STEP } from "./tables.ts";
import { textOrLeft } from "./values.ts";
import { asMember, type Doing, ITS_OWN, keepAct, newAct, stepNow } from "./write.ts";

type Doer = { readonly by: "member" | "system"; readonly who: string };

/** Puts a step under way with its doer, whoever did it before. */
// canon:ysgr1e — A member or the system may do a step, and its record says which
function setDoer(tx: Transaction, step: string, { by, who }: Doer): void {
  runIn(tx, sql`UPDATE ${DOING} SET now = 0 WHERE step = ${step}`);
  runIn(
    tx,
    sql`UPDATE ${STEP} SET state = 'under_way', started = 1, doer_by = ${by}, doer = ${who}, closed_by = NULL, closed_at = NULL, closed_act = NULL, stopped = NULL WHERE step = ${step}`,
  );
}

export async function startRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly takeOver: boolean },
): Answer<{ readonly step: C.StepShown }, ActRefused | C.StepUnderWay> {
  const done = await act(state, ctx, args.step, (tx, step) => {
    const isTaken = step.state === "under_way";
    if (isTaken && !args.takeOver) return refuse("step_under_way");
    if (isTaken && step.doer?.by === "member" && step.doer.member === ctx.caller) return accept(step.id);
    setDoer(tx, step.id, { by: "member", who: ctx.caller });
    keepAct(state, tx, step, { did: isTaken ? "taken_over" : "started", doing: asMember(ctx) });
    return accept(step.id);
  });
  return done.ok ? accept({ step: await shownOf(state, ctx, done.value) }) : done;
}

type Closing = {
  readonly to: "ended" | "set_aside";
  readonly note: string | null;
  readonly stopped: ForeignCode | null;
};

/** Ends a step or sets it aside, by a member or by the system. */
// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
function close(state: StepsState, tx: Transaction, step: Step, doing: Doing, { to, note, stopped }: Closing): void {
  const closed = newAct(state);
  const at = state.instant();
  runIn(tx, sql`UPDATE ${DOING} SET now = 0 WHERE step = ${step.id}`);
  runIn(
    tx,
    sql`UPDATE ${STEP} SET state = ${to}, closed_by = ${doing.by}, closed_at = ${at}, closed_act = ${note === null ? null : closed}, stopped = ${stopped} WHERE step = ${step.id}`,
  );
  keepAct(state, tx, step, { did: to, doing, act: closed, at, wrote: note });
}

export async function endRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly note: string | null },
): Answer<{ readonly step: C.StepShown }, ActRefused | C.StepNotStarted | C.StepClosed | C.TextMalformed> {
  const done = await act(state, ctx, args.step, (tx, step) => {
    if (step.state === "planned") return refuse("step_not_started");
    if (step.state !== "under_way") return refuse("step_closed");
    const note = textOrLeft(args.note, STEP_TEXT_MAX.note);
    if (note === undefined) return refuse("text_malformed");
    close(state, tx, step, asMember(ctx), { to: "ended", note, stopped: null });
    return accept(step.id);
  });
  return done.ok ? accept({ step: await shownOf(state, ctx, done.value) }) : done;
}

export async function asideRun(
  state: StepsState,
  ctx: CallContext,
  args: { readonly step: string; readonly reason: string | null },
): Answer<{ readonly step: C.StepShown }, ActRefused | C.StepClosed | C.TextMalformed> {
  const done = await act(state, ctx, args.step, (tx, step) => {
    if (step.state === "ended" || step.state === "set_aside") return refuse("step_closed");
    const note = textOrLeft(args.reason, STEP_TEXT_MAX.note);
    if (note === undefined) return refuse("text_malformed");
    close(state, tx, step, asMember(ctx), { to: "set_aside", note, stopped: null });
    return accept(step.id);
  });
  return done.ok ? accept({ step: await shownOf(state, ctx, done.value) }) : done;
}

// canon:e4s6q4 — Each question a step serves records its own outcome, by someone working on the question, never by the system
// canon:343836 — A write over a stale base is never silently applied
export const judgeRun = (
  state: StepsState,
  ctx: CallContext,
  args: {
    readonly step: string;
    readonly question: string;
    readonly outcome: C.StepOutcome | null;
    readonly note: string | null;
    readonly was: string | null;
  },
): Answer<
  { readonly outcome: C.OutcomeShown },
  ActRefused | C.NotServed | C.StepNotStarted | C.StepMoved | C.TextMalformed
> =>
  act(state, ctx, args.step, (tx, step, eyes) => {
    const question = eyes.questions(step.id).find((one) => one === args.question);
    if (question === undefined) return refuse("not_served");
    if (!step.started) return refuse("step_not_started");
    const [held] = runIn(tx, sql`SELECT at FROM ${OUTCOME} WHERE step = ${step.id} AND question = ${question}`);
    if ((held === undefined ? null : String(held.at)) !== args.was) return refuse("step_moved");
    const note = textOrLeft(args.note, STEP_TEXT_MAX.note);
    if (note === undefined) return refuse("text_malformed");
    const { outcome } = args;
    // Two judgments never bear one instant, since the instant is what a member says they read.
    const at = held === undefined ? state.instant() : state.instantAfter(String(held.at));
    const judged = newAct(state);
    if (outcome === null) runIn(tx, sql`DELETE FROM ${OUTCOME} WHERE step = ${step.id} AND question = ${question}`);
    else
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${OUTCOME} (step, question, outcome, act, noted, by_actor, at) VALUES (${step.id}, ${question}, ${outcome}, ${judged}, ${note === null ? 0 : 1}, ${ctx.caller}, ${at})`,
      );
    keepAct(state, tx, step, {
      did: "outcome_judged",
      doing: asMember(ctx),
      act: judged,
      at,
      question,
      wrote: note,
      said: { outcome },
    });
    return accept({ outcome: outcomeOf(eyes, step.id, question) });
  });

// ---- the system as a doer ----

/** Whether a run may do a step: one over a question, a step that serves it; one over a project, that project's own and
 *  any on questions it may see. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
function isApart(eyes: Eyes, step: Step, run: CallerRun): boolean {
  const { context } = run;
  if (context.kind === "record") return true;
  const questions = eyes.questions(step.id);
  if (context.kind === "question") return !questions.some((one) => one === context.item);
  if (step.place !== "questions") return step.place === "project" && step.bundle !== context.item;
  return questions.every((one) => limitedTo(eyes.state, eyes.ctx, one)?.includes(context.item) === false);
}

export function handToRun(
  steps: C.Steps,
  open: Transaction | null,
  ctx: CallContext,
  id: Id<string>,
  run: CallerRun,
): Judged<C.StepId, C.StepUnderWay | C.RunApart | Barred> {
  const state = StepsState.of(steps);
  const hand = (tx: Transaction): Judged<C.StepId, C.StepUnderWay | C.RunApart | Barred> => {
    const eyes = new Eyes(state, ctx);
    const acted = actedOn(eyes, id);
    if (!acted.ok) return acted;
    const step = acted.value;
    if (step.state === "under_way") {
      const [same] = runIn(
        tx,
        sql`SELECT 1 AS held FROM ${DOING} WHERE step = ${step.id} AND run = ${run.id} AND now = 1`,
      );
      return same === undefined ? refuse("step_under_way") : accept(step.id);
    }
    if (isApart(eyes, step, run)) return refuse("run_apart");
    setDoer(tx, step.id, { by: "system", who: ctx.caller });
    runIn(
      tx,
      sql`INSERT INTO ${DOING} (step, run, bundle, now) VALUES (${step.id}, ${run.id}, ${step.bundle}, 1) ON CONFLICT (step, run) DO UPDATE SET now = 1`,
    );
    keepAct(state, tx, step, { did: "handed_to_run", doing: asMember(ctx) });
    return accept(step.id);
  };
  return open === null ? state.transact(ctx, hand) : hand(state.join(open));
}

// canon:e4s6q4 — Each question a step serves records its own outcome, by someone working on the question, never by the system
export function runLeft(steps: C.Steps, run: RunId, how: C.RunLeft): void {
  const state = StepsState.of(steps);
  state.write(null, (tx) => {
    for (const row of runIn(tx, sql`SELECT step FROM ${DOING} WHERE run = ${run} AND now = 1`)) {
      const step = stepNow(state, String(row.step));
      const stopped = "stopped" in how ? how.stopped : null;
      close(state, tx, step, ITS_OWN, { to: stopped === null ? "ended" : "set_aside", note: null, stopped });
    }
  });
}
