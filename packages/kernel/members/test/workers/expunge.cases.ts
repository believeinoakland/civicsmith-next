// Expunging what was written about a member, in workerd: the words are gone from every table, the act stays where it stood,
// and who may do it, on what ground and under what hold.
import assert from "node:assert/strict";
import { type Actor, type ExpungeGround, registerHoldCheck, sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  administratorBallots,
  deactivateMember,
  expungeMemberWords,
  memberPauses,
  memberWordsExpungedUnderHold,
  type Remark,
  registerDemandKinds,
  setCapabilities,
  stepDown,
  voteAdministratorRemoval,
} from "../../contract.ts";
import { MEMBER_EVENTS } from "../../src/tables.ts";
import { actor, refusedWith, value, world } from "./support.ts";

const ADDRESS = "12 Alder Court";
const why = (n: string) => `${n}, who lives at ${ADDRESS}` as Remark;
const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };

async function team(state: DurableObjectState) {
  const w = world(state);
  await w.founded();
  for (const handle of ["ann", "cal"]) await w.member(handle);
  await w.member("dan", []);
  const hold: { stands: boolean | null } = { stands: false };
  value(registerHoldCheck(w.store, async () => hold.stands));
  const wipe = (by: string, member: Actor, ground = UNLAWFUL) =>
    w.act(`session:${by}`, expungeMemberWords, { member, ground });
  /** Every row the storage object holds, as text. */
  const everything = () =>
    JSON.stringify(
      state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%\\_\\_%' ESCAPE '\\'")
        .toArray()
        .map(({ name }) => state.storage.sql.exec(`SELECT * FROM ${String(name)}`).toArray()),
    );
  return { w, hold, wipe, everything };
}

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "an administrator expunges why a member was deactivated, and why votes were cast to remove one who administers":
    async (state) => {
      const { w, wipe, everything } = await team(state);
      const [cal, eli] = [actor("cal"), actor("eli")];
      for (const member of [cal, actor("dan")])
        await w.done("session:fay", setCapabilities, { member, capabilities: ["publish"] });
      const { seen } = await w.look("session:fay", memberPauses, { member: cal });
      await w.done("session:fay", deactivateMember, { member: cal, reason: why("cal"), seen });
      for (const handle of ["eli", "flo"]) w.seedAdministrator(handle);
      await w.done("session:fay", voteAdministratorRemoval, { member: eli, reason: why("eli") });
      refusedWith(await wipe("ann", cal), "not_an_administrator");
      refusedWith(await wipe("fay", actor("nobody")), "member_absent");
      refusedWith(await wipe("fay", actor("dan")), "nothing_to_expunge", "what was set is no reason");
      for (const member of [cal, eli]) value(await wipe("fay", member));
      assert.deepEqual(
        w.rows(sql`SELECT reason FROM ${MEMBER_EVENTS} WHERE member = 'cal' AND event = 'capabilities_set'`),
        [{ reason: '["publish"]' }],
        "what was set for the member stays",
      );
      assert.ok(!everything().includes(ADDRESS));
      const [ballot] = await w.look("session:eli", administratorBallots, {});
      assert.ok(ballot?.kind === "administrator_removal" && ballot.reason === null && ballot.tally.acted.length === 1);
      const removal = await w.done("session:flo", voteAdministratorRemoval, {
        member: eli,
        reason: "agreed" as Remark,
      });
      assert.equal(removal.removed, true, "the vote whose reason went still counts");
    },

  // canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
  "one whose removal is voted on can't expunge the reasons while the vote is open, and can once it is gone": async (
    state,
  ) => {
    const { w, wipe } = await team(state);
    const eli = actor("eli");
    for (const handle of ["eli", "flo"]) w.seedAdministrator(handle);
    await w.done("session:fay", voteAdministratorRemoval, { member: eli, reason: why("eli") });
    refusedWith(await wipe("eli", eli), "own_removal_vote_open");
    await w.done("session:fay", stepDown, {});
    value(await wipe("eli", eli));
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold in the team stops the confidential ground for words about a member, and is told of the others": async (
    state,
  ) => {
    const { w, hold, wipe } = await team(state);
    const cal = actor("cal");
    await w.done("session:fay", deactivateMember, { member: cal, reason: why("cal") });
    const demand = { ground: "lawful_demand", demandKind: "takedown", demand: "No. 4" } as const;
    refusedWith(await wipe("fay", cal, demand), "demand_kind_unlisted", "none is listed until a reader is given");
    value(registerDemandKinds(w.root, (kind) => kind === "takedown"));
    refusedWith(await wipe("fay", cal, { ground: "court_order", order: " " }), "ground_incomplete");
    for (const [stands, code] of [
      [true, "hold_in_place"],
      [null, "hold_unknown"],
    ] as const) {
      hold.stands = stands;
      refusedWith(await wipe("fay", cal, { ground: "confidential" }), code);
    }
    assert.deepEqual(memberWordsExpungedUnderHold(w.root, null, 10), { expunged: [], next: null });
    value(await wipe("fay", cal, demand));
    const { expunged, next } = memberWordsExpungedUnderHold(w.root, null, 10);
    const at = new Date(w.clock.now()).toISOString();
    assert.deepEqual(expunged, [{ position: next, ground: "lawful_demand", by: "fay", at, hold: "unknown" }]);
    assert.deepEqual(memberWordsExpungedUnderHold(w.root, next, 10), { expunged: [], next });
  },
});
