// The pause after too many refused attempts, through the door as a request from outside arrives: ten refused attempts
// on one account, or from one caller, in any ten minutes pause the next; signing in, recovery, using a reset link
// and the founder's claim share the counts.
import assert from "node:assert/strict";
import { deactivateMember, installClaim } from "@civicsmith/kernel-authority";
import { sha256 } from "@civicsmith/kernel-grammar";
import { admitPackageCaller } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { awayCredentials, issueRecoveryCodes, issueResetLink, signIn } from "../../contract.ts";
import { ATTEMPT_COUNTS, ATTEMPTS } from "../../src/tables.ts";
import { actor, derivations, ONE_TIME, OTHER_PASSWORD, PASSWORD, refusedWith, value, world } from "./support.ts";

const WRONG = "wrong password entirely";
const MINUTE = 60_000;

type W = ReturnType<typeof world>;

/** Answers the code a request through the door from the address given was refused with, or `accepted`. */
async function through(w: W, op: string, args: Record<string, unknown>, source?: string): Promise<string> {
  const answer = await w.door({ op, args, ...(source === undefined ? {} : { source }) });
  return answer.ok ? "accepted" : answer.code;
}

const signingIn = (w: W, handle: string, password: string, source?: string) =>
  through(w, "sign_in", { handle, password }, source);

/** The caller's address for the `n`th of many callers. */
const address = (n: number) => `198.51.100.${n}`;

export const Cases = casesObject({
  "ten refused sign-ins on one account pause the next from any caller, the right password too, for ten minutes": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    for (let n = 1; n <= 10; n++) assert.equal(await signingIn(w, "ann", WRONG, address(n)), "sign_in_refused");
    const counted = w.counted();
    assert.equal(await signingIn(w, "ann", PASSWORD, address(11)), "sign_in_paused");
    assert.equal(await signingIn(w, "ann", WRONG, address(12)), "sign_in_paused");
    assert.equal(w.counted(), counted, "a paused attempt is not counted");
    assert.equal(await signingIn(w, "fay", PASSWORD, address(13)), "accepted", "another account goes on");
    w.clock.advance(10 * MINUTE - 1);
    assert.equal(await signingIn(w, "ann", PASSWORD, address(14)), "sign_in_paused");
    w.clock.advance(1);
    assert.equal(await signingIn(w, "ann", PASSWORD, address(15)), "accepted", "ten minutes on, it is judged");
  },

  "a handle no member holds is paused alike, so the pause says nothing of who holds one": async (state) => {
    const w = world(state);
    await w.founded();
    for (let n = 1; n <= 10; n++) assert.equal(await signingIn(w, "nobody", WRONG, address(n)), "sign_in_refused");
    assert.equal(await signingIn(w, "nobody", PASSWORD, address(11)), "sign_in_paused");
  },

  "ten refused attempts from one caller pause its next on any account; another caller, or none, goes on": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    const from = address(1);
    for (let n = 1; n <= 10; n++) assert.equal(await signingIn(w, `guess-${n}`, WRONG, from), "sign_in_refused");
    assert.equal(await signingIn(w, "ann", PASSWORD, from), "sign_in_paused");
    assert.equal(await signingIn(w, "ann", PASSWORD, ` ${from} `), "sign_in_paused", "the same address, as written");
    assert.equal(await signingIn(w, "ann", PASSWORD, address(2)), "accepted");
    assert.equal(await signingIn(w, "ann", PASSWORD), "accepted", "callers with no address count apart");
    assert.equal(await w.code(undefined, signIn, { handle: "ann", password: PASSWORD }), "accepted");
  },

  "callers that carry no source count together: ten refused pause the next, and an address not text carries none":
    async (state) => {
      const w = world(state);
      const fay = await w.founded();
      await w.member("ann", fay);
      for (let n = 1; n <= 10; n++) assert.equal(await signingIn(w, `guess-${n}`, WRONG), "sign_in_refused");
      assert.equal(await signingIn(w, "ann", PASSWORD), "sign_in_paused", "another account, no address");
      for (const source of ["", 42, null])
        assert.equal(
          await w
            .door({ op: "sign_in", args: { handle: "ann", password: PASSWORD }, source })
            .then((answer) => (answer.ok ? "accepted" : answer.code)),
          "sign_in_paused",
          `an address of ${JSON.stringify(source)} counts with no address`,
        );
      assert.equal(await signingIn(w, "ann", PASSWORD, address(1)), "accepted", "a caller with an address goes on");
    },

  "the counts hold only keyed digests, never a handle or an address": async (state) => {
    const w = world(state);
    await w.founded();
    const from = address(7);
    assert.equal(await signingIn(w, "nobody", WRONG, from), "sign_in_refused");
    const held = JSON.stringify(w.rows(sql`SELECT * FROM ${ATTEMPTS}`));
    assert.equal(w.counted(), 2);
    for (const text of ["nobody", from, sha256(`caller-source\u0000${from}`), sha256("nobody")])
      assert.equal(held.includes(text), false, text);
  },

  "recovery and reset links count with sign-in, by the account they name and the caller": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const { codes } = await w.done(ann, issueRecoveryCodes, { password: PASSWORD });
    for (let n = 1; n <= 5; n++) assert.equal(await signingIn(w, "ann", WRONG, address(n)), "sign_in_refused");
    for (let n = 6; n <= 10; n++)
      assert.equal(
        await through(
          w,
          "recover",
          { handle: "ann", code: "AAAAA-AAAAA-AAAAA-AAAAA", password: OTHER_PASSWORD },
          address(n),
        ),
        "recovery_refused",
      );
    assert.equal(
      await through(w, "recover", { handle: "ann", code: codes[0], password: OTHER_PASSWORD }, address(11)),
      "sign_in_paused",
      "recovery is paused with the account's sign-in",
    );
    assert.equal(await signingIn(w, "ann", PASSWORD, address(12)), "sign_in_paused");

    // A reset link names its member's account, whatever its state.
    w.clock.advance(10 * MINUTE);
    const spent = (await w.done(fay, issueResetLink, { member: actor("ann"), password: PASSWORD })).link;
    const live = (await w.done(fay, issueResetLink, { member: actor("ann"), password: PASSWORD })).link;
    for (let n = 1; n <= 10; n++)
      assert.equal(
        await through(w, "reset_password", { link: spent, password: OTHER_PASSWORD }, address(20 + n)),
        "reset_withdrawn",
      );
    assert.equal(
      await through(w, "reset_password", { link: live, password: OTHER_PASSWORD }, address(31)),
      "sign_in_paused",
    );
    assert.equal(await signingIn(w, "ann", PASSWORD, address(32)), "sign_in_paused");
    assert.equal(await signingIn(w, "fay", PASSWORD, address(33)), "accepted");
  },

  // canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
  "ten wrong claims pause the founder's, from any caller, for ten minutes, and count with a caller's sign-ins": async (
    state,
  ) => {
    const w = world(state);
    value(installClaim(w.authority.root, ONE_TIME));
    const claiming = (oneTime: string, source: string, password = PASSWORD) =>
      through(w, "claim", { oneTime, handle: "fay", password }, source);
    for (let n = 1; n <= 9; n++) assert.equal(await claiming(WRONG, address(1)), "claim_unusable");
    assert.equal(w.counted(), 18, "each under the claim and the caller");
    assert.equal(await claiming(ONE_TIME, address(2), "short"), "password_weak");
    assert.equal(w.counted(), 18, "the one-time password was right");
    assert.equal(await signingIn(w, "fay", PASSWORD, address(1)), "sign_in_refused");
    assert.equal(await signingIn(w, "fay", PASSWORD, address(1)), "sign_in_paused", "the caller's tenth");
    assert.equal(await claiming(WRONG, address(2)), "claim_unusable");
    const paused = await derivations(() => claiming(ONE_TIME, address(3)));
    assert.deepEqual(paused, { answer: "sign_in_paused", made: 0 }, "the claim's tenth");
    assert.equal(await signingIn(w, "fay", PASSWORD, address(3)), "sign_in_refused", "no account but the claim's");
    w.clock.advance(10 * MINUTE);
    assert.equal(await claiming(ONE_TIME, address(3)), "accepted");
    assert.equal(await signingIn(w, "fay", PASSWORD, address(3)), "accepted");
    const tally = w.rows(sql`SELECT kind, sum(count) AS n FROM ${ATTEMPT_COUNTS} GROUP BY kind ORDER BY kind`);
    assert.deepEqual(
      tally.map((row) => [row.kind, Number(row.n)]),
      [
        ["rate", 2],
        ["signin", 12],
        ["through", 2],
      ],
      "the claim, and the sign-in, each accepted within an hour of its pause",
    );
  },

  // canon:xrdpye — A member's standing question that runs without a member's act only reads
  "a call made for a member who is away counts no attempt, on the founder's claim or on their own account": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    const away = value(await admitPackageCaller(w.desk, awayCredentials(w.started.root)(actor("ann"))));
    const before = w.everything();
    assert.throws(() => w.started.secrets.claiming(away), /away/);
    refusedWith(await w.started.confirmPassword(away, WRONG), "not_a_session");
    refusedWith(await w.started.secrets.confirm(away, WRONG), "not_a_session");
    assert.equal(w.counted(), 0);
    assert.equal(w.everything(), before, "nothing is kept");
  },

  "unknown reset links count for their caller alone": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    const live = (await w.done(fay, issueResetLink, { member: actor("ann"), password: PASSWORD })).link;
    const from = address(1);
    for (let n = 1; n <= 10; n++)
      assert.equal(
        await through(w, "reset_password", { link: `csr_${sha256(`never ${n}`)}`, password: OTHER_PASSWORD }, from),
        "reset_unknown",
      );
    assert.equal(await through(w, "reset_password", { link: live, password: OTHER_PASSWORD }, from), "sign_in_paused");
    assert.equal(await signingIn(w, "ann", PASSWORD, from), "sign_in_paused");
    assert.equal(
      await through(w, "reset_password", { link: live, password: OTHER_PASSWORD }, address(2)),
      "accepted",
      "the account was not counted",
    );
  },

  "an accepted attempt empties no count, and a refusal of what is not judged is not counted": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    await w.member("bob", fay);
    await w.done(fay, deactivateMember, { member: actor("bob"), reason: null });
    for (let n = 1; n <= 9; n++) assert.equal(await signingIn(w, "ann", WRONG, address(n)), "sign_in_refused");
    assert.equal(await signingIn(w, "ann", PASSWORD, address(10)), "accepted");
    assert.equal(await through(w, "sign_in", { handle: "ann", password: 7 }, address(11)), "arguments_malformed");
    assert.equal(
      await through(w, "recover", { handle: "ann", code: "AAAAA-AAAAA-AAAAA-AAAAA", password: "short" }, address(12)),
      "password_weak",
    );
    assert.equal(await signingIn(w, "ann", PASSWORD, address(13)), "accepted", "nine refusals pause nothing");
    assert.equal(await signingIn(w, "ann", WRONG, address(14)), "sign_in_refused");
    assert.equal(await signingIn(w, "ann", PASSWORD, address(15)), "sign_in_paused");
    assert.equal(await signingIn(w, "bob", PASSWORD, address(16)), "sign_in_refused", "an inactive member's counts");
  },

  // canon:6gywwn — Refused attempts are capped per account and per caller: ten in any ten minutes pause the next
  "attempts made at once are capped as attempts made one by one: ten are judged and refused, the rest paused": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    const answers = await Promise.all(
      Array.from({ length: 40 }, (_, n) => signingIn(w, "ann", `${WRONG} ${n}`, address(1))),
    );
    const tally = (codes: readonly string[]) =>
      codes.reduce<Record<string, number>>((t, code) => ({ ...t, [code]: (t[code] ?? 0) + 1 }), {});
    assert.deepEqual(tally(answers), { sign_in_refused: 10, sign_in_paused: 30 });
    assert.equal(w.counted(), 20, "ten refusals, each under the account and the caller");
  },

  "a count that can no longer count is dropped by the next attempt, accepted or refused": async (state) => {
    const w = world(state);
    await w.founded();
    assert.equal(await signingIn(w, "nobody", WRONG, address(1)), "sign_in_refused");
    assert.equal(w.counted(), 2);
    w.clock.advance(24 * 60 * MINUTE);
    assert.equal(await signingIn(w, "fay", PASSWORD, address(2)), "accepted");
    assert.equal(w.counted(), 0);
  },

  // canon:vb18n4 — A paused attempt is told only that signing in is paused, never when it ends, which count was full, or whether the handle exists
  "a paused reset link costs what a refused one does: no password derivation": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    const unknown = `csr_${"0".repeat(64)}`;
    const refused = await derivations(() =>
      through(w, "reset_password", { link: unknown, password: OTHER_PASSWORD }, address(1)),
    );
    for (let n = 2; n <= 10; n++)
      await through(w, "reset_password", { link: unknown, password: OTHER_PASSWORD }, address(1));
    const live = (await w.done(fay, issueResetLink, { member: actor("ann"), password: PASSWORD })).link;
    const paused = await derivations(() =>
      through(w, "reset_password", { link: live, password: OTHER_PASSWORD }, address(1)),
    );
    assert.deepEqual(paused, { answer: "sign_in_paused", made: 0 });
    assert.equal(refused.made, 0);
  },

  "a paused attempt costs one password derivation, as a judged one does": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    for (let n = 1; n <= 10; n++) await signingIn(w, "ann", WRONG, address(n));
    assert.equal((await derivations(() => signingIn(w, "ann", PASSWORD, address(11)))).made, 1);
    const recovery = { handle: "ann", code: "AAAAA-AAAAA-AAAAA-AAAAA", password: OTHER_PASSWORD };
    assert.equal((await derivations(() => through(w, "recover", recovery, address(12)))).made, 1);
  },
});
