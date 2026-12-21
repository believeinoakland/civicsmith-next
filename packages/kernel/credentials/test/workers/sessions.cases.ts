// Sessions and passwords through credentials' ops in workerd: signing in and out, the session's term, changing a
// password, the seam of member secrets, reset links and recovery codes.
import assert from "node:assert/strict";
import { type Cover, deactivateMember, enroll, inviteMember, reactivateMember } from "@civicsmith/kernel-authority";
import { sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changePassword,
  issueRecoveryCodes,
  issueResetLink,
  recover,
  resetPassword,
  signIn,
  signOut,
  signOutEverywhere,
  withdrawResetLink,
} from "../../contract.ts";
import { PASSWORDS, RECOVERY_CODES, RESET_LINKS, SESSIONS } from "../../src/tables.ts";
import { actor, DAY, HOUR, OTHER_PASSWORD, PASSWORD, refusedWith, world } from "./support.ts";

const SECRET = /^css_[0-9a-f]{64}$/;

export const Cases = casesObject({
  // canon:p6kewz — You are who you signed in as: no screen asks who you are, and no one acts as anyone else
  "a sign-in answers one refusal for every way it fails, writing nothing, and a session once it matches": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    await w.member("bob", fay);
    await w.done(fay, deactivateMember, { member: actor("bob"), reason: null });
    const before = w.snapshot();
    for (const [handle, password] of [
      ["nobody", PASSWORD],
      ["bob", PASSWORD],
      ["ann", "wrong password entirely"],
      ["fay", "wrong password entirely"],
      ["Ann", PASSWORD],
      ["", PASSWORD],
      ["ann", ""],
    ] as const)
      refusedWith(await w.act(undefined, signIn, { handle, password }), "sign_in_refused", `${handle}/${password}`);
    refusedWith(await w.act(undefined, signIn, { handle: "ann", password: undefined }), "arguments_malformed");
    refusedWith(await w.act(undefined, signIn, { handle: 7, password: PASSWORD }), "arguments_malformed");
    assert.equal(w.snapshot(), before, "a refusal issues no session and writes nothing");

    const issued = await w.done(undefined, signIn, { handle: "ann", password: PASSWORD });
    assert.match(issued.session, SECRET);
    assert.match(issued.id, /^[0-9a-f]{16}$/);
    assert.equal(issued.member, "ann");
    assert.equal(issued.ends, new Date(w.clock.now() + 12 * HOUR).toISOString());
    const ctx = await w.admit(issued.session);
    assert.deepEqual([ctx.caller, ctx.class, ctx.session], ["ann", "interface", issued.id]);

    await w.done(fay, reactivateMember, { member: actor("bob") });
    assert.match((await w.done(undefined, signIn, { handle: "bob", password: PASSWORD })).session, SECRET);
  },

  "a session is kept only as its secret's digest, and the digest is no credential": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    assert.ok(!w.snapshot().includes(ann.slice(4)), "no row holds the secret");
    assert.deepEqual(
      w.rows(sql`SELECT member FROM ${SESSIONS} WHERE digest = ${sha256(ann)}`).map((r) => r.member),
      ["ann"],
    );
    refusedWith(await w.admitted(sha256(ann)), "credential_unknown");
    refusedWith(await w.admitted(`css_${sha256("never issued")}`), "credential_unknown");
  },

  // canon:2dg6xp — The record states both the signer and the session that delivered an attested act
  "each session carries its own id, which the call's context names": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const second = await w.signedIn("fay");
    const [one, two] = [await w.admit(fay), await w.admit(second)];
    assert.notEqual(one.session, null);
    assert.notEqual(one.session, two.session);
    assert.equal(one.caller, two.caller);
  },

  "signing out ends the presenting session alone, which is then refused as revoked": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const other = await w.signedIn("fay");
    const ann = await w.member("ann", fay);
    assert.deepEqual(await w.done(fay, signOut, {}), { ended: 1 });
    refusedWith(await w.admitted(fay), "credential_revoked");
    assert.equal((await w.admit(other)).caller, "fay");
    assert.equal((await w.admit(ann)).caller, "ann");
    refusedWith(await w.act(undefined, signOut, {}), "class_refused");
  },

  "signing out everywhere ends every live session of the member, this one included, and no one else's": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const second = await w.signedIn("ann");
    const third = await w.signedIn("ann");
    await w.done(third, signOut, {});
    assert.deepEqual(await w.done(ann, signOutEverywhere, {}), { ended: 2 });
    for (const session of [ann, second, third]) refusedWith(await w.admitted(session), "credential_revoked");
    assert.equal((await w.admit(fay)).caller, "fay");
  },

  "a session ends twelve hours after its last use, renewed by use, and thirty days after sign-in at most": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    w.clock.advance(12 * HOUR - 1);
    assert.equal((await w.admit(fay)).caller, "fay", "used just before its end, it is renewed");
    w.clock.advance(12 * HOUR - 1);
    assert.equal((await w.admit(fay)).caller, "fay");
    w.clock.advance(12 * HOUR);
    refusedWith(await w.admitted(fay), "credential_expired");

    const held = await w.signedIn("fay");
    for (let day = 0; day < 59; day++) {
      w.clock.advance(12 * HOUR - 1);
      assert.equal((await w.admit(held)).caller, "fay", `half-day ${day}`);
    }
    w.clock.advance(12 * HOUR);
    refusedWith(await w.admitted(held), "credential_expired", "past thirty days, however much it is used");
  },

  "changing a password refuses a weak or wrong one, writing nothing, and keeps the new one ending the other sessions":
    async (state) => {
      const w = world(state);
      const fay = await w.founded();
      const ann = await w.member("ann", fay);
      const other = await w.signedIn("ann");
      const before = w.snapshot();
      assert.equal(await w.code(ann, changePassword, { current: PASSWORD, password: "short" }), "password_weak");
      assert.equal(
        await w.code(ann, changePassword, { current: "not the password", password: OTHER_PASSWORD }),
        "password_wrong",
      );
      assert.equal(await w.code(ann, changePassword, { current: PASSWORD, password: 7 }), "arguments_malformed");
      assert.equal(w.snapshot(), before);

      assert.deepEqual(await w.done(ann, changePassword, { current: PASSWORD, password: OTHER_PASSWORD }), {
        member: "ann",
      });
      assert.equal((await w.admit(ann)).caller, "ann", "the presenting session stays");
      refusedWith(await w.admitted(other), "credential_revoked");
      assert.equal((await w.admit(fay)).caller, "fay", "another member's session stands");
      refusedWith(await w.act(undefined, signIn, { handle: "ann", password: PASSWORD }), "sign_in_refused");
      assert.match(await w.signedIn("ann", OTHER_PASSWORD), SECRET);
      assert.ok(!w.snapshot().includes(OTHER_PASSWORD), "never the password itself");
    },

  "enrollment keeps its password through the seam, refusing a weak one, and the seam confirms it": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const made = await w.done(fay, inviteMember, { cover: "cover of ann" as Cover, capabilities: ["contribute"] });
    refusedWith(
      await w.act(undefined, enroll, { invitation: made.secret, handle: "ann", password: "short" }),
      "password_weak",
    );
    assert.deepEqual(w.rows(sql`SELECT member FROM ${PASSWORDS} WHERE member = 'ann'`), []);
    await w.done(undefined, enroll, { invitation: made.secret, handle: "ann", password: PASSWORD });
    const { secrets } = w.started;
    assert.equal(await secrets.confirm(actor("ann"), PASSWORD), true);
    assert.equal(await secrets.confirm(actor("ann"), OTHER_PASSWORD), false);
    assert.equal(await secrets.confirm(actor("nobody"), PASSWORD), false);
    assert.equal(await secrets.confirm(actor("ann"), 7), false);
    assert.deepEqual(await secrets.keep(actor("cal"), 12345678901234), { ok: false, code: "password_weak" });
    assert.deepEqual(await secrets.keep(actor("cal"), PASSWORD), { ok: true, value: true });
    assert.deepEqual(await secrets.keep(actor("cal"), OTHER_PASSWORD), { ok: true, value: true }, "replaced");
    assert.equal(await secrets.confirm(actor("cal"), OTHER_PASSWORD), true);
    await assert.rejects(secrets.keep(actor("ann"), OTHER_PASSWORD), TypeError, "never over a member's own");
    assert.equal(await secrets.confirm(actor("ann"), PASSWORD), true);
  },

  // canon:2dn2ej — An administrator's powers over membership
  // canon:rj5yxh — Civicsmith sends no email
  "an administrator issues a reset link for an active member, answered once and kept only as its digest": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    await w.member("bob", fay);
    await w.done(fay, deactivateMember, { member: actor("bob"), reason: null });
    const before = w.snapshot();
    assert.equal(await w.code(ann, issueResetLink, { member: actor("fay") }), "not_an_administrator");
    assert.equal(await w.code(fay, issueResetLink, { member: actor("bob") }), "member_absent");
    assert.equal(await w.code(fay, issueResetLink, { member: actor("nobody") }), "member_absent");
    assert.equal(w.snapshot(), before);
    const issued = await w.done(fay, issueResetLink, { member: actor("ann") });
    assert.match(issued.link, /^csr_[0-9a-f]{64}$/);
    assert.equal(issued.lapses, new Date(w.clock.now() + 7 * DAY).toISOString());
    assert.ok(!w.snapshot().includes(issued.link.slice(4)));
    assert.equal(w.rows(sql`SELECT digest FROM ${RESET_LINKS}`)[0]?.digest, sha256(issued.link));
  },

  // canon:91cyry — Choose a new password
  "a reset link that cannot be used says which way: unknown, used, expired or withdrawn": async (state) => {
    const w = world(state);
    let fay = await w.founded();
    let ann = await w.member("ann", fay);
    await w.member("bob", fay);
    const use = (link: unknown, password: unknown = OTHER_PASSWORD) =>
      w.code(undefined, resetPassword, { link, password });
    assert.equal(await use("not a link"), "reset_unknown");
    assert.equal(await use(`csr_${sha256("never issued")}`), "reset_unknown");
    assert.equal(await use(7), "arguments_malformed");

    const first = (await w.done(fay, issueResetLink, { member: actor("ann") })).link;
    const second = (await w.done(fay, issueResetLink, { member: actor("ann") })).link;
    assert.equal(await use(first), "reset_withdrawn", "a newer link withdraws the earlier");
    assert.equal(await use(second, "short"), "password_weak");
    assert.equal(await w.code(fay, withdrawResetLink, { member: actor("ann") }), "accepted");
    assert.equal(await use(second), "reset_withdrawn");

    const lapsing = (await w.done(fay, issueResetLink, { member: actor("ann") })).link;
    w.clock.advance(7 * DAY - 1);
    const kept = w.snapshot();
    w.clock.advance(1);
    assert.equal(await use(lapsing), "reset_expired");
    assert.equal(w.snapshot(), kept);
    // A week on, the sessions signed in before have lapsed with it.
    fay = await w.signedIn("fay");
    ann = await w.signedIn("ann");

    const bobs = (await w.done(fay, issueResetLink, { member: actor("bob") })).link;
    await w.done(fay, deactivateMember, { member: actor("bob"), reason: null });
    assert.equal(await use(bobs), "reset_withdrawn", "deactivation withdraws the member's link");

    const live = (await w.done(fay, issueResetLink, { member: actor("ann") })).link;
    const other = await w.signedIn("ann");
    assert.deepEqual(await w.done(undefined, resetPassword, { link: live, password: OTHER_PASSWORD }), {
      member: "ann",
    });
    for (const session of [ann, other]) refusedWith(await w.admitted(session), "credential_revoked");
    assert.equal((await w.admit(fay)).caller, "fay", "another member's sessions stay");
    assert.match(await w.signedIn("ann", OTHER_PASSWORD), SECRET);
    assert.equal(await use(live), "reset_used");
  },

  // canon:91cyry — Choose a new password
  "withdrawing a reset link takes an administrator and a link still open": async (state) => {
    const w = world(state);
    let fay = await w.founded();
    const ann = await w.member("ann", fay);
    assert.equal(await w.code(fay, withdrawResetLink, { member: actor("ann") }), "reset_absent");
    await w.done(fay, issueResetLink, { member: actor("ann") });
    assert.equal(await w.code(ann, withdrawResetLink, { member: actor("ann") }), "not_an_administrator");
    w.clock.advance(7 * DAY);
    fay = await w.signedIn("fay");
    assert.equal(await w.code(fay, withdrawResetLink, { member: actor("ann") }), "reset_absent", "lapsed");
    const link = (await w.done(fay, issueResetLink, { member: actor("ann") })).link;
    await w.done(undefined, resetPassword, { link, password: OTHER_PASSWORD });
    assert.equal(await w.code(fay, withdrawResetLink, { member: actor("ann") }), "reset_absent", "used");
    assert.equal(await w.code(fay, withdrawResetLink, { member: 7 as unknown as never }), "arguments_malformed");
  },

  // canon:4bdaaa — Forgot your password
  "any member issues their own ten recovery codes, answered once and kept as digests, voiding any earlier set": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const { codes } = await w.done(ann, issueRecoveryCodes, {});
    assert.equal(codes.length, 10);
    assert.equal(new Set(codes).size, 10);
    for (const code of codes) assert.match(code, /^[A-HJ-NP-Z2-9]{5}(-[A-HJ-NP-Z2-9]{5}){3}$/, "a hundred bits");
    const dump = w.snapshot();
    for (const code of codes) assert.ok(!dump.includes(code) && !dump.includes(code.replace(/-/g, "")));
    assert.deepEqual(
      w.rows(sql`SELECT digest FROM ${RECOVERY_CODES} ORDER BY digest`).map((r) => r.digest),
      codes.map((code) => sha256(code.replace(/-/g, ""))).sort(),
    );
    const again = await w.done(ann, issueRecoveryCodes, {});
    const first = codes[0] as string;
    assert.equal(
      await w.code(undefined, recover, { handle: "ann", code: first, password: OTHER_PASSWORD }),
      "recovery_refused",
      "the earlier set is void",
    );
    assert.deepEqual(
      await w.done(undefined, recover, { handle: "ann", code: again.codes[0] as string, password: OTHER_PASSWORD }),
      { member: "ann" },
    );
    await w.done(fay, issueRecoveryCodes, {});
    assert.equal(w.rows(sql`SELECT COUNT(*) AS n FROM ${RECOVERY_CODES} WHERE member = 'fay'`)[0]?.n, 10);
    refusedWith(await w.act(undefined, issueRecoveryCodes, {}), "class_refused");
  },

  // canon:4bdaaa — Forgot your password
  "recovery answers one refusal whatever did not match, and with a code sets the password and ends the sessions":
    async (state) => {
      const w = world(state);
      const fay = await w.founded();
      const ann = await w.member("ann", fay);
      const bob = await w.member("bob", fay);
      const anns = (await w.done(ann, issueRecoveryCodes, {})).codes;
      const bobs = (await w.done(bob, issueRecoveryCodes, {})).codes;
      await w.done(fay, deactivateMember, { member: actor("bob"), reason: null });
      const code = anns[0] as string;
      const before = w.snapshot();
      const tried = (handle: string, given: string, password = OTHER_PASSWORD) =>
        w.code(undefined, recover, { handle, code: given, password });
      assert.equal(await tried("ann", code, "short"), "password_weak");
      for (const [handle, given] of [
        ["nobody", code],
        ["ann", "AAAAA-AAAAA-AAAAA-AAAAA"],
        ["ann", bobs[0] as string],
        ["bob", bobs[0] as string],
        ["fay", code],
        ["", code],
      ] as const)
        assert.equal(await tried(handle, given), "recovery_refused", `${handle}/${given}`);
      assert.equal(
        await w.code(undefined, recover, { handle: "ann", code: 7, password: PASSWORD }),
        "arguments_malformed",
      );
      assert.equal(w.snapshot(), before, "each refusal writes nothing");

      const typed = ` ${code.toLowerCase().replace(/-/g, " ")} `;
      assert.deepEqual(await w.done(undefined, recover, { handle: "ann", code: typed, password: OTHER_PASSWORD }), {
        member: "ann",
      });
      refusedWith(await w.admitted(ann), "credential_revoked");
      assert.equal(await tried("ann", code), "recovery_refused", "a code is spent once");
      assert.match(await w.signedIn("ann", OTHER_PASSWORD), SECRET);
      assert.equal(await tried("ann", anns[1] as string, PASSWORD), "accepted", "the rest of the set still recovers");
    },
});
