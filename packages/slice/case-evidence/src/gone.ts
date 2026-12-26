// Whether something a case reaches was expunged, for a call that could have seen it. Whatever else can't be seen is told
// apart from nothing.
import { documentFacts } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { observationsChangedAfter } from "@civicsmith/slice-content";
import type { State } from "./state.ts";

const PAGE = 200;

/** Whether a document no longer held was one the call could have seen, as its removal says; `false` too where that isn't
 *  told, and for an observation, whose removal tells no readers. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function goneFor(state: State, ctx: CallContext, id: Id<string>): boolean {
  const { capturing, withholding } = state.given;
  if (id.startsWith("OBS") || documentFacts(capturing, [id])[0] != null) return false;
  let after: Parameters<typeof documentsGone>[1] = null;
  for (;;) {
    const { gone, next } = documentsGone(withholding, after, PAGE);
    const one = gone.find(({ document }) => document === id);
    if (one !== undefined) {
      const { remains } = one;
      if (remains === null) return false;
      const { projects } = ctx.sight;
      const { limitedTo } = remains;
      return (
        limitedTo === null ||
        projects === "all" ||
        limitedTo.some((project) => (projects as readonly string[]).includes(project))
      );
    }
    if (gone.length === 0 || next === null) return false;
    after = next;
  }
}

/** Whether an observation was expunged, asked of its owner's feed, whoever may see it. */
export function observationExpunged(state: State, id: Id<string>): boolean {
  let after: Parameters<typeof observationsChangedAfter>[1] = null;
  for (;;) {
    const { changes, next } = observationsChangedAfter(state.given.contents, after, PAGE);
    if (changes.some(({ observation, did }) => observation === id && did === "expunged")) return true;
    if (changes.length === 0 || next === null) return false;
    after = next;
  }
}
