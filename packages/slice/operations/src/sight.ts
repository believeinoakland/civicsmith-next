// What a call may see: a project, a document; and an act as `slice/standing-acts` answers it, with what is kept of it
// here. Whether the call may see an act is asked there.
import type { NotASession } from "@civicsmith/kernel-authority";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  type ActKind,
  actHeld,
  actSeen,
  NAMED_REQUEST_ID,
  type StandingAct,
  SWEEP_ID,
  WATCH_ID,
} from "@civicsmith/slice-standing-acts";
import { asked, type OperationsState } from "./state.ts";
import { SOURCE } from "./tables.ts";

/** Whether the call is a member's own signed-in session. */
export const ownSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;
export const mayAct = (ctx: CallContext): NotASession | null => (ownSession(ctx) ? null : "not_a_session");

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

export const isOwner = (state: OperationsState, ctx: CallContext, project: string | null): boolean =>
  project !== null && state.given.position(ctx, project as Id<string>) === "owner";

export function seesDocument(state: OperationsState, ctx: CallContext, document: string): boolean {
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle";
}

/** Whether a document is limited to projects of which the one given is none. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function isLimitedFrom(state: OperationsState, document: string, project: string | null): boolean {
  const limits = wholeRestriction(state.given.record, document as Id<string>);
  return limits !== null && (project === null || !limits.includes(project as Id<string>));
}

// ---- an act ----

const IDS = { watch: WATCH_ID, request: NAMED_REQUEST_ID, sweep: SWEEP_ID } as const;

/** The kind of act an id is of by its form, or `null` for one of no act. */
const kindOf = (act: string): ActKind | null =>
  (Object.keys(IDS) as ActKind[]).find((kind) => parseId(IDS[kind], act).ok) ?? null;

/** An act, whoever may see it. */
export function heldAct(state: OperationsState, act: string): StandingAct | null {
  const kind = kindOf(act);
  return kind === null ? null : actHeld(state.hold(kind), act);
}

/** An act that the call may see, of one of the kinds given, or `null`. */
export function seenAct(
  state: OperationsState,
  ctx: CallContext,
  act: string,
  ...kinds: readonly ActKind[]
): StandingAct | null {
  const kind = kindOf(act);
  return kind === null || !kinds.includes(kind) ? null : actSeen(state.given.acts, ctx, act);
}

/** Whether an act stands, or a sweep is in force. */
export const stands = ({ state }: StandingAct): boolean => state === "standing" || state === "in_force";

/** A watch or a request: the act, and what it asks of its source, as its row here keeps it. */
export type Asking = { readonly act: StandingAct; readonly row: Row };

const withRow = (state: OperationsState, act: StandingAct | null): Asking | null => {
  const row = act === null ? null : state.row(sql`SELECT * FROM ${SOURCE} WHERE act = ${act.act}`);
  return act === null || row === null ? null : { act, row };
};

/** A watch or a request, whoever may see it. */
export const heldAsking = (state: OperationsState, act: string): Asking | null => withRow(state, heldAct(state, act));

/** A watch or a request that the call may see; of the one kind, where it is given. */
export const seenAsking = (
  state: OperationsState,
  ctx: CallContext,
  act: string,
  ...kinds: readonly ("watch" | "request")[]
): Asking | null => withRow(state, seenAct(state, ctx, act, ...(kinds.length === 0 ? ASKING : kinds)));
const ASKING = ["watch", "request"] as const;

/** Every watch and request the call may see, in the order made. */
export const askingsSeen = (state: OperationsState, ctx: CallContext): readonly Asking[] =>
  state.rows(sql`SELECT * FROM ${SOURCE} ORDER BY seq`).flatMap((row) => {
    const act = actSeen(state.given.acts, ctx, String(row.act));
    return act === null ? [] : [{ act, row }];
  });

/** An act's fields, as its kind has them. */
export const fieldsOf = <T>({ fields }: StandingAct): T => fields as unknown as T;
