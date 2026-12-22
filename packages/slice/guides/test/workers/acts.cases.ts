// The members' acts on guides: writing, adopting, reviewing, withdrawing and retiring one, with each refusal as its dry
// run lists it, as the act stops at it and as it is published for the guide.
import assert from "node:assert/strict";
import { newDraftId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  adoptGuide,
  type GuideStanding,
  guideHistory,
  guideReviews,
  guidesInForce,
  readGuide,
  retireGuide,
  reviewGuide,
  shareGuide,
  withdrawGuide,
  writeGuide,
} from "../../contract.ts";
import {
  act,
  ask,
  foreseesNothing,
  given,
  item,
  library,
  look,
  procedure,
  published,
  purged,
  reading,
  refusedWith,
  refuses,
  START,
  teams,
  type World,
  world,
  write,
} from "./support.ts";

const MINUTES = { by: "recognized", key: "meeting_minutes" } as const;

const inForce = async (w: World, who: "ann" | "bo" | "cy", own: boolean): Promise<string | null> => {
  const [one] = await look(w, who, guidesInForce, { documents: [MINUTES], own });
  return one?.inForce == null ? null : given(one.inForce).guide.id;
};
const standing = async (w: World, id: string): Promise<GuideStanding["state"]> =>
  given(await look(w, "ann", readGuide, { guide: id })).guide.standing.state;

const mark = (edited: boolean) => ({
  draft: newDraftId({ fill: (bytes) => void crypto.getRandomValues(bytes) }),
  edited,
});

export const Cases = casesObject({
  // canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
  // canon:mwn2ab — Every member may read a member's guide before it is the team's, marked as its author's
  // canon:dcw5xt — An id carries no count and is never issued again
  "a guide is its author's own as soon as it is written, and every member reads it as theirs": async (state) => {
    const w = await world(state);
    const body = reading("meeting_minutes", item(), { label: "Votes", lookFor: "Look for each vote", where: null });
    await foreseesNothing(w, "ann", writeGuide, { body, basedOn: null, draft: null });
    const guide = await write(w, "ann", body);
    assert.match(guide.id, /^GUD-2026-(?!\d+$)[0-9a-z]{16}$/, "no number of the guides before it");
    assert.deepEqual(guide, {
      id: guide.id,
      body,
      origin: { from: "member", author: "ann" },
      standing: { state: "own" },
      basedOn: null,
      began: null,
      at: new Date(START).toISOString(),
    });
    const read = given(await look(w, "bo", readGuide, { guide: guide.id }));
    assert.deepEqual(read, { guide, withheldFromAssistant: null, withdrawn: null, reviews: { count: 0, latest: [] } });
    assert.equal(await inForce(w, "ann", true), guide.id);
    assert.equal(await inForce(w, "ann", false), null);
    assert.equal(await inForce(w, "bo", true), null);
  },

  "a change is a new guide written from the old one, whose text stays": async (state) => {
    const w = await world(state, { library: [library("minutes-one", { body: reading("policy") })] });
    const old = await write(w, "ann");
    const next = await write(w, "ann", reading("meeting_minutes", item("Absences")), old.id);
    assert.equal(next.basedOn, old.id);
    assert.deepEqual(given(await look(w, "ann", readGuide, { guide: old.id })).guide, old);
    assert.equal(await inForce(w, "ann", true), next.id);
    assert.equal((await write(w, "bo", reading(), "minutes-one")).basedOn, "minutes-one");
    for (const basedOn of ["GUD-2026-0099", "", "minutes-two"])
      await refuses(w, "ann", writeGuide, { body: reading(), basedOn, draft: null }, "guide_unknown");
  },

  // canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
  "a member without the contribute capability writes nothing, and is told so before every other refusal": async (
    state,
  ) => {
    const w = await world(state);
    const { id } = await teams(w, "ann");
    await refuses(
      w,
      "dee",
      writeGuide,
      { body: reading("poetry"), basedOn: "GUD-2026-0099", draft: null },
      "capability_missing",
      "document_kind_unknown",
      "guide_unknown",
    );
    await refuses(w, "dee", reviewGuide, { guide: id, words: "Clear." }, "capability_missing");
    await refuses(w, "dee", withdrawGuide, { guide: id, reason: "Wrong." }, "capability_missing");
    assert.deepEqual(await published(w, "dee", id), {
      adopt_guide: ["capability_missing", "guide_is_teams"],
      retire_guide: ["capability_missing", "guide_is_teams"],
      review_guide: ["capability_missing"],
      share_guide: ["capability_missing"],
      withdraw_guide: ["capability_missing"],
    });
    assert.equal(given(await look(w, "dee", readGuide, { guide: id })).guide.id, id);
  },

  // canon:nzhmby — Machine work is labeled as the machine's until a member takes it up
  // canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
  "a reading guide keeps the mark of the machine's draft it began as, and a procedure guide may carry none": async (
    state,
  ) => {
    const w = await world(state);
    for (const edited of [false, true]) {
      const draft = mark(edited);
      const guide = await act(w, "ann", writeGuide, { body: reading(), basedOn: null, draft });
      assert.deepEqual(guide.began, { draft });
      const args = { body: procedure(), basedOn: null, draft };
      await refuses(w, "ann", writeGuide, args, "own_words_required");
    }
  },

  // canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
  "a guide becomes the team's by its author's act alone, waiting on no review": async (state) => {
    const w = await world(state);
    const { id } = await write(w, "ann");
    assert.deepEqual((await published(w, "ann", id)).adopt_guide, []);
    assert.deepEqual((await published(w, "bo", id)).adopt_guide, ["not_its_author"]);
    await refuses(w, "bo", adoptGuide, { guide: id }, "not_its_author");
    w.tick(1000);
    await foreseesNothing(w, "ann", adoptGuide, { guide: id });
    const { guide, displaces } = await act(w, "ann", adoptGuide, { guide: id });
    assert.deepEqual(guide.standing, {
      state: "team",
      adoptedBy: "ann",
      adoptedAt: new Date(START + 1000).toISOString(),
    });
    assert.equal(displaces, null);
    assert.equal(await inForce(w, "bo", false), id);
    await refuses(w, "ann", adoptGuide, { guide: id }, "guide_is_teams");
  },

  // canon:253k7z — Of the team's guides for one kind of document, the one adopted last is in force
  "the guide adopted last is in force, the act says which it displaces, and withdrawing it restores that one": async (
    state,
  ) => {
    const w = await world(state);
    const anns = await write(w, "ann");
    const bos = await teams(w, "bo");
    await teams(w, "bo", reading("policy"));
    // Adopted at one instant, so only the order of the acts tells which was last.
    assert.equal((await act(w, "ann", adoptGuide, { guide: anns.id })).displaces, bos.id);
    assert.equal(await inForce(w, "cy", false), anns.id);
    assert.equal(await standing(w, bos.id), "team");
    // An adopter keeps the use of their own whatever is adopted after.
    const cys = await teams(w, "cy");
    assert.equal(await inForce(w, "ann", false), cys.id);
    assert.equal(await inForce(w, "ann", true), anns.id);
    const withdrawn = (guide: string) => act(w, "bo", withdrawGuide, { guide, reason: "It misses the recusals." });
    assert.equal((await withdrawn(anns.id)).restores, null, "it was not in force");
    const last = await withdrawn(cys.id);
    assert.equal(last.restores, bos.id);
    assert.deepEqual(last.guide.standing, { state: "own" });
    assert.equal(await inForce(w, "ann", false), bos.id);
    assert.equal((await withdrawn(bos.id)).restores, null, "the team has no other");
    assert.equal(await inForce(w, "ann", false), null);
    assert.equal((await act(w, "ann", adoptGuide, { guide: anns.id })).displaces, null, "it is adopted again");
  },

  "procedure guides stand side by side: adopting one displaces none, and withdrawing one restores none": async (
    state,
  ) => {
    const w = await world(state);
    await teams(w, "ann", procedure());
    const { id } = await write(w, "bo", procedure());
    assert.equal((await act(w, "bo", adoptGuide, { guide: id })).displaces, null);
    assert.equal((await act(w, "ann", withdrawGuide, { guide: id, reason: "Superseded." })).restores, null);
  },

  // canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
  "a guide withdrawn is its author's own again, and only they may adopt or retire it": async (state) => {
    const w = await world(state);
    const { id } = await teams(w, "ann");
    await act(w, "bo", withdrawGuide, { guide: id, reason: "It misses the recusals." });
    assert.equal(await inForce(w, "ann", true), id);
    await refuses(w, "bo", withdrawGuide, { guide: id, reason: "Again." }, "guide_not_teams");
    await refuses(w, "bo", adoptGuide, { guide: id }, "not_its_author");
    await refuses(w, "bo", retireGuide, { guide: id, reason: "Again." }, "not_its_author");
  },

  // canon:xq44j7 — Any contributing member may take a reading guide out of the team's, with a reason, and its author may adopt it again
  "who last took a guide out of the team's, when and why, is shown beside it to members, wherever it stands since":
    async (state) => {
      const w = await world(state);
      const { id } = await teams(w, "ann");
      const beside = async () => given(await look(w, "cy", readGuide, { guide: id })).withdrawn;
      assert.equal(await beside(), null);
      const words = { by: "bo", at: new Date(START).toISOString(), reason: "It misses the recusals." };
      await act(w, "bo", withdrawGuide, { guide: id, reason: words.reason });
      assert.deepEqual(await beside(), words);
      w.tick(5);
      await act(w, "ann", adoptGuide, { guide: id });
      assert.deepEqual(await beside(), words, "adopted again");
      assert.equal(given(await look(w, "annRun", readGuide, { guide: id })).withdrawn, null, "to the assistant");
      const later = { by: "cy", at: new Date(START + 5).toISOString(), reason: "It still misses them." };
      await act(w, "cy", withdrawGuide, { guide: id, reason: later.reason });
      assert.deepEqual(await beside(), later);
      await act(w, "ann", retireGuide, { guide: id, reason: "I wrote a better one." });
      assert.deepEqual(await beside(), later, "retired");
    },

  "a retired guide is offered to no one, still reads with its history, and may be written from": async (state) => {
    const w = await world(state);
    const { id } = await teams(w, "ann");
    await refuses(w, "ann", retireGuide, { guide: id, reason: "Old." }, "guide_is_teams");
    await act(w, "ann", withdrawGuide, { guide: id, reason: "Old." });
    w.tick(5);
    const retired = await act(w, "ann", retireGuide, { guide: id, reason: "Old." });
    assert.deepEqual(retired.standing, { state: "retired", at: new Date(START + 5).toISOString() });
    assert.equal(await inForce(w, "ann", true), null);
    await refuses(w, "ann", adoptGuide, { guide: id }, "guide_retired");
    await refuses(w, "ann", withdrawGuide, { guide: id, reason: "Old." }, "guide_retired");
    await refuses(w, "ann", retireGuide, { guide: id, reason: "Old." }, "guide_retired");
    await refuses(w, "ann", shareGuide, { guide: id, for: "another_team", reason: "Old." }, "guide_retired");
    assert.equal((await act(w, "bo", reviewGuide, { guide: id, words: "I used it." })).by, "bo");
    assert.equal(given(await look(w, "bo", readGuide, { guide: id })).reviews?.count, 1);
    assert.equal((await write(w, "bo", reading(), id)).basedOn, id);
  },

  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "every act on a guide is in its history, in order, with who, when and why": async (state) => {
    const w = await world(state);
    const { id } = await teams(w, "ann");
    const at = new Date(START).toISOString();
    await act(w, "bo", shareGuide, { guide: id, for: "civicsmith", reason: "Everyone needs it." });
    await act(w, "bo", withdrawGuide, { guide: id, reason: "It misses the recusals." });
    await act(w, "ann", retireGuide, { guide: id, reason: "I wrote a better one." });
    const all = await look(w, "cy", guideHistory, { guide: id, after: null, limit: 200 });
    assert.deepEqual(all, {
      items: [
        { n: 1, did: "written", by: "ann", at },
        { n: 2, did: "adopted", by: "ann", at },
        { n: 3, did: "shared", by: "bo", at, for: "civicsmith", reason: "Everyone needs it." },
        { n: 4, did: "withdrawn", by: "bo", at, reason: "It misses the recusals." },
        { n: 5, did: "retired", by: "ann", at, reason: "I wrote a better one." },
      ],
      next: null,
    });
    const first = await look(w, "cy", guideHistory, { guide: id, after: null, limit: 2 });
    assert.deepEqual(first.items, all.items.slice(0, 2));
    const rest = await look(w, "cy", guideHistory, { guide: id, after: first.next, limit: 3 });
    assert.deepEqual(rest, { items: all.items.slice(2), next: null });
    for (const after of ["6", "0", "01", "x", ""])
      refusedWith(await ask(w, "cy", guideHistory, { guide: id, after, limit: 1 }), "position_malformed", after);
    refusedWith(await ask(w, "cy", guideHistory, { guide: "GUD-2026-0099", after: null, limit: 1 }), "guide_unknown");
  },

  // canon:t27grc — A member's reading guide is the team's when its author adopts it; another member's review is shown beside it, not an approval
  // canon:28aawv — The append-only surfaces
  "a review is kept as written beside the guide, moves nothing, and is another member's": async (state) => {
    const w = await world(state);
    const { id } = await write(w, "ann");
    const words = "  It misses\nthe recusals. ";
    await foreseesNothing(w, "bo", reviewGuide, { guide: id, words });
    const review = await act(w, "bo", reviewGuide, { guide: id, words });
    assert.deepEqual(review, { n: 1, by: "bo", words, at: new Date(START).toISOString() });
    const shown = given(await look(w, "ann", readGuide, { guide: id }));
    assert.deepEqual(shown.reviews, { count: 1, latest: [review] });
    assert.equal(shown.guide.standing.state, "own");
    await refuses(w, "ann", reviewGuide, { guide: id, words }, "own_guide");
    assert.deepEqual((await published(w, "ann", id)).review_guide, ["own_guide"]);
    await refuses(w, "bo", reviewGuide, { guide: "GUD-2026-0099", words }, "guide_unknown");
  },

  // canon:28aawv — The append-only surfaces
  "reviews are answered in the order written: the latest 20 beside the guide, all of them by the page": async (
    state,
  ) => {
    const w = await world(state);
    const { id } = await teams(w, "ann");
    for (let n = 1; n <= 23; n += 1) await act(w, n % 2 === 0 ? "bo" : "cy", reviewGuide, { guide: id, words: `${n}` });
    const words = (reviews: readonly { readonly words: string | null }[] | undefined) =>
      reviews?.map((one) => one.words);
    const numbers = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, n) => `${from + n}`);
    const { reviews } = given(await look(w, "ann", readGuide, { guide: id }));
    assert.equal(reviews?.count, 23);
    assert.deepEqual(words(reviews?.latest), numbers(4, 23));
    const first = await look(w, "ann", guideReviews, { guide: id, after: null, limit: 20 });
    assert.deepEqual(words(first.items), numbers(1, 20));
    const rest = await look(w, "ann", guideReviews, { guide: id, after: first.next, limit: 3 });
    assert.deepEqual([words(rest.items), rest.next], [numbers(21, 23), null]);
    refusedWith(await ask(w, "ann", guideReviews, { guide: id, after: "24", limit: 1 }), "position_malformed");
    refusedWith(await ask(w, "ann", guideReviews, { guide: "none", after: null, limit: 1 }), "guide_unknown");
  },

  "a review or a reason is refused blank, past its limit, or with half a character": async (state) => {
    const w = await world(state);
    const mine = await write(w, "ann");
    const { id } = await teams(w, "ann");
    for (const bad of ["", " \n\t", "\u200b\u2060", "\ud800"]) {
      await refuses(w, "bo", reviewGuide, { guide: id, words: bad }, "text_malformed");
      await refuses(w, "bo", withdrawGuide, { guide: id, reason: bad }, "text_malformed");
      await refuses(w, "ann", retireGuide, { guide: mine.id, reason: bad }, "text_malformed");
      await refuses(w, "bo", shareGuide, { guide: id, for: "another_team", reason: bad }, "text_malformed");
    }
    await refuses(w, "bo", reviewGuide, { guide: id, words: "x".repeat(2001) }, "text_malformed");
    await refuses(w, "bo", withdrawGuide, { guide: id, reason: "x".repeat(501) }, "text_malformed");
    await act(w, "bo", reviewGuide, { guide: id, words: "x".repeat(2000) });
    await act(w, "bo", withdrawGuide, { guide: id, reason: "x".repeat(500) });
  },

  // canon:gaj5pq — Civicsmith ships a library of guides, teams keep their own, and the AI loads the guide for the kind it reads
  "one of Civicsmith's guides is changed by no act, and may be reviewed and written from": async (state) => {
    const w = await world(state, { library: [library("minutes")] });
    const reason = "Ours.";
    await refuses(w, "ann", adoptGuide, { guide: "minutes" }, "guide_is_civicsmiths");
    await refuses(w, "ann", withdrawGuide, { guide: "minutes", reason }, "guide_is_civicsmiths");
    await refuses(w, "ann", retireGuide, { guide: "minutes", reason }, "guide_is_civicsmiths");
    await refuses(w, "ann", shareGuide, { guide: "minutes", for: "another_team", reason }, "guide_is_civicsmiths");
    await act(w, "ann", reviewGuide, { guide: "minutes", words: "It found the quorum." });
    const shown = given(await look(w, "bo", readGuide, { guide: "minutes" }));
    assert.equal(shown.reviews?.count, 1);
    const history = await look(w, "bo", guideHistory, { guide: "minutes", after: null, limit: 5 });
    assert.deepEqual(history, { items: [], next: null });
    refusedWith(await ask(w, "bo", guideHistory, { guide: "minutes", after: "1", limit: 5 }), "position_malformed");
  },

  "acts on a guide nobody holds are refused alike": async (state) => {
    const w = await world(state);
    const guide = "GUD-2026-0001";
    await refuses(w, "ann", adoptGuide, { guide }, "guide_unknown");
    await refuses(w, "ann", withdrawGuide, { guide, reason: "x" }, "guide_unknown");
    await refuses(w, "ann", retireGuide, { guide, reason: "x" }, "guide_unknown");
    await refuses(w, "ann", shareGuide, { guide, for: "another_team", reason: "" }, "guide_unknown", "text_malformed");
    refusedWith(await ask(w, "ann", readGuide, { guide }), "guide_unknown");
  },

  "one act is at one instant: where the guide stands says the same as its history": async (state) => {
    const w = await world(state);
    w.runClock();
    const { id, at } = await write(w, "ann");
    const last = async () => (await look(w, "cy", guideHistory, { guide: id, after: null, limit: 9 })).items.at(-1);
    assert.deepEqual(await last(), { n: 1, did: "written", by: "ann", at });
    const { standing } = (await act(w, "ann", adoptGuide, { guide: id })).guide;
    const adoptedAt = (await last())?.at;
    assert.deepEqual(standing, { state: "team", adoptedBy: "ann", adoptedAt });
    await act(w, "bo", withdrawGuide, { guide: id, reason: "Old." });
    const retired = await act(w, "ann", retireGuide, { guide: id, reason: "Old." });
    assert.deepEqual(retired.standing, { state: "retired", at: (await last())?.at });
    assert.notEqual(adoptedAt, at);
  },

  "a purge of the whole store clears every guide, and no id is given twice": async (state) => {
    const w = await world(state);
    const { id } = await teams(w, "ann");
    await act(w, "bo", reviewGuide, { guide: id, words: "Clear." });
    await purged(w, null);
    refusedWith(await ask(w, "ann", readGuide, { guide: id }), "guide_unknown");
    assert.notEqual((await write(w, "ann")).id, id);
  },

  "guides stand as they stood after a restart": async (state) => {
    const first = await world(state);
    const { id } = await teams(first, "ann");
    const w = await world(state);
    assert.equal(await inForce(w, "bo", false), id);
  },
});
