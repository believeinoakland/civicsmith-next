// The class resolver in workerd: which class each presented credential reaches the ops as, and what resolves to
// nothing.
import assert from "node:assert/strict";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { bindOpsPackage, createOps, type ResolvedCaller } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  CREDENTIALS_PACKAGE,
  liveToken,
  mintAiCredential,
  PUBLISHED_TOKENS,
  startCredentials,
} from "../../contract.ts";
import { OPERATOR_TOKEN, PASSWORD, refusedWith, testClock, value, world } from "./support.ts";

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
    const minted = await w.done(fay, mintAiCredential, { principal: "self", scope: "look", days: 7 });
    const ai = await resolved(minted.secret);
    assert.deepEqual(
      { ...ai },
      { caller: `ai:${minted.credential.id}`, class: "assistant", actsFor: "fay", session: null },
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
      // The published list is a set at run time; this token's digest is listed for this case alone.
      const listed = PUBLISHED_TOKENS as Set<Sha256Hex>;
      listed.add(sha256(OPERATOR_TOKEN));
      try {
        assert.equal(liveToken(OPERATOR_TOKEN), false);
        for (const operatorToken of ["", undefined, null, 42, OPERATOR_TOKEN]) {
          const { resolver } = restarted(w, operatorToken);
          for (const presented of ["", "42", OPERATOR_TOKEN])
            assert.equal((await resolver(presented)).ok, false, `${String(operatorToken)}/${presented}`);
        }
      } finally {
        listed.delete(sha256(OPERATOR_TOKEN));
      }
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
function restarted(w: ReturnType<typeof world>, operatorToken: unknown) {
  const hold = value(bindOpsPackage(createOps(testClock()), CREDENTIALS_PACKAGE));
  return value(startCredentials(w.own, hold, w.clock, randomness, operatorToken));
}
