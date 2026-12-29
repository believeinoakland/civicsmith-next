// Letting an administrator in by the hosting account: in a team's copy put back, where no password came, and at work.
import assert from "node:assert/strict";
import { custodyReader, endorseAdministrator, stepDown } from "@civicsmith/kernel-authority";
import * as kernelStore from "@civicsmith/kernel-store";
import { sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  administratorLinksUsed,
  CREDENTIALS_PACKAGE,
  type FirstEntryChoices,
  firstEntry,
  issueResetLink,
  resetPassword,
  signIn,
} from "../../contract.ts";
import { PASSWORDS, SESSIONS } from "../../src/tables.ts";
import { actor, DAY, OPERATOR_TOKEN, OTHER_PASSWORD, PASSWORD, refusedWith, value, world } from "./support.ts";

const BY = CREDENTIALS_PACKAGE.name;
type World = ReturnType<typeof world>;

const entryOf = (w: World) => firstEntry(w.started.root, custodyReader(w.members.root));
/** Names a member as the package that puts a copy back does, in a transaction of its own. */
async function letIn(w: World, member: string) {
  const ctx = await w.admit(OPERATOR_TOKEN);
  return transact(w.own, { producedBy: { component: BY, version: "test" }, actor: ctx.caller }, (tx) =>
    entryOf(w).letIn(tx, ctx, actor(member)),
  );
}
/** A team put back into a new copy: Fay, its founder, and Ann administer it, and Bea is a member; or Ann and Bea do,
 *  where the founder has stepped down. */
async function team(
  state: DurableObjectState,
  steppedDown = false,
): Promise<{ w: World; choices: () => FirstEntryChoices }> {
  const old = world(state);
  const fay = await old.founded();
  const ann = await old.member("ann", fay);
  await old.member("bea", fay);
  const endorse = (by: string, member: string) =>
    old.done(by, endorseAdministrator, { candidate: { member: actor(member) } });
  await endorse(fay, "ann");
  if (steppedDown) {
    for (const by of [fay, ann]) await endorse(by, "bea");
    await old.done(fay, stepDown, {});
  }
  const copy = takeCopy(kernelStore, state, old.store, BY);
  await state.storage.deleteAll();
  const w = world(state);
  putBack(kernelStore, w.store, BY, copy);
  for (const table of [PASSWORDS, SESSIONS]) assert.deepEqual(w.rows(sql`SELECT * FROM ${table}`), []);
  return { w, choices: () => entryOf(w).choices() };
}

export const Cases = casesObject({
  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  "the founder who still administers is named, chooses a password by the one-time link, and makes the others' links":
    async (state) => {
      const { w, choices } = await team(state);
      assert.equal(await w.code(undefined, signIn, { handle: "fay", password: PASSWORD }), "sign_in_refused");
      assert.deepEqual(choices(), { founder: "fay", others: ["ann"] });
      for (const nobody of ["bea", "mal"]) refusedWith(await letIn(w, nobody), "administrator_absent");
      const anns = value(await letIn(w, "ann"));
      const lost = value(await letIn(w, "fay"));
      const { link, lapses } = value(await letIn(w, "fay"));
      assert.equal(Date.parse(lapses), w.clock.now() + 7 * DAY);
      assert.equal(await w.code(undefined, resetPassword, { link: lost.link, password: PASSWORD }), "reset_withdrawn");
      assert.deepEqual(entryOf(w).entered(actor("fay")), []);
      w.clock.advance(60_000);
      await w.done(undefined, resetPassword, { link, password: OTHER_PASSWORD });
      assert.deepEqual(entryOf(w).entered(actor("fay")), ["2026-12-21T09:31:00.000Z"]);
      assert.deepEqual(choices(), { founder: null, others: ["ann"] }, "each other administrator waits still");

      const fay = await w.signedIn("fay", OTHER_PASSWORD);
      const made = await w.done(fay, issueResetLink, { member: actor("bea") });
      await w.done(undefined, resetPassword, { link: made.link, password: PASSWORD });
      await w.signedIn("bea");
      await w.done(undefined, resetPassword, { link: anns.link, password: PASSWORD });
      assert.deepEqual(choices(), { founder: null, others: [] });
      const told = await w.look(fay, administratorLinksUsed, { member: null });
      assert.deepEqual(
        told,
        [{ member: "bea", by: "fay", at: "2026-12-21T09:31:00.000Z" }],
        "none that let in by the hosting account",
      );
    },

  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  // canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
  "where the founder can't be reached, another is let in first, whose own link for the founder opens nowhere there":
    async (state) => {
      const { w } = await team(state);
      const { link } = value(await letIn(w, "ann"));
      await w.done(undefined, resetPassword, { link, password: OTHER_PASSWORD });
      const entered = await w.done(undefined, signIn, { handle: "ann", password: OTHER_PASSWORD });
      const made = await w.done(entered.session, issueResetLink, { member: actor("fay") });
      const use = (given: string, browser?: string) =>
        w.code(undefined, resetPassword, { link: given, password: PASSWORD, browser });
      for (const browser of [undefined, entered.browser])
        assert.equal(await use(made.link, browser), "reset_browser_unknown");
      assert.equal(await use(value(await letIn(w, "fay")).link), "accepted");
      await w.signedIn("fay");
      assert.equal(await use(made.link), "reset_withdrawn");
    },

  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  "where the founder no longer administers, any other administrator may be named, and is let in again whenever they need it":
    async (state) => {
      const { w, choices } = await team(state, true);
      assert.deepEqual(choices(), { founder: null, others: ["ann", "bea"] });
      refusedWith(await letIn(w, "fay"), "administrator_absent");
      const { link } = value(await letIn(w, "ann"));
      w.clock.advance(7 * DAY);
      assert.equal(await w.code(undefined, resetPassword, { link, password: PASSWORD }), "reset_expired");
      const again = value(await letIn(w, "ann"));
      await w.done(undefined, resetPassword, { link: again.link, password: PASSWORD });
      // At work since, Ann forgets it, and is let in again in the same way.
      w.clock.advance(DAY);
      const later = value(await letIn(w, "ann"));
      await w.done(undefined, resetPassword, { link: later.link, password: OTHER_PASSWORD });
      assert.equal(entryOf(w).entered(actor("ann")).length, 2);
    },
});
