// What a call may do and see here beside the causes themselves; and the positions of a page.

import type { NotAParticipant, NotJoined, ProjectAbsent } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { projectsDrawing, type Question } from "@civicsmith/slice-inquiry";
import { editionsOf } from "./editions.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** Why a call may not make a member's act: ops admit the class, and the package judges the session and the capability. */
export function actRefused(state: State, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

/** Whether the call is a member's own session, to which alone a conflict is told whose other side they may not see. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export const isOwnSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call is somebody's who takes part in a project. */
export const takesPart = (state: State, ctx: CallContext, project: string): boolean => {
  const position = state.given.position(ctx, project as Id<string>);
  return position === "joined" || position === "owner";
};

/** Whether the call may read a project's thinking, by which alone it is told what the project concluded. */
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
const reads = ({ sight }: CallContext, project: string): boolean =>
  sight.projects === "all" || (sight.projects as readonly string[]).includes(project);
export function projectRefused(
  state: State,
  ctx: CallContext,
  project: string,
): ProjectAbsent | NotAParticipant | NotJoined | null {
  if (reads(ctx, project)) return state.given.owners(project as Id<string>) === null ? "project_absent" : null;
  const position = state.given.position(ctx, project as Id<string>);
  if (position === null) return "project_absent";
  return position === "invited" ? "not_joined" : "not_a_participant";
}

/** Whether a question is a finding for this call: concluded on its own, published, or concluded on by a project whose
 *  thinking the call may read. */
export function isFinding(state: State, ctx: CallContext, { id, state: stands, conclusion }: Question): boolean {
  if (stands === "divided") return false;
  if (conclusion !== null || editionsOf(state, id).length > 0) return true;
  return projectsDrawing(state.given.inquiries, id).some(
    ({ project, drawing }) => drawing.concluded !== null && reads(ctx, project),
  );
}
export const isDrawnOnBy = (state: State, question: string, project: string): boolean =>
  projectsDrawing(state.given.inquiries, question as Id<string>).some((one) => one.project === project);

// ---- positions of a page ----

/** The position after something shown: what it is ordered by, which the call was just told, with a seal, so that one this
 *  package didn't give for the same list is known. */
export function positionAfter(state: State, list: string, order: readonly (string | null)[]): string {
  const words = JSON.stringify(order);
  return `${sealOf(state, list, words)}${encodeURIComponent(words)}`;
}
export function orderIn(
  state: State,
  list: string,
  position: string,
): Outcome<readonly (string | null)[], "position_malformed"> {
  try {
    const words = decodeURIComponent(position.slice(SEAL));
    if (position.slice(0, SEAL) !== sealOf(state, list, words)) return refuse("position_malformed");
    return accept(JSON.parse(words));
  } catch {
    return refuse("position_malformed");
  }
}
const SEAL = 32;
const sealOf = (state: State, list: string, words: string): string =>
  sha256(`${state.secret()}\n${list}\n${words}`).slice(0, SEAL);
