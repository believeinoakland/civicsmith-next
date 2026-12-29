// Who is let in: the one door by which a member comes to a draft, asked at each call and again in the transaction that
// writes (rule: who may act).
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { draftHeld } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { type Here, isSession, positionIn, type State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** The draft named, for a member who has joined its project; to everyone else it is one that does not exist. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
export function doorFor(state: State, ctx: CallContext, named: C.DraftNamed) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const position = positionIn(state, ctx, named.project);
  if (position === null) return refuse("draft_unknown");
  const held = draftHeld(state.given.caseDrafts, named.project as Id<string>, named.draft);
  if (held === null) return refuse("draft_unknown");
  const { project, draft, stands } = held;
  return accept<Here>({ project, draft, here: { project, draft, stands }, held, owner: position === "owner" });
}
/** What every act on a draft asks once its caller may act: that the draft still stands open. */
const opened = (door: Here) =>
  door.here.stands.as === "published"
    ? refuse("draft_published")
    : door.held.aside
      ? refuse("draft_aside")
      : accept(door);
export function ownerOn(state: State, ctx: CallContext, named: C.DraftNamed) {
  const door = doorFor(state, ctx, named);
  if (!door.ok) return door;
  return door.value.owner ? opened(door.value) : refuse("not_an_owner");
}
export function contributorOn(state: State, ctx: CallContext, named: C.DraftNamed) {
  const door = doorFor(state, ctx, named);
  if (!door.ok) return door;
  return state.given.contribute(ctx) ? opened(door.value) : refuse("capability_missing");
}
/** What the case of a draft as it now stands is reached from. */
export const askedOf = ({ here, held }: Here): C.ReachAsked => ({
  ...here,
  findings: (held.parts.findings.words ?? []).flatMap(({ key, question, role }) =>
    typeof question === "string"
      ? [{ question: question as C.FindingReached["question"], entry: key, role, version: null }]
      : [],
  ),
  // As the draft holds it, whoever asks: two owners reach the same case.
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  chosen: (held.parts.rules.words ?? []).flatMap(({ rule }) => ("unseen" in rule ? [] : [rule])),
});
