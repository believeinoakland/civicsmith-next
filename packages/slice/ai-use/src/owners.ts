// Who owns an account, by the owner's key in the tables, and the caller's own standing. It asks `kernel/authority` of a
// project each time, so a change there holds from the next call on.
import {
  MEMBERS_EXPOSURE,
  type NotAnAdministrator,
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
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { AccountOwner } from "@civicsmith/slice-ai-accounts";
import { accept, refuse } from "./outcome.ts";
import type { UseState } from "./state.ts";

/** An owner as the tables name one. */
export type OwnerKey = "team" | `project:${string}` | `member:${string}`;

export const keyOf = (owner: AccountOwner): OwnerKey =>
  owner.kind === "team" ? "team" : owner.kind === "project" ? `project:${owner.project}` : `member:${owner.member}`;

function ownerOf(key: string): AccountOwner {
  if (key === "team") return { kind: "team" };
  if (key.startsWith("project:")) return { kind: "project", project: key.slice(8) as ProjectId };
  return { kind: "member", member: key.slice(7) as Actor };
}

/** Who paid for a step, by its row; `null` where it was a project whose name went as it was purged. */
export const payerOf = (owner: unknown): AccountOwner | null => (owner === null ? null : ownerOf(String(owner)));

export const TEAM: Extract<AccountOwner, { readonly kind: "team" }> = Object.freeze({ kind: "team" });
export const sameOwner = (a: AccountOwner, b: AccountOwner): boolean => keyOf(a) === keyOf(b);

export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether a member may have work done for them now. */
// canon:szpcqh — A member is never deleted
export const isActive = (state: UseState, member: Actor): boolean =>
  Number(state.row(sql`SELECT active FROM ${MEMBERS_EXPOSURE} WHERE member = ${member}`)?.active ?? 0) === 1;

/** The caller's place in a project they have joined, or the code of why they have none. */
// canon:4f53bk — Sight is asked before position
// canon:m8v6tg — A refusal never names a project the caller cannot see
export async function placeIn(
  state: UseState,
  ctx: CallContext,
  project: ProjectId,
): Promise<Outcome<"joined" | "owner", ProjectAbsent | NotAParticipant | NotJoined>> {
  const standing = await call(state.given.ops, ctx, projectStanding, { project });
  if (!standing.ok) {
    if (standing.code === "project_absent" || standing.code === "arguments_malformed") return refuse("project_absent");
    throw new TypeError(`ai-use: a project's standing was refused (${standing.code})`);
  }
  const { position } = standing.value;
  if (position === "joined" || position === "owner") return accept(position);
  return refuse(position === "invited" ? "not_joined" : "not_a_participant");
}

/** The code that refuses a caller with no session, or no place in the project named, or `null`. */
export async function notPlaced(
  state: UseState,
  ctx: CallContext,
  project: ProjectId | null,
): Promise<NotASession | PositionCode | null> {
  if (!isSession(ctx)) return "not_a_session";
  if (project === null) return null;
  const place = await placeIn(state, ctx, project);
  return place.ok ? null : place.code;
}

/** The code that refuses a caller who is not an administrator in their own session, or `null`. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const notAdministrator = (ctx: CallContext): NotASession | NotAnAdministrator | null =>
  !isSession(ctx) ? "not_a_session" : ctx.sight.administers ? null : "not_an_administrator";

/** Whether a project is, or must be taken to be, hidden. */
export const isHidden = (state: UseState, project: ProjectId): boolean => state.given.hidden(project)?.hidden !== false;
