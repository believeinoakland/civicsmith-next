// How each request of the worker's begins, and how one is halted: the run's own context is made from the bearer, and
// whether the run goes on is judged anew, since anything may have changed while the worker was at its step.
import type { Held } from "@civicsmith/fleet-agent";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, type CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { ChooseDetail } from "@civicsmith/slice-ai-use";
import { resultWithout } from "@civicsmith/slice-answer-check";
import type { AskedFor } from "@civicsmith/slice-run-kinds";
import type * as States from "@civicsmith/slice-run-states";
import { tellable } from "./asking.ts";
import { type Held as Comes, refusedEnd, stoppedBy } from "./choosing.ts";
import { type AtWork, dropUnsent, keepDrafts, settlesCheck } from "./composed.ts";
import { move, type NotSo } from "./moves.ts";
import { carryOn } from "./owed.ts";
import { mayStillHave, readingsOf, restsOf } from "./read.ts";
import { barred, mayBeAttended, type Run, runAt, runKept } from "./runs.ts";
import { runIn, type State } from "./state.ts";
import { ANSWER, RUN, WORK } from "./tables.ts";
import { accept, refuse } from "./values.ts";
import { allWordsOf, askedOf, askedSince, dropWords, putWords, typedIn, wordsOf } from "./words.ts";

export type Entered = { readonly ctx: CallContext; readonly run: AtWork };

/** A run as it stands, where it is at work in the stretch presented and, if one is named, at that step. Asked again in
 *  every transaction after anything was waited for. */
export function stillAt(state: State, { run: id, segment }: Held, step: string | null): AtWork | null {
  const run = runKept(state, id);
  if (run === null || run.run === null || run.end !== null || run.work?.state !== "working") return null;
  if (run.work.stretch !== segment || (step !== null && run.work.step !== step)) return null;
  return run as AtWork;
}

/** Makes the run's own context and judges whether the run goes on; `null` where it halts, whatever that made of it. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
// canon:50n2r8 — Keep-away binds every account
export async function enters(state: State, held: Held, step: string | null, asksAi: boolean): Promise<Entered | null> {
  const admitted = await admitPackageCaller(state.given.ops, held.bearer);
  if (!admitted.ok || String(admitted.value.run?.id) !== held.run) return null;
  const ctx = admitted.value;
  const run = stillAt(state, held, step);
  if (run === null) return null;
  const bar = barred(state, ctx, run);
  if (bar !== null) {
    await comes(state, ctx, held, step, bar, "ended");
    return null;
  }
  if (asksAi && (await lostSome(state, ctx, held, step, run))) return null;
  state.transact(ctx, (tx) => {
    runIn(tx, sql`UPDATE ${WORK} SET heard = ${state.instant()} WHERE n = ${run.n} AND stretch = ${held.segment}`);
    // It is told by the run's own context alone, and here first: whatever it proposes goes out after this.
    runIn(tx, sql`UPDATE ${RUN} SET caller = ${ctx.caller} WHERE n = ${run.n} AND caller IS NULL`);
    return accept(true);
  });
  return { ctx, run };
}

/** Has a run wait or end, where it is still at that step, and the rest of it told. `whole` says whether it is the run
 *  that ends or only what it was working at, which for a standing question's is a reading. */
export async function comes(
  state: State,
  ctx: CallContext,
  held: Held,
  step: string | null,
  to: Comes,
  whole: "over" | "ended" = "over",
): Promise<void> {
  const moved = state.transact(ctx, (tx): Outcome<Run, NotSo> => {
    const run = stillAt(state, held, step);
    if (run === null) return refuse("not_so");
    return "wait" in to
      ? move(state, tx, run.n, { event: "waits", wait: to.wait })
      : ends(state, tx, run, to.end, whole);
  });
  if (moved.ok) await carryOn(state, moved.value.n, ctx);
}
/** Ends a run, or its reading, with what stands of its answer, in the caller's transaction. */
export function ends(state: State, tx: Transaction, run: AtWork, end: States.RunEnd, whole: "over" | "ended" = "over") {
  const { answer } = run.work;
  settlesCheck(state, tx, run, answer);
  dropUnsent(state, tx, run);
  const result = wordsOf(state, run, answer, "result");
  if (result !== null) {
    keepDrafts(state, tx, run, result);
    runIn(tx, sql`UPDATE ${ANSWER} SET gave = ${result.is} WHERE n = ${run.n} AND answer = ${answer}`);
  }
  return move(state, tx, run.n, { event: whole, end });
}

/** Ends a run whatever it is at: what stands of an answer it works toward is given with the end, however that came. */
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
export const endsAsFound = (
  state: State,
  tx: Transaction,
  run: Run,
  end: States.RunEnd,
  whole: "over" | "ended",
): Outcome<Run, NotSo> => {
  const now = runAt(state, run.n);
  return now?.run != null && now.work !== null && now.work.state !== "between"
    ? ends(state, tx, now as AtWork, end, whole)
    : move(state, tx, run.n, { event: whole, end });
};

/** Whether something that words the run holds are of may be had in it no more, by a use of its own or by a turn said before
 *  in a run that had read it. Where the request of a package is of it, the run ends: that is what its work is about. Else what rests on it goes from what the run found or was given back, with every note made
 *  and all that was asked of a tool since, which may tell of it, and the step is begun anew without them. */
// canon:hjk254 — The assistant never reads material under a keep-away limit
async function lostSome(
  state: State,
  ctx: CallContext,
  held: Held,
  step: string | null,
  run: AtWork,
): Promise<boolean> {
  const { answer } = run.work;
  const words = askedOf(state, run, answer);
  const asked = words?.asked ?? null;
  const turns = asked !== null && "before" in asked ? asked.before : [];
  const told = tellable(state, ctx, run, turns);
  const rests = restsOf(state, run, answer, "read");
  const has = mayStillHave(state, ctx, run, [...rests.values()]);
  const isLost = (id: string): boolean => {
    const of = rests.get(id);
    return of !== undefined && (of.old || !has(of));
  };
  if (isLost("request")) {
    await comes(state, ctx, held, step, refusedEnd("subject_absent", null), "ended");
    return true;
  }
  const lost = allWordsOf(state, run, answer, "used")
    .filter(({ id }) => isLost(id))
    .map(({ id }) => ({ id, old: rests.get(id)?.old === true }));
  if (lost.length === 0 && told.length === turns.length) return false;
  // With less to send, an account is chosen as though nobody had told how much it is.
  const ids = new Set(lost.map(({ id }) => id));
  const since = askedSince(state, run, answer, told.length < turns.length ? "all" : (id) => ids.has(id));
  await beginsAgain(state, ctx, held, run, { reads: 0 }, (tx) => {
    for (const { id, left } of since) putWords(tx, run, answer, "used", left, id);
    for (const { id } of lost) dropWords(tx, run, answer, "used", id);
    if (words !== null && asked !== null && told.length < turns.length)
      putWords(tx, run, run.openedBy === "standing" ? 0 : answer, "asked", {
        ...words,
        asked: { ...asked, before: told } as AskedFor,
      });
    for (const kind of ["answered", "sent_back", "exchange"] as const) dropWords(tx, run, answer, kind);
    // What was answered already stays without it: the step begun anew may be one that writes no other.
    const result = wordsOf(state, run, answer, "result");
    if (result !== null && result.is !== "proposed") {
      const readable = readingsOf(state, run, answer, (id) => !ids.has(id));
      putWords(tx, run, answer, "result", resultWithout(result, readable, typedIn(asked), "no_longer_seen"));
    }
    dropUnsent(state, tx, run);
    // Its owner holds the letter still and would take what quotes it, so none that a stop left goes out again.
    if (lost.some(({ old }) => old)) dropWords(tx, run, answer, "sent");
  });
  return true;
}
/** Has the step begun anew, in a new stretch. */
async function beginsAgain(
  state: State,
  ctx: CallContext,
  held: Held,
  { n, work }: AtWork,
  why: "chosen_again" | { readonly reads: number },
  writes: (tx: Transaction) => void = () => undefined,
): Promise<void> {
  const moved = state.transact(ctx, (tx): Outcome<Run, NotSo> => {
    if (stillAt(state, held, work.step) === null) return refuse("not_so");
    writes(tx);
    const begun = move(state, tx, n, { event: "begun_again" });
    if (why !== "chosen_again") runIn(tx, sql`UPDATE ${WORK} SET reads = ${why.reads} WHERE n = ${n}`);
    else runIn(tx, sql`UPDATE ${WORK} SET chosen_again = 1 WHERE n = ${n}`);
    return begun;
  });
  if (moved.ok) await carryOn(state, n, ctx);
}

/** What is left of a step's room doesn't bear its next call: what it didn't use is given back, and the step is chosen for
 *  again by what that call sends, so that an account whose limit leaves too little is passed or refuses as one at its
 *  limit, and nothing waits but for room that others hold. Where an account was chosen by that already and nothing was
 *  taken of its room since, it is the run that has too little left. */
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
export async function hasNoRoom(
  state: State,
  ctx: CallContext,
  held: Held,
  run: AtWork,
  { reads, tookSome }: { readonly reads: number; readonly tookSome: boolean },
): Promise<void> {
  if (tookSome || reads > (run.work.reads ?? 0)) return beginsAgain(state, ctx, held, run, { reads });
  const { step, stepName } = run.work;
  return comes(state, ctx, held, step, { end: { why: "bound", bound: "tokens", at: stepName ?? "compose" } });
}

/** The account a step was given no longer serves it: it is chosen again, once; and where that brought no account that
 *  does, the run waits, or ends by the code. */
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
export async function choosesAgain(
  state: State,
  ctx: CallContext,
  held: Held,
  run: AtWork,
  why: { readonly code: "unattended_ruled_out" | "no_ai_offered" | "room_taken" } & Pick<ChooseDetail, "ruledOut">,
): Promise<void> {
  if (!run.work.chosenAgain) return beginsAgain(state, ctx, held, run, "chosen_again");
  const { step, asks } = run.work;
  // Nobody refused the room here: why none serves is told once the step is chosen for again.
  if (why.code === "room_taken")
    return comes(state, ctx, held, step, { wait: { for: "until", until: null, by: null } });
  const by = asks === null ? null : stoppedBy(why.code, asks.on);
  if (why.code === "unattended_ruled_out" && mayBeAttended(run))
    return comes(state, ctx, held, step, { wait: { for: "member", ruledOut: why.ruledOut ?? [] } });
  return comes(state, ctx, held, step, refusedEnd(why.code, by));
}
