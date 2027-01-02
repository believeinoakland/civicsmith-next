// The sight producer ops registers: what a caller may see, read from the record as it stands when the call starts.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { MemberStanding } from "@civicsmith/kernel-members";
import type { ResolvedCaller, Sight, SightProducer } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { SightCode, SightMemberAbsent, SightMemberInactive } from "../contract.ts";
import type { Authority } from "./authority.ts";
import { accept, refuse } from "./outcome.ts";
import { participantRow } from "./seen.ts";
import { PARTICIPANTS, PROJECTS } from "./tables.ts";

const NOTHING: Sight = { projects: [], skeleton: [], administers: false };
const EVERYTHING: Sight = { projects: "all", skeleton: [], administers: false };

// The sight of a member's session. What administering adds is only read: it opens nothing limited to those projects.
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:a1sssq — An invited member sees the skeleton; a joined one works
// canon:cpep47 — Administrators and the founder see every discoverable project in full
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
function memberSight(auth: Authority, member: Actor): Outcome<Sight, SightCode> {
  const standing = activeMember(auth, member);
  if (!standing.ok) return standing;
  const row = standing.value;
  const taking = auth.rows(sql`SELECT project, state FROM ${PARTICIPANTS} WHERE member = ${member} ORDER BY project`);
  const joined = new Set(taking.filter((r) => r.state === "joined").map((r) => String(r.project)));
  const projects = new Set(joined);
  if (row.administrator || row.founder)
    for (const r of auth.rows(sql`SELECT project FROM ${PROJECTS} WHERE sight = 'discoverable'`))
      projects.add(String(r.project));
  const skeleton = taking.map((r) => String(r.project)).filter((project) => !projects.has(project));
  const seen = [...projects].sort() as Id<string>[];
  const readsOnly = seen.filter((project) => !joined.has(project));
  const sight: Sight = { projects: seen, skeleton: skeleton as Id<string>[], administers: row.administrator };
  return accept(readsOnly.length === 0 ? sight : { ...sight, readsOnly });
}

// canon:szpcqh — A member is never deleted
function activeMember(
  auth: Authority,
  member: Actor,
): Outcome<MemberStanding, SightMemberAbsent | SightMemberInactive> {
  const row = auth.member(member);
  if (row === null) return refuse("sight_member_absent");
  return row.active ? accept(row) : refuse("sight_member_inactive");
}

// The sight of an AI credential: at most the project its run is over, and that only while the member it acts for has
// joined it. Nothing of the member's custody or administration comes with it.
// canon:86wenk — An AI credential sees no more than the one it acts for
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:15nf6d — The assistant is a named non-member, and its credential holds no capabilities
// canon:m3rm3b — An AI credential minted for the team sees only the team-wide record, never a project's own thinking
function assistantSight(auth: Authority, { actsFor, run }: ResolvedCaller): Outcome<Sight, SightCode> {
  if (actsFor !== null) {
    const member = activeMember(auth, actsFor);
    if (!member.ok) return member;
  }
  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:50n2r8 — Keep-away binds every account
  if (auth.keepAway === null) return refuse("keep_away_unready");
  const kept = auth.keepAway();
  if (kept === null) return refuse("keep_away_unreadable");
  if (kept.team) return refuse("team_kept_away");
  if (actsFor === null || run === undefined || run === null || run.context.kind !== "project") return accept(NOTHING);
  const project = run.context.item;
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  if (kept.projects.some((away) => away === project)) return accept(NOTHING);
  if (participantRow(auth, project, actsFor)?.joined !== true) return accept(NOTHING);
  // What is limited to this project and to another whose material is kept from AI is kept away too.
  const sight: Sight = { projects: [project], skeleton: [], administers: false };
  return accept(kept.projects.length === 0 ? sight : { ...sight, keptAway: kept.projects });
}

export function sightProducer(auth: Authority): SightProducer<SightCode> {
  return (caller: ResolvedCaller) => {
    switch (caller.class) {
      // canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
      // canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
      case "scheduler":
      case "operator":
        return accept(EVERYTHING);
      case "assistant":
        return assistantSight(auth, caller);
      case "interface":
        return caller.actsFor === null ? refuse("sight_member_absent") : memberSight(auth, caller.actsFor);
      default:
        return accept(NOTHING);
    }
  };
}
