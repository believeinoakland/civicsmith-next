// Expunging what members wrote beside their acts, in workerd: the words are gone from every table, the act stays where it
// stood, and who may do it, on what ground and under what hold.
import assert from "node:assert/strict";
import { registerDemandKinds } from "@civicsmith/kernel-members";
import { type ExpungeGround, registerHoldCheck, tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  agreeOwner,
  answerRequest,
  askToLeave,
  authorityWordsExpungedUnderHold,
  deactivateProject,
  declareStake,
  expungeWords,
  joinRequests,
  leaveAsOwner,
  ownerRemovalBallotsReader,
  participants,
  projectHistory,
  projectMarks,
  type Remark,
  reactivateProject,
  registerStakeCopied,
  registerStakeWatcher,
  removeParticipant,
  requestToJoin,
  type Stake,
  setCounselMatter,
  setProjectSight,
  stakeReader,
  voteOwnerRemoval,
  type WordsId,
  type WordsItem,
} from "../../contract.ts";
import { actor, refusedWith, value, world } from "./support.ts";

const ADDRESS = "12 Alder Court";
const why = (n: string) => `${n}, who lives at ${ADDRESS}` as Remark;
const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };

async function team(state: DurableObjectState) {
  const w = world(state);
  await w.founded();
  await w.member("ann", ["contribute", "create_projects"]);
  for (const handle of ["bea", "cal"]) await w.member(handle);
  await w.member("dan", []);
  const project = await w.project("ann", "Harbor lease", "discoverable");
  for (const handle of ["bea", "dan"]) await w.joined(project, "ann", handle);
  const hold: { stands: boolean | null; asked: string | null } = { stands: false, asked: null };
  value(
    registerHoldCheck(w.store, async (over) => {
      hold.asked = over.form === "bundle" ? over.bundle : null;
      return hold.stands;
    }),
  );
  const wipe = (by: string, item: WordsItem, ground = UNLAWFUL) =>
    w.act(`session:${by}`, expungeWords, { item, ground });
  /** Every row the storage object holds, as text. */
  const everything = () =>
    JSON.stringify(
      state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%\\_\\_%' ESCAPE '\\'")
        .toArray()
        .map(({ name }) => state.storage.sql.exec(`SELECT * FROM ${String(name)}`).toArray()),
    );
  return { w, project, hold, wipe, everything };
}

const nameOf = (one: { readonly words: string | null } | null | undefined): WordsId => {
  assert.ok(one?.words && one.words !== "expunged", "the words are named");
  return one.words as WordsId;
};

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "the reason for closing a project is expunged for good, and the act keeps its place, its member and its instant":
    async (state) => {
      const { w, project, wipe, everything } = await team(state);
      await w.done("session:ann", deactivateProject, { project, reason: why("Mr Ode") });
      await w.done("session:ann", reactivateProject, { project });
      const before = await w.look("session:bea", projectHistory, { project });
      const closed = before.find(({ kind }) => kind === "abandoned");
      const item = { project, words: nameOf(closed) };
      assert.ok(everything().includes(ADDRESS));
      value(await wipe("bea", item));
      assert.ok(!everything().includes(ADDRESS));
      assert.deepEqual(
        await w.look("session:bea", projectHistory, { project }),
        before.map((one) => (one === closed ? { ...one, reason: null, words: "expunged" } : one)),
      );
      const [left] = tombstones(w.own, 0, 10).tombstones;
      assert.deepEqual([left?.table, left?.by, left?.ground], ["history", "bea", UNLAWFUL]);
      refusedWith(await wipe("bea", item), "nothing_to_expunge");
    },

  // canon:2fvj3r — Expunging
  "the words of every other act can be expunged, and leave the vote, the request and the mark as they stood": async (
    state,
  ) => {
    const { w, project, hold, wipe, everything } = await team(state);
    const told: string[] = [];
    value(registerStakeWatcher(w.root, async (of) => void told.push(of)));
    for (const comment of [why("first"), null]) {
      await w.done("session:cal", requestToJoin, { project, comment });
      await w.done("session:ann", answerRequest, {
        project,
        member: actor("cal"),
        answer: "decline",
        comment: why("no"),
      });
    }
    await w.done("session:dan", askToLeave, { project, comment: why("dan") });
    await w.done("session:ann", agreeOwner, { project, member: actor("bea"), reason: why("bea") });
    await w.done("session:ann", agreeOwner, { project, member: actor("dan"), reason: why("dan") });
    await w.done("session:bea", declareStake, { project, stake: `near ${ADDRESS}` as Stake });
    await w.done("session:ann", setProjectSight, { project, sight: "hidden", reason: why("hidden") });
    await w.done("session:bea", setCounselMatter, { project, counselMatter: true, reason: why("counsel") });
    const requests = await w.look("session:ann", joinRequests, { project });
    assert.equal(requests.length, 2);
    for (const one of requests) {
      if (one.words !== null) {
        value(await wipe("cal", { project, words: nameOf(one) }));
        // canon:yw3b6b — A hidden project answers as an id that names nothing
        assert.equal(hold.asked, null, "no hold on a project is asked of for one who doesn't see it in full");
      }
      value(await wipe("ann", { project, words: nameOf({ words: one.answerWords }) }));
      assert.equal(hold.asked, project);
    }
    assert.deepEqual(
      await w.look("session:ann", joinRequests, { project }),
      requests.map((one) => ({
        ...one,
        comment: null,
        answerComment: null,
        words: one.words === null ? null : "expunged",
        answerWords: "expunged",
      })),
    );
    const leaving = async () =>
      (await w.look("session:ann", participants, { project })).find(({ member }) => member === "dan")?.leaving;
    const earlier = await leaving();
    await w.done("session:dan", askToLeave, { project, comment: why("dan again") });
    refusedWith(
      await wipe("ann", { project, words: nameOf(earlier) }),
      "nothing_to_expunge",
      "an earlier request's name",
    );
    const asked = await leaving();
    value(await wipe("ann", { project, words: nameOf(asked) }));
    assert.deepEqual(await leaving(), { comment: null, at: asked?.at, words: "expunged" });
    value(await wipe("ann", { project, votesOn: actor("dan") }));
    await w.done("session:ann", voteOwnerRemoval, { project, member: actor("bea"), reason: why("bea") });
    const removal = async () => ownerRemovalBallotsReader(w.root)(await w.admit("session:bea"))[0];
    assert.equal((await removal())?.reason, why("bea"));
    const onBea = { project, votesOn: actor("bea") };
    const order: ExpungeGround = { ground: "court_order", order: "No. 4" };
    for (const by of ["bea", "ann"])
      for (const ground of [UNLAWFUL, order]) refusedWith(await wipe(by, onBea, ground), "removal_vote_open", by);
    assert.equal((await removal())?.reason, why("bea"));
    const agreed = await w.done("session:bea", agreeOwner, { project, member: actor("dan"), reason: "yes" as Remark });
    assert.equal(agreed.done, true, "the vote whose reason went still counts");
    const voted = { project, member: actor("bea"), reason: "yes" as Remark };
    assert.equal((await w.done("session:dan", voteOwnerRemoval, voted)).done, true);
    const history = await w.look("session:ann", projectHistory, { project });
    const added = history.find((one) => one.kind === "owner_added" && one.member === "dan");
    assert.equal(added?.kind === "owner_added" && added.reason, "yes", "the first reason still held is recorded");
    for (const one of history) if (one.words !== null) value(await wipe("ann", { project, words: nameOf(one) }));
    const marks = await w.look("session:ann", projectMarks, { project });
    for (const one of marks.history)
      if (one.kind !== "kinds_of_work") value(await wipe("ann", { project, words: nameOf(one) }));
    const after = await w.look("session:ann", projectMarks, { project });
    assert.deepEqual([after.counselMatter, after.stake], [true, null]);
    assert.deepEqual(stakeReader(w.root)(project)?.stake, null);
    assert.equal(told.length, 2, "the watcher is told of the stake declared, and of its going");
    assert.ok(!everything().includes(ADDRESS));
  },

  // canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
  "the reason of a voter who owns the project no more stays while the vote is open, told to nobody, and goes with it":
    async (state) => {
      const { w, project, wipe, everything } = await team(state);
      const own = async (handle: string, by: readonly string[]) => {
        const agreed = { project, member: actor(handle), reason: "yes" as Remark };
        for (const one of by) await w.done(`session:${one}`, agreeOwner, agreed);
      };
      await w.joined(project, "ann", "cal");
      await own("bea", ["ann"]);
      await own("cal", ["ann", "bea"]);
      await own("dan", ["ann", "bea", "cal"]);
      const onAnn = { project, votesOn: actor("ann") };
      const vote = (by: string, reason = why(by)) =>
        w.done(`session:${by}`, voteOwnerRemoval, { project, member: actor("ann"), reason });
      for (const by of ["bea", "cal"]) await vote(by);
      await w.done("session:bea", leaveAsOwner, { project });
      assert.ok(everything().includes(why("bea")));
      for (const by of ["ann", "cal"]) refusedWith(await wipe(by, onAnn), "removal_vote_open", by);

      await w.joined(project, "ann", "bea");
      await own("bea", ["ann", "cal", "dan"]);
      const [ballot] = ownerRemovalBallotsReader(w.root)(await w.admit("session:ann"));
      assert.deepEqual([ballot?.by, ballot?.reason, ballot?.tally.acted], ["cal", why("cal"), ["cal"]]);
      assert.equal((await vote("bea", why("bea again"))).done, false, "who comes back votes anew");
      await w.done("session:bea", leaveAsOwner, { project });
      for (const by of ["bea", "bea again", "cal"]) assert.ok(everything().includes(why(by)), by);
      await w.done("session:cal", leaveAsOwner, { project });
      assert.ok(!everything().includes(ADDRESS), "nobody's vote counts any more, so it is over");
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a stake's copies in other packages go before it and once more after; one that refuses stops the whole, and the act given again goes on":
    async (state) => {
      const { w, project, hold, wipe } = await team(state);
      const asked: unknown[] = [];
      let refuses: (nth: number) => boolean = () => false;
      const stakeNow = () => stakeReader(w.root)(project)?.stake ?? null;
      const empty = (name: string) =>
        registerStakeCopied(w.root, name, async (ctx, of, since, ground, reason) => {
          asked.push([name, ctx.caller, of, since, ground, reason, stakeNow()]);
          return refuses(asked.length)
            ? { ok: false, code: "hold_in_place", items: [project] }
            : { ok: true, value: true };
        });
      value(empty("letters"));
      value(empty("packets"));
      refusedWith(empty("letters"), "stake_copied_registered");
      const stake = "We rent next door." as Stake;
      await w.done("session:bea", declareStake, { project, stake });
      await w.done("session:ann", setProjectSight, { project, sight: "hidden", reason: why("hidden") });
      const [history, marks] = [
        await w.look("session:ann", projectHistory, { project }),
        await w.look("session:ann", projectMarks, { project }),
      ];
      value(await wipe("ann", { project, words: nameOf(history.find(({ words }) => words !== null)) }));
      const declared = marks.history.find((one) => one.kind === "stake");
      const item = { project, words: nameOf(declared) };
      hold.stands = true;
      refusedWith(await wipe("bea", item, { ground: "confidential" }), "hold_in_place");
      hold.stands = false;
      assert.deepEqual(asked, [], "for a stake alone, and only where it may go");

      const told = (name: string, held: Stake | null) => [name, "bea", project, declared?.at, UNLAWFUL, "", held];
      refuses = (nth) => nth === 2;
      assert.deepEqual(await wipe("bea", item), { ok: false, code: "hold_in_place", items: [project] });
      assert.deepEqual([asked.splice(0), stakeNow()], [[told("letters", stake), told("packets", stake)], stake]);

      refuses = (nth) => nth === 3;
      refusedWith(await wipe("bea", item), "hold_in_place", "of a copy made meanwhile");
      assert.deepEqual(asked.splice(0), [told("letters", stake), told("packets", stake), told("letters", null)]);
      refuses = () => false;
      refusedWith(await wipe("bea", item), "nothing_to_expunge");
      assert.deepEqual(asked, [told("letters", null), told("packets", null)]);
    },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "only words the caller may read go, by one who contributes; a hold stops the confidential ground and is told of the others":
    async (state) => {
      const { w, project, hold, wipe } = await team(state);
      await w.done("session:ann", removeParticipant, { project, member: actor("dan"), comment: why("dan") });
      await w.joined(project, "ann", "dan");
      const history = await w.look("session:ann", projectHistory, { project });
      const item = { project, words: nameOf(history.find(({ kind }) => kind === "participant_removed")) };
      refusedWith(await wipe("dan", item), "capability_missing");
      refusedWith(await wipe("cal", item), "nothing_to_expunge");
      refusedWith(await wipe("fay", item), "nothing_to_expunge", "an administrator reads the sight setting's alone");
      refusedWith(await wipe("bea", { project, votesOn: actor("bea") }), "not_an_owner");
      const demand = { ground: "lawful_demand", demandKind: "takedown", demand: "No. 4" } as const;
      refusedWith(await wipe("bea", item, demand), "demand_kind_unlisted", "none is listed until a reader is given");
      value(registerDemandKinds(w.members.root, (kind) => kind === "takedown"));
      refusedWith(await wipe("bea", item, { ...demand, demandKind: "whim" }), "demand_kind_unlisted");
      refusedWith(await wipe("bea", item, { ground: "court_order", order: " " }), "ground_incomplete");
      for (const [stands, code] of [
        [true, "hold_in_place"],
        [null, "hold_unknown"],
      ] as const) {
        hold.stands = stands;
        refusedWith(await wipe("bea", item, { ground: "confidential" }), code);
      }
      hold.stands = true;
      assert.deepEqual(authorityWordsExpungedUnderHold(w.root, null, 10), { expunged: [], next: null });
      value(await wipe("bea", item, demand));
      const { expunged, next } = authorityWordsExpungedUnderHold(w.root, null, 10);
      assert.deepEqual(
        expunged.map(({ project: of, ground, by, hold: stood }) => ({ of, ground, by, stood })),
        [{ of: project, ground: "lawful_demand", by: "bea", stood: "in_place" }],
      );
      assert.deepEqual(authorityWordsExpungedUnderHold(w.root, next, 10), { expunged: [], next });
    },
});
