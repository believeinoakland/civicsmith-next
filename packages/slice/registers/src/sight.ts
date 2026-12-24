// What a call may see: a project, a document, and what is kept here for a project.
import type { CapabilityMissing, NotASession, NotJoined } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import type { Row } from "@civicsmith/kernel-store";
import type { ProjectUnknown } from "@civicsmith/slice-standing-acts";
import { asked, type RegistersState } from "./state.ts";

/** Whether the call is a member's own signed-in session. */
export const ownSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

export const mayAct = (ctx: CallContext): NotASession | null => (ownSession(ctx) ? null : "not_a_session");
export const mayContribute = (state: RegistersState, ctx: CallContext): CapabilityMissing | null =>
  state.given.contribute(ctx) ? null : "capability_missing";

/** Whether the call sees a project in full. */
export function seesProject(ctx: CallContext, project: string): boolean {
  const { projects } = ctx.sight;
  return projects === "all" || projects.includes(project as Id<string>);
}

/** Whether the call sees a project that is held. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seesHeldProject = (state: RegistersState, ctx: CallContext, project: string): boolean =>
  seesProject(ctx, project) &&
  (ctx.sight.projects !== "all" || asked(() => state.given.owners(project as Id<string>)) !== null);

/** Whether the caller takes part in the project, `null` standing for none. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export function mayJoinIn(
  state: RegistersState,
  ctx: CallContext,
  project: string | null,
): ProjectUnknown | NotJoined | null {
  if (project === null) return null;
  if (!seesHeldProject(state, ctx, project)) return "project_unknown";
  const position = state.given.position(ctx, project as Id<string>);
  if (position === null) return "project_unknown";
  return position === "joined" || position === "owner" ? null : "not_joined";
}

/** Whether the caller takes part in the project of something kept here that they see. */
export const hasJoined = (state: RegistersState, ctx: CallContext, row: Row): NotJoined | null =>
  mayJoinIn(state, ctx, row.project === null ? null : String(row.project)) === null ? null : "not_joined";

/** Whether the call sees an import or an alert: whatever is of no project is the team's. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seesRow = (ctx: CallContext, row: Row): boolean =>
  row.project === null || seesProject(ctx, String(row.project));

/** Whether the call sees a document that is held, whether or not it is in use; and why it is out of use. */
export function documentSeen(
  state: RegistersState,
  ctx: CallContext,
  document: string,
): { readonly inUse: boolean; readonly heldFor: string | null } | null {
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  if (!held.ok || held.value.held !== "bundle") return null;
  return { inUse: held.value.inUse, heldFor: held.value.heldFor };
}

/** Whether a document is limited to named projects. */
export const isLimited = (state: RegistersState, document: string): boolean =>
  wholeRestriction(state.given.record, document as Id<string>) !== null;
