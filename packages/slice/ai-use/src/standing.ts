// Where a member stands with the work a step is for: their place in its project, whom a call acts for, and what they may
// be told of an owner.
import type { NotAParticipant, ProjectAbsent, ProjectId } from "@civicsmith/kernel-authority";
import { type ForTeam, runOf } from "@civicsmith/kernel-credentials";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type { AccountOwner } from "@civicsmith/slice-ai-accounts";
import { accept, refuse } from "./outcome.ts";
import { isHidden, isSession } from "./owners.ts";
import type { UseState } from "./state.ts";

/** Whether a member whom the call is not by has joined a project, and the code where they have not. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
export function placeOf(
  state: UseState,
  project: ProjectId,
  member: Actor,
): Outcome<true, ProjectAbsent | NotAParticipant> {
  if (state.given.joined(project, member) === true) return accept(true);
  return refuse(state.given.hidden(project)?.hidden === false ? "not_a_participant" : "project_absent");
}

/** The member a call acts for, by a session of theirs or by an open run of an AI credential of theirs; `null` where it
 *  acts for none. The scheduler's calls act for none either. */
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
export async function actsFor(state: UseState, ctx: CallContext): Promise<Actor | null> {
  if (isSession(ctx)) return ctx.caller;
  if (ctx.class !== "assistant" || ctx.run === null) return null;
  // An assistant's context names its credential, and not whose it is.
  const run = await call(state.given.ops, ctx, runOf, { run: ctx.run.id });
  if (!run.ok || run.value.closed !== null) return null;
  const { principal } = run.value;
  return principal === ("team" satisfies ForTeam) ? null : principal;
}

/** Whether a member may see a project; for `null`, no one member, whether it is hidden from nobody. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
export const maySee = (state: UseState, member: Actor | null, project: ProjectId): boolean =>
  !isHidden(state, project) || (member !== null && state.given.joined(project, member) === true);

/** An owner as a member may be told of one, or `null` where it is a project hidden from them; for no member's work, any
 *  hidden one. */
export const namedTo = (state: UseState, member: Actor | null, owner: AccountOwner): AccountOwner | null =>
  owner.kind !== "project" || maySee(state, member, owner.project) ? owner : null;
