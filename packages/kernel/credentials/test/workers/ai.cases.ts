// AI credentials and runs through credentials' ops in workerd: minting, revoking and listing credentials, what sight
// each carries, and opening, reading and closing runs.
import assert from "node:assert/strict";
import { deactivateMember, type ProjectId, reactivateMember } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  aiCredentials,
  closeRun,
  mintAiCredential,
  openRun,
  type RunContext,
  type RunId,
  revokeAiCredential,
  runOf,
} from "../../contract.ts";
import { AI_CREDENTIALS } from "../../src/tables.ts";
import { actor, DAY, refusedWith, world } from "./support.ts";

const QUESTION = "QUES-2026-abcdefgh12345678" as Id<string>;

/** A world with the founder `fay`, an administrator, and the member `ann`, each signed in. */
async function team(state: DurableObjectState) {
  const w = world(state);
  const fay = await w.founded();
  const ann = await w.member("ann", fay);
  const mint = async (session: string, principal: "self" | "team" = "self", days = 30) =>
    w.done(session, mintAiCredential, { principal, scope: "assemble what is known", days });
  return { w, fay, ann, mint };
}

export const Cases = casesObject({
  // canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
  // canon:2rav70 — Mint an AI credential
  "a member mints a credential naming its principal, answered once and kept only as its digest": async (state) => {
    const { w, ann, mint } = await team(state);
    const minted = await mint(ann, "self", 30);
    assert.match(minted.secret, /^csa_[0-9a-f]{64}$/);
    assert.deepEqual(
      { ...minted.credential },
      {
        id: minted.credential.id,
        principal: "ann",
        mintedBy: "ann",
        scope: "assemble what is known",
        expires: new Date(w.clock.now() + 30 * DAY).toISOString(),
        revoked: false,
      },
    );
    assert.ok(!w.everything().includes(minted.secret.slice(4)));
    assert.equal(w.rows(sql`SELECT COUNT(*) AS n FROM ${AI_CREDENTIALS}`)[0]?.n, 1);
    refusedWith(
      await w.act(minted.secret, mintAiCredential, { principal: "self", scope: "x", days: 1 }),
      "assistant_fenced",
    );
  },

  "a term outside one to 365 whole days, an unknown principal or no scope is refused, minting nothing": async (
    state,
  ) => {
    const { w, ann } = await team(state);
    const before = w.snapshot();
    const tried = (args: unknown) => w.code(ann, mintAiCredential, args as never);
    for (const days of [0, 366, 1.5, -1, "7", null])
      assert.equal(await tried({ principal: "self", scope: "look", days }), "term_malformed", String(days));
    assert.equal(await tried({ principal: "self", scope: "look" }), "arguments_malformed");
    assert.equal(await tried({ principal: "ann", scope: "look", days: 7 }), "arguments_malformed");
    assert.equal(await tried({ principal: "self", scope: "  ", days: 7 }), "arguments_malformed");
    assert.equal(w.snapshot(), before);
    for (const days of [1, 365]) assert.equal(await tried({ principal: "self", scope: "look", days }), "accepted");
  },

  // canon:fpr392 — An AI credential acts for the principal it was minted for: a member or the team
  "only an administrator mints for the team, and that credential acts for no member": async (state) => {
    const { w, fay, ann, mint } = await team(state);
    assert.equal(
      await w.code(ann, mintAiCredential, { principal: "team", scope: "look", days: 7 }),
      "not_an_administrator",
    );
    const minted = await mint(fay, "team");
    assert.deepEqual([minted.credential.principal, minted.credential.mintedBy], ["team", "fay"]);
    const ctx = await w.admit(minted.secret);
    assert.deepEqual([ctx.caller, ctx.class], [`ai:${minted.credential.id}`, "assistant"]);
  },

  // canon:86wenk — An AI credential sees no more than the one it acts for
  // canon:m3rm3b — An AI credential minted for the team sees only the team-wide record, never a project's own thinking
  "a member's credential carries the member's working sight, and the team's carries none": async (state) => {
    const { w, fay, ann, mint } = await team(state);
    const project = await w.project(fay, "Housing costs");
    const other = await w.project(fay, "Transit");
    await w.joined(project, fay, "ann", ann);
    await w.joined(other, fay, "ann", ann, false);
    const own = await w.admit((await mint(ann)).secret);
    assert.deepEqual(own.sight, { projects: [project], skeleton: [other], administers: false });
    const founders = await w.admit((await mint(fay)).secret);
    assert.deepEqual(founders.sight.projects, [project, other].sort(), "the projects she works in");
    const teams = await w.admit((await mint(fay, "team")).secret);
    assert.deepEqual(teams.sight, { projects: [], skeleton: [], administers: false });
    const anns = await mint(ann);
    await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
    refusedWith(await w.admitted(anns.secret), "sight_member_inactive", "deactivation ends her credential's access");
    await w.done(fay, reactivateMember, { member: actor("ann") });
    refusedWith(await w.admitted(anns.secret), "credential_revoked", "and it stays revoked once she is reactivated");
  },

  // canon:szpcqh — A member is never deleted
  "a deactivated member's credential is revoked at its next call, and the team's credentials they minted stay": async (
    state,
  ) => {
    const { w, fay, ann, mint } = await team(state);
    const own = await mint(ann);
    await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
    const teams = await mint(fay, "team");
    refusedWith(await w.admitted(own.secret), "sight_member_inactive");
    assert.notEqual(
      w.rows(sql`SELECT revoked_at FROM ${AI_CREDENTIALS} WHERE credential = ${own.credential.id}`)[0]?.revoked_at,
      null,
    );
    refusedWith(await w.admitted(own.secret), "credential_revoked");
    assert.equal((await w.admit(teams.secret)).class, "assistant");
  },

  "a credential past its term is refused as expired, and a revoked one as revoked": async (state) => {
    const { w, ann, mint } = await team(state);
    const minted = await mint(ann, "self", 1);
    w.clock.advance(DAY - 1);
    assert.equal((await w.admit(minted.secret)).caller, `ai:${minted.credential.id}`);
    w.clock.advance(1);
    refusedWith(await w.admitted(minted.secret), "credential_expired");
    const again = await w.signedIn("ann");
    const live = await mint(again);
    await w.done(again, revokeAiCredential, { credential: live.credential.id });
    refusedWith(await w.admitted(live.secret), "credential_revoked");
  },

  "a member revokes the credentials they minted, an administrator the team's too, and nobody another's": async (
    state,
  ) => {
    const { w, fay, ann, mint } = await team(state);
    const anns = await mint(ann);
    const fays = await mint(fay);
    const teams = await mint(fay, "team");
    const before = w.snapshot();
    for (const credential of [fays.credential.id, teams.credential.id, "0123456789abcdef"])
      assert.equal(await w.code(ann, revokeAiCredential, { credential: credential as never }), "ai_credential_absent");
    assert.equal(await w.code(fay, revokeAiCredential, { credential: anns.credential.id }), "ai_credential_absent");
    assert.equal(await w.code(ann, revokeAiCredential, { credential: "x" as never }), "arguments_malformed");
    assert.equal(w.snapshot(), before);
    const revoked = await w.done(ann, revokeAiCredential, { credential: anns.credential.id });
    assert.equal(revoked.revoked, true);
    assert.deepEqual(await w.done(ann, revokeAiCredential, { credential: anns.credential.id }), revoked, "twice");
    assert.equal((await w.done(fay, revokeAiCredential, { credential: teams.credential.id })).revoked, true);
  },

  "the list holds the credentials the caller minted, and to an administrator the team's, never a secret": async (
    state,
  ) => {
    const { w, fay, ann, mint } = await team(state);
    const anns = await mint(ann);
    w.clock.advance(1000);
    const fays = await mint(fay);
    w.clock.advance(1000);
    const teams = await mint(fay, "team");
    assert.deepEqual(await w.look(ann, aiCredentials, {}), [anns.credential]);
    assert.deepEqual(await w.look(fay, aiCredentials, {}), [fays.credential, teams.credential]);
    assert.ok(!JSON.stringify(await w.look(fay, aiCredentials, {})).includes("csa_"));
    refusedWith(await w.act(anns.secret, aiCredentials, {}), "class_refused");
  },

  // canon:4d7cme — A run names its context, a question or a project
  "a run over a project needs its principal joined, and over a question consults no project": async (state) => {
    const { w, fay, ann, mint } = await team(state);
    const joined = await w.project(fay, "Housing costs");
    const invited = await w.project(fay, "Transit");
    const unseen = await w.project(fay, "Parks");
    await w.joined(joined, fay, "ann", ann);
    await w.joined(invited, fay, "ann", ann, false);
    const { secret, credential } = await mint(ann);
    const open = (context: RunContext, by = secret) => w.act(by, openRun, { context });
    const run = await w.look(secret, openRun, { context: { kind: "project", item: joined } });
    assert.deepEqual(
      { ...run, context: { ...run.context } },
      {
        id: run.id,
        credential: credential.id,
        principal: "ann",
        context: { kind: "project", item: joined },
        opened: new Date(w.clock.now()).toISOString(),
        closed: null,
      },
    );
    refusedWith(await open({ kind: "project", item: invited }), "not_joined_participant");
    refusedWith(await open({ kind: "project", item: unseen }), "context_absent", "a project she cannot see");
    refusedWith(await open({ kind: "project", item: "PROJ-2026-0000000000000000" as ProjectId }), "context_absent");
    const asked = await w.look(secret, openRun, { context: { kind: "question", item: QUESTION } });
    assert.deepEqual({ ...asked.context }, { kind: "question", item: QUESTION });
    const teams = await mint(fay, "team");
    refusedWith(await open({ kind: "project", item: joined }, teams.secret), "context_absent", "the team sees none");
    assert.equal(
      (await w.look(teams.secret, openRun, { context: { kind: "question", item: QUESTION } })).principal,
      "team",
    );
    refusedWith(await w.act(ann, openRun, { context: { kind: "question", item: QUESTION } }), "class_refused");
  },

  // canon:388sqf — A run's context kind must match the item it names
  "a context whose kind does not match its item answers as absent, and one of no kind is malformed": async (state) => {
    const { w, fay, ann, mint } = await team(state);
    const project = await w.project(fay, "Housing costs");
    await w.joined(project, fay, "ann", ann);
    const { secret } = await mint(ann);
    const open = (context: unknown) => w.code(secret, openRun, { context: context as RunContext });
    assert.equal(await open({ kind: "question", item: project }), "context_absent");
    assert.equal(await open({ kind: "project", item: QUESTION }), "context_absent");
    for (const context of [
      { kind: "finding", item: QUESTION },
      { kind: "project", item: "not an id" },
      { kind: "question", item: 7 },
      null,
    ])
      assert.equal(await open(context), "arguments_malformed", JSON.stringify(context));
  },

  // canon:r5nsz0 — A run is driven and closed only by its principal
  // canon:fxhvg0 — A run is resumed only under the credential that opened it
  "a run is read and closed only by its principal's session or the credential that opened it": async (state) => {
    const { w, fay, ann, mint } = await team(state);
    const { secret } = await mint(ann);
    const second = (await mint(ann)).secret;
    const fays = (await mint(fay)).secret;
    const run = await w.look(secret, openRun, { context: { kind: "question", item: QUESTION } });
    const of = (who: unknown, id: RunId = run.id) => w.code(who, runOf, { run: id });
    assert.equal(await of(secret), "accepted");
    assert.equal(await of(ann), "accepted");
    for (const who of [second, fay, fays]) assert.equal(await of(who), "run_absent", "another credential or member");
    assert.equal(await of(secret, "0123456789abcdef" as RunId), "run_absent");
    for (const who of [second, fay, fays]) assert.equal(await w.code(who, closeRun, { run: run.id }), "run_absent");
    const closed = await w.look(ann, closeRun, { run: run.id });
    assert.equal(closed.closed, new Date(w.clock.now()).toISOString());
    assert.equal(await w.code(secret, closeRun, { run: run.id }), "run_closed");
    assert.equal((await w.look(secret, runOf, { run: run.id })).closed, closed.closed);
    const another = await w.look(secret, openRun, { context: { kind: "question", item: QUESTION } });
    assert.equal((await w.look(secret, closeRun, { run: another.id })).id, another.id, "its credential closes it");
  },

  // canon:r5nsz0 — A run is driven and closed only by its principal
  // canon:fxhvg0 — A run is resumed only under the credential that opened it
  "a run the team's credential opened is driven by that credential alone": async (state) => {
    const { w, fay, mint } = await team(state);
    const { secret } = await mint(fay, "team");
    const other = (await mint(fay, "team")).secret;
    const run = await w.look(secret, openRun, { context: { kind: "question", item: QUESTION } });
    assert.equal(await w.code(fay, runOf, { run: run.id }), "run_absent", "no member's session is the team");
    assert.equal(await w.code(fay, closeRun, { run: run.id }), "run_absent");
    assert.equal(await w.code(other, runOf, { run: run.id }), "run_absent", "another of the team's credentials");
    assert.equal(await w.code(other, closeRun, { run: run.id }), "run_absent");
    assert.equal(await w.code(secret, closeRun, { run: run.id }), "accepted");
  },
});
