// Taking out words that may not be held: what goes and what stays, on which grounds, and who is owed word of it.
import assert from "node:assert/strict";
import type { ExpungeGround, PackageDeclaration } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptFollow,
  changeFollow,
  declineFollow,
  expungeFollowWords,
  FOLLOWING_PACKAGE,
  type FollowProposal,
  type FollowWordsItem,
  followHistory,
  followSubject,
  follows,
  followWordsExpungedUnderHold,
  proposeFollow,
  stopFollow,
} from "../../contract.ts";
import { DAY, MINE, OPEN_DAILY, TIPS, type Who, type World, world } from "./world.ts";

const DATA = "https://data.example.gov/vendors.csv";
const subject = (key: string) => ({ of: "dataset", address: DATA, key }) as const;
const RECORD = { ...FOLLOWING_PACKAGE, name: "@civicsmith/kernel-record" as never } as PackageDeclaration;
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const SECRET = { ground: "confidential" } as const;

const proposal = (project: string | null, why: string, key = "id"): FollowProposal => ({
  subject: subject(key),
  settings: OPEN_DAILY,
  project,
  until: null,
  why,
});
const held = async (w: World, one: FollowProposal, who: Who = "ann") =>
  (await w.done(who, proposeFollow, { request: null, proposal: one })).proposal ?? assert.fail("nothing was held");
const taken = async (w: World, one: FollowProposal) => {
  const proposal = await held(w, one);
  const { follow } = await w.done("ann", acceptFollow, { proposal, taken: { uptake: "as_proposed" } });
  return { proposal, follow };
};
const expunge = (w: World, who: Who, item: FollowWordsItem, ground: ExpungeGround = UNLAWFUL) =>
  w.ask(who, expungeFollowWords, { item, ground });
const codeOf = async (...asked: Parameters<typeof expunge>) => {
  const answer = await expunge(...asked);
  return answer.ok ? "accepted" : answer.code;
};
const readOne = async (w: World, follow: string, who: Who = "ann") => {
  const all = { which: "all", of: null, project: null, about: null, after: null, limit: 50 } as const;
  return (await w.done(who, follows, all)).items.find((one) => one.follow === follow) ?? assert.fail("it isn't listed");
};
const anywhere = (w: World, words: string) => [...w.keeps(FOLLOWING_PACKAGE, words), ...w.keeps(RECORD, words)];

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a follow's earlier versions, its reasons and the proposal it was taken up from go, and it is read on as it was":
    async (state, env) => {
      const w = world(state, env);
      const { follow } = await taken(w, proposal(TIPS, "A clerk whispered of it.", "home_address"));
      await w.done("ann", stopFollow, { follow, reason: "The clerk asked us to." });
      await w.done("ann", followSubject, {
        subject: subject("home_address"),
        settings: OPEN_DAILY,
        project: TIPS,
        until: null,
      });
      const { version } = await readOne(w, follow);
      await w.done("ann", changeFollow, { follow, version, subject: subject("vendor_id"), settings: OPEN_DAILY });
      const before = await readOne(w, follow);
      const said = ["clerk", "home_address"];
      assert.notDeepEqual(w.keeps(RECORD, "home_address"), []);
      assert.equal(w.keeps(FOLLOWING_PACKAGE, "clerk").length, 2);
      // Bo may read it, and has joined its project; whoever contributes and may read it may do this.
      const done = await expunge(w, "bo", { follow });
      assert.deepEqual(done, { ok: true, value: { expunged: true, remains: null } });
      for (const words of said) assert.deepEqual(anywhere(w, words), []);
      assert.deepEqual(await readOne(w, follow), before);
      const { items } = await w.done("ann", followHistory, { followed: follow, after: null, limit: 9 });
      assert.deepEqual(
        items.map((one) => one.did),
        ["words_expunged", "changed", "set_going", "stopped", "made"],
      );
      const [last, , , stop] = items;
      assert.deepEqual([last?.by, last?.did === "words_expunged" ? last.ground : null], ["bo", "unlawful_to_hold"]);
      assert.equal(stop?.did === "stopped" ? stop.reason : "", null);
      assert.equal(await codeOf(w, "bo", { follow }), "nothing_to_expunge");
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "a proposal goes whole, open, set aside or taken up, and the follow it led to is named, not touched": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const open = await held(w, proposal(null, "whispered while open"));
    const aside = await held(w, proposal(null, "whispered before it was set aside"));
    await w.done("ann", declineFollow, { proposal: aside, reason: "We whispered too." });
    const up = await taken(w, proposal(null, "whispered before it was taken up"));
    const before = await readOne(w, up.follow);
    for (const [proposal, remains] of [
      [open, null],
      [aside, null],
      [up.proposal, up.follow],
    ] as const) {
      const done = await expunge(w, "cy", { proposal });
      assert.deepEqual(done, { ok: true, value: { expunged: true, remains } });
      assert.equal(await codeOf(w, "cy", { proposal }), "nothing_to_expunge");
    }
    assert.deepEqual(anywhere(w, "whispered"), []);
    assert.deepEqual(await readOne(w, up.follow), before);
    assert.equal(
      await w.refused("ann", acceptFollow, { proposal: open, taken: { uptake: "as_proposed" } }),
      "proposal_unknown",
    );
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "it asks for the capability and a whole ground, and tells nobody of what they may not see": async (state, env) => {
    const w = world(state, env);
    const mine = await taken(w, proposal(MINE, "ours alone"));
    const { proposal: one } = await taken(w, proposal(null, "everybody's"));
    assert.equal(await codeOf(w, "bo", { follow: mine.follow }), "follow_unknown");
    assert.equal(await codeOf(w, "bo", { proposal: mine.proposal }), "nothing_to_expunge");
    const demand = { ground: "lawful_demand", demand: "No. 7" } as const;
    assert.equal(
      await codeOf(w, "bo", { proposal: one }, { ...demand, demandKind: "a_letter" }),
      "demand_kind_unlisted",
    );
    assert.equal(await codeOf(w, "bo", { proposal: one }, { ground: "court_order", order: " " }), "ground_incomplete");
    assert.equal(await codeOf(w, "bo", { proposal: one }, { ground: "untidy" } as never), "arguments_malformed");
    w.here.members.get("cy")!.contributes = false;
    assert.equal(await codeOf(w, "cy", { proposal: one }), "capability_missing");
    assert.equal(await codeOf(w, "bo", { proposal: one }, { ...demand, demandKind: "records_act_order" }), "accepted");
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a hold the confidential ground waits, the others go on, and what each hold was asked of is told": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const ofTips = await taken(w, proposal(TIPS, "taken up for a project"));
    const ofNone = await taken(w, proposal(null, "taken up for none"));
    const { version } = await readOne(w, ofNone.follow);
    await w.done("ann", changeFollow, {
      follow: ofNone.follow,
      version,
      subject: subject("vendor"),
      settings: OPEN_DAILY,
    });
    const upNone = await taken(w, proposal(null, "taken up for none too", "vendor_id"));
    const openTips = await held(w, proposal(TIPS, "open for a project"));
    const openNone = await held(w, proposal(null, "open for none"));
    // A hold on any project covers what is for none, since it can't be told not to.
    const cases = [
      { item: { follow: ofTips.follow }, hold: ofTips.follow, project: TIPS, over: ofTips.follow },
      { item: { proposal: upNone.proposal }, hold: TIPS, project: null, over: null },
      { item: { follow: ofNone.follow }, hold: TIPS, project: null, over: null },
      { item: { proposal: openTips }, hold: TIPS, project: TIPS, over: TIPS },
      { item: { proposal: openNone }, hold: TIPS, project: null, over: null },
    ] as const;
    for (const { item, hold } of cases) {
      w.here.hold = hold;
      assert.equal(await codeOf(w, "ann", item, SECRET), "hold_in_place");
      w.here.hold = null;
      assert.equal(await codeOf(w, "ann", item, SECRET), "hold_unknown");
    }
    assert.deepEqual(followWordsExpungedUnderHold(w.following, null, 10), { expunged: [], next: null });
    for (const { item, hold } of cases) {
      w.here.hold = hold;
      assert.equal(await codeOf(w, "ann", item), "accepted");
    }
    const first = followWordsExpungedUnderHold(w.following, null, 3);
    const rest = followWordsExpungedUnderHold(w.following, first.next, 3);
    assert.deepEqual(
      [...first.expunged, ...rest.expunged].map(({ project, over, ground, by, hold }) => [
        project,
        over,
        ground,
        by,
        hold,
      ]),
      cases.map(({ project, over }) => [project, over, "unlawful_to_hold", "ann", "in_place"]),
    );
    assert.equal(followWordsExpungedUnderHold(w.following, rest.next, 3).next, rest.next);
    // With no hold nobody is owed word.
    w.here.hold = false;
    w.clock.advance(DAY);
    const last = await held(w, proposal(null, "later"));
    assert.equal(await codeOf(w, "ann", { proposal: last }, SECRET), "accepted");
    assert.deepEqual(followWordsExpungedUnderHold(w.following, rest.next, 3).expunged, []);
  },
});
