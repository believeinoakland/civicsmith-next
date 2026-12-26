// The other reads that `slice/projects` makes by its hold, over the same readings as this package's own ops.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { type Eyes, eyesOf, Left } from "./eyes.ts";
import { Milestones } from "./milestones.ts";
import { pageOf } from "./pages.ts";
import { chosenShown } from "./selection.ts";
import { State } from "./state.ts";

/** The eyes of a call that the caller has let read the project already. */
function eyesFor(joining: C.JournalForProjects, ctx: CallContext, project: Id<string>): Eyes {
  const eyes = eyesOf(State.joining(joining), ctx, project);
  if (!eyes.ok) throw new TypeError(`project-journal: asked for a call that may not read the project (${eyes.code})`);
  return eyes.value;
}
// canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
export const selectedNow: typeof C.selectedNow = (joining, ctx, project, after, limit) => {
  const eyes = eyesFor(joining, ctx, project);
  const entries = chosenShown(eyes, new Left()).filter(({ make }) => !make().gone);
  const page = pageOf(eyes.state, project, "falling", entries, { after, limit });
  // A position that this package never gave is read as the end, there being no refusal to say it by.
  return page.ok
    ? { selected: page.value.items.map(({ selected }) => selected), next: page.value.next }
    : { selected: [], next: null };
};
export const milestonesNow: typeof C.milestonesNow = async (joining, ctx, project) => {
  const read = new Milestones(eyesFor(joining, ctx, project));
  const shown = read
    .inOrder()
    .filter(({ off }) => !off)
    .map((one) => read.shown(one).milestone);
  return { milestones: shown, withheld: shown.some(({ withheld }) => withheld) };
};
