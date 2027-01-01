// An act that the office itself undid, in a case: with its document, or without a word of it, and the breach stated either
// way; and what outcomes that hang on one another's papers bring.
import assert from "node:assert/strict";
import { linkCure, stateAddressed } from "@civicsmith/slice-breach-effects";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { World } from "@civicsmith/world";
import { passage } from "@civicsmith/world/slice-content";
import { canceled } from "@civicsmith/world-determinations/cases";
import { carryOutcome, type OutcomeCarriedAsked } from "../../contract.ts";
import { caseOf, readsOf } from "./given.ts";
import { breach, carrying, day, event, foundPublished, harm, laidIn, purge, says } from "./support.ts";
import { world } from "./world.ts";

type Its = Awaited<ReturnType<typeof breach>>;
const carry = async (w: World, its: Its, what: OutcomeCarriedAsked) =>
  (await w.done("ann", carryOutcome, carrying(what, its))).carried.carried;
/** A breach whose act the office undid by a letter of its own, carried to the case. */
async function undid(w: World, on = "2024-08-04") {
  const its = await breach(w);
  const { document } = await canceled(w, { on, by: its.office });
  // The member marked the paragraph that says so: of a document marked whole a case can quote nothing.
  const piece = await passage(w, document, 0);
  const linking = { breach: its.id, norm: its.norm, portion: null, cure: { undone: piece }, why: null };
  const { cure } = (await w.done("ann", linkCure, linking)).cure;
  return { its, letter: document, piece, carried: await carry(w, its, { cure }), given: caseOf(w, its.found) };
}
type Given = Awaited<ReturnType<typeof undid>>["given"];
const brings = async ({ settle }: Given) =>
  ((await settle()).answer?.brings ?? []).map(({ document }) => String(document));

export const Cases = casesObject({
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  "an act undone is stated by the words and the day of the office's document, which comes along by itself": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { letter, carried, given } = await undid(w);
    const read = (await given.read()) ?? assert.fail("nothing was read");
    assert.deepEqual([read.carried, read.unbroken, read.unshown], [[carried], [], []]);
    const [one] = read.outcomes;
    assert.ok(one?.is === "undone");
    const { material } = given.materialOf(letter);
    const words = "Of 2024-08-04: the contract is canceled, and nothing is paid by it.";
    assert.deepEqual(
      [one.on, one.shownBy, one.breach, one.shows.passage.document, one.shows.words, one.dated.words, one.shows.text],
      ["2024-08-04", [given.materialOf(letter)], { determination: 0, norm: 0 }, material, words, words, "own"],
    );
    assert.deepEqual(readsOf(read), [["not_followed"]]);
    assert.deepEqual(given.faults(read), []);
    assert.ok((await brings(given)).includes(letter));
  },

  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  // canon:8ghvb1 — Undetermined is a first-class answer
  "where its document can't go, or a copy covers its day, the case says nothing of it and states the breach all the same":
    async (state, env) => {
      const w = world(state, env);
      const { letter, carried, given } = await undid(w);
      const without = async () => {
        const read = (await given.read()) ?? assert.fail("nothing was read");
        assert.deepEqual([read.outcomes, read.unbroken, read.unshown], [[], [carried], []]);
        assert.deepEqual([readsOf(read), given.faults(read)], [[["not_followed"]], []]);
        assert.equal((await brings(given)).includes(letter), false);
      };
      given.kept.add(letter);
      await without();
      given.kept.clear();
      given.covers.set(letter, "2024-08-04");
      await without();
      // Something else that is covered stands in sight.
      given.covers.set(letter, "nothing is paid");
      const [one] = (await given.read())?.outcomes ?? [];
      assert.ok(one?.is === "undone" && one.shows.words.includes("█"));
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "once its document is gone for good a held case is void, and its owner is told that nothing shows the outcome any more":
    async (state, env) => {
      const w = world(state, env);
      const { letter, carried, given } = await undid(w);
      await given.read();
      await given.moved();
      assert.equal(await given.moved(), false);
      await purge(w, letter);
      assert.equal(await given.moved(), true);
      const read = await given.read();
      assert.deepEqual([read?.outcomes, read?.shownNoMore, read?.ended], [[], [{ carried }], []]);
      assert.deepEqual(readsOf(read), [["not_followed"]]);
    },

  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  "a harm shown only by the letter that undid the act goes with that letter, and falls with it": async (state, env) => {
    const w = world(state, env);
    const { its, letter, piece, carried, given } = await undid(w);
    const consequence = await harm(w, its);
    await w.done("ann", stateAddressed, {
      ...{ consequence, addressed: true, how: "compensated", why: says("Nothing was paid.") },
      shownBy: [{ piece }],
    });
    const addressed = await carry(w, its, { addressed: consequence });
    const whole = await given.read();
    assert.deepEqual([whole?.carried, whole?.unshown], [[carried, addressed], []]);
    assert.deepEqual(given.faults(whole ?? assert.fail()), []);
    given.kept.add(letter);
    const read = await given.read();
    assert.deepEqual([read?.carried, read?.unbroken, read?.unshown], [[], [carried], [addressed]]);
    assert.equal((await brings(given)).includes(letter), false);
  },

  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  "an outcome that nothing in the case shows brings none of the papers of its breach": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const given = caseOf(w, its.found);
    const other = await foundPublished(w, "Was the vote recorded?");
    const findings = [{ from: "published", ...other.edition, finding: other.question }] as const;
    const by = await its.determined("noncompliant", await event(w, day("2024-07-01")), findings);
    const consequence = await harm(w, its, by);
    const { document, piece } = await canceled(w, { on: "2024-08-05", by: its.office });
    await w.done("ann", stateAddressed, {
      ...{ consequence, addressed: true, how: "compensated", why: says("They were paid.") },
      shownBy: [{ piece }],
    });
    const carried = await carry(w, its, { addressed: consequence });
    given.chosen.also.add(by);
    const own = new Set(laidIn(w, its.id).map((one) => String(one.document)));
    const papers = laidIn(w, by).flatMap((one) => (own.has(String(one.document)) ? [] : [String(one.document)]));
    const brought = await brings(given);
    assert.deepEqual(
      [...papers, document].filter((one) => brought.includes(one)),
      [],
    );
    const read = await given.read();
    assert.deepEqual([read?.unshown, read?.unbroken, read?.determinations.length], [[carried], [], 1]);
    assert.deepEqual(given.faults(read ?? assert.fail()), []);
  },
});
