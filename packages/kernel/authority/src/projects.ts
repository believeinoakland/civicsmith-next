// Projects: creation and forks, the sight setting, the lifecycle, and the reads of a project's standing, participants,
// history and origin, of the caller's own projects and the directory, and the administrators' roster.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { MemberStanding } from "@civicsmith/kernel-members";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  DirectoryEntry,
  JoinRequest,
  ProjectHistoryEntry,
  ProjectId,
  ProjectName,
  ProjectOrigin,
  ProjectSight,
  ProjectStanding,
  Remark,
  RosterEntry,
} from "../contract.ts";
import * as args from "./args.ts";
import { type Authority, add, exec } from "./authority.ts";
import { additionBallot, standingBallot, standingRemoval } from "./ballots.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { isCounselMatter, markCounsel } from "./marks.ts";
import { accept, refuse } from "./outcome.ts";
import {
  inFull,
  participantOf,
  participantsOf,
  positionOf,
  projectOf,
  projectRow,
  type Seen,
  seenBy,
  standingOf,
} from "./seen.ts";
import { HISTORY, PARTICIPANTS, PROJECT_ID, PROJECTS, REQUESTS } from "./tables.ts";
import { byName, nameKey } from "./values.ts";
import { wordsIn } from "./words.ts";

/** Whether a name, compared as a member sees it, is held by a project in any state. */
// canon:d1tthf — Name uniqueness is the one thing sight yields to
// canon:vdfebq — A project's name is unique across the copy, in every state
export const nameHeld = (auth: Authority, name: string): boolean =>
  auth.one(sql`SELECT project FROM ${PROJECTS} WHERE name_key = ${nameKey(name)}`) !== null;

/** Adds an entry to a project's history of authority acts. */
export function recordHistory(
  auth: Authority,
  tx: Transaction,
  project: string,
  entry: {
    readonly kind: ProjectHistoryEntry["kind"];
    readonly member?: string;
    readonly by?: string;
    readonly deciders?: readonly string[];
    readonly reason?: string | null;
    readonly sight?: ProjectSight;
    /** Since when a member who leaves by it had been joined. */
    readonly joinedAt?: Instant | null;
  },
): void {
  add(tx, HISTORY, {
    project,
    entry: auth.entry(),
    kind: entry.kind,
    member: entry.member ?? null,
    by: entry.by ?? null,
    deciders: entry.deciders === undefined ? null : JSON.stringify(entry.deciders),
    reason: entry.reason ?? null,
    sight: entry.sight ?? null,
    joined_at: entry.joinedAt ?? null,
    at: auth.now(),
  });
}

/** Creates a project with the member its sole first owner, hidden when no setting is given, and a counsel matter when a
 *  reason for it is; a fork names its original, which `originOf` alone reads. */
// canon:fp47h3 — The creator of a project is its sole first owner
// canon:fywx56 — With no setting, a project is hidden
// canon:dcw5xt — An id carries no count and is never issued again
function create(
  auth: Authority,
  member: Actor,
  name: ProjectName,
  sight: ProjectSight | null,
  counselMatter: Remark | null,
  forkedFrom: ProjectId | null,
) {
  return auth.write(member, (tx) => {
    // The name is asked again inside the write, where the unique index also holds it.
    // canon:b7323f — Name uniqueness is enforced where the record is written
    if (nameHeld(auth, name)) return refuse("name_taken");
    const allocated = allocateId(tx, PROJECT_ID, auth.year(), null);
    if (!allocated.ok) throw new Error(`authority: no project id was allocated (${allocated.code})`);
    const project = allocated.value;
    const now = auth.now();
    exec(
      tx,
      sql`INSERT INTO ${PROJECTS} (project, name, name_key, sight, hidden_at, active, forked_from, created_by, created_at)
        VALUES (${project}, ${name}, ${nameKey(name)}, ${sight ?? "hidden"}, ${sight === "discoverable" ? null : now}, 1,
        ${forkedFrom}, ${member}, ${now})`,
    );
    exec(
      tx,
      sql`INSERT INTO ${PARTICIPANTS} (project, member, state, owner, at, joined_at)
        VALUES (${project}, ${member}, 'joined', 1, ${now}, ${now})`,
    );
    if (sight !== null) recordHistory(auth, tx, project, { kind: "sight_set", by: member, sight, reason: null });
    // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
    if (counselMatter !== null) markCounsel(auth, tx, project, true, member, counselMatter);
    return accept({ project });
  });
}

/** A project's standing as read from the call's sight alone, for a caller that is not a member's own session: such a
 *  caller holds no owner's act, and a project in its sight is one it works in, but for one that it only reads. */
function standingFromSight(auth: Authority, ctx: CallContext, project: ProjectId): ProjectStanding | null {
  const row = projectRow(auth, project);
  if (row === null) return null;
  const { projects, skeleton, administers, readsOnly = [] } = ctx.sight;
  const position =
    projects === "all" || readsOnly.includes(project)
      ? "uninvited"
      : projects.includes(project)
        ? "joined"
        : skeleton.includes(project)
          ? "invited"
          : null;
  if (position === null) return null;
  return { project, name: row.name, position, administrator: administers, sight: row.sight, active: row.active };
}

/** A project's standing as a member who sees it is told it. */
// canon:d75pvm — Administrators see a project's sight setting and cannot change it
// canon:aw74y2 — A discoverable project shows its existence and name, and accepts requests
function standingSeen(ctx: CallContext, member: MemberStanding, seen: Seen): ProjectStanding {
  const { project, position } = seen;
  const custody = member.administrator || member.founder;
  return {
    project: project.project,
    name: project.name,
    position,
    administrator: ctx.sight.administers,
    sight: position !== "uninvited" || custody ? project.sight : null,
    active: position !== "uninvited" || inFull(member, seen) ? project.active : null,
  };
}

/** The project a clone was made from, where it is in the member's sight, in full or as one invited to it; else `null`, as
 *  for a project that is no clone. */
// canon:8q1yq0 — A fork does not disclose the original
function originOf(auth: Authority, member: MemberStanding, project: ProjectId): ProjectOrigin | null {
  const from = auth.one(sql`SELECT forked_from FROM ${PROJECTS} WHERE project = ${project}`)?.forked_from ?? null;
  const original = from === null ? null : seenBy(auth, member, String(from));
  if (original === null || !(original.position === "invited" || inFull(member, original))) return null;
  return { project: original.project.project, name: original.project.name };
}

/** What a member who sees a project reads of its history: all of it, the sight setting's entries alone, or none. */
// canon:7cvd5p — The skeleton excludes the project's own content and participants
export const historyRead = (member: MemberStanding, { position }: Seen): "all" | "sight" | "none" => {
  if (position === "joined" || position === "owner") return "all";
  return position === "invited" || member.administrator || member.founder ? "sight" : "none";
};

const historyOf = (auth: Authority, project: string, sightOnly: boolean): readonly ProjectHistoryEntry[] =>
  auth
    .rows(sql`SELECT * FROM ${HISTORY} WHERE project = ${project} ORDER BY coalesce(place, write_order)`)
    .filter((row) => !sightOnly || row.kind === "sight_set")
    .map((row): ProjectHistoryEntry => {
      const at = row.at as ProjectHistoryEntry["at"];
      const reason = (row.reason ?? null) as Remark | null;
      const member = row.member as Actor;
      const words = wordsIn("history", String(row.entry), row.reason, row.place);
      switch (row.kind) {
        case "sight_set":
          return { kind: "sight_set", sight: row.sight as ProjectSight, by: row.by as Actor, at, reason, words };
        case "participant_removed":
          return { kind: "participant_removed", member, by: row.by as Actor, at, comment: reason, words };
        case "rescued":
          return { kind: "rescued", member, by: row.by as Actor, at, reason, words: words ?? "expunged" };
        case "abandoned":
        case "reopened":
          return { kind: row.kind, by: row.by as Actor, at, reason, words };
        default:
          return {
            kind: row.kind as "owner_added" | "owner_removed" | "owner_left",
            member,
            deciders: JSON.parse(String(row.deciders ?? "[]")) as Actor[],
            at,
            reason,
            words,
          };
      }
    });

/** A request as its readers see it. */
export const requestOf = (row: Record<string, unknown>): JoinRequest => ({
  member: row.member as Actor,
  comment: (row.comment ?? null) as Remark | null,
  at: row.at as JoinRequest["at"],
  state: row.state as JoinRequest["state"],
  answeredBy: (row.answered_by ?? null) as Actor | null,
  answerComment: (row.answer_comment ?? null) as Remark | null,
  words: wordsIn("request", String(row.request), row.comment, row.comment_gone),
  answerWords: wordsIn("answer", String(row.request), row.answer_comment, row.answer_gone),
});

// canon:qqr8d8 — An administrator's roster lists only projects they can see in full
function rosterOf(auth: Authority, reader: MemberStanding): readonly RosterEntry[] {
  return auth.members.rostered().map((member) => {
    const taking = auth.rows(sql`SELECT project FROM ${PARTICIPANTS} WHERE member = ${member.member} ORDER BY project`);
    const projects = taking
      .map((r) => String(r.project))
      .filter((project) => {
        const seen = seenBy(auth, reader, project);
        return seen !== null && inFull(reader, seen);
      }) as ProjectId[];
    return { ...member, projects };
  });
}

export function provideProjects(auth: Authority, pkg: PackageOps): Unprovided | null {
  const fork = standingOf(auth, "joined", "create_projects");
  const owner = standingOf(auth, "owner", null);
  return (
    // canon:67dsks — The system assigns a project's id
    provide(pkg, H.createProject, args.createArgs, (ctx, { name, sight, counselMatter = null }) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const held = auth.holds(session.value, "create_projects");
      if (!held.ok) return held;
      // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
      if (sight === "discoverable" && counselMatter !== null) return refuse("counsel_matter_hidden");
      if (nameHeld(auth, name)) return refuse("name_taken");
      return create(auth, session.value.member.member, name, sight, counselMatter, null);
    }) ??
    // canon:qywyxp — A joined participant with create-projects may fork a project
    // canon:8q1yq0 — A fork does not disclose the original
    provide(
      pkg,
      H.forkProject,
      args.forkArgs,
      (ctx, { project, name, sight, counselMatter = null }) => {
        const standing = fork.judge(ctx, project);
        if (!standing.ok) return standing;
        // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
        const carried = isCounselMatter(auth, project);
        if (sight === "discoverable" && (carried || counselMatter !== null)) return refuse("counsel_matter_hidden");
        // The forker gives the reason, as for any mark, since a mark without one would show the clone to be a fork.
        if (carried && counselMatter === null) return refuse("counsel_reason_missing");
        if (nameHeld(auth, name)) return refuse("name_taken");
        return create(auth, standing.value.session.member.member, name, sight, counselMatter, project);
      },
      fork.check,
    ) ??
    // canon:16csfn — Only an owner sets a project's sight, as a recorded act
    // canon:tzf9fq — Setting a project hidden lapses every open request
    provide(
      pkg,
      H.setProjectSight,
      args.sightArgs,
      (ctx, { project, sight, reason }) => {
        const standing = owner.judge(ctx, project);
        if (!standing.ok) return standing;
        // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
        if (sight === "discoverable" && isCounselMatter(auth, project)) return refuse("counsel_matter_hidden");
        const by = standing.value.session.member.member;
        return auth.write(by, (tx) => {
          // A project hidden already is not made hidden again: its instant stays.
          const madeHidden = sight === "hidden" && standing.value.seen.project.sight === "discoverable";
          const hiddenAt = madeHidden ? auth.now() : null;
          exec(
            tx,
            sql`UPDATE ${PROJECTS} SET sight = ${sight}, hidden_at = coalesce(${hiddenAt}, hidden_at)
              WHERE project = ${project}`,
          );
          recordHistory(auth, tx, project, { kind: "sight_set", by, sight, reason });
          if (sight === "hidden")
            exec(
              tx,
              sql`UPDATE ${REQUESTS} SET state = 'lapsed', closed_at = ${auth.now()}
                WHERE project = ${project} AND state = 'open'`,
            );
          return accept({ project, sight });
        });
      },
      owner.check,
    ) ??
    // canon:c8ww8a — Only owners deactivate and reactivate a project
    provide(
      pkg,
      H.deactivateProject,
      args.projectAndReason,
      (ctx, { project, reason }) => {
        const standing = owner.judge(ctx, project);
        if (!standing.ok) return standing;
        if (!standing.value.seen.project.active) return refuse("lifecycle_unchanged");
        const by = standing.value.session.member.member;
        return auth.write(by, (tx) => {
          exec(
            tx,
            sql`UPDATE ${PROJECTS} SET active = 0, closed_by = ${by}, closed_at = ${auth.now()}
              WHERE project = ${project}`,
          );
          recordHistory(auth, tx, project, { kind: "abandoned", by, reason });
          return accept({ project });
        });
      },
      owner.check,
    ) ??
    // canon:c8ww8a — Only owners deactivate and reactivate a project
    provide(
      pkg,
      H.reactivateProject,
      args.projectArg,
      (ctx, { project }) => {
        const standing = owner.judge(ctx, project);
        if (!standing.ok) return standing;
        if (standing.value.seen.project.active) return refuse("lifecycle_unchanged");
        const by = standing.value.session.member.member;
        return auth.write(by, (tx) => {
          exec(
            tx,
            sql`UPDATE ${PROJECTS} SET active = 1, closed_by = NULL, closed_at = NULL
              WHERE project = ${project}`,
          );
          recordHistory(auth, tx, project, { kind: "reopened", by, reason: null });
          return accept({ project });
        });
      },
      owner.check,
    ) ??
    // canon:9vkpjy — Every act on a project checks the actor's own position
    // canon:yw3b6b — A hidden project answers as an id that names nothing
    provide(pkg, H.projectStanding, args.projectArg, (ctx, { project }) => {
      const session = auth.session(ctx);
      if (!session.ok) {
        const standing = standingFromSight(auth, ctx, project);
        return standing === null ? refuse("project_absent") : accept(standing);
      }
      const member = session.value.member;
      const seen = seenBy(auth, member, project);
      if (seen === null) return refuse("project_absent");
      return accept(standingSeen(ctx, member, seen));
    }) ??
    // canon:zp5kyt — Every participant sees the others' handles and which are owners
    // canon:7cvd5p — The skeleton excludes the project's own content and participants
    // canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
    provide(pkg, H.participants, args.projectArg, (ctx, { project }) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const member = session.value.member;
      const seen = seenBy(auth, member, project);
      if (seen === null) return refuse("project_absent");
      // canon:kt2a2j — A joined member may ask to leave
      const asked = new Map(
        auth
          .rows(
            sql`SELECT member, leave_comment, leave_at, leave_entry FROM ${PARTICIPANTS} WHERE project = ${project}
              AND leave_at IS NOT NULL`,
          )
          .map((row) => [
            String(row.member),
            {
              comment: row.leave_comment as Remark | null,
              at: row.leave_at as Instant,
              words: wordsIn("leave", String(row.leave_entry), row.leave_comment, row.leave_at) ?? "expunged",
            },
          ]),
      );
      const owns = seen.position === "owner";
      const all = participantsOf(auth, project).map((p) => ({
        member: p.member,
        owner: p.owner,
        joined: p.joined,
        leaving: owns || p.member === member.member ? (asked.get(p.member) ?? null) : null,
        // canon:pe4434 — A later owner needs the agreement of every existing owner
        // canon:bwh1tx — Removing an owner takes a majority of all owners
        // canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
        ownership: owns
          ? p.owner
            ? standingRemoval(auth, project, p.member)
            : standingBallot(auth, additionBallot(auth, project, p.member))
          : null,
      }));
      if (inFull(member, seen)) return accept(all);
      if (member.administrator) return accept(all.filter((p) => p.owner));
      return refuse(seen.position === "invited" ? "not_joined" : "not_a_participant");
    }) ??
    // canon:r8gy5z — Only an owner removes a participant
    // canon:nf5aww — Ownership changes are recorded with the deciders and a reason
    // canon:wpe044 — An administrator may add one owner when every owner is inactive
    // canon:d75pvm — Administrators see a project's sight setting and cannot change it
    provide(pkg, H.projectHistory, args.projectArg, (ctx, { project }) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const member = session.value.member;
      const seen: Seen | null = seenBy(auth, member, project);
      if (seen === null) return refuse("project_absent");
      const reads = historyRead(member, seen);
      return reads === "none" ? refuse("not_a_participant") : accept(historyOf(auth, project, reads === "sight"));
    }) ??
    // canon:fsnmfh — Existence reaches outsiders only through the directory and two named exceptions
    // canon:m3nb22 — A count is a disclosure
    // canon:q57y69 — The directory is paged and says its limit
    provide(pkg, H.directory, args.directoryArgs, (ctx, { after, limit }) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const member = session.value.member.member;
      const applied = Math.min(limit, args.DIRECTORY_LIMIT);
      const from = after ?? "";
      const rows = auth.rows(
        sql`SELECT p.project AS project, p.name AS name FROM ${PROJECTS} AS p
          WHERE p.sight = 'discoverable' AND p.project > ${from}
          AND NOT EXISTS (SELECT 1 FROM ${PARTICIPANTS} AS t WHERE t.project = p.project AND t.member = ${member})
          ORDER BY p.project LIMIT ${applied + 1}`,
      );
      const page = rows.slice(0, applied);
      const entries = page.map((row): DirectoryEntry => {
        const request = auth.one(
          sql`SELECT state FROM ${REQUESTS} WHERE project = ${String(row.project)} AND member = ${member}
            ORDER BY at DESC, seq DESC LIMIT 1`,
        );
        return {
          project: row.project as ProjectId,
          name: row.name as ProjectName,
          request: request === null ? null : (request.state as JoinRequest["state"]),
        };
      });
      const last = page.at(-1);
      return accept({
        entries,
        limit: applied,
        more: rows.length > applied,
        after: last === undefined ? null : (last.project as ProjectId),
      });
    }) ??
    // canon:xchknf — A member's position in a project
    provide(pkg, H.ownProjects, args.noArgs, (ctx) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const { member } = session.value;
      const taking = auth.rows(
        sql`SELECT p.project AS project, p.name AS name, p.sight AS sight, p.active AS active, t.member AS member,
          t.state AS state, t.owner AS owner FROM ${PARTICIPANTS} AS t JOIN ${PROJECTS} AS p ON p.project = t.project
          WHERE t.member = ${member.member}`,
      );
      const own = taking.map((row) =>
        standingSeen(ctx, member, { project: projectOf(row), position: positionOf(participantOf(row)) }),
      );
      return accept(own.sort((a, b) => byName(a.name, b.name)));
    }) ??
    // canon:qywyxp — A joined participant with create-projects may fork a project
    // canon:7cvd5p — The skeleton excludes the project's own content and participants
    provide(pkg, H.projectOrigin, args.projectArg, (ctx, { project }) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const member = session.value.member;
      const seen = seenBy(auth, member, project);
      if (seen === null) return refuse("project_absent");
      if (inFull(member, seen)) return accept({ from: originOf(auth, member, project) });
      return refuse(seen.position === "invited" ? "not_joined" : "not_a_participant");
    }) ??
    // canon:0p9vnr — Names and the roster
    provide(pkg, H.roster, args.noArgs, (ctx) => {
      const admin = auth.administrator(ctx);
      return admin.ok ? accept(rosterOf(auth, admin.value.member)) : admin;
    })
  );
}
