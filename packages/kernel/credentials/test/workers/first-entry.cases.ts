// Who gets in first in a team's copy put back, where no password came.
import assert from "node:assert/strict";
import { custodyReader } from "@civicsmith/kernel-authority";
import * as kernelStore from "@civicsmith/kernel-store";
import { sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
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

const entryOf = (w: World) => firstEntry(w.started.root, custodyReader(w.authority.root));
/** Names a member as the package that puts a copy back does, in a transaction of its own. */
async function letIn(w: World, member: string) {
  const ctx = await w.admit(OPERATOR_TOKEN);
  return transact(w.own, { producedBy: { component: BY, version: "test" }, actor: ctx.caller }, (tx) =>
    entryOf(w).letIn(tx, ctx, actor(member)),
  );
}
/** A team of the founder, a second administrator and a member, put back into a new copy. */
async function team(state: DurableObjectState): Promise<{ w: World; choices: () => FirstEntryChoices }> {
  const old = world(state);
  const fay = await old.founded();
  for (const handle of ["ann", "bea"]) await old.member(handle, fay);
  state.storage.sql.exec("UPDATE head__kernel_authority__members SET administrator = 1 WHERE member = 'ann'");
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
      const lost = value(await letIn(w, "fay"));
      const { link, lapses } = value(await letIn(w, "fay"));
      assert.equal(Date.parse(lapses), w.clock.now() + 7 * DAY);
      assert.equal(await w.code(undefined, resetPassword, { link: lost.link, password: PASSWORD }), "reset_withdrawn");
      assert.equal(entryOf(w).entered(actor("fay")), null);
      w.clock.advance(60_000);
      await w.done(undefined, resetPassword, { link, password: OTHER_PASSWORD });
      assert.equal(entryOf(w).entered(actor("fay")), "2026-12-21T09:31:00.000Z");
      assert.deepEqual(choices(), { founder: null, others: [] });
      refusedWith(await letIn(w, "fay"), "already_entered");

      const fay = await w.signedIn("fay", OTHER_PASSWORD);
      const made = await w.done(fay, issueResetLink, { member: actor("bea"), password: OTHER_PASSWORD });
      await w.done(undefined, resetPassword, { link: made.link, password: PASSWORD });
      await w.signedIn("bea");
    },

  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  "where the founder can't be reached, another administrator is named instead, and makes the founder's link": async (
    state,
  ) => {
    const { w, choices } = await team(state);
    const founders = value(await letIn(w, "fay"));
    const { link } = value(await letIn(w, "ann"));
    assert.equal(
      await w.code(undefined, resetPassword, { link: founders.link, password: PASSWORD }),
      "reset_withdrawn",
    );
    await w.done(undefined, resetPassword, { link, password: OTHER_PASSWORD });
    assert.deepEqual(choices(), { founder: null, others: [] });
    refusedWith(await letIn(w, "fay"), "already_entered");
    const ann = await w.signedIn("ann", OTHER_PASSWORD);
    const made = await w.done(ann, issueResetLink, { member: actor("fay"), password: OTHER_PASSWORD });
    await w.done(undefined, resetPassword, { link: made.link, password: PASSWORD });
    await w.signedIn("fay");
  },

  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  "where the founder no longer administers, any other administrator may be named, and one lapsed is named again":
    async (state) => {
      const { w, choices } = await team(state);
      state.storage.sql.exec("UPDATE head__kernel_authority__members SET administrator = 0 WHERE member = 'fay'");
      assert.deepEqual(choices(), { founder: null, others: ["ann"] });
      refusedWith(await letIn(w, "fay"), "administrator_absent");
      const { link } = value(await letIn(w, "ann"));
      w.clock.advance(7 * DAY);
      assert.equal(await w.code(undefined, resetPassword, { link, password: PASSWORD }), "reset_expired");
      const again = value(await letIn(w, "ann"));
      await w.done(undefined, resetPassword, { link: again.link, password: PASSWORD });
      refusedWith(await letIn(w, "ann"), "already_entered");
    },

  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  "naming another administrator ends the link of the one named before, so that one at most holds a way in": async (
    state,
  ) => {
    const { w, choices } = await team(state);
    state.storage.sql.exec("UPDATE head__kernel_authority__members SET administrator = 0 WHERE member = 'fay'");
    state.storage.sql.exec("UPDATE head__kernel_authority__members SET administrator = 1 WHERE member = 'bea'");
    assert.deepEqual(choices(), { founder: null, others: ["ann", "bea"] });
    const first = value(await letIn(w, "ann"));
    const second = value(await letIn(w, "bea"));
    assert.equal(await w.code(undefined, resetPassword, { link: first.link, password: PASSWORD }), "reset_withdrawn");
    await w.done(undefined, resetPassword, { link: second.link, password: PASSWORD });
    await w.signedIn("bea");
    assert.equal(entryOf(w).entered(actor("ann")), null);
  },
});
