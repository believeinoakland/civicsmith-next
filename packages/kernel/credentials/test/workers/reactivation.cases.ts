// What credentials issued a member before their latest deactivation, refused once they are reactivated, though nobody
// presented it while they were inactive.
import assert from "node:assert/strict";
import { deactivateMember, reactivateMember } from "@civicsmith/kernel-authority";
import { casesObject } from "@civicsmith/workers-test/cases";
import { issueResetLink, mintAiCredential, resetPassword, withdrawResetLink } from "../../contract.ts";
import { actor, OTHER_PASSWORD, refusedWith, world } from "./support.ts";

const MINUTE = 60_000;

/** The founder `fay` and the member `ann`, with what was issued to ann, then ann deactivated and reactivated, a minute
 *  between each step, nothing of ann's presented meanwhile. */
async function away(state: DurableObjectState) {
  const w = world(state);
  const fay = await w.founded();
  const ann = await w.member("ann", fay);
  const minted = await w.done(ann, mintAiCredential, { principal: "self", scope: "look", days: 30 });
  const team = await w.done(fay, mintAiCredential, { principal: "team", scope: "look", days: 30 });
  const link = (await w.done(fay, issueResetLink, { member: actor("ann") })).link;
  w.clock.advance(MINUTE);
  await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
  w.clock.advance(MINUTE);
  await w.done(fay, reactivateMember, { member: actor("ann") });
  w.clock.advance(MINUTE);
  return { w, fay, ann, minted, team, link };
}

export const Cases = casesObject({
  // canon:szpcqh — A member is never deleted
  "what was issued in the very millisecond of a deactivation is refused once the member is reactivated": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const minted = await w.done(ann, mintAiCredential, { principal: "self", scope: "look", days: 30 });
    const link = (await w.done(fay, issueResetLink, { member: actor("ann") })).link;
    await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
    await w.done(fay, reactivateMember, { member: actor("ann") });
    refusedWith(await w.admitted(ann), "credential_revoked");
    refusedWith(await w.admitted(minted.secret), "credential_revoked");
    assert.equal(await w.code(undefined, resetPassword, { link, password: OTHER_PASSWORD }), "reset_withdrawn");
    w.clock.advance(1);
    const again = await w.signedIn("ann");
    assert.equal((await w.admit(again)).caller, "ann", "one issued a millisecond later works");
  },

  // canon:szpcqh — A member is never deleted
  "a session signed in before a member's deactivation is refused once they are reactivated": async (state) => {
    const { w, ann } = await away(state);
    refusedWith(await w.admitted(ann), "credential_revoked");
    const again = await w.signedIn("ann");
    assert.equal((await w.admit(again)).caller, "ann", "a session signed in after works");
  },

  // canon:szpcqh — A member is never deleted
  "an AI credential minted for a member before their deactivation is refused once they are reactivated": async (
    state,
  ) => {
    const { w, minted, team } = await away(state);
    refusedWith(await w.admitted(minted.secret), "credential_revoked");
    assert.equal((await w.admit(team.secret)).class, "assistant", "the team's credential is no member's");
    const ann = await w.signedIn("ann");
    const fresh = await w.done(ann, mintAiCredential, { principal: "self", scope: "look", days: 30 });
    assert.equal((await w.admit(fresh.secret)).class, "assistant", "one minted after works");
  },

  // canon:szpcqh — A member is never deleted
  // canon:91cyry — Choose a new password
  "a reset link issued before a member's deactivation is withdrawn once they are reactivated": async (state) => {
    const { w, fay, link } = await away(state);
    assert.equal(await w.code(fay, withdrawResetLink, { member: actor("ann") }), "reset_absent");
    assert.equal(await w.code(undefined, resetPassword, { link, password: OTHER_PASSWORD }), "reset_withdrawn");
    const fresh = (await w.done(fay, issueResetLink, { member: actor("ann") })).link;
    assert.equal(await w.code(undefined, resetPassword, { link: fresh, password: OTHER_PASSWORD }), "accepted");
  },
});
