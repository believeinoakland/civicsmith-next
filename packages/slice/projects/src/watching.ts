// The watching of a project's work: whether it is watched, and the project's watches made to fit what its condition
// names, or ended. The watches are `slice/operations`'; the note that the work is watched stands here. A stop between
// the two leaves the note as it was, and the same act repeated goes on: the watches are stood up before it is noted, and
// stopped before the note is taken off.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { type InvestigationSource, watchInvestigation } from "@civicsmith/slice-operations";
import { actsOn, heldAt, lastOn, writeAct } from "./documents.ts";
import { isOpen } from "./life.ts";
import { needsHeld } from "./objective.ts";
import { sourcesNamed } from "./sources.ts";
import type { State } from "./state.ts";
import { accept, refuse, type Text } from "./values.ts";

/** Since when and by whom the work is watched, and what became of each source at the last act that fitted the watches,
 *  as that act's member was told; or `null` while it isn't watched. */
export function watchHeld(
  state: State,
  project: Id<string>,
): { readonly by: Actor; readonly at: Instant; readonly sources: readonly InvestigationSource[] } | null {
  const acts = actsOn(state, project, "watch");
  const last = acts.at(-1);
  if (last === undefined || last.word !== "on") return null;
  const begun = acts[acts.findLastIndex(({ word }) => word === "off") + 1] ?? last;
  return { by: begun.by, at: begun.at, sources: heldAt<"watched">(state, project, last).body.sources };
}
const isWatched = (state: State, project: Id<string>): boolean => lastOn(state, project, "watch")?.word === "on";

/** Notes that the work is watched, or no longer, where that is so already or the last act there is still the one given.
 */
export const noteWatch = (
  state: State,
  ctx: CallContext,
  project: Id<string>,
  watched: { readonly on: boolean; readonly why: Text | null; readonly sources: readonly InvestigationSource[] },
  after: string | null,
): boolean =>
  state.transact(ctx, project, (tx) => {
    if ((lastOn(state, project, "watch")?.act ?? null) !== after) return refuse("moved");
    writeAct<"watched">(state, tx, ctx, project, { did: "watched", ...watched });
    return accept(true);
  }).ok;

/** What became of each source, or `null` where the member may no longer act for the project: what the note says then
 *  stands, and another member's act goes on. */
function fitted(state: State, ctx: CallContext, project: Id<string>, documents: readonly Id<string>[]) {
  const answer = watchInvestigation(state.given.operating, null, ctx, project, documents);
  return answer.ok ? answer.value : null;
}

/** Ends the project's watches that stand for its work's sake, and the watching of it. It is a member's own act that
 *  ends them, whose reason is kept with that act. */
export function endWatching(state: State, ctx: CallContext, project: Id<string>, why: Text | null = null): void {
  for (let last = lastOn(state, project, "watch"); last?.word === "on"; last = lastOn(state, project, "watch")) {
    if (fitted(state, ctx, project, []) === null) return;
    noteWatch(state, ctx, project, { on: false, why, sources: [] }, last.act);
  }
}

/** Makes the watches fit the condition as it stands, while the work is watched, and returns what became of each source
 *  the member may see; `null` where it isn't watched, or is no longer. The condition and the life are read again after
 *  the note, since whoever wrote either meanwhile may have fitted the watches to what stood then. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export async function fitWatches(
  state: State,
  ctx: CallContext,
  project: Id<string>,
): Promise<readonly InvestigationSource[] | null> {
  while (isWatched(state, project)) {
    const last = lastOn(state, project, "watch");
    const condition = lastOn(state, project, "condition")?.act;
    if (needsHeld(state, project).length === 0 || !isOpen(state, project)) {
      endWatching(state, ctx, project);
      return null;
    }
    const sources = fitted(state, ctx, project, await sourcesNamed(state, ctx, project));
    if (sources === null) return null;
    const noted = noteWatch(state, ctx, project, { on: true, why: null, sources }, last?.act ?? null);
    if (noted && lastOn(state, project, "condition")?.act === condition && isOpen(state, project))
      return sources.filter((source) => !("why" in source && source.why === "document_unknown"));
  }
  return null;
}
