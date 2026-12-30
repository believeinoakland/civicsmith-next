// Which team a new Civicsmith is, once its founder has claimed it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { CLAIM, PASSWORD, refusal, started, told } from "./support.ts";

export const Cases = casesObject({
  // canon:xvg0vd — The store's recorded producing team governs
  // canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
  // canon:462r48 — Where an older copy still owes recording which team produces its record, an update says so and never performs the act
  "a copy is the team of its short name from its founder's claim on, not before, and no later start changes it": async (
    state,
    env,
  ) => {
    const { post } = await started(state, env, { CLAIM, STORE_NAME: "harbor-watch" });
    const team = async (asks: typeof post) => told(await asks({ op: "producing_team", args: {} }));
    const claims = async (oneTime: string, password: string) =>
      post({ op: "claim", args: { oneTime, handle: "fay", password } });
    assert.deepEqual(await team(post), { ok: true, value: { team: null } });
    assert.equal((await refusal(await claims("not the one shown", PASSWORD)))[1], "claim_unusable");
    assert.equal((await refusal(await claims(CLAIM, "short")))[1], "password_weak");
    assert.deepEqual(await team(post), { ok: true, value: { team: null } }, "a claim refused records nothing");

    assert.ok((await told(await claims(CLAIM, PASSWORD))).ok);
    assert.deepEqual(await team(post), { ok: true, value: { team: "harbor-watch" } });

    const { post: later } = await started(state, env, { CLAIM, STORE_NAME: "harbor-later" });
    assert.deepEqual(await team(later), { ok: true, value: { team: "harbor-watch" } });
  },
});
