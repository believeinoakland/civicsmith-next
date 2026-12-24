// The watches that stand for the sake of a project's investigation, made to fit what its condition names.
import type { Id } from "@civicsmith/kernel-grammar";
import { type InvestigationSource, watchInvestigation } from "@civicsmith/slice-operations";
import { isDocument } from "./ids.ts";
import { isFlow, type Measure } from "./measure.ts";
import { type Judged, must } from "./outcome.ts";
import type { Reading } from "./sight.ts";

/** The documents a condition reads: those placed in its instances, and those the evidence it asks for rests on. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export function sourcesOf({ eyes }: Reading, { needs }: Measure): readonly Id<string>[] {
  const named = needs.flatMap((one) => (isFlow(one) ? one.instances.flatMap(({ placed }) => placed) : one.documents));
  return [...new Set(named)].filter((id) => isDocument(id) && eyes.thing(id)).sort();
}

/** Has the project's watches fit the documents named. It is made before the act that says so is written, and changes
 *  nothing when made again after a stop between the two. */
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
// canon:rmtktn — The consequences of a change are written before the record of the change
export function fitWatches(
  { state, ctx, project }: Reading,
  documents: readonly Id<string>[],
): readonly InvestigationSource[] {
  return must(
    watchInvestigation(state.given.operating, null, ctx, project, documents) as Judged<
      readonly InvestigationSource[],
      string
    >,
    "the watching of an investigation",
  );
}
