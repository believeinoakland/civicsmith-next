// Whether something a case reaches was expunged, for a call that could have seen it. Whatever else can't be seen is told
// apart from nothing.
import { documentFacts } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { observationsChangedAfter } from "@civicsmith/slice-content";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import type { State } from "./state.ts";

const PAGE = 200;

type Remains = ReturnType<typeof documentsGone>["gone"][number]["remains"];
/** What the removal of a document no longer held says of it; `null` where nothing is told. */
function remainsOf({ given }: State, id: Id<string>): Remains {
  let after: Parameters<typeof documentsGone>[1] = null;
  for (;;) {
    const { gone, next } = documentsGone(given.withholding, after, PAGE);
    const one = gone.find(({ document }) => document === id);
    if (one !== undefined) return one.remains;
    if (gone.length === 0 || next === null) return null;
    after = next;
  }
}

/** Whether a document no longer held was one the call could have seen as it went, as the record says for good, by the
 *  one answer that a project's pages give of it too (`thingsSeen`); `false` where nobody may be told, and for an
 *  observation, whose removal tells no readers. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function goneFor(state: State, ctx: CallContext, id: Id<string>): boolean {
  if (id.startsWith("OBS") || documentFacts(state.given.capturing, [id])[0] != null) return false;
  return thingsSeen(state.given.stances, ctx, [id])[0] === "gone";
}

/** Whether a member limited a document to named projects, or had when it was removed, whoever asks; also of one removed
 *  of which that isn't told. An observation is no such material. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function isLimited(state: State, id: Id<string>): boolean {
  if (id.startsWith("OBS")) return false;
  const held = documentFacts(state.given.capturing, [id])[0];
  return (held ?? remainsOf(state, id))?.limitedTo !== null;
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
