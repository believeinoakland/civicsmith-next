// Setting a question aside for the team, and returning one to work.
import type { CallContext } from "@civicsmith/kernel-ops";
import { textJudged } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { drawnRefused } from "./drawings.ts";
import { actOn, judged, type State, written } from "./state.ts";
import { accept } from "./values.ts";

export async function reopenRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.reopenQuestion>) {
  return actOn(state, ctx, "reopenQuestion", args, (tx, question) => {
    const reason = textJudged(args.reason, "reason");
    if (!reason.ok) return reason;
    const said = { reason: reason.value, acknowledged: args.acknowledged };
    const reopened = written(state, tx, ctx, "reopenQuestion", question, {}, said);
    return reopened.ok ? accept(judged(reopened.value)) : reopened;
  });
}

export async function setAsideRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.setQuestionAside>) {
  return actOn(state, ctx, "setQuestionAside", args, (tx, question) => {
    const reason = textJudged(args.reason, "reason");
    if (!reason.ok) return reason;
    const drawn = drawnRefused(state, ctx, question.id);
    if (drawn !== null) return drawn;
    const said = { reason: reason.value };
    const aside = written(state, tx, ctx, "setQuestionAside", question, { state: args.to }, said);
    return aside.ok ? accept(judged(aside.value)) : aside;
  });
}
