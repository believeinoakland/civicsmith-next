// Participation in a project: invitation and joining, asking to leave and removal, ownership and its votes, the rescue,
// and requests to join.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { OwnershipStanding } from "../contract.ts";
import * as args from "./args.ts";
import { type Authority, exec } from "./authority.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { accept, refuse } from "./outcome.ts";
import { recordHistory, requestOf } from "./projects.ts";
import { judged, ownersOf, participantRow, participantsOf, projectRow, seenBy, standingOf } from "./seen.ts";
import { OWNER_VOTES, PARTICIPANTS, PROJECTS, REQUESTS } from "./tables.ts";
import { reasonHeld } from "./words.ts";

/** The votes on an ownership change cast by the project's owners as they stand: a vote by one whose ownership has
 *  since ended no longer counts. */
// canon:bwh1tx — Removing an owner takes a majority of all owners
const votersOf = (auth: Authority, project: string, kind: "add" | "remove", target: string) => {
  const owners = new Set<string>(ownersOf(auth, project));
  return auth
    .rows(
      sql`SELECT voter, reason FROM ${OWNER_VOTES} WHERE project = ${project} AND kind = ${kind} AND target = ${target}
        ORDER BY at, seq`,
    )
    .filter((vote) => owners.has(String(vote.voter)));
};

/** Ends a member's part in the project's ownership votes: the votes on them, and those they cast. */
const clearVotes = (tx: Transaction, project: string, member: string) =>
  exec(tx, sql`DELETE FROM ${OWNER_VOTES} WHERE project = ${project} AND (target = ${member} OR voter = ${member})`);

/** The open request of a member to a project, if any. */
const openRequest = (auth: Authority, project: string, member: string) =>
  auth.one(sql`SELECT request FROM ${REQUESTS} WHERE project = ${project} AND member = ${member} AND state = 'open'`);

/** Whether the member has ever asked to join the project: such a member keeps sight of their own requests. */
// canon:tzf9fq — Setting a project hidden lapses every open request
export const everAsked = (auth: Authority, project: string, member: string) =>
  auth.one(sql`SELECT request FROM ${REQUESTS} WHERE project = ${project} AND member = ${member} LIMIT 1`) !== null;

/** Invites a member to a project, closing nothing else. */
function invite(auth: Authority, tx: Transaction, project: string, member: string, by: Actor): void {
  exec(
    tx,
    sql`INSERT INTO ${PARTICIPANTS} (project, member, state, owner, invited_by, at)
      VALUES (${project}, ${member}, 'invited', 0, ${by}, ${auth.now()})`,
  );
}

/** Whether a project is a member's own hidden project: hidden, and joined by nobody but its creator, ever. An
 *  invitation never accepted does not count; one who joined and has since left does. A project kept before the
 *  first-joined instant was recorded counts as shared while anyone but its creator takes part in it. */
// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
export function ownHidden(auth: Authority, project: string): boolean {
  const row = auth.one(sql`SELECT sight, created_by, shared_at FROM ${PROJECTS} WHERE project = ${project}`);
  if (row === null || row.sight !== "hidden" || row.shared_at !== null) return false;
  return !participantsOf(auth, project).some((taking) => taking.joined && taking.member !== row.created_by);
}

/** Records, on the first time a member other than the project's creator joins it, that it is shared work from then on:
 *  no longer its member's own, whatever happens after. */
// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
function markShared(auth: Authority, tx: Transaction, project: string, member: string): void {
  exec(
    tx,
    sql`UPDATE ${PROJECTS} SET shared_at = ${auth.now()}
      WHERE project = ${project} AND shared_at IS NULL AND created_by <> ${member}`,
  );
}

export function provideParticipation(auth: Authority, pkg: PackageOps): Unprovided | null {
  const owner = standingOf(auth, "owner", null);
  const joined = standingOf(auth, "joined", null);

  // Joining asks sight first, then whether the caller is invited.
  // canon:s2acrc — An invited member joins by their own act
  const join = judged((ctx: CallContext, project: string) => {
    const session = auth.session(ctx);
    if (!session.ok) return session;
    const seen = seenBy(auth, session.value.member, project);
    if (seen === null) return refuse("project_absent");
    if (seen.position === "uninvited") return refuse("not_a_participant");
    return seen.position === "invited" ? accept(session.value) : refuse("not_invited");
  });

  // A request is asked of a discoverable project the caller sees and takes no part in, one open at a time.
  // canon:cecz6q — A member may ask to join a discoverable project
  const asking = judged((ctx: CallContext, project: string) => {
    const session = auth.session(ctx);
    if (!session.ok) return session;
    const seen = seenBy(auth, session.value.member, project);
    if (seen === null) return refuse("project_absent");
    if (seen.position !== "uninvited") return refuse("already_participant");
    if (seen.project.sight !== "discoverable") return refuse("project_absent");
    if (openRequest(auth, project, session.value.member.member) !== null) return refuse("request_open");
    return accept(session.value);
  });

  // canon:v1bks5 — A requester may withdraw, and ask again
  const withdrawing = judged((ctx: CallContext, project: string) => {
    const session = auth.session(ctx);
    if (!session.ok) return session;
    const member = session.value.member.member;
    if (seenBy(auth, session.value.member, project) === null && !everAsked(auth, project, member))
      return refuse("project_absent");
    const open = openRequest(auth, project, member);
    return open === null ? refuse("request_absent") : accept(String(open.request));
  });

  // canon:wpe044 — An administrator may add one owner when every owner is inactive
  // canon:vabm8t — The rescue needs every owner inactive, never just one
  const rescuing = judged((ctx: CallContext, project: string) => {
    const admin = auth.administrator(ctx);
    if (!admin.ok) return admin;
    if (projectRow(auth, project) === null) return refuse("project_absent");
    if (ownersOf(auth, project).some((handle) => auth.member(handle)?.active === true)) return refuse("owners_active");
    if (ownHidden(auth, project)) return refuse("rescue_barred");
    return accept(admin.value);
  });

  return (
    // canon:mf30tq — Only owners invite to a project, by handle
    // canon:zjxah4 — Administrators do not touch project participation
    provide(
      pkg,
      H.inviteToProject,
      args.projectAndMember,
      (ctx, { project, member }) => {
        const standing = owner.judge(ctx, project);
        if (!standing.ok) return standing;
        const target = auth.member(member);
        if (target === null) return refuse("member_absent");
        if (!target.active) return refuse("member_inactive");
        if (participantRow(auth, project, member) !== null) return refuse("already_participant");
        const by = standing.value.session.member.member;
        return auth.write(by, (tx) => {
          invite(auth, tx, project, member, by);
          return accept({ project, member });
        });
      },
      owner.check,
    ) ??
    provide(
      pkg,
      H.joinProject,
      args.projectArg,
      (ctx, { project }) => {
        const session = join.judge(ctx, project);
        if (!session.ok) return session;
        const member = session.value.member.member;
        return auth.write(member, (tx) => {
          exec(
            tx,
            sql`UPDATE ${PARTICIPANTS} SET state = 'joined', joined_at = ${auth.now()}
              WHERE project = ${project} AND member = ${member}`,
          );
          markShared(auth, tx, project, member);
          return accept({ project });
        });
      },
      join.check,
    ) ??
    // canon:kt2a2j — A joined member may ask to leave
    provide(
      pkg,
      H.askToLeave,
      args.leaveArgs,
      (ctx, { project, comment }) => {
        const standing = joined.judge(ctx, project);
        if (!standing.ok) return standing;
        const member = standing.value.session.member.member;
        return auth.write(member, (tx) => {
          exec(
            tx,
            sql`UPDATE ${PARTICIPANTS} SET leave_comment = ${comment}, leave_at = ${auth.now()},
              leave_entry = ${auth.entry()}
              WHERE project = ${project} AND member = ${member}`,
          );
          return accept({ project });
        });
      },
      joined.check,
    ) ??
    // canon:r8gy5z — Only an owner removes a participant
    provide(
      pkg,
      H.removeParticipant,
      args.removeArgs,
      (ctx, { project, member, comment }) => {
        const standing = owner.judge(ctx, project);
        if (!standing.ok) return standing;
        const target = participantRow(auth, project, member);
        if (target === null) return refuse("not_in_project");
        if (target.owner) return refuse("is_owner");
        const by = standing.value.session.member.member;
        return auth.write(by, (tx) => {
          exec(tx, sql`DELETE FROM ${PARTICIPANTS} WHERE project = ${project} AND member = ${member}`);
          clearVotes(tx, project, member);
          recordHistory(auth, tx, project, { kind: "participant_removed", member, by, reason: comment });
          return accept({ project, member });
        });
      },
      owner.check,
    ) ??
    // canon:pe4434 — A later owner needs the agreement of every existing owner
    // canon:8xk4ea — Ownership is a set of joined participants
    // canon:nf5aww — Ownership changes are recorded with the deciders and a reason
    provide(
      pkg,
      H.agreeOwner,
      args.projectMemberReason,
      (ctx, { project, member, reason }) => {
        const standing = owner.judge(ctx, project);
        if (!standing.ok) return standing;
        const candidate = participantRow(auth, project, member);
        if (candidate === null || !candidate.joined) return refuse("candidate_not_joined");
        const owners = ownersOf(auth, project);
        if (candidate.owner) return accept({ outstanding: [], needed: owners.length, done: true });
        const voter = standing.value.session.member.member;
        if (votersOf(auth, project, "add", member).some((vote) => vote.voter === voter))
          return refuse("already_endorsed");
        return auth.write(voter, (tx): Outcome<OwnershipStanding, never> => {
          exec(
            tx,
            sql`INSERT INTO ${OWNER_VOTES} (project, kind, target, voter, reason, at, seq)
              VALUES (${project}, 'add', ${member}, ${voter}, ${reason}, ${auth.now()},
                (SELECT coalesce(max(seq), 0) + 1 FROM ${OWNER_VOTES}))`,
          );
          const votes = votersOf(auth, project, "add", member);
          const agreed = new Set(votes.map((vote) => String(vote.voter)));
          const outstanding = owners.filter((handle) => !agreed.has(handle));
          if (outstanding.length > 0) return accept({ outstanding, needed: owners.length, done: false });
          exec(tx, sql`UPDATE ${PARTICIPANTS} SET owner = 1 WHERE project = ${project} AND member = ${member}`);
          exec(tx, sql`DELETE FROM ${OWNER_VOTES} WHERE project = ${project} AND kind = 'add' AND target = ${member}`);
          const deciders = owners.filter((handle) => agreed.has(handle));
          recordHistory(auth, tx, project, {
            kind: "owner_added",
            member,
            deciders,
            reason: reasonHeld(votes, reason),
          });
          return accept({ outstanding: [], needed: owners.length, done: true });
        });
      },
      owner.check,
    ) ??
    // canon:bwh1tx — Removing an owner takes a majority of all owners
    // canon:1yhsmv — Removing ownership leaves the person a participant
    // canon:nf5aww — Ownership changes are recorded with the deciders and a reason
    provide(
      pkg,
      H.voteOwnerRemoval,
      args.projectMemberReason,
      (ctx, { project, member, reason }) => {
        const standing = owner.judge(ctx, project);
        if (!standing.ok) return standing;
        const target = participantRow(auth, project, member);
        if (target === null || !target.owner) return refuse("not_in_project");
        const owners = ownersOf(auth, project);
        const voter = standing.value.session.member.member;
        const pair = owners.length === 2;
        if (voter === member && !pair) return refuse("target_cannot_vote");
        if (votersOf(auth, project, "remove", member).some((vote) => vote.voter === voter))
          return refuse("already_voted");
        const needed = pair ? 2 : Math.floor(owners.length / 2) + 1;
        return auth.write(voter, (tx): Outcome<OwnershipStanding, never> => {
          exec(
            tx,
            sql`INSERT INTO ${OWNER_VOTES} (project, kind, target, voter, reason, at, seq)
              VALUES (${project}, 'remove', ${member}, ${voter}, ${reason}, ${auth.now()},
                (SELECT coalesce(max(seq), 0) + 1 FROM ${OWNER_VOTES}))`,
          );
          const votes = votersOf(auth, project, "remove", member);
          const voted = new Set(votes.map((vote) => String(vote.voter)));
          const eligible = owners.filter((handle) => pair || handle !== member);
          const outstanding = eligible.filter((handle) => !voted.has(handle));
          if (votes.length < needed) return accept({ outstanding, needed, done: false });
          exec(tx, sql`UPDATE ${PARTICIPANTS} SET owner = 0 WHERE project = ${project} AND member = ${member}`);
          clearVotes(tx, project, member);
          const deciders = [...voted].sort();
          recordHistory(auth, tx, project, {
            kind: "owner_removed",
            member,
            deciders,
            reason: reasonHeld(votes, reason),
          });
          return accept({ outstanding: [], needed, done: true });
        });
      },
      owner.check,
    ) ??
    // canon:vykhy2 — The last owner may not leave
    provide(
      pkg,
      H.leaveAsOwner,
      args.projectArg,
      (ctx, { project }) => {
        const standing = owner.judge(ctx, project);
        if (!standing.ok) return standing;
        if (ownersOf(auth, project).length <= 1) return refuse("last_owner");
        const member = standing.value.session.member.member;
        return auth.write(member, (tx) => {
          exec(tx, sql`DELETE FROM ${PARTICIPANTS} WHERE project = ${project} AND member = ${member}`);
          clearVotes(tx, project, member);
          recordHistory(auth, tx, project, { kind: "owner_left", member, deciders: [member], reason: null });
          return accept({ project });
        });
      },
      owner.check,
    ) ??
    provide(
      pkg,
      H.rescueProject,
      args.projectMemberReason,
      (ctx, { project, member, reason }) => {
        const admin = rescuing.judge(ctx, project);
        if (!admin.ok) return admin;
        const target = auth.member(member);
        if (target === null) return refuse("member_absent");
        if (!target.active) return refuse("member_inactive");
        const by = admin.value.member.member;
        return auth.write(by, (tx) => {
          const now = auth.now();
          exec(
            tx,
            sql`INSERT INTO ${PARTICIPANTS} (project, member, state, owner, invited_by, at, joined_at)
              VALUES (${project}, ${member}, 'joined', 1, ${by}, ${now}, ${now})
              ON CONFLICT (project, member) DO UPDATE SET state = 'joined', owner = 1,
              joined_at = coalesce(joined_at, ${now})`,
          );
          markShared(auth, tx, project, member);
          recordHistory(auth, tx, project, { kind: "rescued", member, by, reason });
          return accept({ project, member });
        });
      },
      rescuing.check,
    ) ??
    // canon:nsxcqf — A project whose owners are all inactive still records requests
    provide(
      pkg,
      H.requestToJoin,
      args.requestArgs,
      (ctx, { project, comment }) => {
        const session = asking.judge(ctx, project);
        if (!session.ok) return session;
        const member = session.value.member.member;
        return auth.write(member, (tx) => {
          exec(
            tx,
            sql`INSERT INTO ${REQUESTS} (request, project, member, comment, at, state, seq)
              VALUES (${auth.entry()}, ${project}, ${member}, ${comment}, ${auth.now()}, 'open',
                (SELECT coalesce(max(seq), 0) + 1 FROM ${REQUESTS}))`,
          );
          return accept({ project });
        });
      },
      asking.check,
    ) ??
    provide(
      pkg,
      H.withdrawRequest,
      args.projectArg,
      (ctx, { project }) => {
        const request = withdrawing.judge(ctx, project);
        if (!request.ok) return request;
        return auth.write(ctx.caller, (tx) => {
          exec(
            tx,
            sql`UPDATE ${REQUESTS} SET state = 'withdrawn', closed_at = ${auth.now()}
              WHERE request = ${request.value} AND state = 'open'`,
          );
          return accept({ project });
        });
      },
      withdrawing.check,
    ) ??
    // canon:ekw4sp — An owner grants or declines a request; administrators answer none
    // canon:qq5bb0 — A grant is refused when the requester is inactive or already a participant
    // canon:q00jv7 — Requests and their answers are recorded and never edited
    // canon:s2acrc — An invited member joins by their own act
    provide(
      pkg,
      H.answerRequest,
      args.answerArgs,
      (ctx, { project, member, answer, comment }) => {
        const standing = owner.judge(ctx, project);
        if (!standing.ok) return standing;
        const open = openRequest(auth, project, member);
        if (open === null) return refuse("request_absent");
        if (answer === "grant") {
          if (auth.member(member)?.active !== true) return refuse("member_inactive");
          if (participantRow(auth, project, member) !== null) return refuse("already_participant");
        }
        const by = standing.value.session.member.member;
        return auth.write(by, (tx) => {
          if (answer === "grant") invite(auth, tx, project, member, by);
          exec(
            tx,
            sql`UPDATE ${REQUESTS} SET state = ${answer === "grant" ? "granted" : "declined"}, answered_by = ${by},
              answer_comment = ${comment}, closed_at = ${auth.now()} WHERE request = ${String(open.request)}
              AND state = 'open'`,
          );
          return accept({ project, member, answer });
        });
      },
      owner.check,
    ) ??
    // canon:2b29eh — A request is seen by the requester, the owners and administrators
    provide(pkg, H.joinRequests, args.projectArg, (ctx, { project }) => {
      const session = auth.session(ctx);
      if (!session.ok) return session;
      const member = session.value.member;
      const seen = seenBy(auth, member, project);
      const asked = everAsked(auth, project, member.member);
      if (seen === null && !asked) return refuse("project_absent");
      const all = seen !== null && (seen.position === "owner" || member.administrator);
      if (!all && !asked && seen?.position === "uninvited") return refuse("not_a_participant");
      const rows = all
        ? auth.rows(sql`SELECT * FROM ${REQUESTS} WHERE project = ${project} ORDER BY at, seq`)
        : auth.rows(
            sql`SELECT * FROM ${REQUESTS} WHERE project = ${project} AND member = ${member.member} ORDER BY at, seq`,
          );
      return accept(rows.map(requestOf));
    })
  );
}
