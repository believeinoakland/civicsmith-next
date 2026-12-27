// The ballots on who owns a project: who has a part in each, how many must act, the votes that count, and how one stands.
import type { Instant } from "@civicsmith/kernel-grammar";
import { tallyOf } from "@civicsmith/kernel-members";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { OwnershipWaiting } from "../contract.ts";
import type { Authority } from "./authority.ts";
import { ownersOf } from "./seen.ts";
import { OWNER_VOTES } from "./tables.ts";

/** The votes on an ownership change cast by the project's owners as they stand: a vote by one whose ownership has
 *  since ended no longer counts. */
// canon:bwh1tx — Removing an owner takes a majority of all owners
export const votersOf = (auth: Authority, project: string, kind: "add" | "remove", target: string) => {
  const owners = new Set<string>(ownersOf(auth, project));
  return auth
    .rows(
      sql`SELECT voter, reason, at FROM ${OWNER_VOTES} WHERE project = ${project} AND kind = ${kind} AND target = ${target}
        ORDER BY at, seq`,
    )
    .filter((vote) => owners.has(String(vote.voter)));
};

/** Who has a part in a ballot on an owner, active or not, how many of them must act, and the votes that count. */
export type OwnerBallot = {
  readonly eligible: readonly Actor[];
  readonly needed: number;
  readonly votes: readonly Row[];
};

/** Who may vote to remove an owner, how many must, and the votes that count: a majority of all owners, the target
 *  counted and not voting; of exactly two, both. A vote the target cast while they were one of two counts no longer once
 *  there are more. */
// canon:bwh1tx — Removing an owner takes a majority of all owners
export function removalBallot(auth: Authority, project: string, target: string): OwnerBallot {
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
export function additionBallot(auth: Authority, project: string, target: string): OwnerBallot {
  const eligible = ownersOf(auth, project);
  return { eligible, needed: eligible.length, votes: votersOf(auth, project, "add", target) };
}

/** How a ballot stands while it waits, or `null` where no vote on it counts. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
export function standingBallot(auth: Authority, { eligible, needed, votes }: OwnerBallot): OwnershipWaiting | null {
  const [first] = votes;
  if (first === undefined) return null;
  const voters = votes.map((vote) => vote.voter as Actor);
  return {
    by: first.voter as Actor,
    at: first.at as Instant,
    tally: tallyOf(eligible, voters, needed, (handle) => auth.member(handle)?.active === true),
  };
}
