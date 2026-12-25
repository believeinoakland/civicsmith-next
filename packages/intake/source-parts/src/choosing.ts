// A copy's parts asked for, and each member's own choice of a lock.
import { compareInstants } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { seesSomething } from "./owners.ts";
import type { RunOf } from "./runs.ts";
import { State } from "./state.ts";
import { askedFor, askedNow, type Copy, chosen, copiesTaken, copyHeld } from "./states.ts";
import { CHOICE } from "./tables.ts";
import { accept, defect, refuse } from "./values.ts";

export const askForParts: typeof C.askForParts = (handle, copy, until) => {
  const state = State.of(handle);
  if (copyHeld(state, copy) !== null) return;
  const at = state.instant();
  if (compareInstants(until, at) <= 0) throw defect("the instant by which passphrases are chosen has passed");
  state.write((tx) => askedFor(tx, copy, until, askedNow(state, at)));
};

export const armParts: typeof C.armParts = async (handle) => {
  await arm(State.of(handle).given.scheduler);
};

/** Whether passphrases for it are still chosen. */
export const isChosenFor = (state: State, { state: stands, until }: Copy): boolean =>
  stands === "asked" && compareInstants(until, state.instant()) > 0;

const choiceOf = (state: State, ctx: CallContext, { copy, until }: Copy): C.ChoiceAsked => {
  const row = state.row(sql`SELECT at FROM ${CHOICE} WHERE copy = ${copy} AND member = ${ctx.caller}`);
  return { copy, until, chosen: row === null ? null : String(row.at) } as C.ChoiceAsked;
};

/** The copies whose parts are asked for and not made yet, with what the caller chose. */
export const choicesAsked = (state: State, ctx: CallContext): readonly C.ChoiceAsked[] =>
  copiesTaken(state)
    .filter(({ state: stands }) => stands === "asked")
    .map((copy) => choiceOf(state, ctx, copy));

export const partsAskedRun: RunOf<typeof C.partsAsked> = async (state, ctx) => {
  if (!state.isSession(ctx)) return refuse("not_a_session");
  // Looked for whether or not a copy is taken, so that whoever sees nothing of a source isn't told of one by the time it
  // takes either.
  // canon:m3nb22 — A count is a disclosure
  return accept(seesSomething(state, ctx) ? choicesAsked(state, ctx) : []);
};

export const lockMyPartRun: RunOf<typeof C.lockMyPart> = async (state, ctx, { copy, lock }) => {
  if (!state.isSession(ctx)) return refuse("not_a_session");
  const kept = state.attempt(ctx, (tx) => {
    const sees = seesSomething(state, ctx);
    const held = copyHeld(state, copy);
    if (held === null || held.state === "done" || !sees) return refuse("copy_not_asked");
    if (!isChosenFor(state, held)) return refuse("choosing_ended");
    const read = state.given.locks.lockOf(lock);
    if (read === null) return refuse("part_lock_malformed");
    chosen(tx, copy, ctx.caller, read, state.instant());
    return accept(held);
  });
  if (!kept.ok) return kept;
  await arm(state.given.scheduler);
  return accept(choiceOf(state, ctx, kept.value));
};
