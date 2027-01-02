// Whether a norm, as the whole rule that a body is judged by, stood for that body over a time, for whoever measures
// something against it and holds no duty by it; and what must be seen to be told so.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type BindingRead, binds } from "@civicsmith/substrate-norm-binding";
import {
  type InForceAnswer,
  type Norm,
  type NormId,
  normOf,
  overridesAt,
  relationsAt,
  versionInForce,
} from "@civicsmith/substrate-norms";
import type { ruleStands } from "../contract.ts";
import { portionsIn } from "./behind.ts";
import { answerFor, bindingBehind, type NormSource } from "./displaced.ts";
import { endingNorms } from "./ended.ts";
import { forceBehind, turnsFor, withPassed } from "./force.ts";
import { oneEach } from "./matched.ts";
import { addDays, canonical } from "./shapes.ts";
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

/** The days before the last on which it is asked whether the norm stood for the body and bound it: the first, and each
 *  after it on which either may turn, with its eve, since an adoption begun meanwhile shows on the eve of the next. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
function daysBefore(
  state: ObligationsState,
  ctx: CallContext,
  source: NormSource,
  { body, first, last }: Parameters<typeof ruleStands>[2],
): readonly string[] {
  if (first >= last) return [];
  const turns = [...turnsFor(state, ctx, source, body), ...bindingBehind(state, ctx, source.norm, body).days];
  const within = turns.filter((day) => first < day && day <= last);
  return [...new Set([first, ...within.flatMap((day) => [addDays(day, -1), day])])].filter((day) => day < last).sort();
}

/** The answer is that of a duty that rests on the whole norm (`answerFor`), but that a norm declared in its place leaves
 *  it not known: what was measured is set against what the one named says, which may be the misread or the earlier one. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
// canon:yb0qf8 — A norm not in force for the calculation's period is refused as a threshold, or stated undetermined with the reason
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:tnxf4b — The removal of cited material is never silent
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function ruleStandsRead(
  state: ObligationsState,
  ctx: CallContext,
  ask: Parameters<typeof ruleStands>[2],
): ReturnType<typeof ruleStands> {
  const { norm, body, first, last, wide = false } = ask;
  const source: NormSource = { kind: "norm", norm, path: null };
  const told = answerFor(state, ctx, source, body, last);
  if (told === null) return null;
  const later = inPlaceOf(state, ctx, norm);
  const isReplaced = later.some((one) => !startsLater(state, ctx, one, last));
  const own: InForceAnswer =
    told.answer === "in_force" && isReplaced
      ? {
          ...told,
          answer: "undetermined",
          reason: { noVersionDecides: [norm, ...later.map(({ id }) => id)] },
          version: null,
        }
      : told;

  const bindsOn = (date: string): BindingRead | null => {
    const read = binds(state.bindings, ctx, { norm, path: null, body, date });
    return read.ok ? read.value : null;
  };
  const before = daysBefore(state, ctx, source, ask);
  const bound = before.map(bindsOn);
  const stood = before.map((day) => answerFor(state, ctx, source, body, day));
  const throughout =
    bound.every((read) => read?.answer === "binds") && stood.every((one) => one?.answer === "in_force");
  // Where it bound by the same all along, what the last day's binding rests on tells it.
  const groundsOf = (read: BindingRead | null) => canonical(read?.restsOn ?? null);
  const lastly = before.length === 0 ? "" : groundsOf(bindsOn(last));
  const ofOwn = wide || bound.some((read) => groundsOf(read) !== lastly);
  const removed = oneEach([own, ...stood, ...bound].flatMap((read) => read?.removed ?? []));
  const answer = removed.length === 0 ? own : { ...own, removed };

  const versions = [...endingNorms(state, ctx, norm).values()];
  const over = overridesAt(state.norms, ctx, { norm, path: null, date: last });
  const acts = relationsAt(state.norms, ctx, norm, "temporal");
  // Something done to a part of it after the last day, too: whoever isn't told when reads a doubt.
  const isAlone =
    answer.answer === "in_force" &&
    throughout &&
    !ofOwn &&
    versions.length === 1 &&
    (over.ok ? over.value : []).length === 0 &&
    !(acts.ok ? acts.value : []).some(({ to }) => to.norm === norm && to.path !== null);
  if (isAlone) return { answer, throughout, on: [] };
  const days = { earliest: first, latest: last };
  const by = { source, obligor: body };
  const behind = withPassed(forceBehind(state, ctx, by, { source: "norm", answer }, days, true, ofOwn));
  const captures = versions.flatMap(({ basis }) => (basis !== null && "captures" in basis ? basis.captures : []));
  const on = [
    ...[...behind.documents, ...behind.norms, ...behind.events.map(({ event }) => event), ...behind.withdrawn],
    ...captures.map(({ document }) => document),
    ...portionsIn(state, ctx, behind.portions),
  ];
  return { answer, throughout, on: [...new Set(on)].sort() as Id<string>[] };
}
