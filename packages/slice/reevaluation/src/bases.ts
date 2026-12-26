// The accounts of a question that a finding is read from: its live basis and every accepted version, whole.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { QuestionUnknown } from "@civicsmith/slice-inquiry";
import { type BasisHeld, basesHeld } from "@civicsmith/slice-question-reading";
import type { LegHeld } from "./found.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

const PAGE = 200;
export function basesOf(
  state: State,
  ctx: CallContext,
  question: string,
): Outcome<readonly BasisHeld[], QuestionUnknown> {
  const all: BasisHeld[] = [];
  let after: string | null = null;
  do {
    const page = basesHeld(state.given.reading, ctx, question as Id<string>, after, PAGE);
    if (!page.ok) return refuse("question_unknown");
    all.push(...page.value.items);
    after = page.value.next;
  } while (after !== null);
  return accept(all);
}
export const legsOf = (bases: readonly BasisHeld[]): readonly LegHeld[] =>
  bases.flatMap(({ version, legs }) =>
    legs.map(({ leg, target, role, seen }) => ({ leg, version, role, target, seen })),
  );
