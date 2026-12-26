// Opening a run in a member's own call: its row, its credential, its run, the step it does, and last the move that has it
// work or wait. One that a stop cuts short on the way was shown to nobody, and is cleared away as its member next starts
// one, since only a session of theirs revokes the credential that was minted for it.
import { INSTRUCTIONS_VERSION } from "@civicsmith/fleet-agent";
import { type AiCredentialId, mintAiCredential, openRun, revokeAiCredential } from "@civicsmith/kernel-credentials";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode, type OffendingItems, type RunId } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { stampLens } from "@civicsmith/slice-bias";
import { questionOf } from "@civicsmith/slice-inquiry";
import { barOf } from "@civicsmith/slice-project-stances";
import type { WorkTaken } from "@civicsmith/slice-run-kinds";
import { handToRun } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { type Judged, judged, type Refused } from "./asking.ts";
import { type Beginning, begin, credentialed, openedAs } from "./begin.ts";
import { ASSISTANT_LIMITS, act } from "./declare.ts";
import { move } from "./moves.ts";
import { carryOn } from "./owed.ts";
import { parseStart } from "./parsing.ts";
import { changedSince, digestOf, notServed, offered, shownFrom, tooMany, unavailable, unserved } from "./quote.ts";
import { type Run, runAt } from "./runs.ts";
import { runIn, type State } from "./state.ts";
import { RUN, WORK } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** What is told of a refusal, with what was wrong. */
export const refusedFor = <K extends string>({ code, facts }: { readonly code: K } & Pick<OffendingItems, "facts">) =>
  facts === undefined ? refuse(code) : refuse(code, { facts });

/** What a run is opened with: what was judged of it, who asked, and under what name it is found again. */
export type Opening = Pick<Judged, "part" | "over" | "bounds" | "step"> &
  Pick<Beginning, "openedBy" | "agreed" | "replyIn" | "words"> & {
    readonly shown: string | null;
    readonly request: string | null;
    readonly work: WorkTaken | null;
    readonly remakes: string | null;
    /** Whether it works at once, waits until its member has seen what it would take, or reads as there is news. */
    readonly then: "opened" | "handed_over" | "allowed";
    /** How long its credential lasts, where that isn't as long as is usual. */
    readonly days?: number;
    /** Written in the transaction that writes its row. */
    readonly also?: (tx: Transaction, run: Run) => void;
    /** Judged in the transaction that writes its row, beside how many the member has open. */
    readonly unless?: () => ForeignCode | null;
  };

/** Opens a run for the member whose call it is, and has the worker take it up; or refuses, and then nothing of it is
 *  left but a row that says it was cut short. */
// canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
// canon:mfjdra — An AI run records the lens it was formed under
export async function opens(
  state: State,
  ctx: CallContext,
  of: Opening,
): Promise<Outcome<RunId, C.StartCode | ForeignCode, OffendingItems>> {
  await clearCutShort(state, ctx);
  const { given } = state;
  const { over } = of;
  const project = over.kind === "project" ? over.item : null;
  const bar = project === null ? null : barOf(given.stances, ctx, project);
  const question = over.kind === "question" ? questionOf(given.inquiries, ctx, over.item) : null;
  const lens = stampLens(given.bias, ctx, project);
  let run: Run | null = null;
  const written = state.transact(ctx, (tx): Outcome<true, C.StartCode | ForeignCode, OffendingItems> => {
    // Those that read for a standing question are not counted among the open ones.
    const wrong = of.openedBy === "standing" ? null : tooMany(state, ctx.caller);
    if (wrong !== null) return refusedFor(wrong);
    const stopped = of.unless?.() ?? null;
    if (stopped !== null) return refuse(stopped);
    run = begin(state, tx, {
      openedBy: of.openedBy,
      part: of.part,
      member: ctx.caller,
      mintedBy: ctx.caller,
      over,
      shown: of.shown,
      request: of.request,
      workKind: of.work?.kind.name ?? null,
      step: of.step,
      remakes: of.remakes as RunId | null,
      instructions: [INSTRUCTIONS_VERSION],
      told: of.work?.told?.digest ?? null,
      lens,
      bar: bar?.ok ? (bar.value?.bar ?? null) : null,
      question: question?.ok ? question.value.words : null,
      allowed: of.bounds,
      agreed: of.agreed,
      replyIn: of.replyIn,
      words: of.words,
      on: null,
    });
    of.also?.(tx, run);
    return accept(true);
  });
  if (!written.ok) return written;
  const begun: Run = must(run === null ? refuse("absent") : accept(run), "a run just begun");
  state.opening.add(begun.n);
  try {
    const opened = await credentialAndRun(state, ctx, begun, of.days ?? ASSISTANT_LIMITS.days);
    if (!opened.ok) {
      await cutShort(state, ctx, begun.n);
      return refuse(opened.code);
    }
    state.transact(ctx, (tx) => accept(must(move(state, tx, begun.n, { event: of.then }), "a run that is opening")));
    return accept(opened.value);
  } finally {
    state.opening.delete(begun.n);
    await carryOn(state, begun.n);
  }
}

/** Mints the credential, opens its run and hands the run its step, each written as soon as it is there. */
async function credentialAndRun(
  state: State,
  ctx: CallContext,
  run: Run,
  days: number,
): Promise<Outcome<RunId, C.StartCode>> {
  const { ops, steps } = state.given;
  const minted = await call(ops, ctx, mintAiCredential, {
    principal: "self",
    scope: run.openedBy,
    days,
  });
  const { id } = must(minted, "a credential for a member's own run").written;
  state.transact(ctx, (tx) => accept(credentialed(tx, run, id)));
  const opened = await call(ops, ctx, openRun, { credential: id, context: run.over });
  if (!opened.ok) {
    if (
      opened.code === "context_absent" ||
      opened.code === "not_joined_participant" ||
      opened.code === "questions_unready"
    )
      return refuse(opened.code);
    return must(opened, "a run under a credential just minted");
  }
  const { id: name } = opened.value.written;
  state.transact(ctx, (tx) => accept(openedAs(tx, run, name)));
  if (run.step === null) return accept(name);
  // canon:ysgr1e — A member or the system may do a step, and its record says which
  const handed = handToRun(steps, null, ctx, run.step, { id: name, context: run.over });
  if (handed.ok) return accept(name);
  if (handed.code === "step_unknown") return refuse("subject_absent");
  if (handed.code === "run_apart") return refuse("asked_elsewhere");
  return handed.code === "not_a_session" ? must(handed, "a step handed over in a session") : refuse(handed.code);
}

/** Ends a run that was cut short as it was opened, and revokes its credential, in its member's own call. */
async function cutShort(state: State, ctx: CallContext, n: number): Promise<void> {
  const run = runAt(state, n);
  if (run === null) return;
  // Where the act that revokes finds none of the caller's, it is gone already.
  const revokes = async () => {
    if (run.credential === null) return;
    const revoked = await call(state.given.ops, ctx, revokeAiCredential, {
      credential: run.credential as AiCredentialId,
    });
    if (!revoked.ok && revoked.code !== "ai_credential_absent") must(revoked, "the revoking of a credential");
  };
  if (run.run === null) await revokes();
  state.transact(ctx, (tx) => {
    if (run.work !== null) must(move(state, tx, n, { event: "cut_short" }), "a run that is opening");
    // Only a run that was opened needs its credential's name still, for what it looked at.
    runIn(tx, sql`UPDATE ${RUN} SET credential = ${run.run === null ? null : run.credential} WHERE n = ${n}`);
    return accept(true);
  });
  // A run is closed under its own credential, so that goes after it.
  if (run.run === null) return;
  await carryOn(state, n);
  await revokes();
}
/** Clears away what of this member's was cut short before, by a stop. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
async function clearCutShort(state: State, ctx: CallContext): Promise<void> {
  const left = state.rows(
    sql`SELECT r.n FROM ${RUN} r LEFT JOIN ${WORK} w ON w.n = r.n WHERE r.member = ${ctx.caller} AND (w.state = 'opening' OR (r.run IS NULL AND r.credential IS NOT NULL)) ORDER BY r.n`,
  );
  for (const { n } of left) if (!state.opening.has(Number(n))) await cutShort(state, ctx, Number(n));
}

/** Has what is begun under a name begun once: whoever comes while it is waits for it, and is answered alike. */
export function once<T>(state: State, name: string, work: () => Promise<T>): Promise<T> {
  const under = state.starting.get(name) as Promise<T> | undefined;
  if (under !== undefined) return under;
  const begun = work().finally(() => state.starting.delete(name));
  state.starting.set(name, begun);
  return begun;
}

export const startRun: typeof C.startRun = act("start_run", parseStart, { rung: "reversible", neverUndone: false });
export async function started(
  state: State,
  ctx: CallContext,
  args: C.AssistantAsked & { readonly shown: string },
): Promise<Outcome<{ readonly run: RunId }, C.StartCode | "not_a_session" | C.ShownChanged, OffendingItems>> {
  if (ctx.session === null || ctx.away) return refuse("not_a_session");
  const { asked } = args;
  // The run of a request is opened as it is handed over, and goes on as its wait is answered.
  if (asked.is === "request") return refuse("asked_elsewhere");
  const shown = shownFrom(args.shown);
  const changed = (facts: NonNullable<Refused["facts"]>) => refuse("shown_changed", { facts });
  if (shown === null) return changed([{ name: "changed", code: "asked" }]);
  const is = judged(state, ctx, { ...args, asked });
  const digest = digestOf(state, args, is.bounds);
  if (shown.asked !== digest)
    return is.refused !== null ? refusedFor(is.refused) : changed([{ name: "changed", code: "asked" }]);
  return once(state, `${ctx.caller} ${shown.name}`, async () => {
    const [held] = state.rows(
      sql`SELECT r.run FROM ${RUN} r LEFT JOIN ${WORK} w ON w.n = r.n WHERE r.member = ${ctx.caller} AND r.shown = ${shown.name} AND r.run IS NOT NULL AND coalesce(w.state, 'ended') != 'opening'`,
    );
    if (held !== undefined) return accept({ run: String(held.run) as RunId });
    if (is.refused !== null) return refusedFor(is.refused);
    const absent = (await unavailable(state)) ?? tooMany(state, ctx.caller);
    if (absent !== null) return refusedFor(absent);
    const project = is.over.kind === "project" ? (is.over.item as Id<string>) : null;
    const offer = await offered(
      state,
      ctx,
      { ...is, member: ctx.caller, project, replyIn: null },
      is.bounds,
      args.agreed,
    );
    const refusal = notServed(offer.choice);
    if (refusal !== null) return unserved(refusal);
    const facts = changedSince(state, shown, digest, is, offer);
    if (facts.length > 0) return changed(facts);
    const opened = await opens(state, ctx, {
      ...is,
      agreed: args.agreed,
      replyIn: null,
      words: { asked: is.asked, given: null },
      shown: shown.name,
      request: null,
      work: null,
      remakes: args.remakes,
      then: "opened",
    });
    return opened.ok ? accept({ run: opened.value }) : (opened as typeof opened & { readonly code: C.StartCode });
  });
}
