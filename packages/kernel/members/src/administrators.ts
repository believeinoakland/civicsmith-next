// Administrators: the addition every existing administrator endorses, the operator's proposal, the removal a majority
// of all administrators votes, and stepping down; and the ballots on both that are open.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AdditionStanding,
  AdministratorBallot,
  AdministratorBallotsReader,
  BallotTally,
  Cover,
  InvitationMade,
  InviteeCandidate,
  MemberCandidate,
  MembersRoot,
  Remark,
  RemovalStanding,
} from "../contract.ts";
import * as args from "./args.ts";
import { oldestFirst, tallyOf } from "./ballots.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { awaitNewcomer, INVITATION_DAYS, issueInvitation, recordEvent } from "./members.ts";
import { accept, refuse } from "./outcome.ts";
import { exec, Members } from "./state.ts";
import { ADDITIONS, CANDIDATES, ENDORSEMENTS, MEMBERS, REMOVAL_VOTES } from "./tables.ts";
import { WORKING } from "./values.ts";

type Candidate = MemberCandidate | InviteeCandidate;

/** The open addition of a candidate, if any. */
function openAddition(auth: Members, candidate: Candidate): string | null {
  const row =
    "member" in candidate
      ? auth.one(sql`SELECT addition FROM ${ADDITIONS} WHERE member = ${candidate.member} AND state = 'open'`)
      : auth.one(
          sql`SELECT a.addition FROM ${ADDITIONS} AS a JOIN ${CANDIDATES} AS c ON c.addition = a.addition
            WHERE c.cover = ${candidate.cover} AND a.state = 'open'`,
        );
  return row === null ? null : String(row.addition);
}

/** The administrators, as they stand, who have endorsed the addition: an endorsement by one who has since stepped down
 *  or been removed no longer counts. */
function endorsersOf(auth: Members, addition: string): readonly Actor[] {
  const endorsed = new Set(
    auth.rows(sql`SELECT voter FROM ${ENDORSEMENTS} WHERE addition = ${addition}`).map((r) => String(r.voter)),
  );
  return auth.administrators().filter((admin) => endorsed.has(admin));
}

/** Who must still endorse: every active administrator who has not. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
const outstandingOf = (auth: Members, addition: string): readonly Actor[] => {
  const endorsed = new Set<string>(endorsersOf(auth, addition));
  return auth.administrators().filter((admin) => !endorsed.has(admin));
};

/** Opens an addition, or finds the open one, for the candidate. */
function additionFor(auth: Members, tx: Transaction, candidate: Candidate, by: Actor): string {
  const held = openAddition(auth, candidate);
  if (held !== null) return held;
  const addition = auth.entry();
  exec(
    tx,
    sql`INSERT INTO ${ADDITIONS} (addition, member, proposed_by, state, made_at) VALUES (${addition},
      ${"member" in candidate ? candidate.member : null}, ${by}, 'open', ${auth.now()})`,
  );
  // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
  if ("cover" in candidate)
    exec(tx, sql`INSERT INTO ${CANDIDATES} (addition, cover) VALUES (${addition}, ${candidate.cover})`);
  return addition;
}

/** Carries the addition once every administrator has endorsed it, the caller's own endorsement being in: the member is
 *  made an administrator, or the invitation issues; before that, no invitation exists. The member keeps the capabilities
 *  they were given, which are theirs again once they administer no more. */
// canon:xr00fe — A later administrator needs the endorsement of every existing one
function carry(auth: Members, tx: Transaction, addition: string, candidate: Candidate, by: Actor): AdditionStanding {
  const outstanding = outstandingOf(auth, addition);
  const endorsers = endorsersOf(auth, addition);
  if (outstanding.length > 0) return { outstanding, added: null, invitation: null };
  let invitation: InvitationMade | null = null;
  if ("member" in candidate) {
    exec(tx, sql`UPDATE ${MEMBERS} SET administrator = 1 WHERE member = ${candidate.member}`);
    recordEvent(auth, tx, candidate.member, "administrator_added", by, null, endorsers);
    awaitNewcomer(auth, tx, by);
  } else {
    invitation = issueInvitation(auth, tx, {
      cover: candidate.cover,
      capabilities: WORKING,
      administrator: true,
      invitedBy: by,
      byOperator: false,
      through: "invitation",
      door: null,
      days: INVITATION_DAYS,
    });
  }
  exec(
    tx,
    sql`UPDATE ${ADDITIONS} SET state = 'done', closed_at = ${auth.now()}, invitation = ${invitation?.invitation ?? null}
      WHERE addition = ${addition}`,
  );
  return { outstanding: [], added: "member" in candidate ? candidate.member : null, invitation };
}

/** Refuses a member candidate who cannot be made an administrator. */
function judgeCandidate(auth: Members, candidate: Candidate) {
  if (!("member" in candidate)) return null;
  const member = auth.member(candidate.member);
  if (member === null) return refuse("member_absent");
  if (!member.active) return refuse("member_inactive");
  return member.administrator ? refuse("already_administrator") : null;
}

/** The votes cast to remove an administrator, still open, by administrators as they stand. On the founder there are none,
 *  whatever is written, so a vote once cast on them is over; nor on the last administrator, for as long as they are it. */
// canon:2yqzb2 — Only the last administrator may not step down
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
export const openVotes = (auth: Members, target: string) => {
  const current = new Set<string>(auth.administrators());
  if (current.size === 1 || auth.member(target)?.founder === true) return [];
  return auth
    .rows(sql`SELECT voter, reason, at FROM ${REMOVAL_VOTES} WHERE target = ${target} AND open = 1 ORDER BY at, seq`)
    .filter((vote) => current.has(String(vote.voter)));
};

/** The reason a carried removal is recorded with: the first still held, or that of the vote that carried it. An expunged
 *  one is empty. */
// canon:xnd1m9 — A removal is recorded with the deciders and a reason
const reasonHeld = (votes: readonly { readonly reason?: unknown }[], carrying: string): string =>
  votes.map((vote) => vote.reason).find((reason): reason is string => typeof reason === "string" && reason !== "") ??
  carrying;

/** How many administrators must vote to remove one, of as many as there are, the one concerned counted. */
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
const removalNeeds = (auth: Members): number => Math.floor(auth.administrators().length / 2) + 1;

const activeIn = (auth: Members) => (handle: Actor) => auth.member(handle)?.active === true;

/** How an open addition stands among the administrators given, who are those of now. */
const additionTally = (auth: Members, addition: string, administrators: readonly Actor[]): BallotTally =>
  tallyOf(administrators, endorsersOf(auth, addition), administrators.length, activeIn(auth));

/** Every open ballot on who administers, the oldest first. */
function openBallots(auth: Members): readonly AdministratorBallot[] {
  const administrators = auth.administrators();
  const isActive = activeIn(auth);
  const proposed = auth
    .rows(
      sql`SELECT a.addition, a.member, a.proposed_by, a.made_at, c.cover FROM ${ADDITIONS} AS a
        LEFT JOIN ${CANDIDATES} AS c ON c.addition = a.addition WHERE a.state = 'open' ORDER BY a.made_at, a.addition`,
    )
    .filter((row) => (row.member === null ? row.cover !== null : auth.member(String(row.member))?.active === true))
    .map(
      (row): AdministratorBallot => ({
        kind: "administrator_proposed",
        candidate: row.member === null ? { cover: row.cover as Cover } : { member: row.member as Actor },
        by: row.proposed_by as Actor,
        at: row.made_at as Instant,
        tally: additionTally(auth, String(row.addition), administrators),
      }),
    );
  // canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
  const removals = administrators.flatMap((member): readonly AdministratorBallot[] => {
    const votes = openVotes(auth, member);
    const [first] = votes;
    if (first === undefined) return [];
    const voters = votes.map((vote) => String(vote.voter));
    return [
      {
        kind: "administrator_removal",
        member,
        by: first.voter as Actor,
        at: first.at as Instant,
        // An expunged reason is empty.
        reason: (first.reason || null) as Remark | null,
        tally: tallyOf(administrators, voters, removalNeeds(auth), isActive),
      },
    ];
  });
  return [...proposed, ...removals].sort(oldestFirst);
}

export function administratorBallotsReader(root: MembersRoot): AdministratorBallotsReader {
  const auth = Members.of(root);
  return (ctx) => (auth.administrator(ctx).ok ? openBallots(auth) : []);
}

/** Ends a member's part in the removal votes once they no longer administer: the votes against them are over, and theirs
 *  count no more. The reason of one of theirs is held for as long as another's vote on the same administrator is open. */
// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
function closeVotes(tx: Transaction, member: string): void {
  exec(tx, sql`UPDATE ${REMOVAL_VOTES} SET open = 0 WHERE target = ${member} AND open <> 0`);
  exec(tx, sql`UPDATE ${REMOVAL_VOTES} SET open = 2 WHERE voter = ${member} AND open = 1`);
  exec(
    tx,
    sql`UPDATE ${REMOVAL_VOTES} SET open = 0 WHERE open = 2
      AND target NOT IN (SELECT o.target FROM ${REMOVAL_VOTES} AS o WHERE o.open = 1)`,
  );
}

export function provideAdministrators(auth: Members, pkg: PackageOps): Unprovided | null {
  return (
    // canon:t7ttpj — An administrator's proposal is their endorsement
    // canon:2jsg1h — The system names the voter from the session
    provide(pkg, H.endorseAdministrator, args.candidateArg, (ctx, { candidate }) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      const refused = judgeCandidate(auth, candidate);
      if (refused !== null) return refused;
      const voter = admin.value.member.member;
      const held = openAddition(auth, candidate);
      // Endorsing again carries an addition nobody must still endorse, as when the last outstanding administrator left.
      if (held !== null && endorsersOf(auth, held).includes(voter)) {
        if (outstandingOf(auth, held).length > 0) return refuse("already_endorsed");
        return auth.write(voter, (tx) => accept(carry(auth, tx, held, candidate, voter)));
      }
      return auth.write(voter, (tx) => {
        const addition = additionFor(auth, tx, candidate, voter);
        exec(tx, sql`INSERT INTO ${ENDORSEMENTS} (addition, voter, at) VALUES (${addition}, ${voter}, ${auth.now()})`);
        return accept(carry(auth, tx, addition, candidate, voter));
      });
    }) ??
    // canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
    // canon:xr00fe — A later administrator needs the endorsement of every existing one
    provide(pkg, H.proposeAdministrator, args.candidateArg, (ctx, { candidate }) => {
      const refused = judgeCandidate(auth, candidate);
      if (refused !== null) return refused;
      return auth.write(ctx.caller, (tx) => {
        const addition = additionFor(auth, tx, candidate, ctx.caller);
        // One that has every endorsement it needs still waits for an administrator to endorse again: a proposal adds nobody.
        const { awaited } = additionTally(auth, addition, auth.administrators());
        return accept({ outstanding: awaited, added: null, invitation: null });
      });
    }) ??
    // canon:6gpj97 — Removing an administrator takes a majority of all administrators
    // canon:x2qz0s — With two administrators, removing one takes both
    // canon:xnd1m9 — A removal is recorded with the deciders and a reason
    provide(pkg, H.voteAdministratorRemoval, args.removalArgs, (ctx, { member, reason }) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      const target = auth.member(member);
      if (target === null) return refuse("member_absent");
      if (!target.administrator) return refuse("not_administrator");
      if (target.founder) return refuse("founder_not_removable");
      const voter = admin.value.member.member;
      // canon:2yqzb2 — Only the last administrator may not step down
      if (auth.administrators().length === 1) return refuse("last_administrator");
      const needed = removalNeeds(auth);
      const cast = openVotes(auth, member);
      const hasVoted = cast.some((vote) => vote.voter === voter);
      // Voting again carries a removal that has its majority already, as when an administrator who had not voted left.
      if (hasVoted && cast.length < needed) return refuse("already_voted");
      return auth.write(voter, (tx): Outcome<RemovalStanding, never> => {
        if (!hasVoted)
          exec(
            tx,
            sql`INSERT INTO ${REMOVAL_VOTES} (vote, target, voter, reason, at, open, seq) VALUES (${auth.entry()}, ${member},
            ${voter}, ${reason}, ${auth.now()}, 1,
            (SELECT coalesce(max(seq), 0) + 1 FROM ${REMOVAL_VOTES}))`,
          );
        const votes = openVotes(auth, member);
        if (votes.length < needed) return accept({ votes: votes.length, needed, removed: false });
        exec(tx, sql`UPDATE ${MEMBERS} SET administrator = 0 WHERE member = ${member}`);
        closeVotes(tx, member);
        const deciders = votes.map((vote) => String(vote.voter)).sort();
        recordEvent(auth, tx, member, "administrator_removed", voter, reasonHeld(votes, reason), deciders);
        return accept({ votes: votes.length, needed, removed: true });
      });
    }) ??
    provide(pkg, H.administratorBallots, args.noArgs, (ctx) => {
      const admin = auth.administrator(ctx);
      return admin.ok ? accept(openBallots(auth)) : admin;
    }) ??
    // canon:2yqzb2 — Only the last administrator may not step down
    provide(pkg, H.stepDown, args.noArgs, (ctx) => {
      const admin = auth.administrator(ctx);
      if (!admin.ok) return admin;
      if (auth.administrators().length <= 1) return refuse("last_administrator");
      const member = admin.value.member.member;
      return auth.write(member, (tx) => {
        exec(tx, sql`UPDATE ${MEMBERS} SET administrator = 0 WHERE member = ${member}`);
        closeVotes(tx, member);
        recordEvent(auth, tx, member, "stepped_down", member);
        return accept({ member });
      });
    })
  );
}
