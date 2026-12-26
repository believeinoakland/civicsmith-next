// The readers the composition root gives other packages: a project's fence, owners, counsel mark and hiding, whether it
// is active or a member's own matter, who last closed or reopened it, the caller's position, whether a member has joined
// a project, since when and since when last, every project, for the scheduler or for no call, and whether material may go
// to an AI. Each is read from the record at every call.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type {
  ActiveProjectReader,
  AuthorityRoot,
  CounselMatterReader,
  EveryProjectReader,
  HiddenReader,
  JoinedReader,
  JoinedSinceReader,
  LastJoinedReader,
  LifecycleReader,
  MaterialForAi,
  OwnMatterReader,
  PositionReader,
  ProjectFence,
  ProjectId,
  ProjectLister,
  ProjectReader,
} from "../contract.ts";
import { Authority } from "./authority.ts";
import { isCounselMatter } from "./marks.ts";
import { accept, refuse } from "./outcome.ts";
import { ownHidden } from "./participation.ts";
import { ownersOf, participantRow, projectRow, seenBy } from "./seen.ts";
import { HISTORY, PARTICIPANTS, PROJECTS } from "./tables.ts";

// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:50n2r8 — Keep-away binds every account
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export function materialForAi(root: AuthorityRoot): MaterialForAi {
  const auth = Authority.of(root);
  return (projects) => {
    if (auth.keepAway === null) return refuse("keep_away_unready");
    const kept = auth.keepAway();
    if (kept === null) return refuse("keep_away_unreadable");
    if (kept.team) return refuse("team_kept_away");
    return kept.projects.some((away) => projects.includes(away)) ? refuse("material_kept_away") : accept(true);
  };
}

// canon:6c8cbn — A project is discoverable or hidden, and nothing else
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function projectFence(root: AuthorityRoot): ProjectFence {
  const auth = Authority.of(root);
  const forAi = materialForAi(root);
  return (ctx, project) => {
    if (ctx.class === "stranger") return "fenced";
    const row = projectRow(auth, project);
    if (row === null) return "fenced";
    if (ctx.class === "assistant" && !forAi([project]).ok) return "fenced";
    const { projects } = ctx.sight;
    return row.sight === "discoverable" || projects === "all" || projects.includes(project) ? "open" : "fenced";
  };
}

// canon:8xk4ea — Ownership is a set of joined participants
export function projectReader(root: AuthorityRoot): ProjectReader {
  const auth = Authority.of(root);
  return (project) => {
    if (projectRow(auth, project) === null) return null;
    const owners = ownersOf(auth, project);
    return { owners, active: owners.filter((owner) => auth.member(owner)?.active === true) };
  };
}

// canon:xchknf — A member's position in a project
// canon:9vkpjy — Every act on a project checks the actor's own position
export function positionReader(root: AuthorityRoot): PositionReader {
  const auth = Authority.of(root);
  return (ctx, project) => {
    switch (ctx.class) {
      case "interface": {
        // canon:xrdpye — A member's standing question that runs without a member's act only reads
        if (ctx.away) {
          const member = auth.member(ctx.caller);
          return member?.active === true ? (seenBy(auth, member, project)?.position ?? null) : null;
        }
        const session = auth.session(ctx);
        return session.ok ? (seenBy(auth, session.value.member, project)?.position ?? null) : null;
      }
      // Its sight holds a project only where the member it acts for has joined it, so here sight is participation.
      // canon:86wenk — An AI credential sees no more than the one it acts for
      case "assistant":
        return ctx.sight.projects !== "all" && ctx.sight.projects.includes(project) ? "joined" : null;
      case "scheduler":
      case "operator":
        return projectRow(auth, project) === null ? null : "uninvited";
      default:
        return null;
    }
  };
}

/** The longest page of projects the lister answers. */
const PAGE = 500;

// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export function projectLister(root: AuthorityRoot): ProjectLister {
  const auth = Authority.of(root);
  return (ctx, after, limit) => {
    if (ctx.class !== "scheduler") return refuse("not_the_scheduler");
    if (!Number.isSafeInteger(limit) || limit < 1) throw new TypeError("authority: a page's limit is a whole number");
    const applied = Math.min(limit, PAGE);
    const rows = auth.rows(
      sql`SELECT project, active FROM ${PROJECTS} WHERE project > ${after ?? ""} ORDER BY project LIMIT ${applied + 1}`,
    );
    const projects = rows
      .slice(0, applied)
      .map((row) => ({ project: row.project as ProjectId, active: Number(row.active) === 1 }));
    return accept({
      projects,
      limit: applied,
      more: rows.length > applied,
      after: projects.at(-1)?.project ?? null,
    });
  };
}

// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export function everyProjectReader(root: AuthorityRoot): EveryProjectReader {
  const auth = Authority.of(root);
  return () => auth.rows(sql`SELECT project FROM ${PROJECTS} ORDER BY project`).map((row) => row.project as ProjectId);
}

// An id that names no project is treated as a counsel matter, so a project cleared by a purge never opens what still
// names it.
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export function counselMatterReader(root: AuthorityRoot): CounselMatterReader {
  const auth = Authority.of(root);
  return (project) => projectRow(auth, project) === null || isCounselMatter(auth, project);
}

// canon:xchknf — A member's position in a project
export function joinedReader(root: AuthorityRoot): JoinedReader {
  const auth = Authority.of(root);
  return (project, member) =>
    participantRow(auth, project, member)?.joined === true && auth.member(member)?.active === true;
}

// A participant's row goes as they leave, so the one who joins again has a new time.
// canon:xchknf — A member's position in a project
export function joinedSinceReader(root: AuthorityRoot): JoinedSinceReader {
  const auth = Authority.of(root);
  const hasJoined = joinedReader(root);
  return (project, member) => {
    if (!hasJoined(project, member)) return null;
    const row = auth.one(sql`SELECT joined_at FROM ${PARTICIPANTS} WHERE project = ${project} AND member = ${member}`);
    return (row?.joined_at ?? null) as Instant | null;
  };
}

// A removal or a leaving keeps the time that its participant's row had, and one of somebody only invited has none.
// canon:xchknf — A member's position in a project
export function lastJoinedReader(root: AuthorityRoot): LastJoinedReader {
  const auth = Authority.of(root);
  return (project, member) => {
    const row =
      auth.one(
        sql`SELECT joined_at FROM ${PARTICIPANTS} WHERE project = ${project} AND member = ${member} AND state = 'joined'`,
      ) ??
      auth.one(
        sql`SELECT joined_at FROM ${HISTORY} WHERE project = ${project} AND member = ${member} AND joined_at IS NOT NULL
          ORDER BY coalesce(place, write_order) DESC LIMIT 1`,
      );
    return (row?.joined_at ?? null) as Instant | null;
  };
}

// canon:6c8cbn — A project is discoverable or hidden, and nothing else
export function hiddenReader(root: AuthorityRoot): HiddenReader {
  const auth = Authority.of(root);
  return (project) => {
    const row = auth.one(sql`SELECT sight, hidden_at FROM ${PROJECTS} WHERE project = ${project}`);
    if (row === null) return null;
    return { hidden: row.sight !== "discoverable", lastHidden: (row.hidden_at ?? null) as Instant | null };
  };
}

// canon:c8ww8a — Only owners deactivate and reactivate a project
// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export function activeProjectReader(root: AuthorityRoot): ActiveProjectReader {
  const auth = Authority.of(root);
  return (project) => projectRow(auth, project)?.active === true;
}

// The project itself holds who closed it, while it is closed; who reopened it stands in its history alone.
// canon:c8ww8a — Only owners deactivate and reactivate a project
export function lifecycleReader(root: AuthorityRoot): LifecycleReader {
  const auth = Authority.of(root);
  return (project) => {
    const row = auth.one(sql`SELECT active, closed_by, closed_at FROM ${PROJECTS} WHERE project = ${project}`);
    if (row === null) return null;
    if (Number(row.active) !== 1) return { active: false, by: row.closed_by as Actor, at: row.closed_at as Instant };
    const reopened = auth.one(
      sql`SELECT by, at FROM ${HISTORY} WHERE project = ${project} AND kind = 'reopened'
        ORDER BY coalesce(place, write_order) DESC LIMIT 1`,
    );
    return reopened === null
      ? { active: true, by: null, at: null }
      : { active: true, by: reopened.by as Actor, at: reopened.at as Instant };
  };
}

// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export function ownMatterReader(root: AuthorityRoot): OwnMatterReader {
  const auth = Authority.of(root);
  return (project) => projectRow(auth, project) === null || ownHidden(auth, project);
}
