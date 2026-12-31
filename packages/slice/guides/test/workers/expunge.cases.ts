// Expunging what a guide says, a review, a reason or a proposal: the words go from everywhere guides holds them, and
// the rows that say who wrote, reviewed, acted or proposed, and when, stay.
import assert from "node:assert/strict";
import type { ExpungeGround, OneBundle, WholeStore } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptGuideProposal,
  adoptGuide,
  expungeGuideWords,
  type GuideWordsItem,
  guideHistory,
  guideReviews,
  guidesInForce,
  guideWordsExpungedUnderHold,
  listGuides,
  openGuideProposals,
  procedureGuides,
  readGuide,
  retireGuide,
  reviewGuide,
  setAsideGuideProposal,
  shareGuide,
  takeInGuide,
  withdrawGuide,
} from "../../contract.ts";
import {
  act,
  ask,
  type CallerName,
  COMPLAINT,
  ELLERY,
  expungings,
  foreseesNothing,
  given,
  holdsText,
  item,
  library,
  look,
  namedReading,
  procedure,
  profile,
  propose,
  reading,
  refusedWith,
  refuses,
  route,
  TIPS,
  teams,
  type World,
  world,
  write,
} from "./support.ts";

const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
/** The kind of lawful demand the made-up profile lists. */
const LISTED = "officer_privacy";
const SECRET = "Jane Roe, 12 Elm Street";
const WHOLE = { form: "whole" } as const;

const wipe = (w: World, who: CallerName, item: GuideWordsItem, ground: ExpungeGround = UNLAWFUL) =>
  act(w, who, expungeGuideWords, { item, ground });
const read = async (w: World, id: string, who: CallerName = "cy") =>
  given(await look(w, who, readGuide, { guide: id }));
const history = async (w: World, id: string) =>
  (await look(w, "cy", guideHistory, { guide: id, after: null, limit: 50 })).items;
const reviews = async (w: World, id: string) =>
  (await look(w, "cy", guideReviews, { guide: id, after: null, limit: 50 })).items;

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  // canon:253k7z — Of the team's guides for one kind of document, the one adopted last is in force
  "a guide's text goes with the kind it names, the guide is retired, and the one adopted before is in force again":
    async (state) => {
      const w = await world(state);
      const kind = { by: "named", name: SECRET } as const;
      const before = await teams(w, "ann", namedReading(SECRET));
      const { id } = await teams(w, "ann", namedReading(SECRET, item("Quorum", SECRET)));
      await act(w, "bo", reviewGuide, { guide: id, words: "I used it." });
      const inForce = async () => {
        const [one] = await look(w, "bo", guidesInForce, { documents: [kind], own: false });
        return one?.inForce == null ? null : given(one.inForce).guide.id;
      };
      assert.equal(await inForce(), id);
      w.tick(5);
      const args = { item: { guide: id }, ground: UNLAWFUL };
      await foreseesNothing(w, "bo", expungeGuideWords, args);
      assert.deepEqual(await wipe(w, "bo", { guide: id }), { expunged: true, remains: null }, "another member's");
      const { guide, reviews: shown, withheldFromAssistant } = await read(w, id);
      assert.equal(guide.body, null);
      assert.equal(guide.standing.state, "retired");
      assert.deepEqual([guide.origin, withheldFromAssistant], [{ from: "member", author: "ann" }, null]);
      assert.equal(shown?.latest[0]?.words, "I used it.", "a review is expunged by its own call");
      assert.deepEqual(
        (await history(w, id)).map(({ n, did, by }) => [n, did, by]),
        [
          [1, "written", "ann"],
          [2, "adopted", "ann"],
          [3, "text_expunged", "bo"],
        ],
      );
      assert.equal(await inForce(), before.id);
      assert.deepEqual(expungings(w), [["guide_text", { guide: id }, WHOLE, false]]);
      await wipe(w, "bo", { guide: before.id });
      assert.equal(holdsText(w, SECRET), false, "nor in where a guide stands");
      assert.equal(await inForce(), null);
    },

  "nothing more is done with a guide whose text is expunged, and one already retired keeps when it was": async (
    state,
  ) => {
    const w = await world(state);
    const { id } = await write(w, "ann");
    const { standing } = await act(w, "ann", retireGuide, { guide: id, reason: "Old." });
    w.tick(5);
    await wipe(w, "ann", { guide: id });
    assert.deepEqual((await read(w, id)).guide.standing, standing);
    const reason = "Old.";
    await refuses(w, "ann", adoptGuide, { guide: id }, "guide_retired");
    await refuses(w, "ann", withdrawGuide, { guide: id, reason }, "guide_retired");
    await refuses(w, "ann", retireGuide, { guide: id, reason }, "guide_retired");
    await refuses(w, "ann", shareGuide, { guide: id, for: "another_team", reason }, "guide_retired");
    await refuses(w, "ann", expungeGuideWords, { item: { guide: id }, ground: UNLAWFUL }, "nothing_to_expunge");
  },

  "a guide whose text is expunged is listed where no kind is asked for, and a page that ended at it goes on": async (
    state,
  ) => {
    const w = await world(state);
    const made: string[] = [];
    for (let n = 0; n < 3; n += 1) made.push((await teams(w, "ann", procedure())).id);
    const [first, second, third] = made as [string, string, string];
    const all = { purpose: null, document: null, action: null, state: null, after: null, limit: 9 };
    const listed = async (asked: { purpose?: "procedure"; action?: string; after?: string; limit?: number } = {}) =>
      (await look(w, "cy", listGuides, { ...all, ...asked })).items.map((one) => one.guide.id);
    const page = async (after: string | null) =>
      (await look(w, "cy", procedureGuides, { action: COMPLAINT, own: false, after, limit: 1 })).team;
    const { next } = await page(null);
    await wipe(w, "ann", { guide: first });
    assert.deepEqual(await listed(), made);
    assert.deepEqual(
      [await listed({ purpose: "procedure" }), await listed({ action: COMPLAINT })],
      [
        [second, third],
        [second, third],
      ],
    );
    assert.deepEqual(await listed({ action: COMPLAINT, after: first }), [second, third]);
    assert.deepEqual(
      (await page(next)).items.map((one) => given(one).guide.id),
      [second],
    );
  },

  // canon:28aawv — The append-only surfaces
  "one review's words go, or one act's reason, by its number, and who said it and when stays": async (state) => {
    const w = await world(state, { library: [library("minutes")] });
    const { id } = await teams(w, "ann");
    for (const guide of [id, "minutes"])
      for (const words of [SECRET, "It works."]) await act(w, "bo", reviewGuide, { guide, words });
    await act(w, "bo", shareGuide, { guide: id, for: "another_team", reason: SECRET });
    await act(w, "bo", withdrawGuide, { guide: id, reason: "It misses the recusals." });
    for (const guide of [id, "minutes"]) {
      const [first, second] = await reviews(w, guide);
      await wipe(w, "cy", { guide, review: 1 });
      assert.deepEqual(await reviews(w, guide), [{ ...first, words: null }, second]);
    }
    assert.equal((await read(w, id)).reviews?.count, 2);
    const acts = await history(w, id);
    await wipe(w, "cy", { guide: id, act: 3 });
    assert.deepEqual(
      await history(w, id),
      acts.map((one) => (one.n === 3 ? { ...one, reason: null } : one)),
    );
    assert.equal(holdsText(w, SECRET), false);
    assert.equal((await read(w, id)).guide.standing.state, "own", "the guide stands as it did");
    assert.deepEqual(expungings(w), [
      ["review_words", { guide: id, n: 1 }, WHOLE, false],
      ["review_words", { guide: "minutes", n: 1 }, WHOLE, false],
      ["act_reason", { guide: id, n: 3 }, WHOLE, false],
    ]);
    const beside = (await read(w, id)).withdrawn;
    await wipe(w, "cy", { guide: id, act: 4 });
    assert.deepEqual((await read(w, id)).withdrawn, { ...beside, by: "bo", reason: null });
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "an open proposal whose text is expunged is open no more, and one decided loses its text and why it was set aside":
    async (state) => {
      const w = await world(state);
      const body = reading("meeting_minutes", item("Quorum", SECRET));
      const [open, aside, taken] = [
        await propose(w, "annOtherRun", body),
        await propose(w, "annOtherRun", body),
        await propose(w, "annOtherRun", body),
      ];
      await act(w, "ann", setAsideGuideProposal, { proposal: aside, reason: SECRET });
      const as = { proposal: taken, taken: { uptake: "as_proposed" } } as const;
      const guide = await act(w, "ann", acceptGuideProposal, as);
      await wipe(w, "bo", { proposal: open });
      const asked = { request: null, after: null, limit: 9 };
      assert.deepEqual((await look(w, "ann", openGuideProposals, asked)).items, []);
      await refuses(w, "ann", acceptGuideProposal, { ...as, proposal: open }, "proposal_unknown");
      await refuses(w, "ann", setAsideGuideProposal, { proposal: open, reason: null }, "proposal_unknown");
      await wipe(w, "ann", { proposal: aside });
      assert.deepEqual((await look(w, "ann", openGuideProposals, { ...asked, aside: true })).items, []);
      await refuses(w, "ann", acceptGuideProposal, { ...as, proposal: aside }, "proposal_unknown");
      await wipe(w, "ann", { proposal: taken });
      assert.deepEqual((await read(w, guide.id)).guide.body, body, "the guide taken up holds a text of its own");
      await wipe(w, "ann", { guide: guide.id });
      assert.equal(holdsText(w, SECRET), false);
      assert.deepEqual(
        expungings(w).map(([table, key]) => [table, key]),
        [
          ["proposal_text", { proposal: open }],
          ["proposal_text", { proposal: aside }],
          ["aside_reason", { proposal: aside }],
          ["proposal_text", { proposal: taken }],
          ["guide_text", { guide: guide.id }],
        ],
      );
    },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "an expunging says where the same words still stand: the proposal a guide was taken up from, or the guide it became":
    async (state) => {
      const w = await world(state);
      const takenUp = async (who: "annRun" | "annOtherRun") => {
        const proposal = await propose(w, who, reading());
        const as = { proposal, taken: { uptake: "as_proposed" } } as const;
        return { proposal, guide: (await act(w, "ann", acceptGuideProposal, as)).id };
      };
      const one = await takenUp("annOtherRun");
      assert.deepEqual(await wipe(w, "bo", { guide: one.guide }), {
        expunged: true,
        remains: { proposal: one.proposal },
      });
      assert.deepEqual(await wipe(w, "bo", { proposal: one.proposal }), { expunged: true, remains: null });
      const two = await takenUp("annRun");
      assert.deepEqual(await wipe(w, "ann", { proposal: two.proposal }), {
        expunged: true,
        remains: { guide: two.guide },
      });
      // One who does not see the run's project cannot expunge its proposal, and is still told that it holds the words.
      const three = await takenUp("annRun");
      const { remains } = await wipe(w, "bo", { guide: three.guide });
      assert.deepEqual(remains, { proposal: three.proposal });
      const item = { proposal: String(three.proposal) };
      await refuses(w, "bo", expungeGuideWords, { item, ground: UNLAWFUL }, "proposal_unknown");
      const { guide } = await read(w, three.guide, "bo");
      assert.deepEqual(guide.began, { proposal: three.proposal, uptake: "as_proposed" }, "every member is told it");
    },

  "a copy's text goes, and a file already given away may be brought in anew": async (state) => {
    const w = await world(state);
    const { id } = await teams(w, "ann");
    const { file } = await act(w, "ann", shareGuide, { guide: id, for: "another_team", reason: "They asked." });
    const { guide } = await act(w, "bo", takeInGuide, { file });
    await wipe(w, "cy", { guide: guide.id });
    assert.equal((await read(w, guide.id)).guide.origin.from, "another_team");
    assert.notEqual((await read(w, id)).guide.body, null, "the guide it was made from holds its own");
    assert.equal((await act(w, "bo", takeInGuide, { file })).already, false);
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "an expunging that names nothing the caller may expunge is refused, each for its own cause": async (state) => {
    const w = await world(state, { library: [library("minutes")] });
    const { id } = await write(w, "ann");
    const hidden = await propose(w, "annRun", reading());
    const refused = (who: CallerName, item: GuideWordsItem, ...codes: any) =>
      (refuses as any)(w, who, expungeGuideWords, { item, ground: UNLAWFUL }, ...codes);
    await refused("dee", { guide: id }, "capability_missing");
    await refused("ann", { guide: "GUD-2026-0099" }, "guide_unknown");
    await refused("ann", { guide: "GUD-2026-0099", review: 1 }, "guide_unknown");
    await refused("ann", { guide: "minutes" }, "guide_is_civicsmiths");
    await refused("ann", { guide: id, review: 1 }, "words_unknown");
    await refused("ann", { guide: id, act: 2 }, "words_unknown");
    await refused("ann", { guide: "minutes", act: 1 }, "words_unknown");
    await refused("ann", { guide: id, act: 1 }, "nothing_to_expunge");
    await refused("ann", { proposal: "proposal-none" }, "proposal_unknown");
    await refused("bo", { proposal: hidden }, "proposal_unknown");
    refusedWith(
      await ask(w, "annRun", expungeGuideWords, { item: { guide: id }, ground: UNLAWFUL }),
      "assistant_fenced",
    );
    for (const ground of [
      { ground: "court_order", order: " " },
      { ground: "lawful_demand", demandKind: LISTED, demand: "" },
      { ground: "lawful_demand", demandKind: " ", demand: "letter 4" },
    ] as const)
      await refuses(w, "ann", expungeGuideWords, { item: { guide: id }, ground }, "ground_incomplete");
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a lawful demand of a kind no active profile lists is refused, and takes nothing from under a hold": async (
    state,
  ) => {
    const w = await world(state, { holds: async () => true });
    const { id } = await write(w, "ann");
    const demand = (demandKind: string) =>
      ({ item: { guide: id }, ground: { ground: "lawful_demand", demandKind, demand: "letter 4" } }) as const;
    await refuses(w, "ann", expungeGuideWords, demand("because_i_say_so"), "demand_kind_unlisted");
    w.now.profiles = [];
    await refuses(w, "ann", expungeGuideWords, demand(LISTED), "demand_kind_unlisted");
    // Profiles that differ on what the demand covers each list it all the same.
    w.now.profiles = [ELLERY, profile("test-other", (copy) => void (copy.lawful_demands[0].within.amount = 9))];
    await foreseesNothing(w, "ann", expungeGuideWords, demand(LISTED));
    await act(w, "ann", expungeGuideWords, demand(LISTED));
    assert.deepEqual(expungings(w), [["guide_text", { guide: id }, WHOLE, true]]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "while a hold stands, or cannot be told, confidential words stay, and the other grounds record it": async (state) => {
    let stands: boolean | null = false;
    const asked: (WholeStore | OneBundle)[] = [];
    const w = await world(state, {
      holds: async (over) => {
        asked.push(over);
        return stands;
      },
    });
    const { id } = await write(w, "ann", procedure(COMPLAINT, route()));
    const { id: other } = await write(w, "ann");
    // Taken up as it was, its words are a member's.
    const hidden = await propose(w, "annRun", reading());
    await act(w, "ann", acceptGuideProposal, { proposal: hidden, taken: { uptake: "as_proposed" } });
    for (const [answer, code] of [
      [true, "hold_in_place"],
      [null, "hold_unknown"],
    ] as const) {
      stands = answer;
      for (const item of [{ guide: id }, { proposal: hidden }])
        await refuses(w, "ann", expungeGuideWords, { item, ground: CONFIDENTIAL }, code);
    }
    assert.deepEqual(expungings(w), []);
    const told = () => guideWordsExpungedUnderHold(w.guides, null, 10);
    assert.deepEqual(told(), { expunged: [], next: null }, "nothing went");
    stands = true;
    await wipe(w, "ann", { guide: id }, { ground: "court_order", order: "RG26-1" });
    asked.length = 0;
    await wipe(w, "ann", { proposal: hidden }, { ground: "lawful_demand", demandKind: LISTED, demand: "letter 4" });
    const project = { form: "bundle", bundle: TIPS } as const;
    assert.deepEqual([...new Set(asked.map((one) => JSON.stringify(one)))], [JSON.stringify(project)]);
    await act(w, "bo", reviewGuide, { guide: other, words: "I used it." });
    stands = null;
    await wipe(w, "bo", { guide: other, review: 1 });
    stands = false;
    await wipe(w, "ann", { guide: other }, CONFIDENTIAL);
    assert.deepEqual(expungings(w), [
      ["guide_text", { guide: id }, WHOLE, true],
      ["proposal_text", { proposal: hidden }, project, true],
      ["review_words", { guide: other, n: 1 }, WHOLE, null],
      ["guide_text", { guide: other }, WHOLE, false],
    ]);
    const { expunged, next } = told();
    assert.deepEqual(
      expunged.map(({ project, over, ground, by, hold }) => [project, over, ground, by, hold]),
      [
        [null, null, "court_order", "ann", "in_place"],
        [TIPS, TIPS, "lawful_demand", "ann", "in_place"],
        [null, null, "unlawful_to_hold", "bo", "unknown"],
      ],
    );
    assert.deepEqual(guideWordsExpungedUnderHold(w.guides, next, 10), { expunged: [], next });
  },
});
