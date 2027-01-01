// What a run's own member does with it while it goes on: they answer what it waits for, or end it. Whether it may go on
// at all is asked first, since a run whose member left its project, or that is kept from AI by now, ends as it is found.
import { type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { type Statement, sql } from "@civicsmith/kernel-store";
import { agreeToRecipient } from "@civicsmith/slice-ai-accounts";
import type { ChooseCode } from "@civicsmith/slice-ai-use";
import type * as C from "../contract.ts";
import { boundsOf } from "./asking.ts";
import { samePayer } from "./choosing.ts";
import { act } from "./declare.ts";
import { endsAsFound } from "./entering.ts";
import { move } from "./moves.ts";
import { carryOn } from "./owed.ts";
import { parseAnswer, parseRun } from "./parsing.ts";
import { changedSince, digestOf, notServed, offered, shownFrom, unserved } from "./quote.ts";
import { barred, ownRun, type Run, runAt, type Work } from "./runs.ts";
import { shownRun } from "./shown.ts";
import { runIn, type State } from "./state.ts";
import { RUN, WORK } from "./tables.ts";
import { accept, must, refuse, written } from "./values.ts";

type Open = Run & { readonly work: Work };
/** A run of the caller's own that is open to an act of theirs. One that may not go on is ended here, and refused as one
 *  that had. */
// canon:r5nsz0 — A run is driven and closed only by its principal
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
export async function openRunOf(
  state: State,
  ctx: CallContext,
  asked: string,
): Promise<Outcome<Open, "not_a_session" | "run_absent" | "run_closed">> {
  const own = ownRun(state, ctx, asked);
  if (!own.ok) return own;
  const run = own.value;
  if (run.end !== null || run.work === null) return refuse("run_closed");
  const bar = barred(state, ctx, run);
  if (bar === null || "wait" in bar) return accept(run as Open);
  state.transact(ctx, (tx) => endsAsFound(state, tx, run, bar.end, "ended"));
  await carryOn(state, run.n);
  return refuse("run_closed");
}
const shownAgain = async (state: State, ctx: CallContext, n: number): Promise<C.RunShown> => {
  const run = runAt(state, n);
  return shownRun(state, ctx, { run: must(run === null ? refuse("absent") : accept(run), "the run"), as: "member" });
};

export const stopRun: typeof C.stopRun = act("stop_run", parseRun, { rung: "terminal", neverUndone: false });
export async function stopped(state: State, ctx: CallContext, args: { readonly run: string }) {
  const open = await openRunOf(state, ctx, args.run);
  if (!open.ok) return open;
  const { n } = open.value;
  const moved = state.transact(ctx, (tx) => move(state, tx, n, { event: "ended", end: { why: "stopped" } }));
  if (!moved.ok) return refuse("run_closed");
  await carryOn(state, n);
  return accept(await shownAgain(state, ctx, n));
}

/** What an answer brings beside the run going on; `stays` where it only sets what is to happen. */
type Answered = { readonly writes: (n: number) => readonly Statement[]; readonly stays?: true };
type Refusal = C.NotWaited | C.ShownChanged | ChooseCode;
type Judging = Promise<Outcome<Answered, Refusal, OffendingItems>>;

/** A request that was handed over: its member saw what it would take, and accepts that. */
async function accepts(state: State, ctx: CallContext, run: Open, given: string): Judging {
  const shown = shownFrom(given);
  const changed = (facts: NonNullable<OffendingItems["facts"]>) => refuse("shown_changed", { facts });
  if (shown === null || run.request === null) return changed([{ name: "changed", code: "asked" }]);
  const { bounds, refused } = boundsOf(run.part, shown.bounds);
  if (refused !== null) return changed([{ name: "changed", code: "bounds" }]);
  const over = { kind: run.over.kind, item: run.over.kind === "record" ? null : run.over.item };
  const digest = digestOf(state, { over, asked: { is: "request", request: run.request }, remakes: null }, bounds);
  // Whoever pays was shown with it, so accepting it agrees that they do.
  const agreed = [...run.work.agreed, ...(shown.payer === null ? [] : [shown.payer])];
  const offer = await offered(state, ctx, { ...run, replyIn: null, job: run.work.job }, bounds, agreed);
  const refusal = notServed(offer.choice);
  if (refusal !== null) return unserved(refusal);
  const facts = changedSince(state, shown, digest, { part: run.part, bounds, leavesOut: 0 }, offer);
  if (facts.length > 0) return changed(facts);
  return accept({
    writes: (n) => [
      sql`UPDATE ${RUN} SET allowed = ${written(bounds)} WHERE n = ${n}`,
      sql`UPDATE ${WORK} SET agreed = ${written(agreed)} WHERE n = ${n}`,
    ],
  });
}

/** Judges an answer against what the run waits for. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
async function judge(state: State, ctx: CallContext, run: Open, answer: C.WaitAnswered): Judging {
  const { wait, agreed } = run.work;
  if (run.work.state !== "waiting" || wait === null) return refuse("not_waited");
  if ("accept" in answer)
    return wait.for === "estimate" ? accepts(state, ctx, run, answer.accept) : refuse("not_waited");
  if ("agree" in answer) {
    if (wait.for !== "payer" || !samePayer(wait.next.payer, answer.agree)) return refuse("not_waited");
    return accept({
      writes: (n) => [sql`UPDATE ${WORK} SET agreed = ${written([...agreed, wait.next.payer])} WHERE n = ${n}`],
    });
  }
  if ("told" in answer) {
    if (wait.for !== "recipient") return refuse("not_waited");
    const { provider, host } = wait.recipient;
    must(await call(state.given.ops, ctx, agreeToRecipient, { provider, host }), "a recipient the run waits for");
    return accept({ writes: () => [] });
  }
  if (wait.for !== "provider_down") return refuse("not_waited");
  const picked = "pick" in answer ? answer.pick : answer.to;
  const other = wait.others.find(({ account }) => account.account === picked);
  if (other === undefined) return refuse("pick_not_open");
  if ("pick" in answer)
    // Whose it is was shown beside it, but a move to another payer is still asked of the member first.
    return accept({ writes: (n) => [sql`UPDATE ${WORK} SET picked = ${picked}, picked_payer = NULL WHERE n = ${n}`] });
  // What moves by itself asks nobody, so nothing may be left to ask. Whoever may pay with nothing asked `slice/ai-use`
  // says; the member's own account pays because they set it so. That is agreed to with the pick, as the run
  // moves (`tends`), and goes with it, so that a move that never comes, or finds the provider back, lets nobody pay.
  const at = parseInstant(answer.moveAt);
  if (!at.ok || Date.parse(at.value) <= state.now()) return refuse("arguments_malformed");
  const { owner } = other.account;
  const isOwn = owner.kind === "member" && owner.member === ctx.caller;
  if (!isOwn && !other.payerAgreed) return refuse("payer_not_agreed");
  if (other.recipientToTell !== null) return refuse("recipient_not_told");
  return accept({
    stays: true,
    writes: (n) => [
      sql`UPDATE ${WORK} SET moves_at = ${at.value}, moves_to = ${picked}, moves_payer = ${written(owner)}, wait = ${written({ ...wait, movesAt: at.value })} WHERE n = ${n}`,
    ],
  });
}

export const answerRunWait: typeof C.answerRunWait = act("answer_run_wait", parseAnswer, {
  rung: "reversible",
  neverUndone: false,
});
export async function answered(
  state: State,
  ctx: CallContext,
  args: { readonly run: string; readonly answer: C.WaitAnswered },
) {
  const open = await openRunOf(state, ctx, args.run);
  if (!open.ok) return open;
  const run = open.value;
  const judged = await judge(state, ctx, run, args.answer);
  if (!judged.ok) return judged;
  const { writes, stays } = judged.value;
  const moved = state.transact(ctx, (tx): Outcome<true, "not_waited"> => {
    // Of two answers to one wait one goes on: the other finds the run at work, or at another wait.
    const now = runAt(state, run.n)?.work;
    if (now?.state !== "waiting" || written([now.since, now.wait]) !== written([run.work.since, run.work.wait]))
      return refuse("not_waited");
    if (stays !== true && !move(state, tx, run.n, { event: "resumed" }).ok) return refuse("not_waited");
    for (const statement of writes(run.n)) runIn(tx, statement);
    // Whoever answers is there.
    runIn(tx, sql`UPDATE ${WORK} SET attended = ${state.instant()} WHERE n = ${run.n}`);
    return accept(true);
  });
  if (!moved.ok) return moved;
  await carryOn(state, run.n);
  return accept(await shownAgain(state, ctx, run.n));
}
