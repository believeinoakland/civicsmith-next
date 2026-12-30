// Whether a norm, as the whole rule that a body is judged by, stood for that body on a day, for whoever measures something
// against it and holds no duty by it; and what must be seen to be told so.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type InForceAnswer,
  type Norm,
  type NormId,
  normOf,
  overridesAt,
  versionInForce,
} from "@civicsmith/substrate-norms";
import type { ruleStands } from "../contract.ts";
import { answerFor, type NormSource, type Owed } from "./displaced.ts";
import { forceBehind } from "./force.ts";
import type { ObligationsState } from "./state.ts";

/** The norms declared in place of one, step after step to the last, as the call sees them. */
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
function inPlaceOf(state: ObligationsState, ctx: CallContext, norm: NormId): readonly Norm[] {
  const found: Norm[] = [];
  for (let at = normOf(state.norms, ctx, norm); at.ok && at.value.supersededBy !== null; ) {
    at = normOf(state.norms, ctx, at.value.supersededBy);
    if (at.ok) found.push(at.value);
  }
  return found;
}

/** Whether one declared in the place of another surely says nothing of that day: it corrects nothing, and starts later. */
function startsLater(state: ObligationsState, ctx: CallContext, { id, corrects }: Norm, date: string): boolean {
  const read = versionInForce(state.norms, ctx, { norm: id, date });
  if (corrects === true || !read.ok) return false;
  const { answer, reason } = read.value.answer;
  return answer === "not_in_force" && "excludedBy" in reason && reason.excludedBy === "start";
}

/** The answer is that of a duty that rests on the whole norm (`answerFor`), but that a norm declared in its place leaves
 *  it not known: what was measured is set against what the one named says, which may be the misread or the earlier one. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function ruleStandsRead(
  state: ObligationsState,
  ctx: CallContext,
  { norm, body, date }: Parameters<typeof ruleStands>[2],
): ReturnType<typeof ruleStands> {
  const told = answerFor(state, ctx, { norm, path: null }, body, date);
  if (told === null) return null;
  const later = inPlaceOf(state, ctx, norm);
  const isReplaced = later.some((one) => !startsLater(state, ctx, one, date));
  const answer: InForceAnswer =
    told.answer === "in_force" && isReplaced
      ? {
          ...told,
          answer: "undetermined",
          reason: { noVersionDecides: [norm, ...later.map(({ id }) => id)] },
          version: null,
        }
      : told;
  const over = overridesAt(state.norms, ctx, { norm, path: null, date });
  const isAlone = answer.answer === "in_force" && later.length === 0 && over.ok && over.value.length === 0;
  const on = new Set<string>();
  const take = (id: NormId, read: InForceAnswer, obligor: Owed["obligor"]): void => {
    const source: NormSource = { kind: "norm", norm: id, path: null };
    const days = { earliest: date, latest: date };
    const { documents, norms, events } = forceBehind(
      state,
      ctx,
      { source, obligor },
      { source: "norm", answer: read },
      days,
    );
    for (const one of [...documents, ...norms, ...events.map(({ event }) => event)]) on.add(one);
  };
  if (!isAlone) {
    take(norm, answer, body);
    for (const { id } of later) {
      const read = versionInForce(state.norms, ctx, { norm: id, date });
      if (read.ok) take(id, read.value.answer, null);
    }
  }
  return { answer, on: [...on].sort() as Id<string>[] };
}
