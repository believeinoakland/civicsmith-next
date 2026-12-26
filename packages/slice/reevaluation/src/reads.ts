// The ops that look.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { closedShown } from "./closed.ts";
import { isTold, shown } from "./found.ts";
import { type Look, lookAt, Reading } from "./reading.ts";
import type { State } from "./state.ts";
import { accept } from "./values.ts";

/** A look as the call reads it: the one place where what it may not be told of leaves, cause by cause. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export function toldOf({ question, causes, unread }: Look): C.Reevaluation {
  const all = new Map<string, C.Unread>();
  for (const one of unread) {
    if (one.of === "edition") all.set(`${one.edition.case}/${one.edition.edition}`, { edition: one.edition });
    else if (one.leg.seen) all.set(one.leg.leg, { leg: one.leg.leg, target: one.leg.target });
  }
  return { question: question.id, causes: causes.filter(isTold).map(shown), unread: [...all.values()] };
}

export async function reevaluationOfRun(
  state: State,
  ctx: CallContext,
  args: { readonly question: string },
): Promise<
  Outcome<
    C.Reevaluation & { readonly closed: readonly C.CauseClosed[] },
    "question_unknown" | "question_divided"
  >
> {
  const look = await lookAt(new Reading(state, ctx), args.question);
  if (!look.ok) return look;
  const { question, legs } = look.value;
  return accept({ ...toldOf(look.value), closed: await closedShown(state, ctx, question.id, legs) });
}
