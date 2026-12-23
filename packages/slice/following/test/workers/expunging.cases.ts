// The words members write on what they follow, on second looks and in proposals, expunged on the four grounds.
import assert from "node:assert/strict";
import { bundleHistory } from "@civicsmith/kernel-record";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptFollow,
  changeFollow,
  clearSecondLook,
  expungeFollowWords,
  type FollowProposal,
  type FollowWordsItem,
  flagSecondLook,
  followHistory,
  follows,
  followWordsExpungedUnderHold,
  openFollowProposals,
  proposeFollow,
  secondLooks,
  stopFollow,
} from "../../contract.ts";
import { type CallerName, following, id, paged, SETTINGS, SITE, TIPS, type World, world } from "./support.ts";

const SECRET = "Dana Ruiz of Harbor Lane";
const DATA = `${SITE}/permits.csv`;
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };

const expunged = (w: World, item: FollowWordsItem, ground = CONFIDENTIAL) =>
  w.done("bo", expungeFollowWords, { item, ground });
const refused = (w: World, item: unknown, ground: unknown = CONFIDENTIAL, who: CallerName = "bo") =>
  w.refused(who, expungeFollowWords, { item, ground } as never);
const history = async (w: World, followed: string) =>
  (await w.done("ann", followHistory, { followed, ...paged })).items;
const listed = async (w: World) =>
  (await w.done("ann", follows, { which: "all", of: null, project: null, about: null, ...paged })).items;

/** Whether any row of the whole store holds the words. */
const isHeld = (w: World): boolean =>
  w.state.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '_cf%'")
    .toArray()
    .some(({ name }) =>
      JSON.stringify(w.state.storage.sql.exec(`SELECT * FROM "${String(name)}"`).toArray()).includes(SECRET),
    );

const proposal: FollowProposal = {
  subject: { of: "dataset", address: DATA, key: "number" },
  settings: SETTINGS,
  project: TIPS,
  until: null,
  why: SECRET,
};
const propose = async (w: World): Promise<string> =>
  String((await w.done("run", proposeFollow, { request: null, proposal })).proposal);

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what a follow said before and why it was stopped go, and what it says now stays with whom it stands for": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(DATA, { type: "text/csv", body: "number\n1\n" });
    const { follow, version } = await following(w, "ann", { of: "dataset", address: DATA, key: SECRET });
    assert.equal(await refused(w, { follow }), "nothing_to_expunge", "it has said nothing else yet");
    const subject = { of: "dataset", address: DATA, key: "number" } as const;
    await w.done("ann", changeFollow, { follow, version, subject, settings: SETTINGS });
    await w.done("ann", stopFollow, { follow, reason: `${SECRET} asked.` });
    assert.ok(isHeld(w));
    const { next } = await w.done("ann", followHistory, { followed: follow, after: null, limit: 1 });
    assert.deepEqual(await expunged(w, { follow }), { expunged: true, remains: null });
    assert.equal(isHeld(w), false, "in no version, reason or row");
    const [now] = await listed(w);
    assert.deepEqual([now?.subject, now?.behind.member], [subject, "ann"]);
    const told = await history(w, follow);
    assert.deepEqual(
      told.map(({ did, by }) => [did, by]),
      [
        ["words_expunged", "bo"],
        ["stopped", "ann"],
        ["changed", "ann"],
        ["made", "ann"],
      ],
    );
    assert.ok(told[0]?.did === "words_expunged" && told[0].ground === "confidential");
    assert.ok(told[1]?.did === "stopped" && told[1].reason === null);
    // A place given before names the same entry still.
    const rest = await w.done("ann", followHistory, { followed: follow, after: next, limit: 9 });
    assert.deepEqual(rest.items, told.slice(2));
    const kept = bundleHistory(w.start.record, await w.as("ann"), id(follow), 0, 50);
    assert.ok(kept.ok && kept.value.revisions.length === 1);
    assert.equal(await refused(w, { follow }), "nothing_to_expunge");
  },

  "the notes of every flag on an item go, and the flag stays open": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("The totals.\n");
    const item = { kind: "document", id: document };
    await w.done("ann", flagSecondLook, { item, note: SECRET });
    await w.done("bo", clearSecondLook, { item });
    await w.done("ann", flagSecondLook, { item, note: `Again, ${SECRET}` });
    await expunged(w, { flagged: item });
    assert.equal(isHeld(w), false);
    const flags = (await w.done("ann", secondLooks, { item, open: false, ...paged })).items;
    assert.deepEqual(
      flags.map(({ by, note, cleared }) => [by, note, cleared?.by ?? null]),
      [
        ["ann", "", null],
        ["ann", "", "bo"],
      ],
    );
    for (const on of [item, { kind: "document", id: "INFO-none" }])
      assert.equal(await refused(w, { flagged: on }), "nothing_to_expunge");
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a proposal goes whole and names the follow it became, and goes with that follow": async (state, env) => {
    const w = await world(state, env);
    const taken = (of: string) => ({ proposal: of, taken: { uptake: "as_proposed" } }) as never;
    const open = await propose(w);
    assert.equal(await refused(w, { proposal: open }, CONFIDENTIAL, "cy"), "nothing_to_expunge");
    assert.deepEqual(await expunged(w, { proposal: open }), { expunged: true, remains: null });
    assert.equal(await w.refused("bo", acceptFollow, taken(open)), "proposal_unknown");
    const first = await propose(w);
    const { follow } = await w.done("bo", acceptFollow, taken(first));
    assert.deepEqual(await expunged(w, { proposal: first }), { expunged: true, remains: follow });
    await w.done("bo", stopFollow, { follow, reason: null });
    const { follow: again } = await w.done("bo", acceptFollow, taken(await propose(w)));
    assert.ok(isHeld(w));
    await expunged(w, { follow: again });
    assert.equal(isHeld(w), false);
    assert.deepEqual((await w.done("bo", openFollowProposals, { request: null, ...paged })).items, []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "every refusal is told, a hold stops the confidential ground alone, and nothing is written": async (state, env) => {
    const w = await world(state, env);
    const { follow } = await following(w, "ann", { of: "dataset", address: DATA, key: "number" }, { project: TIPS });
    await w.done("ann", stopFollow, { follow, reason: SECRET });
    assert.equal(await refused(w, { follow }, CONFIDENTIAL, "cy"), "follow_unknown");
    for (const one of ["FOLLOW-none", "x"]) assert.equal(await refused(w, { follow: one }), "follow_unknown");
    assert.equal(await refused(w, { proposal: "proposal-none" }), "nothing_to_expunge");
    for (const ground of [
      { ground: "court_order", order: " " },
      { ground: "lawful_demand", demandKind: "official_contact", demand: "" },
    ])
      assert.equal(await refused(w, { follow }, ground), "ground_incomplete");
    const demand = { ground: "lawful_demand", demandKind: "no_such_kind", demand: "A letter." };
    assert.equal(await refused(w, { follow }, demand), "demand_kind_unlisted");
    for (const [stands, code] of [
      [true, "hold_in_place"],
      [null, "hold_unknown"],
    ] as const) {
      w.here.hold = stands;
      assert.equal(await refused(w, { follow }), code);
    }
    assert.equal(await refused(w, { follow }, CONFIDENTIAL, "run"), "assistant_fenced");
    for (const args of [
      { item: { follow, more: 1 }, ground: CONFIDENTIAL },
      { item: { flagged: "INFO-1" }, ground: CONFIDENTIAL },
      { item: { follow }, ground: { ground: "embarrassing" } },
    ])
      assert.equal(await w.atDoor("bo", "expunge_follow_words", args), "arguments_malformed");
    w.here.idle.add("bo");
    assert.equal(await refused(w, { follow }), "capability_missing");
    w.here.idle.delete("bo");
    assert.ok(isHeld(w));
    await expunged(w, { follow }, { ...demand, demandKind: "official_contact" } as never);
    assert.equal(isHeld(w), false);
    const { expunged: underHold, next } = followWordsExpungedUnderHold(w.following, null, 10);
    assert.deepEqual(
      underHold.map(({ project, ground, by, hold }) => [project, ground, by, hold]),
      [[TIPS, "lawful_demand", "bo", "unknown"]],
    );
    assert.deepEqual(followWordsExpungedUnderHold(w.following, next, 10), { expunged: [], next });
  },
});
