// What is told once somebody administers no more, by a vote or by stepping down: to them, and to the administrators who are
// left, each by name, for 30 days.
import assert from "node:assert/strict";
import { bindItemPackage, createItemCatalog, itemReader, readItems } from "@civicsmith/kernel-notice";
import { type ExpungeGround, registerHoldCheck } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  ACCESS_ITEMS,
  endorseAdministrator,
  expungeMemberWords,
  MEMBERS_PACKAGE,
  type Remark,
  registerAccessItems,
  stepDown,
  voteAdministratorRemoval,
} from "../../contract.ts";
import { actor, DAY, value, world } from "./support.ts";

const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };

/** A team whose founder is `fay`, with `ann` and `bea` as administrators too and `cal` as a member, and what each is told
 *  of who administers no more. */
async function team(state: DurableObjectState) {
  const w = world(state);
  await w.founded();
  for (const handle of ["ann", "bea"]) {
    await w.member(handle);
    const standing = { candidate: { member: actor(handle) } };
    await w.done("session:fay", endorseAdministrator, standing);
    if (handle === "bea") await w.done("session:ann", endorseAdministrator, standing);
  }
  await w.member("cal");
  const catalog = createItemCatalog();
  value(registerAccessItems(w.root, value(bindItemPackage(catalog, MEMBERS_PACKAGE.name, ACCESS_ITEMS))));
  const reader = itemReader(catalog);
  const told = async (by: string) => {
    const read = await readItems(reader, await w.admit(`session:${by}`), 20, new Promise<never>(() => {}));
    const [reading] = value(read).producers;
    if (reading?.answered !== true) return assert.fail(JSON.stringify(reading));
    return reading.items
      .filter(({ kind }) => kind.name === "administrator_ended")
      .map(({ summary, detail, raised, addressed }) => {
        assert.deepEqual(addressed, [{ to: "member", member: by }]);
        return [summary.code, summary.values.who, detail.code, detail.values.reason ?? null, raised.at];
      });
  };
  const vote = (by: string, member: string, reason: string) =>
    w.done(`session:${by}`, voteAdministratorRemoval, { member: actor(member), reason: reason as Remark });
  return { w, told, vote, at: () => new Date(w.clock.now()).toISOString() };
}

// canon:wt1d2f — Who stops being an administrator is told so, and so are the administrators who are left
export const Cases = casesObject({
  "a vote that carried is told to the one voted out, with its first reason, and without it to the administrators left":
    async (state) => {
      const { w, told, vote, at } = await team(state);
      value(registerHoldCheck(w.store, async () => false));
      await vote("fay", "bea", "Never here.");
      for (const by of ["fay", "ann", "bea", "cal"]) assert.deepEqual(await told(by), [], "an open vote tells nothing");
      w.clock.advance(DAY);
      await vote("ann", "bea", "I agree.");
      const day = at();
      const left = [["voted_out", "bea", "voted_out", null, day]];
      assert.deepEqual(await told("fay"), left);
      assert.deepEqual(await told("ann"), left);
      assert.deepEqual(await told("bea"), [["you_voted_out", "bea", "vote_reason", "Never here.", day]]);
      assert.deepEqual(await told("cal"), []);

      await w.done("session:fay", expungeMemberWords, { member: actor("bea"), ground: UNLAWFUL });
      assert.deepEqual(await told("bea"), [["you_voted_out", "bea", "vote_reason_expunged", null, day]]);
      w.clock.advance(30 * DAY);
      for (const by of ["fay", "bea"]) assert.deepEqual(await told(by), []);
    },

  "stepping down is told to both, to the one left that they are alone, and to nobody once the member administers again":
    async (state) => {
      const { w, told, at } = await team(state);
      await w.done("session:ann", stepDown, {});
      const first = at();
      w.clock.advance(DAY);
      await w.done("session:bea", stepDown, {});
      const second = at();
      assert.deepEqual(await told("fay"), [
        ["stepped_down", "bea", "only_administrator", null, second],
        ["stepped_down", "ann", "only_administrator", null, first],
      ]);
      assert.deepEqual(await told("bea"), [["you_stepped_down", "bea", "you_stepped_down", null, second]]);
      await w.done("session:fay", endorseAdministrator, { candidate: { member: actor("bea") } });
      const annAlone = [["stepped_down", "ann", "stepped_down", null, first]];
      assert.deepEqual(await told("fay"), annAlone);
      assert.deepEqual(await told("bea"), annAlone, "of themself they are told no more");
    },
});
