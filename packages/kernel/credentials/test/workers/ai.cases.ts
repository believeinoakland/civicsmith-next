// AI credentials and runs through credentials' ops in workerd: minting, revoking and listing credentials, opening,
// reading and closing runs, what sight each carries, and the bearers they are worked under.
import assert from "node:assert/strict";
import {
  createProject,
  deactivateMember,
  type ProjectId,
  type ProjectName,
  reactivateMember,
  removeParticipant,
} from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiCredentialId,
  aiCredentials,
  closeRun,
  exploringRuns,
  mintAiCredential,
  openRun,
  type RunContext,
  type RunId,
  registerQuestionCheck,
  revokeAiCredential,
  runOf,
  runSubjectOf,
} from "../../contract.ts";
import { AI_CREDENTIALS, RUNS } from "../../src/tables.ts";
import { actor, DAY, HOUR, QUESTION, refusedWith, value, world } from "./support.ts";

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
  // canon:g3cdbq — The secret of an AI credential is held by the system and shown to nobody
  "a member mints a credential naming its principal, and is answered nothing the assistant could present": async (
    state,
  ) => {
    const { w, ann, mint } = await team(state);
    const minted = await mint(ann, "self", 30);
    assert.deepEqual(
      { ...minted },
      {
        id: minted.id,
        principal: "ann",
        mintedBy: "ann",
        scope: "assemble what is known",
        expires: new Date(w.clock.now() + 30 * DAY).toISOString(),
        revoked: false,
      },
    );
    assert.equal(w.rows(sql`SELECT COUNT(*) AS n FROM ${AI_CREDENTIALS}`)[0]?.n, 1);
    refusedWith(
      await w.act((await w.assistant(ann)).bearer, mintAiCredential, { principal: "self", scope: "x", days: 1 }),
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
    const { w, fay, ann } = await team(state);
    assert.equal(
      await w.code(ann, mintAiCredential, { principal: "team", scope: "look", days: 7 }),
      "not_an_administrator",
    );
    const minted = await w.assistant(fay, undefined, "team");
    assert.deepEqual([minted.credential.principal, minted.credential.mintedBy], ["team", "fay"]);
    const ctx = await w.admit(minted.bearer);
    assert.deepEqual([ctx.caller, ctx.class], [`ai:${minted.credential.id}`, "assistant"]);
  },

  // canon:86wenk — An AI credential sees no more than the one it acts for
  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  "a run over a project sees that project alone, one over a question sees none, and deactivation ends both": async (
    state,
  ) => {
    const { w, fay, ann } = await team(state);
    const project = await w.project(fay, "Housing costs");
    const second = await w.project(fay, "Transit");
    await w.joined(project, fay, "ann", ann);
    await w.joined(second, fay, "ann", ann);
    const over = await w.assistant(ann, { kind: "project", item: project });
    assert.deepEqual((await w.admit(over.bearer)).sight, { projects: [project], skeleton: [], administers: false });
    const nothing = { projects: [], skeleton: [], administers: false };
    const asked = await w.assistant(ann);
    assert.deepEqual((await w.admit(asked.bearer)).sight, nothing);
    assert.deepEqual((await w.admit((await w.assistant(fay, undefined, "team")).bearer)).sight, nothing);
    await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
    refusedWith(await w.admitted(over.bearer), "sight_member_inactive", "deactivation ends her credential's access");
    await w.done(fay, reactivateMember, { member: actor("ann") });
    refusedWith(await w.admitted(over.bearer), "credential_revoked", "and it stays revoked once she is reactivated");
  },

  // canon:szpcqh — A member is never deleted
  "a deactivated member's credential is revoked at its next call, and the team's credentials they minted stay": async (
    state,
  ) => {
    const { w, fay, ann } = await team(state);
    const own = await w.assistant(ann);
    await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
    const teams = await w.assistant(fay, undefined, "team");
    refusedWith(await w.admitted(own.bearer), "sight_member_inactive");
    assert.notEqual(
      w.rows(sql`SELECT revoked_at FROM ${AI_CREDENTIALS} WHERE credential = ${own.credential.id}`)[0]?.revoked_at,
      null,
    );
    refusedWith(await w.admitted(own.bearer), "credential_revoked");
    refusedWith(w.bearers.issue(own.run.id), "run_credential_ended");
    assert.equal((await w.admit(teams.bearer)).class, "assistant");
  },

  // canon:fxhvg0 — A run is resumed only under the credential that opened it
  "a run goes on under one bearer at a time, each of the credential that opened it, kept only as its digest": async (
    state,
  ) => {
    const { w, ann } = await team(state);
    const { credential, run, bearer } = await w.assistant(ann);
    assert.match(bearer, /^csa_[0-9a-f]{64}$/);
    assert.ok(!w.everything().includes(bearer.slice(4)));
    const next = value(w.bearers.issue(run.id));
    assert.equal(next.ends, new Date(w.clock.now() + HOUR).toISOString());
    refusedWith(await w.admitted(bearer), "credential_unknown", "the segment before it is over");
    const ctx = await w.admit(next.bearer);
    assert.deepEqual([ctx.caller, ctx.run?.id], [`ai:${credential.id}`, run.id]);
    w.clock.advance(HOUR);
    refusedWith(await w.admitted(next.bearer), "credential_expired");
    assert.equal((await w.admit(w.bearer(run.id))).caller, ctx.caller);
    refusedWith(w.bearers.issue("0123456789abcdef" as RunId), "run_absent");
  },

  "a segment's bearer ends with it, and the run goes on under the next": async (state) => {
    const { w, ann } = await team(state);
    const { run, bearer } = await w.assistant(ann);
    const other = await w.assistant(ann);
    assert.equal(value(w.bearers.end(run.id)), true);
    refusedWith(await w.admitted(bearer), "credential_unknown");
    assert.equal(value(w.bearers.end(run.id)), true, "with none live it changes nothing");
    assert.equal((await w.admit(w.bearer(run.id))).run?.id, run.id);
    assert.equal((await w.admit(other.bearer)).run?.id, other.run.id, "another run's bearer is not touched");
    refusedWith(w.bearers.end("0123456789abcdef" as RunId), "run_absent");
  },

  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  "a run whose member is removed from its project still names it, out of its sight, which its gate refuses by": async (
    state,
  ) => {
    const { w, fay, ann } = await team(state);
    const project = await w.project(fay, "Housing costs");
    await w.joined(project, fay, "ann", ann);
    const { bearer } = await w.assistant(ann, { kind: "project", item: project });
    await w.done(fay, removeParticipant, { project, member: actor("ann"), comment: null });
    const { run, sight } = await w.admit(bearer);
    assert.deepEqual(run?.context, { kind: "project", item: project });
    assert.deepEqual(sight.projects, []);
  },

  "a credential past its term, a revoked one and one whose run is closed end their bearers and give no more": async (
    state,
  ) => {
    const { w, ann } = await team(state);
    const { run } = await w.assistant(ann, undefined, "self", 1);
    w.clock.advance(DAY - 1000);
    const last = value(w.bearers.issue(run.id));
    assert.equal(last.ends, new Date(w.clock.now() + 1000).toISOString(), "never past its credential's term");
    w.clock.advance(1000);
    refusedWith(await w.admitted(last.bearer), "credential_expired");
    refusedWith(w.bearers.issue(run.id), "run_credential_ended");
    const again = await w.signedIn("ann");
    const live = await w.assistant(again);
    await w.done(again, revokeAiCredential, { credential: live.credential.id });
    refusedWith(await w.admitted(live.bearer), "credential_revoked");
    refusedWith(w.bearers.issue(live.run.id), "run_credential_ended");
    const done = await w.assistant(again);
    await w.look(again, closeRun, { run: done.run.id });
    refusedWith(await w.admitted(done.bearer), "credential_revoked");
    refusedWith(w.bearers.issue(done.run.id), "run_closed");
  },

  "a member revokes the credentials they minted, an administrator the team's too, and nobody another's": async (
    state,
  ) => {
    const { w, fay, ann, mint } = await team(state);
    const anns = await mint(ann);
    const fays = await mint(fay);
    const teams = await mint(fay, "team");
    const before = w.snapshot();
    for (const credential of [fays.id, teams.id, "0123456789abcdef"])
      assert.equal(await w.code(ann, revokeAiCredential, { credential: credential as never }), "ai_credential_absent");
    assert.equal(await w.code(fay, revokeAiCredential, { credential: anns.id }), "ai_credential_absent");
    assert.equal(await w.code(ann, revokeAiCredential, { credential: "x" as never }), "arguments_malformed");
    assert.equal(w.snapshot(), before);
    const revoked = await w.done(ann, revokeAiCredential, { credential: anns.id });
    assert.equal(revoked.revoked, true);
    assert.deepEqual(await w.done(ann, revokeAiCredential, { credential: anns.id }), revoked, "twice");
    assert.equal((await w.done(fay, revokeAiCredential, { credential: teams.id })).revoked, true);
  },

  // canon:g3cdbq — The secret of an AI credential is held by the system and shown to nobody
  "the list holds the credentials the caller minted, and to an administrator the team's, never a secret": async (
    state,
  ) => {
    const { w, fay, ann, mint } = await team(state);
    const anns = await mint(ann);
    w.clock.advance(1000);
    const fays = await mint(fay);
    w.clock.advance(1000);
    const teams = await mint(fay, "team");
    assert.deepEqual(await w.look(ann, aiCredentials, {}), [anns]);
    assert.deepEqual(await w.look(fay, aiCredentials, {}), [fays, teams]);
    assert.ok(!JSON.stringify(await w.look(fay, aiCredentials, {})).includes("csa_"));
    refusedWith(await w.act((await w.assistant(ann)).bearer, aiCredentials, {}), "class_refused");
  },

  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  // canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
  "a member opens a run in their own call, over a question they see or a project they have joined": async (state) => {
    const { w, fay, ann, mint } = await team(state);
    const joined = await w.project(fay, "Housing costs");
    const invited = await w.project(fay, "Transit");
    const hidden = (await w.done(fay, createProject, { name: "Parks" as ProjectName, sight: "hidden" })).project;
    const unjoined = await w.project(fay, "Streets");
    await w.joined(joined, fay, "ann", ann);
    await w.joined(invited, fay, "ann", ann, false);
    const credential = (await mint(ann)).id;
    const open = (context: RunContext, held = credential, by: unknown = ann) =>
      w.code(by, openRun, { credential: held, context });
    for (const project of [invited, unjoined])
      assert.equal(await open({ kind: "project", item: project }), "not_joined_participant");
    assert.equal(await open({ kind: "project", item: hidden }), "context_absent", "a project she cannot see");
    const nowhere = "PROJ-2026-0000000000000000" as ProjectId;
    assert.equal(await open({ kind: "project", item: nowhere }), "context_absent");
    const unknown = "QUES-2026-zzzzzzzz12345678" as Id<string>;
    assert.equal(await open({ kind: "question", item: unknown }), "context_absent", "the check does not know it");
    const teams = (await mint(fay, "team")).id;
    assert.equal(await open({ kind: "project", item: joined }, teams, fay), "context_absent", "the team sees none");
    await w.done(fay, revokeAiCredential, { credential: teams });
    assert.equal(w.rows(sql`SELECT COUNT(*) AS n FROM ${RUNS}`)[0]?.n, 0);
    const run = await w.done(ann, openRun, { credential, context: { kind: "project", item: joined } });
    assert.deepEqual(
      [`ai:${credential}`, `ai:${teams}`, "ann"].map((by) => runSubjectOf(w.started.root, by)),
      [{ kind: "project", item: joined }, null, null],
      "by the name it acts under, and nothing of one with no run or of a member",
    );
    assert.deepEqual(
      { ...run, context: { ...run.context } },
      {
        id: run.id,
        credential,
        principal: "ann",
        context: { kind: "project", item: joined },
        opened: new Date(w.clock.now()).toISOString(),
        closed: null,
      },
    );
    assert.equal((await w.assistant(fay, undefined, "team")).run.principal, "team");
  },

  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  "a run over the team's record names no item, needs no check of questions, and sees what a run over a question sees":
    async (state) => {
      const w = world(state, { questions: false });
      const fay = await w.founded();
      const ann = await w.member("ann", fay);
      await w.joined(await w.project(fay, "Housing costs"), fay, "ann", ann);
      const record: RunContext = { kind: "record" };
      const { run, bearer } = await w.assistant(ann, record);
      assert.deepEqual(run.context, record);
      const ctx = await w.admit(bearer);
      assert.deepEqual(ctx.run, { id: run.id, context: record });
      value(registerQuestionCheck(w.started.root, async () => true));
      const question = await w.assistant(ann);
      assert.deepEqual(ctx.sight, (await w.admit(question.bearer)).sight, "and so no project");
      assert.deepEqual(ctx.sight.projects, []);
      assert.deepEqual(await w.look(ann, runOf, { run: run.id }), run);
      assert.ok((await w.look(ann, closeRun, { run: run.id })).closed !== null);
      const team = await w.assistant(fay, record, "team");
      assert.deepEqual([team.run.principal, team.run.context], ["team", record]);
    },

  // canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
  // canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
  "exploring opens a run over a question with no session, for a member or the team, whose act is on its credential":
    async (state) => {
      const { w, fay, ann } = await team(state);
      const { open } = exploringRuns(w.started.root);
      const own = value(await open({ for: { member: actor("ann") }, question: QUESTION, days: 1 }));
      assert.deepEqual(
        { ...own, context: { ...own.context } },
        {
          id: own.id,
          credential: own.credential,
          principal: "ann",
          context: { kind: "question", item: QUESTION },
          opened: new Date(w.clock.now()).toISOString(),
          closed: null,
        },
      );
      const [listed, ...rest] = await w.look(ann, aiCredentials, {});
      assert.deepEqual(rest, []);
      assert.deepEqual(
        [listed?.id, listed?.principal, listed?.mintedBy, listed?.scope],
        [own.credential, "ann", "ann", "exploring"],
      );
      assert.equal(listed?.expires, new Date(w.clock.now() + DAY).toISOString());
      const teams = value(
        await open({ for: { team: true, switchedOnBy: actor("fay") }, question: QUESTION, days: 30 }),
      );
      assert.equal(teams.principal, "team");
      const byFay = await w.look(fay, aiCredentials, {});
      assert.deepEqual(
        byFay.map(({ id, principal, mintedBy }) => [id, principal, mintedBy]),
        [[teams.credential, "team", "fay"]],
      );
      const [mine, everyones] = [await w.admit(w.bearer(own.id)), await w.admit(w.bearer(teams.id))];
      assert.deepEqual([mine.class, mine.run?.id, mine.sight.projects], ["assistant", own.id, []]);
      assert.deepEqual([everyones.run?.id, everyones.sight], [teams.id, mine.sight]);
      assert.ok((await w.look(ann, closeRun, { run: own.id })).closed !== null, "its principal ends it");
      assert.equal(await w.code(fay, closeRun, { run: teams.id }), "run_absent", "no member is the team's run's");
      await w.done(ann, revokeAiCredential, { credential: own.credential });
      await w.done(fay, revokeAiCredential, { credential: teams.credential });
      refusedWith(w.bearers.issue(teams.id), "run_credential_ended");
    },

  // canon:388sqf — A run's context kind must match the item it names
  "exploring's question is judged as its member away sees it, or as the scheduler does for the team": async (state) => {
    const w = world(state, { questions: false });
    const fay = await w.founded();
    await w.member("ann", fay);
    const { open } = exploringRuns(w.started.root);
    const own = { for: { member: actor("ann") }, question: QUESTION, days: 1 };
    const teams = { ...own, for: { team: true, switchedOnBy: actor("fay") } } as const;
    refusedWith(await open(own), "questions_unready");
    refusedWith(await open(teams), "questions_unready");
    const asked: unknown[] = [];
    let seen: unknown = true;
    value(
      registerQuestionCheck(w.started.root, async (ctx, item) => {
        asked.push([ctx.caller, ctx.class, ctx.away, ctx.session, item]);
        return seen as boolean;
      }),
    );
    value(await open(own));
    value(await open(teams));
    assert.deepEqual(asked, [
      ["ann", "interface", true, null, QUESTION],
      ["class:scheduler", "scheduler", false, null, QUESTION],
    ]);
    const before = w.snapshot();
    for (const answer of [false, undefined, 1]) {
      seen = answer;
      refusedWith(await open(own), "context_absent");
      refusedWith(await open(teams), "context_absent");
    }
    seen = true;
    asked.length = 0;
    const project = await w.project(fay, "Housing costs");
    for (const question of [project, "", "not an id", 7] as unknown as readonly Id<string>[]) {
      refusedWith(await open({ ...own, question }), "context_absent", String(question));
      refusedWith(await open({ ...teams, question }), "context_absent", String(question));
    }
    assert.deepEqual(asked, [], "the check is never handed a project's id, or what is no id");
    assert.equal(w.rows(sql`SELECT COUNT(*) AS n FROM ${RUNS}`)[0]?.n, 2);
    assert.equal(w.rows(sql`SELECT COUNT(*) AS n FROM ${AI_CREDENTIALS}`)[0]?.n, 2);
  },

  // canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
  // canon:szpcqh — A member is never deleted
  "exploring opens nothing for or by a member who is not active, or on a term out of bounds": async (state) => {
    const w = world(state, { questions: false });
    const fay = await w.founded();
    await w.member("ann", fay);
    const { open } = exploringRuns(w.started.root);
    const asked = (member: string, days = 1) => open({ for: { member: actor(member) }, question: QUESTION, days });
    const switchedOn = (member: string) =>
      open({ for: { team: true, switchedOnBy: actor(member) }, question: QUESTION, days: 1 });
    let meanwhile = async () => {};
    value(
      registerQuestionCheck(w.started.root, async () => {
        await meanwhile();
        return true;
      }),
    );
    for (const days of [0, 366, 1.5, Number.NaN, "1" as unknown as number])
      refusedWith(await asked("ann", days), "term_malformed", String(days));
    for (const by of [asked, switchedOn]) {
      refusedWith(await by("nobody"), "member_not_active");
      meanwhile = async () => void (await w.done(fay, deactivateMember, { member: actor("ann"), reason: null }));
      refusedWith(await by("ann"), "member_not_active", "deactivated while the question was judged");
      meanwhile = async () => {};
      refusedWith(await by("ann"), "member_not_active", "and after");
      await w.done(fay, reactivateMember, { member: actor("ann") });
    }
    assert.equal(w.rows(sql`SELECT COUNT(*) AS n FROM ${RUNS}`)[0]?.n, 0);
    assert.equal(w.rows(sql`SELECT COUNT(*) AS n FROM ${AI_CREDENTIALS}`)[0]?.n, 0);
  },

  // canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
  "a run opens only under a live credential the caller minted that holds none, and never at the assistant's call":
    async (state) => {
      const { w, fay, ann, mint } = await team(state);
      const question: RunContext = { kind: "question", item: QUESTION };
      const open = (by: unknown, credential: AiCredentialId) => w.code(by, openRun, { credential, context: question });
      const used = await w.assistant(ann);
      assert.equal(await open(ann, used.credential.id), "ai_credential_used");
      assert.equal(await open(ann, (await mint(fay)).id), "ai_credential_absent", "another member's");
      assert.equal(await open(ann, "0123456789abcdef" as AiCredentialId), "ai_credential_absent");
      const revoked = (await mint(ann)).id;
      await w.done(ann, revokeAiCredential, { credential: revoked });
      assert.equal(await open(ann, revoked), "ai_credential_absent");
      const free = (await mint(ann, "self", 1)).id;
      const two = await Promise.all([open(ann, free), open(ann, free)]);
      assert.deepEqual(two.sort(), ["accepted", "ai_credential_used"], "two at once open one");
      const ended = (await mint(ann, "self", 1)).id;
      assert.equal(await open(used.bearer, ended), "assistant_fenced");
      assert.equal(await open(undefined, ended), "class_refused");
      w.clock.advance(DAY);
      assert.equal(await open(await w.signedIn("ann"), ended), "ai_credential_absent", "past its term");
    },

  // canon:388sqf — A run's context kind must match the item it names
  "until a check of questions is registered no run over a question opens, and there is one check": async (state) => {
    const w = world(state, { questions: false });
    const fay = await w.founded();
    const minted = await w.done(fay, mintAiCredential, { principal: "self", scope: "look", days: 1 });
    const open = () => w.code(fay, openRun, { credential: minted.id, context: { kind: "question", item: QUESTION } });
    assert.equal(await open(), "questions_unready");
    const asked: unknown[] = [];
    value(
      registerQuestionCheck(w.started.root, async (ctx, item) => {
        asked.push([ctx.caller, ctx.class, item]);
        return true;
      }),
    );
    assert.equal(await open(), "accepted");
    assert.deepEqual(asked, [["fay", "interface", QUESTION]], "asked in the member's own call");
    refusedWith(
      registerQuestionCheck(w.started.root, async () => true),
      "question_check_registered",
    );
  },

  // canon:szpcqh — A member is never deleted
  "a credential revoked, or whose member is deactivated, while the question is checked opens no run": async (state) => {
    const w = world(state, { questions: false });
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    let meanwhile = async () => {};
    value(
      registerQuestionCheck(w.started.root, async () => {
        await meanwhile();
        return true;
      }),
    );
    const opened = async () => {
      const { id } = await w.done(ann, mintAiCredential, { principal: "self", scope: "look", days: 1 });
      return {
        id,
        code: () => w.code(ann, openRun, { credential: id, context: { kind: "question", item: QUESTION } }),
      };
    };
    const revoked = await opened();
    meanwhile = async () => void (await w.done(ann, revokeAiCredential, { credential: revoked.id }));
    assert.equal(await revoked.code(), "ai_credential_absent");
    const left = await opened();
    meanwhile = async () => void (await w.done(fay, deactivateMember, { member: actor("ann"), reason: null }));
    assert.equal(await left.code(), "ai_credential_absent");
    assert.equal(w.rows(sql`SELECT COUNT(*) AS n FROM ${RUNS}`)[0]?.n, 0);
  },

  // canon:388sqf — A run's context kind must match the item it names
  "a context whose kind does not match its item answers as absent, and one of no kind is malformed": async (state) => {
    const { w, fay, ann, mint } = await team(state);
    const project = await w.project(fay, "Housing costs");
    await w.joined(project, fay, "ann", ann);
    const credential = (await mint(ann)).id;
    const open = (context: unknown) => w.code(ann, openRun, { credential, context: context as RunContext });
    assert.equal(await open({ kind: "question", item: project }), "context_absent");
    assert.equal(await open({ kind: "project", item: QUESTION }), "context_absent");
    for (const context of [
      { kind: "finding", item: QUESTION },
      { kind: "record", item: QUESTION },
      { kind: "record", item: null },
      { kind: "project", item: "not an id" },
      { kind: "question", item: 7 },
      null,
    ])
      assert.equal(await open(context), "arguments_malformed", JSON.stringify(context));
  },

  // canon:r5nsz0 — A run is driven and closed only by its principal
  // canon:fxhvg0 — A run is resumed only under the credential that opened it
  "a run is read and closed only by its principal's session or the credential that opened it": async (state) => {
    const { w, fay, ann } = await team(state);
    const { bearer, run } = await w.assistant(ann);
    const second = (await w.assistant(ann)).bearer;
    const fays = (await w.assistant(fay)).bearer;
    const of = (who: unknown, id: RunId = run.id) => w.code(who, runOf, { run: id });
    assert.equal(await of(bearer), "accepted");
    assert.equal(await of(ann), "accepted");
    for (const who of [second, fay, fays]) assert.equal(await of(who), "run_absent", "another credential or member");
    assert.equal(await of(bearer, "0123456789abcdef" as RunId), "run_absent");
    for (const who of [second, fay, fays]) assert.equal(await w.code(who, closeRun, { run: run.id }), "run_absent");
    const closed = await w.look(ann, closeRun, { run: run.id });
    assert.equal(closed.closed, new Date(w.clock.now()).toISOString());
    assert.equal(await w.code(ann, closeRun, { run: run.id }), "run_closed");
    assert.equal((await w.look(ann, runOf, { run: run.id })).closed, closed.closed);
    const another = await w.assistant(ann);
    assert.equal((await w.look(another.bearer, closeRun, { run: another.run.id })).id, another.run.id, "by itself");
  },

  // canon:r5nsz0 — A run is driven and closed only by its principal
  // canon:fxhvg0 — A run is resumed only under the credential that opened it
  "a run the team's credential opened is driven by that credential alone": async (state) => {
    const { w, fay } = await team(state);
    const { bearer, run } = await w.assistant(fay, undefined, "team");
    const other = (await w.assistant(fay, undefined, "team")).bearer;
    assert.equal(await w.code(fay, runOf, { run: run.id }), "run_absent", "no member's session is the team");
    assert.equal(await w.code(fay, closeRun, { run: run.id }), "run_absent");
    assert.equal(await w.code(other, runOf, { run: run.id }), "run_absent", "another of the team's credentials");
    assert.equal(await w.code(other, closeRun, { run: run.id }), "run_absent");
    assert.equal(await w.code(bearer, closeRun, { run: run.id }), "accepted");
  },
});
