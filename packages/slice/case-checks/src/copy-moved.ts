// Whether a movement of a finding that a review copy states may be told to all who read the copy. `questionMoveTold` of
// `moved.ts` answers the same of a prepared case, which keeps more of what it was made from and may be judged again.
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { flagOf, questionMarkable } from "@civicsmith/slice-question-reading";
import type { QuestionMoved } from "@civicsmith/slice-review-copies";
import { ownSightOfRules } from "./seen.ts";
import type { State } from "./state.ts";

const second = (instant: Instant): number => Math.floor(Date.parse(instant) / 1000);

/** What set the flag, and an act on what a question rests on or is about, are told only as the project's own sight has
 *  them: the copy shows nothing else, and what only another project may see moved nothing that it states. Any other
 *  movement is the question's own. `since` is when the copy was drawn, before which something may have come while it was
 *  being composed. A flag cleared since, of which nobody knows any more by what it was set, is told to nobody. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export function copyMoveTold(
  state: State,
  project: Id<string>,
  since: Instant,
  { question, what, at }: QuestionMoved,
): boolean {
  const { reading } = state.given;
  const own = ownSightOfRules(state, project);
  if (what === "basis" || what === "subjects") {
    const before = instantAt(Date.parse(at) - 1, "millisecond");
    return questionMarkable(reading)
      .changes(own, question, before)
      .some((act) => act.at === at);
  }
  if (what !== "flagged") return true;
  const flag = flagOf(reading, own, question);
  const [from, to] = [Math.min(second(since), second(at)), second(at)];
  return (
    flag.ok &&
    (flag.value?.events ?? []).some((event) => event.seen && second(event.at) >= from && second(event.at) <= to)
  );
}
