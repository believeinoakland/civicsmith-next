// Confirming the caller's own password for another package's act.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { changePassword, mintAiCredential } from "../../contract.ts";
import { OPERATOR_TOKEN, OTHER_PASSWORD, PASSWORD, refusedWith, value, world } from "./support.ts";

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
});
