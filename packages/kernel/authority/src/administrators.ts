// Administrators: the addition every existing administrator endorses, the operator's proposal, the removal a majority
// of all administrators votes, and stepping down.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AdditionStanding,
  InvitationMade,
  InviteeCandidate,
  MemberCandidate,
  NotAnAdministrator,
  NotASession,
  PasswordUnconfirmed,
  RemovalStanding,
  SecretsUnready,
  SignInPaused,
} from "../contract.ts";
import * as args from "./args.ts";
import { type Authority, exec, type Session } from "./authority.ts";
import { provide, type Unprovided } from "./declare.ts";
import * as H from "./handles.ts";
import { INVITATION_DAYS, issueInvitation, recordEvent } from "./members.ts";
import { accept, refuse } from "./outcome.ts";
import { ADDITIONS, ENDORSEMENTS, MEMBERS, REMOVAL_VOTES } from "./tables.ts";
import { WORKING } from "./values.ts";

/** The caller as an administrator's own session whose password the seam of member secrets confirms. That they
 *  administer is judged before the password, so nobody else's is asked, and again after, since they may have been
 *  removed while it was confirmed. */
// canon:0ww3af — Changing administrators always asks for the member's password again
async function confirmedAdministrator(
  auth: Authority,
  ctx: CallContext,
  password: unknown,
): Promise<Outcome<Session, NotASession | NotAnAdministrator | SecretsUnready | PasswordUnconfirmed | SignInPaused>> {
  const admin = auth.administrator(ctx);
  if (!admin.ok) return admin;
  if (auth.secrets === null) return refuse("secrets_unready");
  const confirmed = await auth.secrets.confirm(ctx, password);
  return confirmed.ok ? auth.administrator(ctx) : confirmed;
}

type Candidate = MemberCandidate | InviteeCandidate;

/** The open addition of a candidate, if any. */
function openAddition(auth: Authority, candidate: Candidate): string | null {
  const row =
    "member" in candidate
      ? auth.one(sql`SELECT addition FROM ${ADDITIONS} WHERE member = ${candidate.member} AND state = 'open'`)
      : auth.one(sql`SELECT addition FROM ${ADDITIONS} WHERE cover = ${candidate.cover} AND state = 'open'`);
  return row === null ? null : String(row.addition);
}

/** The administrators, as they stand, who have endorsed the addition: an endorsement by one who has since stepped down
 *  or been removed no longer counts. */
function endorsersOf(auth: Authority, addition: string): readonly Actor[] {
  const endorsed = new Set(
    auth.rows(sql`SELECT voter FROM ${ENDORSEMENTS} WHERE addition = ${addition}`).map((r) => String(r.voter)),
  );
  return auth.administrators().filter((admin) => endorsed.has(admin));
}

/** Who must still endorse: every active administrator who has not. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
const outstandingOf = (auth: Authority, addition: string): readonly Actor[] => {
  const endorsed = new Set<string>(endorsersOf(auth, addition));
  return auth.administrators().filter((admin) => !endorsed.has(admin));
};

/** Opens an addition, or finds the open one, for the candidate. */
function additionFor(auth: Authority, tx: Transaction, candidate: Candidate, by: Actor): string {
  const held = openAddition(auth, candidate);
  if (held !== null) return held;
  const addition = auth.entry();
  exec(
    tx,
    sql`INSERT INTO ${ADDITIONS} (addition, member, cover, proposed_by, state, made_at) VALUES (${addition},
      ${"member" in candidate ? candidate.member : null}, ${"cover" in candidate ? candidate.cover : null}, ${by},
      'open', ${auth.now()})`,
  );
  return addition;
}

/** Carries the addition once every administrator has endorsed it and at least one has: the member is made an
 *  administrator, or the invitation issues; before that, no invitation exists. */
// canon:xr00fe — A later administrator needs the endorsement of every existing one
function carry(auth: Authority, tx: Transaction, addition: string, candidate: Candidate, by: Actor): AdditionStanding {
  const outstanding = outstandingOf(auth, addition);
  const endorsers = endorsersOf(auth, addition);
  if (outstanding.length > 0 || endorsers.length === 0) return { outstanding, added: null, invitation: null };
  let invitation: InvitationMade | null = null;
  if ("member" in candidate) {
    exec(
      tx,
      sql`UPDATE ${MEMBERS} SET administrator = 1, capabilities = ${JSON.stringify(WORKING)}
      WHERE member = ${candidate.member}`,
    );
    recordEvent(auth, tx, candidate.member, "administrator_added", by, null, endorsers);
  } else {
    invitation = issueInvitation(auth, tx, {
      cover: candidate.cover,
      capabilities: WORKING,
      administrator: true,
      invitedBy: by,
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
function judgeCandidate(auth: Authority, candidate: Candidate) {
  if (!("member" in candidate)) return null;
  const member = auth.member(candidate.member);
  if (member === null) return refuse("member_absent");
  if (!member.active) return refuse("member_inactive");
  return member.administrator ? refuse("already_administrator") : null;
}

/** The votes cast to remove an administrator, still open, by administrators as they stand. */
// canon:6gpj97 — Removing an administrator takes a majority of all administrators
const openVotes = (auth: Authority, target: string) => {
  const current = new Set<string>(auth.administrators());
  return auth
    .rows(sql`SELECT voter, reason FROM ${REMOVAL_VOTES} WHERE target = ${target} AND open = 1 ORDER BY at, seq`)
    .filter((vote) => current.has(String(vote.voter)));
};

/** Ends a member's part in the removal votes once they no longer administer: the votes against them, and theirs. */
const closeVotes = (tx: Transaction, member: string) =>
  exec(tx, sql`UPDATE ${REMOVAL_VOTES} SET open = 0 WHERE (target = ${member} OR voter = ${member}) AND open = 1`);

export function provideAdministrators(auth: Authority, pkg: PackageOps): Unprovided | null {
  return (
    // canon:t7ttpj — An administrator's proposal is their endorsement
    // canon:2jsg1h — The system names the voter from the session
    provide(pkg, H.endorseAdministrator, args.endorseArgs, async (ctx, { candidate, password }) => {
      const admin = await confirmedAdministrator(auth, ctx, password);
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
        return accept(carry(auth, tx, addition, candidate, ctx.caller));
      });
    }) ??
    // canon:6gpj97 — Removing an administrator takes a majority of all administrators
    // canon:x2qz0s — With two administrators, removal is impossible
    // canon:xnd1m9 — A removal is recorded with the deciders and a reason
    provide(pkg, H.voteAdministratorRemoval, args.removalArgs, async (ctx, { member, reason, password }) => {
      const admin = await confirmedAdministrator(auth, ctx, password);
      if (!admin.ok) return admin;
      const target = auth.member(member);
      if (target === null) return refuse("member_absent");
      if (!target.administrator) return refuse("not_administrator");
      const voter = admin.value.member.member;
      if (voter === member) return refuse("target_cannot_vote");
      if (openVotes(auth, member).some((vote) => vote.voter === voter)) return refuse("already_voted");
      return auth.write(voter, (tx): Outcome<RemovalStanding, never> => {
        exec(
          tx,
          sql`INSERT INTO ${REMOVAL_VOTES} (vote, target, voter, reason, at, open, seq) VALUES (${auth.entry()}, ${member},
            ${voter}, ${reason}, ${auth.now()}, 1,
            (SELECT coalesce(max(seq), 0) + 1 FROM ${REMOVAL_VOTES}))`,
        );
        const votes = openVotes(auth, member);
        const needed = Math.floor(auth.administrators().length / 2) + 1;
        if (votes.length < needed) return accept({ votes: votes.length, needed, removed: false });
        exec(tx, sql`UPDATE ${MEMBERS} SET administrator = 0 WHERE member = ${member}`);
        closeVotes(tx, member);
        const deciders = votes.map((vote) => String(vote.voter)).sort();
        recordEvent(auth, tx, member, "administrator_removed", voter, String(votes[0]?.reason ?? reason), deciders);
        return accept({ votes: votes.length, needed, removed: true });
      });
    }) ??
    // canon:2yqzb2 — Only the last administrator may not step down
    provide(pkg, H.stepDown, args.passwordArg, async (ctx, { password }) => {
      const admin = await confirmedAdministrator(auth, ctx, password);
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
