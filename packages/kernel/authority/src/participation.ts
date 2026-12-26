// Participation in a project: invitation and joining, asking to leave and removal, ownership and its votes, the rescue,
// and requests to join; and what of these waits for the caller of a call.

import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { tallyOf } from "@civicsmith/kernel-members";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AuthorityRoot,
  OwnerAdditionBallot,
  OwnerAdditionBallotsReader,
  OwnerlessProjectsReader,
  OwnerRemovalBallot,
  OwnerRemovalBallotsReader,
  OwnershipStanding,
  ProjectId,
  ProjectName,
  RequestsAnsweredReader,
  RequestsWaitingReader,
} from "../contract.ts";
import * as args from "./args.ts";
import { Authority, exec } from "./authority.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { accept, refuse } from "./outcome.ts";
import { recordHistory, requestOf } from "./projects.ts";
import { judged, ownersOf, participantRow, participantsOf, projectRow, seenBy, standingOf } from "./seen.ts";
import { HISTORY, OWNER_VOTES, PARTICIPANTS, PROJECTS, REQUESTS } from "./tables.ts";
import { reasonHeld } from "./words.ts";

/** The votes on an ownership change cast by the project's owners as they stand: a vote by one whose ownership has
 *  since ended no longer counts. */
// canon:bwh1tx — Removing an owner takes a majority of all owners
const votersOf = (auth: Authority, project: string, kind: "add" | "remove", target: string) => {
  const owners = new Set<string>(ownersOf(auth, project));
  return auth
    .rows(
      sql`SELECT voter, reason, at FROM ${OWNER_VOTES} WHERE project = ${project} AND kind = ${kind} AND target = ${target}
        ORDER BY at, seq`,
    )
    .filter((vote) => owners.has(String(vote.voter)));
};

/** Who has a part in a ballot on an owner, active or not, how many of them must act, and the votes that count. */
type OwnerBallot = { readonly eligible: readonly Actor[]; readonly needed: number; readonly votes: readonly Row[] };

/** Who may vote to remove an owner, how many must, and the votes that count: a majority of all owners, the target
 *  counted and not voting; of exactly two, both. A vote the target cast while they were one of two counts no longer once
 *  there are more. */
// canon:bwh1tx — Removing an owner takes a majority of all owners
function removalBallot(auth: Authority, project: string, target: string): OwnerBallot {
  const owners = ownersOf(auth, project);
  const pair = owners.length === 2;
  const eligible = owners.filter((handle) => pair || handle !== target);
  return {
    eligible,
    needed: pair ? 2 : Math.floor(owners.length / 2) + 1,
    votes: votersOf(auth, project, "remove", target).filter((vote) => eligible.some((handle) => handle === vote.voter)),
  };
}

/** Who must agree to make a participant an owner, which is every owner, and the agreements that count. */
// canon:pe4434 — A later owner needs the agreement of every existing owner
function additionBallot(auth: Authority, project: string, target: string): OwnerBallot {
  const eligible = ownersOf(auth, project);
  return { eligible, needed: eligible.length, votes: votersOf(auth, project, "add", target) };
}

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

/** Takes a member out of a project, and answers since when they had been joined to it, `null` for one only invited. */
function takeOut(tx: Transaction, project: string, member: string): Instant | null {
  const [row] = exec(
    tx,
    sql`DELETE FROM ${PARTICIPANTS} WHERE project = ${project} AND member = ${member} RETURNING joined_at`,
  );
  return (row?.joined_at ?? null) as Instant | null;
}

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

/** Ends the ballot on a participant proposed as an owner, once they are one, by that ballot or by a rescue. */
const closeAddition = (tx: Transaction, project: string, member: string) =>
  exec(tx, sql`DELETE FROM ${OWNER_VOTES} WHERE project = ${project} AND kind = 'add' AND target = ${member}`);

/** The projects a member owns, by id with their names. */
const ownedBy = (auth: Authority, member: Actor) =>
  auth.rows(
    sql`SELECT p.project AS project, p.name AS name FROM ${PARTICIPANTS} AS o JOIN ${PROJECTS} AS p
      ON p.project = o.project WHERE o.member = ${member} AND o.owner = 1 ORDER BY p.project`,
  );

/** Orders what waits, the oldest first; what began at one instant keeps its order. */
const oldestFirst = (a: { readonly at: Instant }, b: { readonly at: Instant }): number =>
  a.at === b.at ? 0 : a.at < b.at ? -1 : 1;

/** The open ballots of one kind in the projects the caller owns, the oldest first: `ballotOf` answers how the ballot on a
 *  member of a project stands, and it is open where a vote on it counts. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
function openBallots(
  auth: Authority,
  ctx: CallContext,
  ballotOf: (auth: Authority, project: string, member: string) => OwnerBallot,
): readonly (OwnerAdditionBallot & OwnerRemovalBallot)[] {
  const session = auth.session(ctx);
  if (!session.ok) return [];
  return ownedBy(auth, session.value.member.member)
    .flatMap((row) => {
      const project = row.project as ProjectId;
      return participantsOf(auth, project).flatMap(({ member }) => {
        const { eligible, needed, votes } = ballotOf(auth, project, member);
        const [first] = votes;
        if (first === undefined) return [];
        const voters = votes.map((vote) => vote.voter as Actor);
        return [
          {
            project,
            name: row.name as ProjectName,
            member,
            by: first.voter as Actor,
            at: first.at as Instant,
            tally: tallyOf(eligible, voters, needed, (handle) => auth.member(handle)?.active === true),
          },
        ];
      });
    })
    .sort(oldestFirst);
}

// canon:pe4434 — A later owner needs the agreement of every existing owner
export function ownerAdditionBallotsReader(root: AuthorityRoot): OwnerAdditionBallotsReader {
  const auth = Authority.of(root);
  return (ctx) => openBallots(auth, ctx, additionBallot);
}

// canon:bwh1tx — Removing an owner takes a majority of all owners
export function ownerRemovalBallotsReader(root: AuthorityRoot): OwnerRemovalBallotsReader {
  const auth = Authority.of(root);
  return (ctx) => openBallots(auth, ctx, removalBallot);
}

// An owner leaves, or is removed as one, only by an act of an active owner, so where none is active now the last of those
// acts and of the present owners' deactivations is what left the project without one. The instant of a member's latest
// deactivation is kept through a reactivation, so it counts only where no owner is active.
// canon:vabm8t — The rescue needs every owner inactive, never just one
// canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
export function ownerlessProjectsReader(root: AuthorityRoot): OwnerlessProjectsReader {
  const auth = Authority.of(root);
  return (ctx) => {
    const session = auth.session(ctx);
    if (!session.ok) return [];
    const { member, administrator } = session.value.member;
    return auth
      .rows(
        sql`SELECT p.project AS project, p.name AS name, json_group_array(o.member) AS owners,
          coalesce((SELECT MAX(h.at) FROM ${HISTORY} AS h WHERE h.project = p.project
            AND h.kind IN ('owner_left', 'owner_removed')), '') AS changed
          FROM ${PROJECTS} AS p JOIN ${PARTICIPANTS} AS o ON o.project = p.project AND o.owner = 1
          GROUP BY p.project, p.name ORDER BY p.project`,
      )
      .flatMap((row) => {
        const project = row.project as ProjectId;
        const owners = (JSON.parse(String(row.owners)) as Actor[]).map((owner) => auth.member(owner));
        if (owners.some((owner) => owner?.active === true)) return [];
        const reads = administrator || participantRow(auth, project, member)?.joined === true;
        if (!reads || ownHidden(auth, project)) return [];
        const ends = [String(row.changed), ...owners.map((owner) => owner?.deactivatedAt ?? "")].sort();
        return [{ project, name: row.name as ProjectName, since: ends.at(-1) as Instant }];
      });
  };
}

// canon:ekw4sp — An owner grants or declines a request; administrators answer none
export function requestsWaitingReader(root: AuthorityRoot): RequestsWaitingReader {
  const auth = Authority.of(root);
  return (ctx) => {
    const session = auth.session(ctx);
    if (!session.ok) return [];
    return auth
      .rows(
        sql`SELECT r.*, p.name AS name FROM ${REQUESTS} AS r JOIN ${PROJECTS} AS p ON p.project = r.project
          JOIN ${PARTICIPANTS} AS o ON o.project = r.project AND o.member = ${session.value.member.member}
          WHERE o.owner = 1 AND r.state = 'open' ORDER BY r.at, r.seq`,
      )
      .map((row) => {
        const { member, comment, words, at } = requestOf(row);
        return { project: row.project as ProjectId, name: row.name as ProjectName, member, comment, words, at };
      });
  };
}

// canon:q00jv7 — Requests and their answers are recorded and never edited
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function requestsAnsweredReader(root: AuthorityRoot): RequestsAnsweredReader {
  const auth = Authority.of(root);
  return (ctx) => {
    const session = auth.session(ctx);
    if (!session.ok) return [];
    const { member } = session.value;
    const seen = new Map<string, boolean>();
    const sees = (project: string): boolean => {
      const known = seen.get(project) ?? seenBy(auth, member, project) !== null;
      seen.set(project, known);
      return known;
    };
    return auth
      .rows(
        sql`SELECT project, member, at, state, closed_at FROM ${REQUESTS} WHERE answered_by = ${member.member}
          ORDER BY closed_at DESC, seq DESC`,
      )
      .filter((row) => sees(String(row.project)))
      .map((row) => ({
        project: row.project as ProjectId,
        member: row.member as Actor,
        asked: row.at as Instant,
        answer: row.state === "granted" ? "grant" : "decline",
        at: row.closed_at as Instant,
      }));
  };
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
          const joinedAt = takeOut(tx, project, member);
          clearVotes(tx, project, member);
          recordHistory(auth, tx, project, { kind: "participant_removed", member, by, reason: comment, joinedAt });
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
        const given = new Set(votersOf(auth, project, "add", member).map((vote) => String(vote.voter)));
        const hasAgreed = given.has(voter);
        // Agreeing again carries an addition every owner has agreed to, as when an owner who had not agreed left.
        if (hasAgreed && owners.some((handle) => !given.has(handle))) return refuse("already_endorsed");
        return auth.write(voter, (tx): Outcome<OwnershipStanding, never> => {
          if (!hasAgreed)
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
          closeAddition(tx, project, member);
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
        const voter = standing.value.session.member.member;
        const { eligible, needed, votes: cast } = removalBallot(auth, project, member);
        if (!eligible.includes(voter)) return refuse("target_cannot_vote");
        const hasVoted = cast.some((vote) => vote.voter === voter);
        // Voting again carries a removal that has its majority already, as when an owner who had not voted left.
        if (hasVoted && cast.length < needed) return refuse("already_voted");
        return auth.write(voter, (tx): Outcome<OwnershipStanding, never> => {
          if (!hasVoted)
            exec(
              tx,
              sql`INSERT INTO ${OWNER_VOTES} (project, kind, target, voter, reason, at, seq)
              VALUES (${project}, 'remove', ${member}, ${voter}, ${reason}, ${auth.now()},
                (SELECT coalesce(max(seq), 0) + 1 FROM ${OWNER_VOTES}))`,
            );
          const { votes } = removalBallot(auth, project, member);
          const voted = new Set(votes.map((vote) => String(vote.voter)));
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
          const joinedAt = takeOut(tx, project, member);
          clearVotes(tx, project, member);
          recordHistory(auth, tx, project, { kind: "owner_left", member, deciders: [member], reason: null, joinedAt });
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
          closeAddition(tx, project, member);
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
