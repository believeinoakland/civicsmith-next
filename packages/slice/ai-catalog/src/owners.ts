// Whose settings an act or a look is about, and who may set them. It asks `kernel/authority` of a project each time, so a
// change there holds from the next call on.
import {
  type NotAnAdministrator,
  type NotAnOwner,
  type NotAParticipant,
  type NotASession,
  type NotJoined,
  type PositionCode,
  type ProjectAbsent,
  type ProjectId,
  projectStanding,
} from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { OwnerGiven, SettingsOwner } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import type { AiState } from "./state.ts";

export const TEAM: SettingsOwner = Object.freeze({ kind: "team" });

export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** The caller's place in a project they have joined, or the code of why they have none. */
// canon:4f53bk — Sight is asked before position
// canon:m8v6tg — A refusal never names a project the caller cannot see
export async function placeIn(
  state: AiState,
  ctx: CallContext,
  project: ProjectId,
): Promise<Outcome<"joined" | "owner", ProjectAbsent | NotAParticipant | NotJoined>> {
  const standing = await call(state.given.ops, ctx, projectStanding, { project });
  if (!standing.ok) {
    if (standing.code === "project_absent" || standing.code === "arguments_malformed") return refuse("project_absent");
    throw new TypeError(`ai-catalog: a project's standing was refused (${standing.code})`);
  }
  const { position } = standing.value;
  if (position === "joined" || position === "owner") return accept(position);
  return refuse(position === "invited" ? "not_joined" : "not_a_participant");
}

/** Whether the caller may set what an owner owns: the team's is an administrator's, a project's any one owner's, and a
 *  member's own theirs. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export async function maySet(
  state: AiState,
  ctx: CallContext,
  given: OwnerGiven,
): Promise<Outcome<SettingsOwner, NotASession | NotAnAdministrator | PositionCode>> {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (given.kind === "own") return accept({ kind: "member", member: ctx.caller });
  if (given.kind === "team") return ctx.sight.administers ? accept(TEAM) : refuse("not_an_administrator");
  const place = await placeIn(state, ctx, given.project);
  if (!place.ok) return place;
  return place.value === "owner"
    ? accept({ kind: "project", project: given.project })
    : refuse<NotAnOwner>("not_an_owner");
}

/** The code that refuses a caller who is not an administrator in their own session, or `null`. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const notAdministrator = (ctx: CallContext): NotASession | NotAnAdministrator | null =>
  !isSession(ctx) ? "not_a_session" : ctx.sight.administers ? null : "not_an_administrator";
