// What another package writes as the founder claims the copy.
import assert from "node:assert/strict";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { claim, installClaim, registerFoundingAct } from "../../contract.ts";
import { MEMBERS } from "../../src/tables.ts";
import { ONE_TIME, PASSWORD, refusedWith, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:mxzd2f — Claim it with the one-time password, choosing your handle and your own password
  "the act registered is done in the claim alone, with its founder, and one that throws undoes the claim": async (
    state,
  ) => {
    const w = world(state);
    const told: Actor[] = [];
    let isFailing = true;
    value(
      registerFoundingAct(w.root, (_claiming, founder) => {
        told.push(founder);
        if (isFailing) throw new Error("the team could not be recorded");
      }),
    );
    refusedWith(
      registerFoundingAct(w.root, () => undefined),
      "founding_act_registered",
    );
    value(installClaim(w.root, ONE_TIME));
    const claims = (oneTime: string, password = PASSWORD) =>
      w.act(undefined, claim, { oneTime, handle: "fay", password });

    refusedWith(await claims("wrong"), "claim_unusable");
    refusedWith(await claims(ONE_TIME, "short"), "password_weak");
    assert.deepEqual(told, [], "a claim refused never comes to it");

    await assert.rejects(claims(ONE_TIME), /could not be recorded/u);
    assert.deepEqual(w.rows(sql`SELECT member FROM ${MEMBERS}`), [], "nobody is the founder");

    isFailing = false;
    value(await claims(ONE_TIME));
    refusedWith(await claims(ONE_TIME), "claim_unusable");
    assert.deepEqual(told, ["fay", "fay"]);
  },
});
