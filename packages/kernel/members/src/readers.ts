// The readers the composition root gives other packages: who keeps custody, whether the caller is the founder or holds
// contribute, whether a member is active or contributes, every active member, a member's cover, when they joined, and when they last left.
// Each is read from the record at every call.
import { type Actor, sql } from "@civicsmith/kernel-store";
import type {
  ActiveMemberReader,
  ActiveMembersReader,
  ContributeReader,
  Cover,
  CoverReader,
  CustodyReader,
  FounderReader,
  LastDepartureReader,
  MemberContributesReader,
  MemberSinceReader,
  MembersRoot,
} from "../contract.ts";
import { capabilitiesOf, Members } from "./state.ts";
import { COVERS, MEMBERS } from "./tables.ts";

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
