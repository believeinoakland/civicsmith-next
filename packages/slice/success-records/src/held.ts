// What the record still holds, what of that counts in a project, and what of it is kept from a call: asked apart, since
// after a purge a thing is withheld from everybody, and a paper limited to other projects from most. A case is stated by
// the first two, whoever prepares it; the third says only whether this call may be given it.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { wholeRestriction } from "@civicsmith/kernel-record";
import type { Evidence } from "@civicsmith/slice-determinations";
import { gate, openToAll, tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import { thingOf } from "./eyes.ts";
import { idOf, type State } from "./state.ts";

/** Whether a thing is held; one out of use, or that no case may carry, is. */
export const isHeld = ({ given: { stances, whole } }: State, thing: string): boolean =>
  thingsSeen(stances, whole(), [idOf(thing)])[0] === "seen";
/** Whether a document counts in a project: it is held, and open to every member or limited to projects of which this is
 *  one. What another project alone holds, hidden or not, moves nothing, and nothing says so. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const countsIn = (state: State, project: string, document: string): boolean =>
  isHeld(state, document) &&
  (openToAll(state.given.stances, idOf(document)) ||
    wholeRestriction(state.given.record, idOf(document))?.includes(idOf(project)) === true);
/** What of the evidence is held still. */
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const stillHeld = <E extends Evidence>(state: State, evidence: readonly E[]): readonly E[] =>
  evidence.filter((one) => isHeld(state, thingOf(one)));

/** Whether any of these, which are of a project, is held and kept from the call, which reads that project or doesn't.
 *  What is gone is kept from nobody, whoever could see it as it went. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function isKeptFrom(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  things: readonly (string | null)[],
): boolean {
  const { stances } = state.given;
  const read = gate(stances, ctx, project);
  if (!read.ok) return true;
  const named = things.flatMap((one) => (one === null ? [] : [idOf(one)]));
  const seen = thingsSeen(stances, ctx, named);
  const isOpened = read.value.reads === "opened";
  return named.some(
    (one, n) => (seen[n] !== "seen" && isHeld(state, one)) || (isOpened && tellsOfSource(stances, project, one, [])),
  );
}
