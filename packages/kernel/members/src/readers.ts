// The readers the composition root gives other packages: who keeps custody, whether the caller is the founder or holds
// contribute, whether a member is active or contributes, every active member, a member's cover, when they joined, whether
// they were one at an instant, since when they administer, when they last left, and whether anybody did within a time.
// Each is read from the record at every call.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type {
  ActiveMemberReader,
  ActiveMembersReader,
  AdministratorSinceReader,
  ContributeReader,
  Cover,
  CoverReader,
  CustodyReader,
  DepartureWithinReader,
  FounderReader,
  LastDepartureReader,
  MemberContributesReader,
  MemberSinceReader,
  MembersRoot,
  MemberThenReader,
} from "../contract.ts";
import { capabilitiesOf, Members } from "./state.ts";
import { COVERS, MEMBER_EVENTS, MEMBERS } from "./tables.ts";

export function custodyReader(root: MembersRoot): CustodyReader {
  const auth = Members.of(root);
  return () => {
    const founder = auth.one(sql`SELECT member FROM ${MEMBERS} WHERE founder = 1 AND active = 1`);
    return { administrators: auth.administrators(), founder: founder === null ? null : (founder.member as Actor) };
  };
}

// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
export function founderReader(root: MembersRoot): FounderReader {
  const auth = Members.of(root);
  return (ctx) => {
    const session = auth.session(ctx);
    return session.ok && session.value.member.founder;
  };
}

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export function activeMemberReader(root: MembersRoot): ActiveMemberReader {
  const auth = Members.of(root);
  return (member) => auth.member(member)?.active === true;
}

export function activeMembersReader(root: MembersRoot): ActiveMembersReader {
  const auth = Members.of(root);
  return () => auth.activeMembers();
}

// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export function coverReader(root: MembersRoot): CoverReader {
  const auth = Members.of(root);
  return (member, at) => {
    const cover = (auth.member(member)?.cover as Cover | undefined) ?? null;
    if (cover === null || at === undefined) return cover;
    const given = auth.one(sql`SELECT given_at FROM ${COVERS} WHERE member = ${member}`)?.given_at ?? null;
    return given !== null && String(given) > at ? null : cover;
  };
}

// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
export function memberContributesReader(root: MembersRoot): MemberContributesReader {
  const auth = Members.of(root);
  return (handle) => {
    const member = auth.member(handle);
    return member?.active === true && capabilitiesOf(member).includes("contribute");
  };
}

// The same test every op gating on a capability makes: a member's own session, active, holding it.
// canon:16bxxq — Capabilities gate a session, not a credential
export function contributeReader(root: MembersRoot): ContributeReader {
  const auth = Members.of(root);
  return (ctx) => {
    const session = auth.session(ctx);
    return session.ok && auth.holds(session.value, "contribute").ok;
  };
}

// canon:szpcqh — A member is never deleted
export function lastDepartureReader(root: MembersRoot): LastDepartureReader {
  const auth = Members.of(root);
  return (member) => auth.member(member)?.deactivatedAt ?? null;
}

// canon:a6c3f3 — A member chooses a handle, unique across the copy
export function memberSinceReader(root: MembersRoot): MemberSinceReader {
  const auth = Members.of(root);
  return (member) => auth.member(member)?.joinedAt ?? null;
}

// canon:szpcqh — A member is never deleted
export function memberThenReader(root: MembersRoot): MemberThenReader {
  const auth = Members.of(root);
  return (member, at) => {
    const before = auth
      .rows(
        sql`SELECT event, at FROM ${MEMBER_EVENTS} WHERE member = ${member}
          AND event IN ('claimed', 'enrolled', 'deactivated', 'reactivated')`,
      )
      .map((row) => ({ left: row.event === "deactivated", on: Date.parse(String(row.at)) }))
      .filter(({ on }) => on < Date.parse(at));
    // Of two changes at one instant a leaving counts.
    const last = Math.max(...before.map(({ on }) => on));
    return before.length > 0 && !before.some(({ left, on }) => left && on === last);
  };
}

// canon:xr00fe — A later administrator needs the endorsement of every existing one
export function administratorSinceReader(root: MembersRoot): AdministratorSinceReader {
  const auth = Members.of(root);
  return (handle) => {
    const member = auth.member(handle);
    if (member?.active !== true || !member.administrator) return null;
    // The founder administers from the claim on, and anybody else, or the founder anew, from being added. A team's copy
    // without its administrators' signature comes back without these events.
    const began = auth.one(
      sql`SELECT max(at) AS at FROM ${MEMBER_EVENTS} WHERE member = ${handle}
        AND event IN ('claimed', 'administrator_added')`,
    );
    return (began?.at ?? null) as Instant | null;
  };
}

// canon:szpcqh — A member is never deleted
export function departureWithinReader(root: MembersRoot): DepartureWithinReader {
  const auth = Members.of(root);
  // As the events are written, so that their texts can be compared.
  const written = (at: Instant) => instantAt(Date.parse(at), "millisecond");
  return (from, until) => {
    const first = auth.one(
      sql`SELECT min(at) AS at FROM ${MEMBER_EVENTS} WHERE event = 'deactivated' AND at >= ${written(from)} AND at < ${written(until)}`,
    );
    return (first?.at ?? null) as Instant | null;
  };
}
