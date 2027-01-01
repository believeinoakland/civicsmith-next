// Sessions and passwords through credentials' ops in workerd: signing in and out, the session's term, changing a
// password, the seam of member secrets, reset links and recovery codes.
import assert from "node:assert/strict";
import {
  type Cover,
  deactivateMember,
  endorseAdministrator,
  enroll,
  inviteMember,
  reactivateMember,
  stepDown,
} from "@civicsmith/kernel-authority";
import { sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  administratorLinksUsed,
  changePassword,
  endSignIn,
  issueRecoveryCodes,
  issueResetLink,
  recover,
  recoveryCodesLeft,
  resetPassword,
  type SessionId,
  sessionReader,
  signIn,
  signIns,
  signOut,
  signOutEverywhere,
  withdrawResetLink,
} from "../../contract.ts";
import { PASSWORDS, RECOVERY_CODES, RESET_LINKS, SESSIONS } from "../../src/tables.ts";
import { actor, DAY, derivations, HOUR, OTHER_PASSWORD, PASSWORD, refusedWith, world } from "./support.ts";

const SECRET = /^css_[0-9a-f]{64}$/;

export const Cases = casesObject({
  // canon:p6kewz — You are who you signed in as: no screen asks who you are, and no one acts as anyone else
  "a sign-in answers one refusal for every way it fails, writing only its count, and a session once it matches": async (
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
    assert.equal(w.snapshot(), before, "a refusal issues no session and writes nothing but its count");
    assert.equal(w.counted(), 2 * 7, "each refusal is counted for its caller and its account");

    const issued = await w.done(undefined, signIn, { handle: "ann", password: PASSWORD, computer: "own" });
    assert.match(issued.session, SECRET);
    assert.match(issued.id, /^[0-9a-f]{16}$/);
    assert.equal(issued.member, "ann");
    assert.deepEqual([issued.computer, issued.ends], ["own", new Date(w.clock.now() + 12 * HOUR).toISOString()]);
    const ctx = await w.admit(issued.session);
    assert.deepEqual([ctx.caller, ctx.class, ctx.session], ["ann", "interface", issued.id]);

    await w.done(fay, reactivateMember, { member: actor("bob") });
    assert.match((await w.done(undefined, signIn, { handle: "bob", password: PASSWORD })).session, SECRET);
  },

  "a session is kept only as its secret's digest, and the digest is no credential": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    assert.ok(!w.everything().includes(ann.slice(4)), "no row holds the secret");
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

  // canon:cagrsg — Your team's page
  "a session on a shared computer ends 15 minutes after its last use, and one that names no computer is on one": async (
    state,
  ) => {
    const w = world(state);
    await w.founded();
    const entering = { handle: "fay", password: PASSWORD };
    refusedWith(await w.act(undefined, signIn, { ...entering, computer: "mine" }), "arguments_malformed");
    for (const said of [{}, { computer: "shared" }]) {
      const { session, computer } = await w.done(undefined, signIn, { ...entering, ...said });
      assert.equal(computer, "shared");
      for (let used = 0; used < 3; used++) {
        w.clock.advance(20_000);
        await w.admit(session);
        w.clock.advance(15 * 60_000 - 1);
        assert.equal((await w.admit(session)).caller, "fay", "each use counts, however soon after another");
      }
      w.clock.advance(15 * 60_000);
      refusedWith(await w.admitted(session), "credential_expired");
    }
  },

  // canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
  "a member sees where they are signed in, the one in use marked, and ends each, and nobody else's": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    w.clock.advance(5 * 60_000);
    const shared = await w.done(undefined, signIn, { handle: "ann", password: PASSWORD });
    const seen = await w.look(shared.session, signIns, {});
    const [before, now] = [w.clock.now() - 5 * 60_000, w.clock.now()].map((at) => new Date(at).toISOString());
    const anns = seen.find(({ here }) => !here)?.session as SessionId;
    assert.deepEqual(seen, [
      { session: shared.id, computer: "shared", device: null, since: now, used: now, here: true },
      { session: anns, computer: "own", device: null, since: before, used: before, here: false },
    ]);
    refusedWith(await w.act(fay, endSignIn, { session: anns }), "session_absent", "another member's");
    assert.deepEqual(await w.done(shared.session, endSignIn, { session: anns }), { session: anns });
    refusedWith(await w.admitted(ann), "credential_revoked");
    refusedWith(await w.act(shared.session, endSignIn, { session: anns }), "session_absent", "ended already");
    assert.deepEqual(
      (await w.look(shared.session, signIns, {})).map(({ session }) => session),
      [shared.id],
    );
    await w.done(shared.session, endSignIn, { session: shared.id });
    refusedWith(await w.admitted(shared.session), "credential_revoked", "the one in use too");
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
      assert.ok(!w.everything().includes(OTHER_PASSWORD), "never the password itself");
    },

  "enrollment keeps its password through the seam, refusing a weak one": async (state) => {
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
    assert.deepEqual(await secrets.keep(actor("cal"), 12345678901234), { ok: false, code: "password_weak" });
    assert.deepEqual(await secrets.keep(actor("cal"), PASSWORD), { ok: true, value: true });
    assert.deepEqual(await secrets.keep(actor("cal"), OTHER_PASSWORD), { ok: true, value: true }, "replaced");
    const next = await w.done(fay, inviteMember, { cover: "cover of cal" as Cover, capabilities: ["contribute"] });
    await w.done(undefined, enroll, { invitation: next.secret, handle: "cal", password: PASSWORD });
    assert.match(await w.signedIn("cal"), SECRET, "what enrollment kept last");
    await assert.rejects(secrets.keep(actor("ann"), OTHER_PASSWORD), TypeError, "never over a member's own");
    assert.match(await w.signedIn("ann"), SECRET);
  },

  // canon:91cyry — Choose a new password
  "a change of password whose session ended, or whose password was replaced, while it was made changes nothing": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const { link } = await w.done(fay, issueResetLink, { member: actor("ann") });
    const change = { current: PASSWORD, password: "a thief's long password" };
    const [changed, reset] = await Promise.all([
      w.code(ann, changePassword, change),
      w.code(undefined, resetPassword, { link, password: OTHER_PASSWORD }),
    ]);
    assert.deepEqual([changed, reset], ["not_a_session", "accepted"]);
    assert.match(await w.signedIn("ann", OTHER_PASSWORD), SECRET, "what the link chose stands");

    const [one, two] = await Promise.all([
      w.code(fay, changePassword, { current: PASSWORD, password: "the first of two" }),
      w.code(fay, changePassword, { current: PASSWORD, password: "the second of two" }),
    ]);
    assert.deepEqual([one, two].sort(), ["accepted", "password_wrong"]);
  },

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  // canon:szpcqh — A member is never deleted
  "a session is live until it is signed out, ended with the others, past its term or its member deactivated": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    const live = sessionReader(w.started.root);
    const opened = async () => {
      const secret = await w.signedIn("ann");
      const { session } = await w.admit(secret);
      assert.ok(session !== null && live(session));
      return { secret, session };
    };
    const [out, everywhere, other] = [await opened(), await opened(), await opened()];
    await w.done(out.secret, signOut, {});
    assert.deepEqual([live(out.session), live(other.session)], [false, true]);
    await w.done(everywhere.secret, signOutEverywhere, {});
    assert.deepEqual([live(everywhere.session), live(other.session)], [false, false]);

    const idle = await opened();
    w.clock.advance(12 * HOUR - 1);
    assert.equal(live(idle.session), true);
    w.clock.advance(1);
    assert.equal(live(idle.session), false, "asking renewed nothing");

    const gone = await opened();
    const admin = await w.signedIn("fay");
    await w.done(admin, deactivateMember, { member: actor("ann"), reason: null });
    assert.equal(live(gone.session), false);
    w.clock.advance(1);
    await w.done(admin, reactivateMember, { member: actor("ann") });
    assert.equal(live(gone.session), false, "though its member is back");
    assert.equal(live("0123456789abcdef" as SessionId), false);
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
    assert.ok(!w.everything().includes(issued.link.slice(4)));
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
    await w.done(fay, reactivateMember, { member: actor("bob") });
    assert.equal(await use(bobs), "reset_withdrawn", "and it stays withdrawn once the member is reactivated");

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

  // canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
  // canon:dn5rkf — A reset link that an administrator makes for another administrator works only for the one who lost their password
  "an administrator's link opens only in a browser its member signed in from and its maker did not, and isn't spent elsewhere":
    async (state) => {
      const w = world(state);
      const first = await w.founded();
      await w.member("bo", first);
      await w.member("ann", first);
      const endorse = (by: string, member: string) =>
        w.done(by, endorseAdministrator, { candidate: { member: actor(member) } });
      await endorse(first, "bo");
      const enters = (handle: string, browser?: string, password = PASSWORD) =>
        w.done(undefined, signIn, { handle, password, browser });
      const fay = await enters("fay");
      const bos = await enters("bo");
      const made = async (by: string, member: string) =>
        (await w.done(by, issueResetLink, { member: actor(member) })).link;
      const use = (link: string, browser?: unknown) =>
        w.code(undefined, resetPassword, { link, password: PASSWORD, browser });

      const link = await made(fay.session, "bo");
      for (const browser of [undefined, "", 7, `csb_${sha256("made up")}`, fay.browser])
        assert.equal(await use(link, browser), "reset_browser_unknown");
      assert.equal(await use(link, bos.browser), "accepted", "no refusal spent it");

      // Bo signs in at Fay's browser too: her link for him still does nothing there, and one of his own does.
      const there = await enters("bo", fay.browser);
      assert.equal(there.browser, fay.browser);
      assert.equal(await use(await made(fay.session, "bo"), fay.browser), "reset_browser_unknown");
      assert.equal(await use(await made(there.session, "bo"), fay.browser), "accepted");

      // Whether they administer is asked as the link is used.
      const anns = await made(fay.session, "ann");
      for (const by of [fay.session, (await enters("bo", bos.browser)).session]) await endorse(by, "ann");
      assert.equal(await use(anns), "reset_browser_unknown");
      const last = await enters("ann");
      const lost = await made(fay.session, "ann");
      await w.done(last.session, stepDown, {});
      assert.equal(await use(lost), "accepted", "a member who is no administrator opens theirs in any browser");

      w.clock.advance(400 * DAY);
      const again = await enters("fay", fay.browser);
      assert.equal(await use(await made(again.session, "bo"), bos.browser), "reset_browser_unknown", "long unused");
    },

  // canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
  "what somebody gained by a member's link ends with the member's next one, before anyone makes that member an administrator":
    async (state) => {
      const w = world(state);
      const ann = await w.founded("ann");
      const mel = await w.member("mel", ann);
      await w.done(mel, issueRecoveryCodes, {});
      const [HERS, LATEST] = ["a password that Ann chose", "a password that Mel chose"];
      const linked = async () => (await w.done(ann, issueResetLink, { member: actor("mel") })).link;
      const spend = async (password: string, browser?: string) =>
        w.code(undefined, resetPassword, { link: await linked(), password, browser });
      const enters = (password: string, browser?: string) =>
        w.done(undefined, signIn, { handle: "mel", password, browser });

      assert.equal(await spend(HERS), "accepted");
      const clean = await enters(HERS);
      assert.equal((await w.look(clean.session, recoveryCodesLeft, {})).left, 0, "Mel's own codes went");
      const { codes } = await w.done(clean.session, issueRecoveryCodes, {});

      // Mel comes back by a link too, while Ann signs in once more with the password it replaces.
      const link = await linked();
      const [back, late] = await Promise.all([
        w.code(undefined, resetPassword, { link, password: LATEST }),
        w.act(undefined, signIn, { handle: "mel", password: HERS, browser: clean.browser }),
      ]);
      assert.equal(back, "accepted");
      for (const session of [clean.session, ...(late.ok ? [late.value.written.session] : [])])
        refusedWith(await w.admitted(session), "credential_revoked");
      const own = await enters(LATEST);
      assert.equal((await w.look(own.session, recoveryCodesLeft, {})).left, 0);
      const given = { handle: "mel", code: codes[0], password: HERS };
      assert.equal(await w.code(undefined, recover, given), "recovery_refused");

      await w.done(ann, endorseAdministrator, { candidate: { member: actor("mel") } });
      assert.equal(await spend(HERS, clean.browser), "reset_browser_unknown");
      assert.equal(await spend(PASSWORD, own.browser), "accepted", "Mel's own browser counts");
      assert.equal((await enters(PASSWORD, own.browser)).browser, own.browser);
    },

  // canon:xr00fe — A later administrator needs the endorsement of every existing one
  "administrators are told each link of theirs that was used on a member's account in the last 90 days, and nobody else is":
    async (state) => {
      const w = world(state);
      let fay = await w.founded();
      await w.member("ann", fay);
      await w.member("mel", fay);
      await w.done(fay, endorseAdministrator, { candidate: { member: actor("ann") } });
      const ann = await w.signedIn("ann");
      const made = async (by: string, member = "mel") =>
        (await w.done(by, issueResetLink, { member: actor(member) })).link;
      const use = (link: string) => w.done(undefined, resetPassword, { link, password: PASSWORD });
      const told = async (member: string | null = "mel") =>
        (await w.look(fay, administratorLinksUsed, { member: member === null ? null : actor(member) })).map(
          (one) => `${one.member} by ${one.by} at ${one.at}`,
        );
      const now = () => new Date(w.clock.now()).toISOString();

      await use(await made(ann));
      const first = `mel by ann at ${now()}`;
      await w.done(ann, stepDown, {});
      await w.done(fay, deactivateMember, { member: actor("ann"), reason: null });
      w.clock.advance(2 * DAY);
      fay = await w.signedIn("fay");
      await use(await made(fay));
      const second = `mel by fay at ${now()}`;
      await made(fay);
      await w.done(fay, withdrawResetLink, { member: actor("mel") });
      await made(fay);
      assert.deepEqual(await told(), [second, first], "the maker who left is named, and what wasn't used is not told");
      assert.deepEqual(await told(null), [second, first]);
      assert.deepEqual(await told("fay"), []);
      const own = await w.signedIn("mel");
      assert.equal(await w.code(own, administratorLinksUsed, { member: actor("mel") }), "not_an_administrator");

      w.clock.advance(87 * DAY);
      fay = await w.signedIn("fay");
      assert.deepEqual(await told(), [second, first], "used 89 days ago, the first is told");
      w.clock.advance(2 * DAY);
      fay = await w.signedIn("fay");
      assert.deepEqual(await told(), [second], "used 91 days ago, no more");
    },

  // canon:szpcqh — A member is never deleted
  // canon:91cyry — Choose a new password
  "deactivation ends a member's sessions and withdraws their reset link for good, renewing nothing": async (state) => {
    const w = world(state);
    let fay = await w.founded();
    await w.member("ann", fay);
    const bob = await w.member("bob", fay);
    const anns = (await w.done(fay, issueResetLink, { member: actor("ann") })).link;
    for (const handle of ["ann", "bob"]) await w.done(fay, deactivateMember, { member: actor(handle), reason: null });
    assert.equal(await w.code(fay, withdrawResetLink, { member: actor("ann") }), "reset_absent", "none left open");

    const term = () => w.rows(sql`SELECT ends_at, ended_at FROM ${SESSIONS} WHERE member = 'bob'`)[0];
    const ends = term()?.ends_at;
    w.clock.advance(11 * HOUR);
    refusedWith(await w.admitted(bob), "sight_member_inactive", "the call after deactivation is refused for it");
    assert.equal(term()?.ends_at, ends, "a deactivated member's session is not renewed");
    assert.notEqual(term()?.ended_at, null, "it is ended");
    w.clock.advance(11 * HOUR);
    refusedWith(await w.admitted(bob), "credential_revoked");

    fay = await w.signedIn("fay");
    for (const handle of ["ann", "bob"]) await w.done(fay, reactivateMember, { member: actor(handle) });
    refusedWith(await w.admitted(bob), "credential_revoked", "a session from before stays ended");
    assert.equal(
      await w.code(undefined, resetPassword, { link: anns, password: OTHER_PASSWORD }),
      "reset_withdrawn",
      "a link from before stays withdrawn",
    );
    assert.equal((await w.admit(await w.signedIn("bob"))).caller, "bob", "a new sign-in works");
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

  // canon:p6kewz — You are who you signed in as: no screen asks who you are, and no one acts as anyone else
  // canon:4bdaaa — Forgot your password
  "a sign-in or a recovery refused costs one password derivation, as one accepted does, whatever did not match": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    await w.member("bob", fay);
    const bobs = (await w.done(await w.signedIn("bob"), issueRecoveryCodes, {})).codes;
    const anns = (await w.done(await w.signedIn("ann"), issueRecoveryCodes, {})).codes;
    await w.done(fay, deactivateMember, { member: actor("bob"), reason: null });
    const tried: [string, number][] = [];
    for (const [handle, password] of [
      ["nobody", PASSWORD],
      ["Not A Handle", PASSWORD],
      ["bob", PASSWORD],
      ["ann", "wrong password entirely"],
      ["ann", PASSWORD],
    ] as const)
      tried.push([`sign in ${handle}`, (await derivations(() => w.act(undefined, signIn, { handle, password }))).made]);
    for (const [label, handle, code] of [
      ["no member", "nobody", anns[0] as string],
      ["inactive", "bob", bobs[0] as string],
      ["wrong code", "ann", "AAAAA-AAAAA-AAAAA-AAAAA"],
      ["accepted", "ann", anns[0] as string],
    ] as const)
      tried.push([
        `recover: ${label}`,
        (await derivations(() => w.act(undefined, recover, { handle, code, password: OTHER_PASSWORD }))).made,
      ]);
    for (const [label, count] of tried) assert.equal(count, 1, label);
  },

  // canon:btggfk — Recovery codes
  "a member is told how many of their own recovery codes are left": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const left = async (session: string) => (await w.look(session, recoveryCodesLeft, {})).left;
    assert.equal(await left(ann), 0, "none issued yet");
    const { codes } = await w.done(ann, issueRecoveryCodes, {});
    assert.equal(await left(ann), 10);
    await w.done(undefined, recover, { handle: "ann", code: codes[0] as string, password: OTHER_PASSWORD });
    const again = await w.signedIn("ann", OTHER_PASSWORD);
    assert.equal(await left(again), 9, "a spent code is not left");
    assert.equal(await left(fay), 0, "only the caller's own");
    await w.done(again, issueRecoveryCodes, {});
    assert.equal(await left(again), 10, "a new set voids the old");
    refusedWith(await w.act(undefined, recoveryCodesLeft, {}), "class_refused");
  },

  // canon:7xvwe8 — The id admin is reserved for the founder
  "the founder may hold the reserved handle and signs in with it, as no other member may take it": async (state) => {
    const w = world(state);
    const admin = await w.founded("admin");
    assert.equal((await w.admit(admin)).caller, "admin");
    assert.equal((await w.done(admin, issueResetLink, { member: actor("admin") })).link.startsWith("csr_"), true);
    refusedWith(await w.act(undefined, signIn, { handle: "admin", password: OTHER_PASSWORD }), "sign_in_refused");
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
    const dump = w.everything();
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
      assert.equal(w.snapshot(), before, "each refusal writes nothing but its count");
      assert.equal(w.counted(), 2 * 6, "each refusal of a code is counted for its caller and its account");

      const typed = ` ${code.toLowerCase().replace(/-/g, " ")} `;
      assert.deepEqual(await w.done(undefined, recover, { handle: "ann", code: typed, password: OTHER_PASSWORD }), {
        member: "ann",
      });
      refusedWith(await w.admitted(ann), "credential_revoked");
      assert.equal(await tried("ann", code), "recovery_refused", "a code is spent once");
      assert.match(await w.signedIn("ann", OTHER_PASSWORD), SECRET);
      assert.equal(await tried("ann", anns[1] as string, PASSWORD), "accepted", "the rest of the set still recovers");
    },

  "a password is kept only at twelve characters or more, wherever one is chosen": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const eleven = "elevenchars";
    const twelve = "twelve chars";
    assert.equal(await w.code(ann, changePassword, { current: PASSWORD, password: eleven }), "password_weak");
    const { codes } = await w.done(ann, issueRecoveryCodes, {});
    assert.equal(
      await w.code(undefined, recover, { handle: "ann", code: codes[0] as string, password: eleven }),
      "password_weak",
    );
    const link = (await w.done(fay, issueResetLink, { member: actor("ann") })).link;
    assert.equal(await w.code(undefined, resetPassword, { link, password: eleven }), "password_weak");
    assert.equal(await w.code(undefined, resetPassword, { link, password: twelve }), "accepted");
    assert.match(await w.signedIn("ann", twelve), SECRET);
  },
});
