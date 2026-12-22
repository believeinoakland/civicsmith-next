// Confirming the caller's own password for another package's act.
import assert from "node:assert/strict";
import { deactivateMember } from "@civicsmith/kernel-authority";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { changePassword, issueRecoveryCodes, issueResetLink, signIn, signOutEverywhere } from "../../contract.ts";
import { PASSWORDS, RECOVERY_CODES, RESET_LINKS } from "../../src/tables.ts";
import {
  actor,
  derivations,
  HOUR,
  OPERATOR_TOKEN,
  OTHER_PASSWORD,
  PASSWORD,
  refusedWith,
  tamper,
  value,
  world,
} from "./support.ts";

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
    const before = w.snapshot();
    assert.equal(value(await confirmPassword(ctx, OTHER_PASSWORD)), true);
    for (const presented of [PASSWORD, "", undefined, null, 7, [OTHER_PASSWORD]])
      refusedWith(await confirmPassword(ctx, presented), "password_wrong", String(presented));
    assert.equal(value(await confirmPassword(await w.admit(fay), PASSWORD)), true, "fay's own, not ann's");
    assert.equal(w.snapshot(), before, "nothing is kept of a confirmation");
  },

  "a caller with no session has no password to confirm": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    const { bearer } = await w.assistant(fay);
    for (const credential of [undefined, bearer, OPERATOR_TOKEN, w.started.scheduler])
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

  "a session whose term ran out since the call was admitted confirms nothing, and counts nothing": async (state) => {
    const w = world(state);
    const ctx = await w.admit(await w.founded());
    w.clock.advance(12 * HOUR - 1);
    assert.equal(value(await w.started.confirmPassword(ctx, PASSWORD)), true, "the last moment of its term");
    w.clock.advance(1);
    refusedWith(await w.started.confirmPassword(ctx, PASSWORD), "not_a_session");
    assert.equal(w.counted(), 0);
  },

  // canon:0ww3af — Changing administrators always asks for the member's password again
  "a session left open issues no recovery codes and no reset link without its member's password": async (state) => {
    const w = world(state);
    const fay = await w.founded();
    await w.member("ann", fay);
    const issuing: readonly (readonly [string, (password: unknown, session?: string) => Promise<string>])[] = [
      ["codes", (password, session = fay) => w.code(session, issueRecoveryCodes, { password })],
      ["own link", (password, session = fay) => w.code(session, issueResetLink, { member: actor("fay"), password })],
      ["ann's link", (password, session = fay) => w.code(session, issueResetLink, { member: actor("ann"), password })],
    ];
    for (const [label, issue] of issuing) {
      assert.equal(await issue(undefined), "arguments_malformed", label);
      assert.equal(await issue(OTHER_PASSWORD), "password_wrong", label);
    }
    assert.equal(w.counted(), 6, "each wrong one under the account and the caller");
    for (const [label, issue] of issuing) {
      const session = await w.signedIn("fay");
      const elsewhere = await w.signedIn("fay");
      const overtaken = issue(PASSWORD, session);
      await w.done(elsewhere, signOutEverywhere, {});
      assert.equal(await overtaken, "not_a_session", `${label}: signed out meanwhile`);
    }
    for (const table of [RECOVERY_CODES, RESET_LINKS])
      assert.equal(w.rows(sql`SELECT * FROM ${table}`).length, 0, "nothing was issued");
    const again = await w.signedIn("fay");
    for (const [label, issue] of issuing) assert.equal(await issue(PASSWORD, again), "accepted", label);
  },

  // canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
  // canon:6gywwn — Refused attempts are capped per account and per caller: ten in any ten minutes pause the next
  "wrong passwords given to confirm an act pause every way of giving one, at one derivation, and leave the session open":
    async (state) => {
      const w = world(state);
      const fay = await w.founded();
      await w.member("ann", fay);
      const { confirmPassword, secrets } = w.started;
      const ctx = await w.admit(fay);
      const change = { current: OTHER_PASSWORD, password: "a third long enough password" };
      for (let tried = 0; tried < 4; tried++) refusedWith(await confirmPassword(ctx, OTHER_PASSWORD), "password_wrong");
      for (let tried = 0; tried < 3; tried++) refusedWith(await secrets.confirm(ctx, 7), "password_unconfirmed");
      for (let tried = 0; tried < 3; tried++) assert.equal(await w.code(fay, changePassword, change), "password_wrong");
      assert.equal(w.counted(), 20, "each under the account and the caller");

      const right = { ...change, current: PASSWORD };
      const paused = async (attempt: () => Promise<string>, label: string) => {
        const { made, answer } = await derivations(attempt);
        assert.deepEqual([answer, made], ["sign_in_paused", 1], label);
      };
      const codeOf = (outcome: { readonly ok: boolean; readonly code?: string }) => outcome.code ?? "accepted";
      await paused(async () => codeOf(await confirmPassword(ctx, PASSWORD)), "another package's act");
      await paused(async () => codeOf(await secrets.confirm(ctx, PASSWORD)), "a change of administrators");
      await paused(() => w.code(fay, changePassword, right), "a change of password");
      await paused(() => w.code(undefined, signIn, { handle: "fay", password: PASSWORD }), "signing in");
      assert.equal(w.counted(), 20, "a paused attempt is not counted");
      assert.equal((await w.admit(fay)).caller, "fay", "the open session stands");

      w.clock.advance(10 * 60_000);
      assert.equal(value(await confirmPassword(ctx, PASSWORD)), true);
      assert.equal(await w.code(fay, changePassword, right), "accepted");
      assert.equal(w.counted(), 0, "one that matched is not counted");
    },

  // canon:6gywwn — Refused attempts are capped per account and per caller: ten in any ten minutes pause the next
  "wrong passwords given from ever another address count on the account of the member whose session gives them": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ann = await w.member("ann", fay);
    const from = async (n: number, op: string, args: Record<string, unknown>, credential?: string) => {
      const answer = await w.door({ op, args, credential, source: `198.51.100.${n}` });
      return answer.ok ? "accepted" : answer.code;
    };
    const change = { current: OTHER_PASSWORD, password: "a third long enough password" };
    for (let n = 1; n <= 10; n++) assert.equal(await from(n, "change_password", change, fay), "password_wrong");
    const right = { ...change, current: PASSWORD };
    assert.equal(await from(11, "change_password", right, fay), "sign_in_paused");
    assert.equal(await from(12, "sign_in", { handle: "fay", password: PASSWORD }), "sign_in_paused");
    assert.equal(await from(13, "change_password", right, ann), "accepted", "another member's account goes on");
  },

  "a pause that refused sign-ins set stops a confirmation, and guesses made at once are capped as one by one": async (
    state,
  ) => {
    const w = world(state);
    const fay = await w.founded();
    const ctx = await w.admit(fay);
    const { confirmPassword } = w.started;
    const wrong = { handle: "fay", password: OTHER_PASSWORD };
    for (let tried = 0; tried < 5; tried++) assert.equal(await w.code(undefined, signIn, wrong), "sign_in_refused");
    const answers = await Promise.all(Array.from({ length: 20 }, () => confirmPassword(ctx, OTHER_PASSWORD)));
    const codes = answers.map((answer) => (answer.ok ? "accepted" : answer.code));
    assert.deepEqual(
      ["password_wrong", "sign_in_paused"].map((code) => codes.filter((given) => given === code).length),
      [5, 15],
    );
    refusedWith(await confirmPassword(ctx, PASSWORD), "sign_in_paused");
  },
});
