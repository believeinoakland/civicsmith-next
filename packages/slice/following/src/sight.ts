// What a call may see: a project, a document, and what is followed: a follow by its project, a policy's watch by its
// policy.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import { formOf } from "./ids.ts";
import { asked, type FollowingState } from "./state.ts";
import { FOLLOWED } from "./tables.ts";
import { textOrNull, written } from "./values.ts";

/** Whether the call is a member's own signed-in session. */
export const ownSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Whether the call sees a project in full. */
export function seesProject(ctx: CallContext, project: string): boolean {
  const { projects } = ctx.sight;
  return projects === "all" || projects.includes(project as Id<string>);
}

/** Whether the call sees a project that is held. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seesHeldProject = (state: FollowingState, ctx: CallContext, project: string): boolean =>
  seesProject(ctx, project) &&
  (ctx.sight.projects !== "all" || asked(() => state.given.owners(project as Id<string>)) !== null);

/** The projects the call sees, as a statement takes them: every one where `all` is 1. */
export const projectsSeen = (ctx: CallContext): { readonly all: 0 | 1; readonly list: string } =>
  ctx.sight.projects === "all" ? { all: 1, list: "[]" } : { all: 0, list: written(ctx.sight.projects) };

export function seesDocument(state: FollowingState, ctx: CallContext, document: string): boolean {
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle";
}

// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const seesNorm = (state: FollowingState, ctx: CallContext, norm: string): boolean =>
  normOf(state.given.norms, ctx, norm as NormId).ok;

export const isPolicy = (row: Row): boolean => row.kind === "policy";

/** Whether the call may see what a row is of. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seesFollowed = (state: FollowingState, ctx: CallContext, row: Row): boolean =>
  isPolicy(row)
    ? seesNorm(state, ctx, String(row.about))
    : row.project === null || seesProject(ctx, String(row.project));

/** The row of something followed, whoever may see it. */
export const followedRow = (state: FollowingState, followed: string): Row | null =>
  formOf(followed) === null ? null : state.row(sql`SELECT * FROM ${FOLLOWED} WHERE followed = ${followed}`);

/** The row of something followed that the call may see, or `null`; of a follow alone where `only` says so. */
export function seenFollowed(state: FollowingState, ctx: CallContext, followed: string, only?: "follow"): Row | null {
  const row = followedRow(state, followed);
  if (row === null || (only === "follow" && isPolicy(row))) return null;
  return seesFollowed(state, ctx, row) ? row : null;
}

/** The projects something is limited to, `null` for one the whole team sees. */
export const limitsOf = (state: FollowingState, id: string): readonly Id<string>[] | null =>
  wholeRestriction(state.given.record, id as Id<string>);

/** Whether something is limited to projects of which the one given is none. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function isLimitedFrom(state: FollowingState, id: string, project: string | null): boolean {
  const limits = limitsOf(state, id);
  return limits !== null && (project === null || !limits.includes(project as Id<string>));
}

/** Whether whoever sees what is followed is among those who see a document. */
export function isLimitedFromFollowed(state: FollowingState, document: string, row: Row): boolean {
  const limits = limitsOf(state, document);
  if (limits === null) return false;
  if (!isPolicy(row)) return isLimitedFrom(state, document, textOrNull(row.project));
  const policy = limitsOf(state, String(row.about));
  return policy === null || !policy.every((project) => limits.includes(project));
}

/** Whether everybody in the team sees what is followed. */
// canon:m3nb22 — A count is a disclosure
export const isTeams = (state: FollowingState, row: Row): boolean =>
  isPolicy(row) ? limitsOf(state, String(row.about)) === null : row.project === null;
