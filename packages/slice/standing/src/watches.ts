// What this package fills for the one that links a watch to the plan that set it running.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { StandingQuestions } from "@civicsmith/slice-following";
import type { Standing } from "../contract.ts";
import { changeStanding, stopStanding } from "./acts.ts";
import { accept, refuse } from "./outcome.ts";
import { isOver, ownQuestion } from "./question.ts";
import { StandingState } from "./state.ts";

const foreign = (code: string): ForeignCode => code as ForeignCode;

/** Does an act of the member's own call, and answers that it was done. */
async function own<T>(ctx: CallContext, act: () => Promise<Outcome<T, string>>): Promise<Outcome<true, ForeignCode>> {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return refuse(foreign("not_a_session"));
  const done = await act();
  return done.ok ? accept(true) : refuse(foreign(done.code));
}

// canon:6qdt0r — Watch
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export function standingWatches(standing: Standing): StandingQuestions {
  const state = StandingState.of(standing);
  return {
    read: (ctx, question) => {
      const q = ownQuestion(state, ctx, question);
      return q === null ? null : { member: q.member, until: q.until, ended: isOver(state, q) };
    },
    keep: (ctx, question: Id<string>, until) =>
      own(ctx, () => changeStanding(state, ctx, { question, every: null, until })),
    stop: (ctx, question: Id<string>) => own(ctx, () => stopStanding(state, ctx, { question })),
  };
}
