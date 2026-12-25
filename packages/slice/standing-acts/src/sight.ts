// An act as it is held, and what a call may see: a project, a document, and an act by both, the document its looks are
// judged against included. An act whose kind no package supplies, or that was expunged whole, is held by nobody.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { heldAndVisible, type VersionKey } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { ActId, ActKind, ActKindSpec, ActState, Behind, StandingAct, TakenUp } from "../contract.ts";
import { kindOf } from "./ids.ts";
import { type ActsState, asked } from "./state.ts";
import { ACT } from "./tables.ts";
import { at, json, jsonOrNull, numberOrNull, textOrNull, written } from "./values.ts";

/** Whether the call is a member's own signed-in session. */
export const ownSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call sees a project in full. */
export function seesProject(ctx: CallContext, project: string): boolean {
  const { projects } = ctx.sight;
  return projects === "all" || projects.includes(project as Id<string>);
}

/** Whether the call sees a project that is held. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seesHeldProject = (state: ActsState, ctx: CallContext, project: string): boolean =>
  seesProject(ctx, project) &&
  (ctx.sight.projects !== "all" || asked(() => state.given.owners(project as Id<string>)) !== null);

/** The projects the call sees, as a statement takes them: every one where `all` is 1. */
export const projectsSeen = (ctx: CallContext): { readonly all: 0 | 1; readonly list: string } =>
  ctx.sight.projects === "all" ? { all: 1, list: "[]" } : { all: 0, list: written(ctx.sight.projects) };

export function seesDocument(state: ActsState, ctx: CallContext, document: string): boolean {
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle";
}

// ---- an act as it is held ----

/** How an act was stopped, as its row keeps it. */
export type TakenOut = {
  readonly by: Actor | null;
  readonly at: Instant;
  readonly reason: string | null;
  readonly code: ForeignCode | null;
};

/** An act: its row, what its kind supplies, and how it is told. */
export type Held = { readonly row: Row; readonly spec: ActKindSpec; readonly act: StandingAct };

/** Whether an act stands, or a sweep is in force. */
export const stands = (row: Row): boolean => row.state === "standing" || row.state === "in_force";

export function behindOf(state: ActsState, row: Row): Behind {
  const member = String(row.behind) as Actor;
  return { member, since: String(row.behind_at) as Instant, active: asked(() => state.given.activeMember(member)) };
}

/** What an act is called: its title, or for a kind without one, as a watch, its first address. */
function calledOf({ words, addresses }: ActKindSpec, fields: StandingAct["fields"]): string {
  if (words.includes("title")) return String((fields as { readonly title?: unknown }).title ?? "");
  return addresses(fields)[0] ?? "";
}

/** An act's row with how it is told. What its kind throws goes on to the caller. */
export function actOf(state: ActsState, row: Row): Held | null {
  const spec = state.kinds.get(String(row.kind) as ActKind);
  if (spec === undefined || row.state === "expunged") return null;
  const act = String(row.act) as ActId;
  const fields = json<StandingAct["fields"]>(row.fields);
  const turned = numberOrNull(row.turned_ms);
  const told: StandingAct = {
    act,
    kind: spec.kind,
    state: String(row.state) as ActState,
    version: String(row.version) as VersionKey,
    fields,
    project: textOrNull<Id<string>>(row.project),
    called: calledOf(spec, fields),
    over: spec.over(act),
    behind: behindOf(state, row),
    from: jsonOrNull<TakenUp>(row.began),
    set: row.set_by === null ? null : { by: String(row.set_by) as Actor, at: String(row.set_at) as Instant },
    stopped: jsonOrNull<TakenOut>(row.taken_out),
    turned: turned === null ? null : at(turned),
    standing: Number(row.standing),
  };
  return { row, spec, act: told };
}

/** An act's row, whoever may see it, one expunged whole included. */
export const actRow = (state: ActsState, act: string): Row | null =>
  kindOf(act) === null ? null : state.row(sql`SELECT * FROM ${ACT} WHERE act = ${act}`);

/** An act held, whoever may see it. What its kind throws goes on, for work that must not take it for one not held. */
export function heldAct(state: ActsState, act: string): Held | null {
  const row = actRow(state, act);
  return row === null ? null : actOf(state, row);
}

/** An act as a reading takes it: one of which its kind can't say what it is judged against is not held. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const readable = (state: ActsState, row: Row): Held | null => asked(() => actOf(state, row));

/** Whether the call may see an act: its project, and the document its looks are judged against. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export const seesAct = (state: ActsState, ctx: CallContext, { act: { project, over } }: Held): boolean =>
  (project === null || seesProject(ctx, project)) && (over === null || seesDocument(state, ctx, over));

/** An act the call may see, or `null`. */
export function seenAct(state: ActsState, ctx: CallContext, act: string): Held | null {
  const row = actRow(state, act);
  const held = row === null ? null : readable(state, row);
  return held !== null && seesAct(state, ctx, held) ? held : null;
}

/** The acts of the kinds supplied, in the order made, as a reading takes them; `behind` one member, or any. */
export const actsHeld = (state: ActsState, behind: string | null = null): readonly Held[] =>
  state
    .rows(
      sql`SELECT * FROM ${ACT} WHERE kind IN (SELECT value FROM json_each(${state.supplied()})) AND state <> 'expunged' AND (${behind} IS NULL OR behind = ${behind}) ORDER BY seq`,
    )
    .flatMap((row) => readable(state, row) ?? []);
