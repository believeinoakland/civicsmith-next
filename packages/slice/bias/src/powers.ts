// Who may write a set's words and who may decide what is adopted, and the reason each such act carries.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { NotAnAdministrator, ReasonMissing, ReasonOver } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { characters, shows } from "./shapes.ts";
import { type BiasState, type PositionRefused, positionRefused } from "./state.ts";

/** A reason as kept, or why it is refused. */
export function reasonOf(value: string | null, most: number): Outcome<string, ReasonMissing | ReasonOver> {
  const reason = value === null ? "" : value.trim();
  if (!shows(reason)) return refuse("reason_missing");
  return characters(reason) > most ? refuse("reason_over") : accept(reason);
}

/** Why the caller may not write the words of a set for a project or the team: joined, and holding contribute. */
// canon:wvx380 — Revising a project's work needs a joined participant; adopting a bias set, an owner
export function mayWrite(
  state: BiasState,
  ctx: CallContext,
  project: string | null,
): PositionRefused | "capability_missing" | null {
  const position = project === null ? null : positionRefused(state, ctx, project, "joined");
  if (position !== null) return position;
  return state.contribute(ctx) ? null : "capability_missing";
}

/** Why the caller may not decide what is adopted at a level: an administrator for the team, an owner for a project. */
// canon:bczhmt — Whoever may adopt a set for the team or a project changes its adopted words, retires it, or takes its adoption back, with a reason
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const mayAdopt = (
  state: BiasState,
  ctx: CallContext,
  project: string | null,
): PositionRefused | NotAnAdministrator | null =>
  project === null
    ? ctx.sight.administers
      ? null
      : "not_an_administrator"
    : positionRefused(state, ctx, project, "owner");
