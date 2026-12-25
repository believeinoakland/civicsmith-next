// What `kernel/authority` asks of the members, each answered at once from the record as it stands.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { MemberRostered, MemberStanding, MembersAsked } from "../contract.ts";
import { groundRefused } from "./expunge.ts";
import { factsOf } from "./members.ts";
import { accept, refuse } from "./outcome.ts";
import { capabilitiesOf, type MemberRow, type Members, memberOf, type Session } from "./state.ts";
import { MEMBERS } from "./tables.ts";

const standingOf = (row: MemberRow): MemberStanding => ({
  member: row.member,
  active: row.active,
  administrator: row.administrator,
  founder: row.founder,
  capabilities: capabilitiesOf(row),
  deactivatedAt: row.deactivatedAt,
});

const ofSession = <C extends string>(session: Outcome<Session, C>): Outcome<MemberStanding, C> =>
  session.ok ? accept(standingOf(session.value.member)) : session;

/** A member as the roster shows them, always with the cover, but for their projects. */
// canon:dbway1 — Joins by website or link are listed for the administrators
const rosteredOf = (auth: Members, row: MemberRow): MemberRostered => ({
  ...factsOf(auth, row, true),
  invitedBy: row.invitedBy,
  through: row.through as MemberRostered["through"],
});

export const askedOf = (auth: Members): MembersAsked => ({
  standing: (member) => {
    const row = auth.member(member);
    return row === null ? null : standingOf(row);
  },
  session: (ctx) => ofSession(auth.session(ctx)),
  holding: (ctx, capability) => {
    const session = auth.session(ctx);
    if (!session.ok) return session;
    const held = auth.holds(session.value, capability);
    return held.ok ? ofSession(session) : held;
  },
  administering: (ctx) => ofSession(auth.administrator(ctx)),
  rostered: () =>
    auth.rows(sql`SELECT * FROM ${MEMBERS} ORDER BY member`).map((row) => rosteredOf(auth, memberOf(row))),
  grounded: (ground) => {
    const refused = groundRefused(auth, ground);
    return refused === null ? accept(true) : refuse(refused);
  },
});
