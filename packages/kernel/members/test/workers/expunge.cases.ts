// Expunging what was written about a member, in workerd: the words are gone from every table, the act stays where it stood,
// and who may do it, on what ground and under what hold.
import assert from "node:assert/strict";
import { type Actor, type ExpungeGround, registerHoldCheck, run, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  administratorBallots,
  deactivateMember,
  endorseAdministrator,
  expungeMemberWords,
  MEMBERS_PACKAGE,
  memberPauses,
  memberWordsExpungedUnderHold,
  type Remark,
  reactivateMember,
  registerDemandKinds,
  setCapabilities,
  stepDown,
  voteAdministratorRemoval,
} from "../../contract.ts";
import { MEMBER_EVENTS, REMOVAL_VOTES } from "../../src/tables.ts";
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
  /** What such an act answers once it went through. */
  const wiped = async (by: string, member: Actor) => value(await wipe(by, member)).written;
  /** Every row the storage object holds, as text. */
  const everything = () =>
    JSON.stringify(
      state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%\\_\\_%' ESCAPE '\\'")
        .toArray()
        .map(({ name }) => state.storage.sql.exec(`SELECT * FROM ${String(name)}`).toArray()),
    );
  return { w, hold, wipe, wiped, everything };
}

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "an administrator expunges why a member was deactivated, and nothing of what was set for them": async (state) => {
    const { w, wipe, wiped, everything } = await team(state);
    const cal = actor("cal");
    for (const member of [cal, actor("dan")])
      await w.done("session:fay", setCapabilities, { member, capabilities: ["publish"] });
    const { seen } = await w.look("session:fay", memberPauses, { member: cal });
    await w.done("session:fay", deactivateMember, { member: cal, reason: why("cal"), seen });
    refusedWith(await wipe("ann", cal), "not_an_administrator");
    refusedWith(await wipe("fay", actor("nobody")), "member_absent");
    refusedWith(await wipe("fay", actor("dan")), "nothing_to_expunge", "what was set is no reason");
    assert.deepEqual(await wiped("fay", cal), { expunged: true, waiting: false });
    assert.deepEqual(
      w.rows(sql`SELECT reason FROM ${MEMBER_EVENTS} WHERE member = 'cal' AND event = 'capabilities_set'`),
      [{ reason: '["publish"]' }],
      "what was set for the member stays",
    );
    assert.ok(!everything().includes(ADDRESS));
  },

  // canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
  "nobody expunges the reasons of a vote to remove an administrator while it is open, on any ground, and older words go":
    async (state) => {
      const { w, wipe, wiped, everything } = await team(state);
      const cal = actor("cal");
      await w.done("session:fay", deactivateMember, { member: cal, reason: why("before") });
      await w.done("session:fay", reactivateMember, { member: cal });
      await w.done("session:fay", endorseAdministrator, { candidate: { member: cal } });
      w.seedAdministrator("flo");
      await w.done("session:fay", voteAdministratorRemoval, { member: cal, reason: why("vote") });
      assert.deepEqual(await wiped("flo", cal), { expunged: true, waiting: true });
      assert.ok(!everything().includes(why("before")) && everything().includes(why("vote")));
      const order: ExpungeGround = { ground: "court_order", order: "No. 4" };
      for (const by of ["fay", "flo", "cal"])
        for (const ground of [UNLAWFUL, order]) refusedWith(await wipe(by, cal, ground), "removal_vote_open", by);
      await w.done("session:fay", stepDown, {});
      assert.deepEqual(await wiped("cal", cal), { expunged: true, waiting: false });
      assert.ok(!everything().includes(ADDRESS));
    },

  // canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
  "the reason of a voter who administers no more stays while the vote is open, told to nobody, and goes once it is over":
    async (state) => {
      const { w, wipe, wiped, everything } = await team(state);
      const cyd = actor("cyd");
      for (const handle of ["cyd", "eli", "flo", "gus"]) w.seedAdministrator(handle);
      const vote = (by: string, reason = why(by)) =>
        w.done(`session:${by}`, voteAdministratorRemoval, { member: cyd, reason });
      for (const by of ["flo", "gus"]) await vote(by);
      await w.done("session:flo", stepDown, {});
      for (const by of ["fay", "gus", "cyd"]) refusedWith(await wipe(by, cyd), "removal_vote_open", by);
      assert.ok(everything().includes(why("flo")));

      for (const by of ["fay", "cyd", "eli", "gus"])
        await w.done(`session:${by}`, endorseAdministrator, { candidate: { member: actor("flo") } });
      const [ballot, ...more] = await w.look("session:cyd", administratorBallots, {});
      assert.ok(ballot?.kind === "administrator_removal" && more.length === 0);
      assert.deepEqual([ballot.by, ballot.reason, ballot.tally.acted], ["gus", why("gus"), ["gus"]]);
      assert.equal((await vote("flo", why("flo again"))).votes, 2, "who comes back votes anew");
      for (const by of ["flo", "gus"]) await w.done(`session:${by}`, stepDown, {});

      await vote("eli");
      assert.deepEqual(await wiped("cyd", cyd), { expunged: true, waiting: true });
      for (const by of ["flo", "flo again", "gus"]) assert.ok(!everything().includes(why(by)), by);
      assert.ok(everything().includes(why("eli")), "a new vote holds its own reasons alone");
    },

  // canon:6gpj97 — Removing an administrator takes a majority of all administrators
  "the founder is never voted out, and a vote on them that was open is over, so that its reasons can go": async (
    state,
  ) => {
    const { w, wiped, everything } = await team(state);
    const fay = actor("fay");
    for (const handle of ["eli", "flo"]) w.seedAdministrator(handle);
    // As it was written before no vote on the founder could begin: all that carried it but one act more.
    const by = { producedBy: { component: MEMBERS_PACKAGE.name, version: "test" }, actor: actor("eli") };
    for (const [seq, voter] of ["eli", "flo"].entries())
      value(
        transact(w.own, by, (tx) =>
          run(
            tx,
            sql`INSERT INTO ${REMOVAL_VOTES} (vote, target, voter, reason, at, open, seq)
              VALUES (${`v${seq}`}, 'fay', ${voter}, ${why("fay")}, '2026-12-01T00:00:00.000Z', 1, ${seq})`,
          ),
        ),
      );
    const vote = { member: fay, reason: why("fay") };
    refusedWith(await w.act("session:eli", voteAdministratorRemoval, vote), "founder_not_removable");
    assert.deepEqual(await w.look("session:eli", administratorBallots, {}), []);
    assert.deepEqual(await wiped("eli", fay), { expunged: true, waiting: false });
    assert.ok(!everything().includes(ADDRESS));
    const others = { member: actor("eli"), reason: "Absent since May." as Remark };
    assert.equal(
      (await w.done("session:fay", voteAdministratorRemoval, others)).votes,
      1,
      "the founder votes on others",
    );
    await w.done("session:fay", stepDown, {});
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
