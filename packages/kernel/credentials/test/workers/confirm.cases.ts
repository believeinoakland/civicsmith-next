// Confirming the caller's own password for another package's act.
import assert from "node:assert/strict";
import { deactivateMember } from "@civicsmith/kernel-authority";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { changePassword, mintAiCredential, signIn, signOutEverywhere } from "../../contract.ts";
import { PASSWORDS } from "../../src/tables.ts";
import { actor, OPERATOR_TOKEN, OTHER_PASSWORD, PASSWORD, refusedWith, tamper, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:7gsw18 — Connect an AI
  "a session's own member's password is confirmed, and any other value refused, at every call afresh": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    await w.done(ann, changePassword, { current: PASSWORD, password: OTHER_PASSWORD });
    const { confirmPassword } = w.started;
    const ctx = await w.admit(ann);
    const before = w.everything();
    assert.equal(value(await confirmPassword(ctx, OTHER_PASSWORD)), true);
    for (const presented of [PASSWORD, "", undefined, null, 7, [OTHER_PASSWORD]])
      refusedWith(await confirmPassword(ctx, presented), "password_wrong", String(presented));
    assert.equal(value(await confirmPassword(await w.admit(fay), PASSWORD)), true, "fay's own, not ann's");
    assert.equal(w.everything(), before, "nothing is kept of a confirmation");
  },

  "a caller with no session has no password to confirm": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const minted = await w.done(fay, mintAiCredential, { principal: "self", scope: "look", days: 1 });
    for (const credential of [undefined, minted.secret, OPERATOR_TOKEN, w.started.scheduler])
      refusedWith(await w.started.confirmPassword(await w.admit(credential), PASSWORD), "not_a_session");
  },

  // canon:szpcqh — A member is never deleted
  "a session ended, or a password replaced, since the call was admitted confirms nothing": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const { confirmPassword } = w.started;
    const asAnn = await w.admit(ann);
    await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
    refusedWith(await confirmPassword(asAnn, PASSWORD), "not_a_session", "deactivated");

    const asFay = await w.admit(fay);
    const replaced = confirmPassword(asFay, PASSWORD);
    tamper(w.own, sql`UPDATE ${PASSWORDS} SET hash = 'another' WHERE member = 'fay'`);
    refusedWith(await replaced, "password_wrong", "replaced while it was derived");

    await w.done(fay, signOutEverywhere, {});
    refusedWith(await confirmPassword(asFay, PASSWORD), "not_a_session", "signed out");
  },

  // canon:f1tz9m — The cap covers signing in, recovering with a code, and using a reset link
  "a confirmation neither counts towards the pause of signing in nor is stopped by it": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const ctx = await w.admit(fay);
    refusedWith(await w.started.confirmPassword(ctx, OTHER_PASSWORD), "password_wrong");
    assert.equal(w.counted(), 0);
    const wrong = { handle: "fay", password: OTHER_PASSWORD };
    for (let tried = 0; tried < 10; tried++) assert.equal(await w.code(undefined, signIn, wrong), "sign_in_refused");
    assert.equal(await w.code(undefined, signIn, wrong), "sign_in_paused");
    assert.equal(value(await w.started.confirmPassword(ctx, PASSWORD)), true);
  },
});
