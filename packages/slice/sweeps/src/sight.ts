// What a call may see: a project, a document; and a sweep as `slice/standing-acts` answers it, where whether the call may
// see it is asked.
import type { NotASession } from "@civicsmith/kernel-authority";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { actHeld, actSeen, type StandingAct, SWEEP_ID } from "@civicsmith/slice-standing-acts";
import type { SweepsState } from "./state.ts";

/** Whether the call is a member's own signed-in session. */
export const ownSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;
export const mayAct = (ctx: CallContext): NotASession | null => (ownSession(ctx) ? null : "not_a_session");

/** Whether the call sees a project in full. */
export function seesProject(ctx: CallContext, project: string): boolean {
  const { projects } = ctx.sight;
  return projects === "all" || projects.includes(project as Id<string>);
}

export function seesDocument(state: SweepsState, ctx: CallContext, document: string): boolean {
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle";
}

const isSweep = (act: string): boolean => parseId(SWEEP_ID, act).ok;

/** A sweep, whoever may see it. */
export const heldSweep = (state: SweepsState, sweep: string): StandingAct | null =>
  isSweep(sweep) ? actHeld(state.hold, sweep) : null;

/** A sweep that the call may see, or `null`. */
export const seenSweep = (state: SweepsState, ctx: CallContext, sweep: string): StandingAct | null =>
  isSweep(sweep) ? actSeen(state.given.acts, ctx, sweep) : null;

export const inForce = ({ state }: StandingAct): boolean => state === "in_force";

/** An act's fields, as its kind has them. */
export const fieldsOf = <T>({ fields }: StandingAct): T => fields as unknown as T;
