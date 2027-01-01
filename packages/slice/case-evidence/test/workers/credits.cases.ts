// How members are asked and choose how they are named, over the editions of one case, and what each is told of it.
import assert from "node:assert/strict";
import { recordGiver, sayKnowsSource, sourcesOf } from "@civicsmith/intake-sources";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, SECOND, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { draftOn, findingsOf } from "@civicsmith/world-drafts";
import * as C from "../../contract.ts";
import { account, finding, hereOf, lapsed, on, PAGE, pinned, publish, pulled } from "./support.ts";
import { evidenceOf, world } from "./world.ts";

const SEEN = "The clerk read the lease aloud, and nobody voted.";
const minutes = (w: World) => capture(w, "https://port.example/minutes", "The Board approved the lease.");
const choose = (w: World, who: Who, on: C.MyContribution, level: C.CreditChosen["level"], reason = "I stand by it.") =>
  w.done(who, C.chooseCredit, { on, credit: { level }, reason });
/** What a member is shown of the credit for one contribution. */
async function shown(w: World, draft: string, who: Who, of: string) {
  const { credits } = await w.done(who, C.credits, { ...on(draft), ...PAGE });
  return credits.items.find((one) => JSON.stringify(one.for).includes(of));
}
/** The request put last to a member, by the item that shows it. */
async function askedOf(w: World, who: Who): Promise<string> {
  const [item] = await w.items(who, C.CASE_EVIDENCE_PACKAGE);
  return item?.subject.id ?? assert.fail("nobody was asked");
}

export const Cases = casesObject({
  // canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
  // canon:9xr2xx — Choose how I am named for my observation in a case
  "a level holds for its edition for good, stands in the next until its member answers, and is none once removed":
    async (state, env) => {
      const w = world(state, env);
      const bo = w.here.members.get("bo") ?? assert.fail();
      bo.cover = "Heron";
      const seen = await account(w, "bo", SEEN);
      const paper = await minutes(w);
      const question = await finding(w, [seen]);
      const first = await draftOn(w, [{ question }]);
      assert.deepEqual(await w.done("ann", C.askForCredits, on(first)), { asked: 1, withheld: false });
      assert.deepEqual(await w.done("ann", C.askForCredits, on(first)), { asked: 0, withheld: false });
      const its = { ...on(first), for: { observation: seen } };
      assert.equal((await choose(w, "bo", its, "cover")).chosen?.name, "Heron");
      const theirs = await shown(w, first, "ann", seen);
      assert.deepEqual([theirs?.mine, theirs?.chosen?.level, theirs?.chosen?.name], [false, "cover", null]);
      const { case: of } = await publish(w, first, paper);
      assert.equal(
        await w.refused("bo", C.chooseCredit, { on: its, credit: { level: "team" }, reason: "I changed my mind." }),
        "draft_published",
      );

      // The next edition: the same level under the same cover, and its member is asked again.
      const second = await draftOn(w, [{ question }], of);
      const kept = await shown(w, second, "bo", seen);
      assert.deepEqual([kept?.chosen?.name, kept?.chosen?.kept, kept?.last, kept?.asked], ["Heron", 1, "cover", null]);
      const { pins } = await pinned(w, second);
      assert.equal((await w.done("ann", C.askForCredits, on(second))).asked, 1);
      assert.equal((await shown(w, second, "bo", seen))?.chosen?.kept, 1);
      assert.deepEqual(await lapsed(w, second, pins), []);
      // They leave the team, and nobody is told: what the last edition showed stands.
      bo.active = false;
      await publish(w, second, paper);
      const third = await draftOn(w, [{ question }], of);
      const { credits } = await pinned(w, third);
      const credit = credits.find((one) => "observation" in one.of);
      assert.deepEqual([credit?.credit, credit?.kept], [{ level: "cover", name: "Heron" }, 2]);

      // No row has the cover, which would stand beside the handle in a copy of the record. Where the roster has none of
      // theirs any more, the level it showed is kept no longer.
      assert.deepEqual(w.keeps(C.CASE_EVIDENCE_PACKAGE, "Heron"), []);
      bo.cover = null;
      const [without] = (await pinned(w, third)).credits.filter((one) => "observation" in one.of);
      assert.deepEqual([without?.credit, without?.kept], [null, null]);
      bo.cover = "Heron";

      const places = [{ at: "credit", draft: third, for: { observation: seen } }] as const;
      const why = { ground: { ground: "unlawful_to_hold" }, reason: "It names somebody." } as const;
      await w.done("ann", C.expungeFromEvidence, { project: TIPS, places, ...why });
      assert.deepEqual(w.keeps(C.CASE_EVIDENCE_PACKAGE, "I stand by it."), []);
      assert.equal((await shown(w, third, "ann", seen))?.chosen, null);
      assert.equal((await w.done("ann", C.askForCredits, on(third))).asked, 1);
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:9xr2xx — Choose how I am named for my observation in a case
  "a member outside the project is told that some case would carry their words, and neither which nor of an edition before":
    async (state, env) => {
      const w = world(state, env);
      const seen = await account(w, "dee", SEEN);
      const other = await account(w, "bo", "The gate was open at noon.");
      const paper = await minutes(w);
      const question = await finding(w, [seen, other]);
      const without = await finding(w, [other], "Was the gate open?");
      const first = await draftOn(w, [{ question }]);
      assert.equal((await w.done("ann", C.askForCredits, on(first))).asked, 2);
      const ask = await askedOf(w, "dee");
      const [item] = await w.items("dee", C.CASE_EVIDENCE_PACKAGE);
      for (const told of [item, await w.done("dee", C.creditAsked, { ask })])
        for (const secret of [TIPS, first, "ann"]) assert.ok(!JSON.stringify(told).includes(secret), secret);
      // To nobody else is it a request, and by the draft it is none of theirs.
      assert.equal(await w.refused("cy", C.creditAsked, { ask }), "ask_unknown");
      const mine = { ...on(first), for: { observation: seen } } as const;
      const said = { credit: { level: "name" }, reason: "I stand by it." } as const;
      assert.equal(await w.refused("dee", C.chooseCredit, { on: mine, ...said }), "draft_unknown");
      const byCover = { on: { ask }, credit: { level: "cover" }, reason: "I stand by it." } as const;
      assert.equal(await w.refused("dee", C.chooseCredit, byCover), "cover_absent");

      // The case drops both: a member who has joined sees their request go, and the other is told nothing of it.
      await findingsOf(w, first, []);
      assert.equal((await w.items("bo", C.CASE_EVIDENCE_PACKAGE)).length, 0);
      assert.equal((await w.done("dee", C.creditAsked, { ask })).open, true);
      assert.equal((await w.items("dee", C.CASE_EVIDENCE_PACKAGE)).length, 1);
      await findingsOf(w, first, [{ question }, { question: without }]);

      assert.equal((await w.done("dee", C.chooseCredit, { on: { ask }, ...said })).chosen?.name, "dee");
      assert.equal((await w.items("dee", C.CASE_EVIDENCE_PACKAGE)).length, 0);
      const { case: of } = await publish(w, first, paper);
      assert.equal((await w.done("dee", C.creditAsked, { ask })).open, false);
      const next = await draftOn(w, [{ question }], of);
      await w.done("ann", C.askForCredits, on(next));
      const again = await askedOf(w, "dee");
      assert.equal((await shown(w, next, "ann", seen))?.chosen?.kept, 1);
      assert.equal((await w.done("dee", C.creditAsked, { ask: again })).chosen, null);
      const answer = await choose(w, "dee", { ask: again }, "team");
      assert.deepEqual([answer.last, answer.chosen?.kept, answer.chosen?.level], [null, null, "team"]);
    },

  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  "whoever gave their word for a document of a withheld source is asked whether they are acquainted with them": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await bring(w, "A letter about the lease.\n", {}, "bo");
    const source = (await givenBySomeone(w, document, "bo")) ?? assert.fail();
    const draft = await draftOn(w, [{ question: await finding(w, [document]) }]);
    const unsaid = async () => {
      const [one] = (await pinned(w, draft)).materials;
      return one !== undefined && "own" in one ? one.source.unsaid.length : assert.fail(JSON.stringify(one));
    };
    assert.equal((await w.done("ann", C.askForCredits, on(draft))).asked, 1);
    const ask = await askedOf(w, "bo");
    assert.equal((await w.done("bo", C.creditAsked, { ask })).sayKnows, true);
    await choose(w, "bo", { ask }, "name");
    // Their level alone doesn't end it, and they aren't asked twice.
    assert.equal(await unsaid(), 1);
    assert.equal((await w.done("ann", C.askForCredits, on(draft))).asked, 0);
    assert.equal((await w.items("bo", C.CASE_EVIDENCE_PACKAGE)).length, 1);
    await w.done("bo", sayKnowsSource, { source, knows: true });
    assert.equal(await unsaid(), 0);
    assert.equal((await w.items("bo", C.CASE_EVIDENCE_PACKAGE)).length, 0);
  },

  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  "one who chose with the document out of their sight is asked anew of a source that is stated later": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.projects.get(MINE)?.joined.add("bo");
    const words = "The lease was never put to a vote.";
    const { document } = await pulled(w, words, "bo", [MINE]);
    const question = await finding(w, [document], "Who wrote about the lease?", MINE);
    const draft = await draftOn(w, [{ question }]);
    const unsaid = async () => {
      const [one] = (await pinned(w, draft)).materials;
      return one !== undefined && "own" in one ? one.source.unsaid.length : assert.fail(JSON.stringify(one));
    };
    assert.equal((await w.done("ann", C.askForCredits, on(draft))).asked, 1);
    const ask = await askedOf(w, "bo");
    w.here.projects.get(MINE)?.joined.delete("bo");
    await choose(w, "bo", { ask }, "team");
    assert.equal(await unsaid(), 0);
    await w.pass(SECOND);
    w.here.projects.get(MINE)?.joined.add("bo");
    assert.equal((await bring(w, words, { limitedTo: [MINE] }, "bo")).document, document);
    const arrived = (await w.done("bo", sourcesOf, { document })).arrivals.at(-1)?.arrived ?? assert.fail();
    await w.done("bo", recordGiver, { document, arrived, giver: "someone_new", reason: "I was there." });
    assert.equal(await unsaid(), 1);
    assert.equal((await w.done("ann", C.askForCredits, on(draft))).asked, 1);
  },

  // canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
  // canon:m3nb22 — A count is a disclosure
  "nobody chooses for another, and an owner is told only that something is out of their sight": async (state, env) => {
    const w = world(state, env);
    w.here.projects.get(TIPS)?.owners.add("bo");
    const seen = await account(w, "cy", SEEN);
    const { document } = await bring(w, "A letter about the lease.\n", { limitedTo: [MINE] });
    const theirs = await finding(w, [document], "Who wrote about the lease?", MINE);
    const draft = await draftOn(w, [{ question: await finding(w, [seen]) }, { question: theirs }]);
    const said = { credit: { level: "team" }, reason: "I stand by it." } as const;
    const refused = (who: Who, its: Extract<C.MyContribution, { draft: string }>["for"], more = {}) =>
      w.refused(who, C.chooseCredit, { on: { ...on(draft), for: its }, ...said, ...more });
    assert.equal(await refused("ann", { observation: seen }), "not_your_contribution");
    assert.equal(await refused("ann", { observation: "OBS-2026-aaaaaaaaaaaaaaaa" }), "not_in_the_case");
    assert.equal(await refused("ann", "publishing", { reason: " " }), "text_malformed");
    const all = async (who: Who) => await w.done(who, C.credits, { ...on(draft), ...PAGE });
    assert.equal((await all("ann")).withheld, false);
    const less = await all("bo");
    assert.equal(less.withheld, true);
    assert.equal(less.credits.items.length, (await all("ann")).credits.items.length - 1);
    assert.deepEqual(await w.done("bo", C.askForCredits, on(draft)), { asked: 1, withheld: true });
    assert.deepEqual(await w.done("ann", C.askForCredits, on(draft)), { asked: 1, withheld: false });
    // Whoever chose nothing for everything else is credited to the team, and the answer of a page goes on.
    const here = hereOf(w, draft);
    const { credits } = C.creditOf(evidenceOf(w), here, [{ everythingElse: "cy" as never }]);
    assert.deepEqual([credits[0]?.credit, credits[0]?.chosen], [{ level: "team" }, false]);
    const page = await w.done("ann", C.credits, { ...on(draft), after: null, limit: 1 });
    const rest = await w.done("ann", C.credits, { ...on(draft), after: page.credits.next, limit: 100 });
    assert.equal(rest.credits.items.length, (await all("ann")).credits.items.length - 1);
    const wrong = { ...on(draft), after: "elsewhere", limit: 1 };
    assert.equal(await w.refused("ann", C.credits, wrong), "position_malformed");
  },
});
