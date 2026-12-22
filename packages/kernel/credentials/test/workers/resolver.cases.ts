// The class resolver in workerd: which class each presented credential reaches the ops as, and what resolves to
// nothing.
import assert from "node:assert/strict";
import { deactivateMember } from "@civicsmith/kernel-authority";
import { sha256 } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, bindOpsPackage, call, createOps, type ResolvedCaller } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  awayCredentials,
  CREDENTIALS_PACKAGE,
  liveToken,
  recoveryCodesLeft,
  startCredentials,
} from "../../contract.ts";
import { startJudgingTokens } from "../../src/start.ts";
import { liveAgainst } from "../../src/tokens.ts";
import { actor, OPERATOR_TOKEN, PASSWORD, QUESTION, refusedWith, testClock, value, world } from "./support.ts";

const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };

export const Cases = casesObject({
  // canon:f2erec — Session and machine credential
  // canon:ca16ch — The credential that delivers an act decides when the record changes
  "nothing presented is a stranger, a session its member and an AI credential itself, each in its own class": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const { resolver } = w.started;
    const resolved = async (presented: unknown): Promise<ResolvedCaller> => value(await resolver(presented));
    const stranger = await resolved(undefined);
    assert.deepEqual({ ...stranger }, { caller: "class:stranger", class: "stranger", actsFor: null, session: null });
    const session = await resolved(fay);
    assert.deepEqual([session.caller, session.class, session.actsFor], ["fay", "interface", "fay"]);
    assert.notEqual(session.session, null);
    // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
    const minted = await w.assistant(fay);
    const ai = await resolved(minted.bearer);
    assert.deepEqual(
      { ...ai },
      {
        caller: `ai:${minted.credential.id}`,
        class: "assistant",
        actsFor: "fay",
        session: null,
        run: { id: minted.run.id, context: { kind: "question", item: QUESTION } },
      },
    );
  },

  "the scheduler's credential resolves to the scheduler, and only the object the composition root holds": async (
    state,
  ) => {
    const w = world(state);
    const { resolver, scheduler } = w.started;
    assert.deepEqual(
      { ...value(await resolver(scheduler)) },
      { caller: "class:scheduler", class: "scheduler", actsFor: null, session: null },
    );
    refusedWith(await resolver({}), "credential_malformed", "a look-alike object");
    refusedWith(
      await resolver(JSON.parse(JSON.stringify(scheduler))),
      "credential_malformed",
      "as the door carries it",
    );
    const ctx = await w.admit(scheduler);
    assert.deepEqual(ctx.sight, { projects: "all", skeleton: [], administers: false });
  },

  // canon:xrdpye — A member's standing question that runs without a member's act only reads
  // canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
  "a member away is admitted, with their own sight and no op, only by the object made for them": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const project = await w.project(fay, "Streets");
    await w.joined(project, fay, "ann", ann);
    const make = awayCredentials(w.started.root);
    const credential = make(actor("ann"));
    assert.deepEqual(
      { ...value(await w.started.resolver(credential)) },
      { caller: "ann", class: "interface", actsFor: "ann", session: null, away: true },
    );
    const ctx = value(await admitPackageCaller(w.desk, credential));
    assert.deepEqual(ctx.sight, (await w.admit(ann)).sight);
    refusedWith(await call(w.desk, ctx, recoveryCodesLeft, {}), "session_required");
    const { resolver } = w.started;
    refusedWith(await resolver({}), "credential_malformed", "a look-alike object");
    refusedWith(
      await resolver(JSON.parse(JSON.stringify(credential))),
      "credential_malformed",
      "as the door carries it",
    );
    refusedWith(await restarted(w, "", liveToken).resolver(credential), "credential_malformed", "another's");
    await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
    refusedWith(await admitPackageCaller(w.desk, credential), "sight_member_inactive");
    refusedWith(await admitPackageCaller(w.desk, make(actor("nobody"))), "sight_member_absent");
  },

  // canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
  "the operator's live token resolves to the operator's class, carrying no member's sight": async (state) => {
    const w = world(state);
    assert.deepEqual(
      { ...value(await w.started.resolver(OPERATOR_TOKEN)) },
      { caller: "class:operator", class: "operator", actsFor: null, session: null },
    );
    refusedWith(await w.started.resolver(`${OPERATOR_TOKEN} `), "credential_unknown");
  },

  "an operator's token that is blank, absent, not text or published is not set, and then no bearer token resolves":
    async (state) => {
      const w = world(state);
      // The operator's token judged against a published list that holds its digest, as a newly published token's.
      const published = (value: unknown) => liveAgainst(new Set([sha256(OPERATOR_TOKEN)]), value);
      assert.equal(published(OPERATOR_TOKEN), false);
      for (const operatorToken of ["", undefined, null, 42, OPERATOR_TOKEN]) {
        const { resolver } = restarted(w, operatorToken, published);
        for (const presented of ["", "42", OPERATOR_TOKEN])
          assert.equal((await resolver(presented)).ok, false, `${String(operatorToken)}/${presented}`);
      }
      assert.equal((await restarted(w, OPERATOR_TOKEN, liveToken).resolver(OPERATOR_TOKEN)).ok, true, "unlisted");
    },

  // canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
  "a probe, a bearer token in a member's name or any other text resolves to nothing; a value of no form is malformed":
    async (state) => {
      const w = world(state);
      await w.founded();
      const { resolver } = w.started;
      for (const presented of ["fay", PASSWORD, "probe-token-abc", `Bearer ${PASSWORD}`, "fay:a long enough password"])
        refusedWith(await resolver(presented), "credential_unknown", presented);
      for (const presented of ["", 7, null, {}, [], `css_${"0".repeat(63)}`, "csa_XYZ", "csr_anything"])
        refusedWith(await resolver(presented), "credential_malformed", String(presented));
    },

  "starting credentials provides its ops once: a second start on the same hold is refused as provideOp refuses": async (
    state,
  ) => {
    const w = world(state);
    const again = startCredentials(w.own, w.hold, w.clock, randomness, OPERATOR_TOKEN);
    assert.deepEqual(again.ok ? "started" : again.code, "op_name_taken");
  },
});

/** Credentials started again over the same tables, on an ops kernel of its own, with the operator's token given. */
function restarted(w: ReturnType<typeof world>, operatorToken: unknown, live: (value: unknown) => boolean) {
  const hold = value(bindOpsPackage(createOps(testClock()), CREDENTIALS_PACKAGE));
  return value(startJudgingTokens(w.own, hold, w.clock, randomness, operatorToken, live));
}
