// An AI's own words in a follow that it proposes: told to whoever may see all that its run had read, and gone for good once
// something of that is. Bo, once blind, may not see all of it; Ann and Cy may. All here is for one project, which all three
// take part in.
import assert from "node:assert/strict";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { addIdentifier } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptFollow,
  declineFollow,
  expungeFollowWords,
  FOLLOWING_PACKAGE,
  type FollowProposal,
  type FollowWordsItem,
  followHistory,
  followWordsExpungedUnderHold,
  openFollowProposals,
  proposeFollow,
} from "../../contract.ts";
import { actor, at, entity, OPEN_DAILY, TIPS, type Who, type World, world } from "./world.ts";

const AI: Who = { ai: "ann", over: TIPS };
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const AS_PROPOSED = { uptake: "as_proposed" } as const;
const rows = (address: string, why: string): FollowProposal => ({
  subject: { of: "dataset", address, key: "id" },
  settings: OPEN_DAILY,
  project: TIPS,
  until: null,
  why,
});
const SECRET = rows("https://zanzibar.example.gov/rows.csv", "It counts the boats.");

/** A world where Cy takes part in the project too, with what proposes to follow a body that is read here. */
async function begun(...given: Parameters<typeof world>) {
  const w = world(...given);
  w.here.projects.get(TIPS)?.joined.add("cy");
  const body = await entity(w, "body", "The city council");
  await w.done("ann", addIdentifier, { entity: body, space: "body", value: "B-12", valid: null, basis: null });
  const council = (why: string): FollowProposal => ({
    ...rows("", why),
    subject: { of: "body", body, period: { from: "2026-01-01", until: null } },
  });
  return { w, council };
}
/** Proposes it, a second after whatever was proposed before. */
const sent = async (w: World, who: Who, proposal: FollowProposal): Promise<WorkProposalId> => {
  w.clock.advance(1000);
  return (await w.done(who, proposeFollow, { request: null, proposal })).proposal ?? assert.fail("nothing was held");
};
/** What a caller is told of each, the newest first: its id and why; and of one set aside why it was, and who took it up. */
const told = async (w: World, who: Who, aside = false) =>
  (await w.done(who, openFollowProposals, { request: null, after: null, limit: 50, aside })).items.map((one) => [
    ...[one.id, one.proposal.why],
    ...(one.aside === undefined ? [] : [one.aside.reason, one.taken?.by ?? null]),
  ]);
const expunge = (w: World, who: Who, item: FollowWordsItem) =>
  w.refused(who, expungeFollowWords, { item, ground: UNLAWFUL });

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:m3nb22 — A count is a disclosure
  "an address that an AI proposes is told only to whoever may see all that its run had read, and a body without why to others":
    async (state, env) => {
      const { w, council } = await begun(state, env);
      const other = await sent(w, AI, SECRET);
      const body = await sent(w, AI, council("Zanzibar asked for it."));
      const silent = await sent(w, AI, council(""));
      const own = await sent(w, "cy", rows("https://data.example.gov/rows.csv", "It is ours."));
      const all = [
        [own, "It is ours."],
        [silent, ""],
        [body, "Zanzibar asked for it."],
        [other, "It counts the boats."],
      ];
      assert.deepEqual(await told(w, "bo"), all);
      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "ann"), all);
      assert.deepEqual(await told(w, "bo"), [
        [own, "It is ours."],
        [silent, ""],
        [body, ""],
      ]);
      // One he isn't told of is as one never held, wherever he names it, and no page tells that more follows.
      const page = await w.done("bo", openFollowProposals, { request: null, after: silent, limit: 1 });
      assert.deepEqual([page.items.map(({ id }) => id), page.next], [[body], null]);
      const after = { request: null, after: other, limit: 5 };
      assert.equal(await w.refused("bo", openFollowProposals, after), "position_malformed");
      assert.equal(await w.refused("bo", acceptFollow, { proposal: other, taken: AS_PROPOSED }), "proposal_unknown");
      assert.equal(await w.refused("bo", declineFollow, { proposal: other, reason: null }), "proposal_unknown");
      // Nor does he remove what he is told no word of; where the AI gave none, nobody does.
      for (const proposal of [other, body, silent])
        assert.equal(await expunge(w, "bo", { proposal }), "nothing_to_expunge");
      assert.equal(await expunge(w, "ann", { proposal: silent }), "nothing_to_expunge");

      // Why it was set aside may quote the AI: Bo isn't told Ann's reason, and reads his own.
      await w.done("ann", declineFollow, { proposal: body, reason: "Zanzibar did not." });
      await w.done("bo", declineFollow, { proposal: silent, reason: "It says nothing." });
      const kept = (why: string, reason: string | null, by: string | null) => [
        [silent, "", "It says nothing.", null],
        [body, why, reason, by],
      ];
      assert.deepEqual(await told(w, "ann", true), kept("Zanzibar asked for it.", "Zanzibar did not.", null));
      assert.deepEqual(await told(w, "bo", true), kept("", null, null));
      // What Bo takes up is what he was told, so the words that he wasn't don't become his, and the follow doesn't say so.
      const { follow } = await w.done("bo", acceptFollow, { proposal: body, taken: AS_PROPOSED });
      const [made] = (await w.done("cy", followHistory, { followed: follow, after: null, limit: 5 })).items;
      assert.ok(made?.did === "made" && made.from?.uptake === "as_proposed");
      assert.deepEqual(await told(w, "ann", true), kept("Zanzibar asked for it.", "Zanzibar did not.", "bo"));
      assert.deepEqual(await told(w, "bo", true), kept("", null, "bo"));
      // By the follow neither: to him there is nothing that it was taken up from.
      assert.equal(await expunge(w, "bo", { follow }), "nothing_to_expunge");
      assert.equal(await expunge(w, "ann", { follow }), "accepted");
      // The history doesn't tell him either that something went which he was told no word of.
      const { items } = await w.done("bo", followHistory, { followed: follow, after: null, limit: 5 });
      assert.deepEqual(
        items.map(({ did }) => did),
        ["made"],
      );
      assert.deepEqual(w.keeps(FOLLOWING_PACKAGE, "Zanzibar"), []);
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what a member took as it was proposed, or left as it was in an edit, is theirs, and what they changed the AI's":
    async (state, env) => {
      const { w } = await begun(state, env);
      const ids: WorkProposalId[] = [];
      for (let n = 0; n < 4; n += 1) ids.push(await sent(w, AI, SECRET));
      for (const proposal of ids) await w.done("cy", declineFollow, { proposal, reason: "Not yet." });
      w.here.blind.add("bo");
      assert.deepEqual(await told(w, "bo", true), []);
      const taking = [
        AS_PROPOSED,
        { uptake: "edited", content: { ...SECRET, settings: { ...OPEN_DAILY, every: "monthly" } } },
        { uptake: "edited", content: { ...SECRET, why: "It is their list." } },
        { uptake: "own_words", content: rows("https://data.example.gov/rows.csv", SECRET.why) },
      ] as const;
      for (const [n, taken] of taking.entries())
        await w.done("ann", acceptFollow, { proposal: ids[n] ?? assert.fail(), taken });
      const [whole, left, why] = ids;
      assert.deepEqual(await told(w, "bo", true), [
        [why, "", null, "ann"],
        [left, SECRET.why, null, "ann"],
        [whole, SECRET.why, null, "ann"],
      ]);
      assert.equal((await told(w, "cy", true)).length, 4);
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what a run wrote from an instant on goes for good once something it had read is expunged, and what a member took stays":
    async (state, env) => {
      const { w, council } = await begun(state, env);
      const before = await sent(w, AI, council("It read little by then."));
      w.clock.advance(1000);
      const from = at(w.clock.now());
      await sent(w, AI, SECRET);
      const body = await sent(w, AI, council("They speak of zanzibar."));
      const aside = await sent(w, AI, SECRET);
      const apart = await sent(w, AI, council("They spoke of zanzibar."));
      const taken = await sent(w, AI, council("It sets the budget."));
      const own = await sent(w, "cy", rows("https://data.example.gov/rows.csv", "It is ours."));
      await w.done("ann", declineFollow, { proposal: aside, reason: "Not zanzibar." });
      await w.done("ann", declineFollow, { proposal: apart, reason: "Not of zanzibar." });
      await w.done("bo", acceptFollow, { proposal: taken, taken: AS_PROPOSED });

      const forgotten = (ground: "confidential" | "unlawful_to_hold") =>
        w.forgetterOf(FOLLOWING_PACKAGE)({ by: "ai-1", from }, { ground: { ground }, by: actor("ann") });
      w.here.hold = true;
      const kept = await forgotten("confidential");
      assert.equal(kept.ok ? "gone" : kept.code, "hold_in_place");
      assert.deepEqual([(await told(w, "ann")).length, (await told(w, "ann", true)).length], [4, 2]);
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: true });
      assert.deepEqual(w.keeps(FOLLOWING_PACKAGE, "zanzibar"), []);
      assert.notDeepEqual(w.keeps(FOLLOWING_PACKAGE, "It sets the budget."), []);
      assert.deepEqual(await told(w, "ann"), [
        [own, "It is ours."],
        [body, ""],
        [before, "It read little by then."],
      ]);
      assert.deepEqual(await told(w, "ann", true), [[apart, "", null, null]]);
      const { expunged } = followWordsExpungedUnderHold(w.following, null, 10);
      assert.deepEqual(
        expunged.map(({ project, over, ground, by, hold }) => [project, over, ground, by, hold]),
        [[null, null, "unlawful_to_hold", "ann", "in_place"]],
      );
      // Asked again, as after a stop, it finds nothing.
      assert.deepEqual(await forgotten("unlawful_to_hold"), { ok: true, value: false });
      assert.equal(followWordsExpungedUnderHold(w.following, null, 10).expunged.length, 1);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "an AI's own words that a member removes as confidential are kept while a hold stands anywhere in the team, and a member's go":
    async (state, env) => {
      const { w, council } = await begun(state, env);
      const open = await sent(w, AI, SECRET);
      const [kept, gone] = [
        await sent(w, AI, council("Zanzibar asked.")),
        await sent(w, AI, council("Zanzibar again.")),
      ];
      const silent = await sent(w, AI, council(""));
      const own = await sent(w, "ann", council("The clerk asked."));
      for (const proposal of [kept, gone, silent])
        await w.done("bo", declineFollow, { proposal, reason: "It came late." });
      const followed = await sent(w, AI, council("Zanzibar once more."));
      const taken = { uptake: "edited", content: council("It sets the budget.") } as const;
      const { follow } = await w.done("bo", acceptFollow, { proposal: followed, taken });
      w.here.blind.add("bo");
      const removing = (who: Who, item: FollowWordsItem) =>
        w.refused(who, expungeFollowWords, { item, ground: { ground: "confidential" } });
      const removes = (who: Who, proposal: WorkProposalId) => removing(who, { proposal });
      const stands = (...says: readonly string[]) => says.map((one) => w.keeps(FOLLOWING_PACKAGE, one).length > 0);

      w.here.hold = "elsewhere";
      assert.equal(await removes("ann", open), "hold_in_place");
      assert.equal(await removing("ann", { follow }), "hold_in_place", "beneath a follow too");
      assert.equal(await removes("ann", own), "accepted");
      assert.equal(await removes("bo", kept), "accepted");
      w.here.hold = false;
      for (const proposal of [gone, silent]) assert.equal(await removes("bo", proposal), "accepted");
      assert.deepEqual(stands("late", "clerk", "Zanzibar asked.", "again"), [false, false, true, false]);
      // Bo finds the same of each, whether the AI gave a reason, and whether a hold kept it; Ann reads what one kept.
      assert.deepEqual(await told(w, "bo", true), [
        [silent, "", null, null],
        [gone, "", null, null],
        [kept, "", null, null],
      ]);
      assert.deepEqual(await told(w, "ann", true), [
        [silent, "", null, null],
        [gone, "", null, null],
        [kept, "Zanzibar asked.", null, null],
      ]);
      for (const proposal of [kept, gone, silent]) assert.equal(await removes("bo", proposal), "nothing_to_expunge");
      assert.equal(await removes("ann", kept), "accepted");
      assert.deepEqual(stands("Zanzibar asked."), [false]);
    },
});
