// The sight producer ops registers: what a caller may see, read from the record as it stands when the call starts.
import type { Id } from "@civicsmith/kernel-grammar";
import type { ResolvedCaller, Sight, SightProducer } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { SightCode } from "../contract.ts";
import type { Authority } from "./authority.ts";
import { accept, refuse } from "./outcome.ts";
import { PARTICIPANTS, PROJECTS } from "./tables.ts";

const NOTHING: Sight = { projects: [], skeleton: [], administers: false };
const EVERYTHING: Sight = { projects: "all", skeleton: [], administers: false };

// The sight of a member's session, or of an assistant acting for them, which carries no custody: an assistant's sight
// holds only the projects its member works in, so a project in it is one its member has joined.
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:a1sssq — An invited member sees the skeleton; a joined one works
// canon:cpep47 — Administrators and the founder see every discoverable project in full
// canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
function memberSight(auth: Authority, member: Actor, custody: boolean) {
  const row = auth.member(member);
  if (row === null) return refuse("sight_member_absent");
  // canon:szpcqh — A member is never deleted
  if (!row.active) return refuse("sight_member_inactive");
  const taking = auth.rows(sql`SELECT project, state FROM ${PARTICIPANTS} WHERE member = ${member} ORDER BY project`);
  const projects = new Set(taking.filter((r) => r.state === "joined").map((r) => String(r.project)));
  if (custody && (row.administrator || row.founder))
    for (const r of auth.rows(sql`SELECT project FROM ${PROJECTS} WHERE sight = 'discoverable'`))
      projects.add(String(r.project));
  const skeleton = taking.map((r) => String(r.project)).filter((project) => !projects.has(project));
  return accept({
    projects: [...projects].sort() as Id<string>[],
    skeleton: skeleton as Id<string>[],
    administers: row.administrator,
  });
}

export function sightProducer(auth: Authority): SightProducer<SightCode> {
  return (caller: ResolvedCaller) => {
    switch (caller.class) {
      // canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
      // canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
      case "scheduler":
      case "operator":
        return accept(EVERYTHING);
      // canon:86wenk — An AI credential sees no more than the one it acts for
      // canon:m3rm3b — An AI credential minted for the team sees only the team-wide record, never a project's own thinking
      case "assistant":
        return caller.actsFor === null ? accept(NOTHING) : memberSight(auth, caller.actsFor, false);
      case "interface":
        return caller.actsFor === null ? refuse("sight_member_absent") : memberSight(auth, caller.actsFor, true);
      default:
        return accept(NOTHING);
    }
  };
}
