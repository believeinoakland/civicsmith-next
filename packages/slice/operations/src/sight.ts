// What a call may see: a project, a document, and an act by both, the document its looks are judged against included.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type ActKind, kindOf } from "./ids.ts";
import { asked, type OperationsState } from "./state.ts";
import { ACT } from "./tables.ts";
import { textOrNull, written } from "./values.ts";

/** Whether the call is a member's own signed-in session. */
export const ownSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call sees a project in full. */
export function seesProject(ctx: CallContext, project: string): boolean {
  const { projects } = ctx.sight;
  return projects === "all" || projects.includes(project as Id<string>);
}

/** Whether the call sees a project that is held. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seesHeldProject = (state: OperationsState, ctx: CallContext, project: string): boolean =>
  seesProject(ctx, project) &&
  (ctx.sight.projects !== "all" || asked(() => state.given.owners(project as Id<string>)) !== null);

/** The projects the call sees, as a statement takes them: every one where `all` is 1. */
export const projectsSeen = (ctx: CallContext): { readonly all: 0 | 1; readonly list: string } =>
  ctx.sight.projects === "all" ? { all: 1, list: "[]" } : { all: 0, list: written(ctx.sight.projects) };

export function seesDocument(state: OperationsState, ctx: CallContext, document: string): boolean {
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle";
}

/** Whether the call may see an act: its project, and the document its looks are judged against. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const seesAct = (state: OperationsState, ctx: CallContext, act: Row): boolean =>
  (act.project === null || seesProject(ctx, String(act.project))) &&
  (act.against === null || seesDocument(state, ctx, String(act.against)));

/** An act's row, whoever may see it. */
export const actRow = (state: OperationsState, act: string): Row | null =>
  kindOf(act) === null ? null : state.row(sql`SELECT * FROM ${ACT} WHERE act = ${act}`);

/** An act of one of the kinds given that the call may see, or `null`. */
export function seenAct(
  state: OperationsState,
  ctx: CallContext,
  act: string,
  ...kinds: readonly ActKind[]
): Row | null {
  const row = actRow(state, act);
  if (row === null || (kinds.length > 0 && !kinds.includes(String(row.kind) as ActKind))) return null;
  return seesAct(state, ctx, row) ? row : null;
}

/** Whether a document is limited to projects of which the one given is none. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function isLimitedFrom(state: OperationsState, document: string, project: string | null): boolean {
  const limits = wholeRestriction(state.given.record, document as Id<string>);
  return limits !== null && (project === null || !limits.includes(project as Id<string>));
}

/** A document's id where the call may see it, else `null`. */
export const seenDocument = (state: OperationsState, ctx: CallContext, document: unknown): string | null => {
  const id = textOrNull(document);
  return id !== null && seesDocument(state, ctx, id) ? id : null;
};
