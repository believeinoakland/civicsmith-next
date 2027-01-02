// For whom an answer counts, and what of one project is told in another. This file alone asks the record and the project's
// stances for it: every read, list, refusal, history, feed and statement asks here. Whether a norm is kept from a project is
// asked in `kept.ts`.
import { textsHeld } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { openToAll, type ProjectGate, tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import { onceIn } from "./once.ts";
import { idOf, type State } from "./state.ts";

/** Whether a document held is limited to projects of which this is none, whether or not it is in use now. */
export const isElsewhere = ({ given: { record, stances } }: State, project: string, document: string): boolean =>
  !openToAll(stances, idOf(document)) && wholeRestriction(record, idOf(document))?.includes(idOf(project)) !== true;
/** Whether a document is held and in use, and every member may see it, or it is limited to projects of which this is one. */
const isOf = (state: State, within: CallContext | null, project: string, document: string): boolean =>
  onceIn(
    state,
    within,
    `held counts ${project} ${document}`,
    () => isInUse(state, document) && !isElsewhere(state, project, document),
  );
/** Whether a document is held and in use, and none of its text is held back. */
function isInUse({ given: { record, text, whole } }: State, document: string): boolean {
  const id = idOf(document);
  return heldAndVisible(record, whole(), id).ok && textsHeld(text, whole(), [id])[0] !== "held";
}
/** Whether a document counts in a project: it is of it, as above, and may go where the outcome is to be told, where that
 *  is asked. What another project's limit is, or that there is one, is told to nobody. */
export const countsHere = (state: State, within: CallContext | null, project: string, document: string): boolean =>
  allCount(state, within, project, [document]);
/** Whether all of some documents are of a project, whatever may go: for what chooses by which of them a thing counts. */
export const areOf = (
  state: State,
  within: CallContext | null,
  project: string,
  documents: readonly string[],
): boolean => documents.every((document) => isOf(state, within, project, document));
/** Whether a document is gone for good, by an expunging or a purge, and not only held out of use or limited since. */
export const isGone = (state: State, document: string): boolean =>
  !heldAndVisible(state.given.record, state.given.whole(), idOf(document)).ok;
/** Whether a thing counts that rests on several documents, or on none: every one of them must. Which may go is asked last,
 *  and only of a thing whose documents are all of the project: whoever is asked learns which stand in the way, and of one
 *  that is kept from a member, or of what rests on it, nothing may tell. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
export const allCount = (
  state: State,
  within: CallContext | null,
  project: string,
  documents: readonly string[],
): boolean =>
  areOf(state, within, project, documents) && documents.every((document) => state.mayGo?.(idOf(document)) !== false);
/** The sight of a project itself, which is no caller's: what is limited to nobody, or to this project. It stays the
 *  scheduler's call, since of a text kept inside the team only that call and a member's own are told of the portions, the
 *  overrides and what says that it was known to be in force. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const ownSight = ({ given }: State, project: string): CallContext =>
  ({
    ...given.whole(),
    sight: { projects: [project as Id<string>], skeleton: [], administers: false },
  }) as unknown as CallContext;

/** Whether whoever sees a project may be told of each of these, a document or a norm: it is open to every member, or
 *  limited to that project alone. A member who has joined one of the projects that a thing is limited to sees it; but the
 *  assistant sees none that is limited to its own project and to another whose material is kept from AI, which may come to
 *  be so at any time (`keptAway` of `kernel/ops`). */
// canon:m3nb22 — A count is a disclosure
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export const tellsProject = (state: State, project: string, things: Iterable<string>): boolean =>
  [...new Set(things)].every((thing) => {
    const { record, stances } = state.given;
    const limitedTo = wholeRestriction(record, idOf(thing));
    return openToAll(stances, idOf(thing)) || (limitedTo?.length === 1 && limitedTo[0] === project);
  });

/** Who asks: the call, and how the project's gate lets it read. */
export type Eyes = { readonly ctx: CallContext; readonly gate: ProjectGate };
/** Whether a call may be told of each of these documents, one that is gone as it went. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export function toldOf(state: State, { ctx, gate }: Eyes, documents: Iterable<string>): ReadonlySet<string> {
  const asked = [...new Set(documents)];
  const seen = thingsSeen(state.given.stances, ctx, asked.map(idOf));
  const isTold = (document: string, n: number): boolean =>
    (seen[n] === "seen" || seen[n] === "gone") &&
    !(gate.reads === "opened" && tellsOfSource(state.given.stances, gate.project, document, []));
  return new Set(asked.filter(isTold));
}
/** Whether a call sees a thing that is held. */
export const isSeen = (state: State, ctx: CallContext, thing: string): boolean =>
  thingsSeen(state.given.stances, ctx, [idOf(thing)])[0] === "seen";
/** Whether a thing that rests on several documents, or on none, would count if all that a call sees did: what the call
 *  alone is told of the papers that a project's outcomes leave aside (`told-otherwise.ts`). */
export const allSeen = (state: State, ctx: CallContext, documents: readonly string[]): boolean =>
  documents.every((document) => isInUse(state, document) && isSeen(state, ctx, document));
/** Whether a call that a published case let in may be given a member's words. */
export const tellsWords = (state: State, { gate }: Eyes, act: string): boolean =>
  gate.reads === "opened" && tellsOfSource(state.given.stances, gate.project as Id<string>, act, []);
