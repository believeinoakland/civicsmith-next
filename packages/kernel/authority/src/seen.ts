// What a member sees of a project and where they stand in it: the one reading every project op asks first.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { MemberStanding } from "@civicsmith/kernel-members";
import type { CallContext, StandingCheck, WouldRefuse } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type {
  CapabilityMissing,
  NotAnOwner,
  NotAParticipant,
  NotASession,
  NotJoined,
  Position,
  ProjectAbsent,
  ProjectId,
  ProjectName,
  ProjectSight,
} from "../contract.ts";
import type { Authority, Session } from "./authority.ts";
import { accept, refuse } from "./outcome.ts";
import { PARTICIPANTS, PROJECTS } from "./tables.ts";

export type ProjectRow = {
  readonly project: ProjectId;
  readonly name: ProjectName;
  readonly sight: ProjectSight;
  readonly active: boolean;
};

export type ParticipantRow = { readonly member: Actor; readonly joined: boolean; readonly owner: boolean };

export const projectOf = (row: Row): ProjectRow => ({
  project: row.project as ProjectId,
  name: row.name as ProjectName,
  sight: row.sight === "discoverable" ? "discoverable" : "hidden",
  active: Number(row.active) === 1,
});

export const participantOf = (row: Row): ParticipantRow => ({
  member: row.member as Actor,
  joined: row.state === "joined",
  owner: Number(row.owner) === 1,
});

export function projectRow(auth: Authority, project: string): ProjectRow | null {
  const row = auth.one(sql`SELECT project, name, sight, active FROM ${PROJECTS} WHERE project = ${project}`);
  return row === null ? null : projectOf(row);
}

export function participantRow(auth: Authority, project: string, member: string): ParticipantRow | null {
  const row = auth.one(
    sql`SELECT member, state, owner FROM ${PARTICIPANTS} WHERE project = ${project} AND member = ${member}`,
  );
  return row === null ? null : participantOf(row);
}

/** A project's participants, in order of handle. */
export function participantsOf(auth: Authority, project: string): readonly ParticipantRow[] {
  return auth
    .rows(sql`SELECT member, state, owner FROM ${PARTICIPANTS} WHERE project = ${project} ORDER BY member`)
    .map(participantOf);
}

/** A project's owners, in order of handle. */
export const ownersOf = (auth: Authority, project: string): readonly Actor[] =>
  participantsOf(auth, project)
    .filter((participant) => participant.owner)
    .map((participant) => participant.member);

/** What a member sees of one project: the project and their position in it. */
export type Seen = { readonly project: ProjectRow; readonly position: Position };

export const positionOf = (participant: ParticipantRow | null): Position =>
  participant === null ? "uninvited" : participant.owner ? "owner" : participant.joined ? "joined" : "invited";

/** The project as the member sees it, or `null` when they cannot: a hidden project they take no part in answers as an
 *  id that names nothing, save to an administrator, who sees its existence. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
export function seenBy(auth: Authority, member: MemberStanding, project: string): Seen | null {
  const row = projectRow(auth, project);
  if (row === null) return null;
  const participant = participantRow(auth, project, member.member);
  const visible = participant !== null || row.sight === "discoverable" || member.administrator;
  return visible ? { project: row, position: positionOf(participant) } : null;
}

/** Whether the member sees the project in full: they have joined it, or it is discoverable and they keep custody. */
// canon:cpep47 — Administrators and the founder see every discoverable project in full
export const inFull = (member: MemberStanding, seen: Seen): boolean =>
  seen.position === "joined" ||
  seen.position === "owner" ||
  (seen.project.sight === "discoverable" && (member.administrator || member.founder));

/** The position an act needs: any part in the project, a joined one, or ownership. */
export type Need = "participant" | "joined" | "owner";

/** The codes judging a position may answer, by the position needed. */
export type NeedCode<N extends Need> =
  | ProjectAbsent
  | NotAParticipant
  | (N extends "participant" ? never : NotJoined)
  | (N extends "owner" ? NotAnOwner : never);

/** Asks sight before position: a project the caller cannot see is absent, and only then is the position judged. */
// canon:4f53bk — Sight is asked before position
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:f0w48t — A non-participant asking about a discoverable project is told only that
// canon:pf47py — An invited member who tries a joined member's act is told only joined members may, and to accept the invitation to proceed
export function judgePosition<N extends Need>(seen: Seen | null, need: N): NeedCode<N> | null {
  if (seen === null) return "project_absent";
  if (seen.position === "uninvited") return "not_a_participant";
  if (need === "participant") return null;
  if (seen.position === "invited") return "not_joined" as NeedCode<N>;
  if (need === "joined") return null;
  return seen.position === "owner" ? null : ("not_an_owner" as NeedCode<N>);
}

/** The caller's session and its view of the project, once the session, the capability asked and the position needed
 *  are judged. */
export type Standing = { readonly session: Session; readonly seen: Seen };

/** A check of the caller and one object, as a handler runs it first and `needs` publishes it. */
export type Judged<T, C extends string> = {
  readonly judge: (ctx: CallContext, target: string) => Outcome<T, C>;
  readonly check: StandingCheck<C>;
};

/** Makes the standing check of an op from its judgment: the first refusal it finds, or none. */
export function judged<T, C extends string>(judge: (ctx: CallContext, target: string) => Outcome<T, C>): Judged<T, C> {
  const check: StandingCheck<C> = async (ctx, target: Id<string>) => {
    const outcome = judge(ctx, target);
    return outcome.ok ? [] : [{ code: outcome.code } as WouldRefuse<C>];
  };
  return { judge, check };
}

/** The check an act on a project makes of its caller and the project before anything that turns on its arguments:
 *  a session, the capability asked, the position needed, then any further check of the project as it stands. */
export function standingOf<N extends Need, K extends "create_projects" | "contribute" | null, C extends string = never>(
  auth: Authority,
  need: N,
  capability: K,
  further: (standing: Standing) => C | null = () => null,
): Judged<Standing, NotASession | (K extends null ? never : CapabilityMissing) | NeedCode<N> | C> {
  type Code = NotASession | (K extends null ? never : CapabilityMissing) | NeedCode<N> | C;
  return judged((ctx, project): Outcome<Standing, Code> => {
    const session = auth.session(ctx);
    if (!session.ok) return session;
    if (capability !== null && !auth.holds(session.value, capability).ok) return refuse("capability_missing" as Code);
    const seen = seenBy(auth, session.value.member, project);
    const code = judgePosition(seen, need);
    if (code !== null || seen === null) return refuse((code ?? "project_absent") as Code);
    const standing = { session: session.value, seen };
    const more = further(standing);
    return more === null ? accept(standing) : refuse(more);
  });
}
