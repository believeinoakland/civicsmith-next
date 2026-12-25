// Who owns an account and may set it: the owner's key in the tables, the caller's own standing, and who the owners are
// now. It asks `kernel/authority` of a project each time, so a change there holds from the next call on.
import {
  MEMBERS_EXPOSURE,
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
import { type ForTeam, runOf } from "@civicsmith/kernel-credentials";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { OwnerGiven } from "@civicsmith/slice-ai-catalog";
import type { AccountOwner } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import type { AiState } from "./state.ts";

/** An owner as the tables name one. */
export type OwnerKey = "team" | `project:${string}` | `member:${string}`;

export const keyOf = (owner: AccountOwner): OwnerKey =>
  owner.kind === "team" ? "team" : owner.kind === "project" ? `project:${owner.project}` : `member:${owner.member}`;

export function ownerOf(key: string): AccountOwner {
  if (key === "team") return { kind: "team" };
  if (key.startsWith("project:")) return { kind: "project", project: key.slice(8) as ProjectId };
  return { kind: "member", member: key.slice(7) as Actor };
}

export const TEAM: Extract<AccountOwner, { readonly kind: "team" }> = Object.freeze({ kind: "team" });
export const sameOwner = (a: AccountOwner, b: AccountOwner): boolean => keyOf(a) === keyOf(b);

export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether a call is by a session whose member is active still: they may be deactivated while an act of theirs waits,
 *  and what it then connected would count as connected since they left. */
// canon:szpcqh — A member is never deleted
export const isActiveSession = (state: AiState, ctx: CallContext): boolean =>
  isSession(ctx) && memberOf(state, ctx.caller).active;

/** Whether a member may own an account now, and when their latest deactivation was. */
// canon:szpcqh — A member is never deleted
export function memberOf(state: AiState, member: Actor): { readonly active: boolean; readonly left: string | null } {
  const row = state.row(sql`SELECT active, deactivated_at FROM ${MEMBERS_EXPOSURE} WHERE member = ${member}`);
  return {
    active: row !== null && Number(row.active) === 1,
    left: row === null || row.deactivated_at === null ? null : String(row.deactivated_at),
  };
}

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
    throw new TypeError(`ai-accounts: a project's standing was refused (${standing.code})`);
  }
  const { position } = standing.value;
  if (position === "joined" || position === "owner") return accept(position);
  return refuse(position === "invited" ? "not_joined" : "not_a_participant");
}

/** Whether a member whom the call is not by has joined a project, and the code where they have not. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
export function placeOf(
  state: AiState,
  project: ProjectId,
  member: Actor,
): Outcome<true, ProjectAbsent | NotAParticipant> {
  if (state.given.joined(project, member) === true) return accept(true);
  return refuse(state.given.hidden(project)?.hidden === false ? "not_a_participant" : "project_absent");
}

/** The member a call acts for, by a session of theirs or by an open run of an AI credential of theirs; `null` where it
 *  acts for none. The scheduler's calls act for none either. */
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
export async function actsFor(state: AiState, ctx: CallContext): Promise<Actor | null> {
  if (isSession(ctx)) return ctx.caller;
  if (ctx.class !== "assistant" || ctx.run === null) return null;
  // An assistant's context names its credential, and not whose it is.
  const run = await call(state.given.ops, ctx, runOf, { run: ctx.run.id });
  if (!run.ok || run.value.closed !== null) return null;
  const { principal } = run.value;
  return principal === ("team" satisfies ForTeam) ? null : principal;
}

/** Whether the caller may set what an owner owns: the team's is an administrator's, a project's any one owner's, and a
 *  member's own theirs. */
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export async function maySet(
  state: AiState,
  ctx: CallContext,
  given: OwnerGiven,
): Promise<Outcome<AccountOwner, NotASession | NotAnAdministrator | PositionCode>> {
  if (!isActiveSession(state, ctx)) return refuse("not_a_session");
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

/** Who the owners are now; none where it cannot be read. */
export function ownersNow(state: AiState, owner: AccountOwner): readonly Actor[] {
  if (owner.kind === "member") return [owner.member];
  if (owner.kind === "team") return state.given.custody().administrators;
  return state.given.projects(owner.project)?.active ?? [];
}

/** Whether a project is, or must be taken to be, hidden. */
export const isHidden = (state: AiState, project: ProjectId): boolean => state.given.hidden(project)?.hidden !== false;

/** An owner as a member may be told of one, or `null` where it is a project hidden from them; for no member's work, any
 *  hidden one. */
// canon:m8v6tg — A refusal never names a project the caller cannot see
export const namedTo = (state: AiState, member: Actor | null, owner: AccountOwner): AccountOwner | null =>
  owner.kind !== "project" ||
  !isHidden(state, owner.project) ||
  (member !== null && state.given.joined(owner.project, member) === true)
    ? owner
    : null;
