// The class resolver ops registers: who a presented credential is, and in which class it reaches the ops.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ClassResolver, ResolvedCaller } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type { ResolveCode, RunId, SchedulerCredential, SessionId } from "../contract.ts";
import { contextOfRow } from "./ai.ts";
import { awayMember } from "./away.ts";
import type { Credentials } from "./credentials.ts";
import { aiCaller, OPERATOR, SCHEDULER, STRANGER } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { AI_FORM, renewSession, SESSION_FORM } from "./passwords.ts";
import { digestOf, sameDigest } from "./secrets.ts";
import { AI_CREDENTIALS, BEARERS, RUNS, SESSIONS } from "./tables.ts";

const machine = (caller: Actor, which: "stranger" | "scheduler" | "operator"): ResolvedCaller => ({
  caller,
  class: which,
  actsFor: null,
  session: null,
});

/** A session presented: its member in the interface class, its term renewed by the use. A deactivated member's session
 *  is ended, not renewed, and resolves this once more, so that sight refuses the call for the reason it has; one issued
 *  before its member's latest deactivation is refused once they are active again. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:szpcqh — A member is never deleted
function session(cr: Credentials, presented: string): Outcome<ResolvedCaller, ResolveCode> {
  const row = cr.one(sql`SELECT * FROM ${SESSIONS} WHERE digest = ${digestOf(presented)}`);
  if (row === null) return refuse("credential_unknown");
  if (row.ended_at !== null) return refuse("credential_revoked");
  if (cr.past(row.ends_at)) return refuse("credential_expired");
  const member = row.member as Actor;
  if (cr.stillActive(member)) {
    if (cr.issuedBefore(member, row.issued_at)) return refuse("credential_revoked");
    renewSession(cr, String(row.session), member, String(row.issued_at), String(row.used_at));
  }
  return accept({ caller: member, class: "interface", actsFor: member, session: row.session as SessionId });
}

/** A bearer of an AI credential presented: the credential itself in the assistant's class, for its run, acting for its
 *  principal, or for no member where that is the team. A closed run ends its credential. One whose member is
 *  deactivated is revoked, and resolves this once more, so that sight refuses the call for the reason it has; one
 *  minted before its member's latest deactivation is refused once they are active again. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:fpr392 — An AI credential acts for the principal it was minted for: a member or the team
// canon:szpcqh — A member is never deleted
function aiCredential(cr: Credentials, presented: string): Outcome<ResolvedCaller, ResolveCode> {
  const row = cr.one(
    sql`SELECT c.credential, c.principal, c.minted_at, c.revoked_at, b.ends_at, r.run, r.kind, r.item, r.closed_at
      FROM ${BEARERS} b JOIN ${AI_CREDENTIALS} c ON c.credential = b.credential
      JOIN ${RUNS} r ON r.credential = b.credential WHERE b.digest = ${digestOf(presented)}`,
  );
  if (row === null) return refuse("credential_unknown");
  if (row.revoked_at !== null || row.closed_at !== null) return refuse("credential_revoked");
  // A bearer never outlives its credential's term, so its own end is the only one asked.
  if (cr.past(row.ends_at)) return refuse("credential_expired");
  if (row.principal !== null) {
    const principal = String(row.principal);
    if (cr.stillActive(principal) && cr.issuedBefore(principal, row.minted_at)) return refuse("credential_revoked");
  }
  return accept({
    caller: aiCaller(String(row.credential)),
    class: "assistant",
    actsFor: (row.principal ?? null) as Actor | null,
    session: null,
    run: { id: row.run as RunId, context: contextOfRow(row) },
  });
}

/** Takes credentials at run time, the scheduler's credential and the digest of the operator's live token (or `null`
 *  when none is set), and returns the resolver. What `awayCredentials` made resolves to its member, away. A credential
 *  resolves only to its own class; any other string, a probe's or a bearer token in a member's name, is no credential
 *  this package issued. */
// canon:ca16ch — The credential that delivers an act decides when the record changes
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
// canon:f2erec — Session and machine credential
export function classResolver(
  cr: Credentials,
  scheduler: SchedulerCredential,
  operator: string | null,
): ClassResolver<ResolveCode> {
  return async (presented) => {
    if (presented === undefined) return accept(machine(STRANGER, "stranger"));
    if (presented === scheduler) return accept(machine(SCHEDULER, "scheduler"));
    // Whether the member is active, and what they see, is judged as the call is made, by whoever produces sight.
    // canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
    const away = awayMember(cr, presented);
    if (away !== null) return accept({ caller: away, class: "interface", actsFor: away, session: null, away: true });
    if (typeof presented !== "string" || presented === "") return refuse("credential_malformed");
    if (operator !== null && sameDigest(digestOf(presented), operator)) return accept(machine(OPERATOR, "operator"));
    if (SESSION_FORM.test(presented)) return session(cr, presented);
    if (AI_FORM.test(presented)) return aiCredential(cr, presented);
    if (/^cs[a-z]_/u.test(presented)) return refuse("credential_malformed");
    return refuse("credential_unknown");
  };
}
