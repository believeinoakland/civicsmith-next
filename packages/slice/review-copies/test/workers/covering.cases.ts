// What a reader outside the team is shown of a draft's own words, by a link and in the file alike, and what members are
// told of what is covered there.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "./both.ts";
import { DIGEST } from "./composer.ts";
import { publish } from "./editions.ts";
import { id, LEAVES, leftOut, onFinding, says, TIPS, type World, world } from "./support.ts";

const MARK = C.COVER_MARK;
/** The copy as members read it, and as a reader outside does, which is the copy in the file too. */
async function both(w: World, draft: string, link: C.LinkPresented) {
  const { copy: outside } = await w.done("stranger", C.openReviewCopy, link);
  const { file } = await w.done("bo", C.exportReviewCopy, { project: TIPS, draft, credit: null, told: LEAVES });
  assert.deepEqual(file.copy, outside);
  return { inside: (await w.copy(draft)).copy, outside };
}
const texts = (sentences: readonly C.CopySentence[] | null | undefined) => sentences?.map(({ text }) => text);
const PAPER = id("INFO-2026-aaaaaaaaaaaaaaaa");

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a telephone number or a street address in a draft's words is covered outside, unless a member wrote it down as an office's":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start({ title: "The harbor lease" });
      w.composing.evidence = {
        contradictions: [{ publisherSays: "She said so from 555-555-0199." }, { publisherSays: null }],
        calculations: [{ disclosed: "It differs." }],
      };
      await w.write(draft, {
        account: [says("Ask at 12 Elm Street or call 555-555-0143, she said."), says("It was leased.")],
        related_work: [{ team: "Bay Watch", title: "Who lives at 14 Oak Avenue", address: "https://example.org/a" }],
        left_out: leftOut("Nobody answered 555-555-0177.", "The clerk's line, 555-555-0143"),
        disclosures: [
          { says: "She said so from 555-555-0199.", of: { contradiction: "CONT-1" } },
          { says: "Nobody drew this one: jane@mail.example.", of: { contradiction: "CONT-2" } },
        ],
      });
      const link = await w.link(draft);
      const { inside, outside } = await both(w, draft, link);
      assert.deepEqual(texts(outside.words.account), [`Ask at ${MARK} or call ${MARK}, she said.`, "It was leased."]);
      assert.deepEqual(outside.words.relatedWork?.[0], {
        team: "Bay Watch",
        title: `Who lives at ${MARK}`,
        address: "https://example.org/a",
      });
      assert.deepEqual(texts(outside.statement?.sentences), [`Nobody answered ${MARK}.`]);
      assert.equal(outside.statement?.exclusions[0]?.what, `The clerk's line, ${MARK}`);
      const stated = ({ evidence }: C.ReviewCopy) => evidence?.facts.contradictions?.map((one) => one.publisherSays);
      assert.deepEqual(stated(outside), [`She said so from ${MARK}.`, null]);
      assert.equal(outside.evidence?.facts.calculations?.[0]?.disclosed, "It differs.");
      // A member's own copy has the words whole, and says what of them is covered; of what was not drawn, only there.
      assert.ok(texts(inside.words.account)?.[0]?.includes("12 Elm Street"));
      assert.deepEqual(stated(inside), ["She said so from 555-555-0199.", null]);
      const contact = (part: C.DraftPart, place: C.WordsCovered["place"]) => ({ part, place, why: "contact" });
      const told = [
        contact("left_out", { sentence: 0 }),
        contact("left_out", { entry: 0, field: "what" }),
        contact("account", { sentence: 0 }),
        contact("disclosures", { entry: 0, field: "says" }),
        contact("related_work", { entry: 0, field: "title" }),
      ];
      assert.deepEqual(outside.covered, told);
      assert.deepEqual(inside.covered, [
        ...told.slice(0, 4),
        contact("disclosures", { entry: 1, field: "says" }),
        ...told.slice(4),
      ]);
      // A number covered in the statement leaves the rest to be read, so it can be acknowledged.
      const reading = { is: "acknowledgment", statement: outside.statement?.stamp ?? "", words: "I read it." } as const;
      assert.equal(await w.refused("stranger", C.sendReading, { ...link, sent: reading }), "accepted");

      // An office's is shown as it was written down, and nothing that only holds the same.
      await w.write(draft, {
        offices: ["555-555-0143", "2 Elm Street"],
        account: [says("Ask at 12 Elm Street or call 555-555-0143, she said."), says("Or at 2 Elm Street.")],
      });
      const after = (await both(w, draft, link)).outside;
      assert.deepEqual(texts(after.words.account), [
        `Ask at ${MARK} or call 555-555-0143, she said.`,
        "Or at 2 Elm Street.",
      ]);
      assert.equal(after.statement?.exclusions[0]?.what, "The clerk's line, 555-555-0143");
    },

  // canon:n55d14 — Who may acknowledge the statement
  "a statement of which a sentence is covered whole outside is acknowledged by nobody there": async (state, env) => {
    const w = await world(state, env);
    const question = await w.question("Was it put to a vote?");
    const draft = await w.start();
    const cites = [onFinding(question)];
    await w.write(draft, {
      findings: [{ role: "relied_on", question }],
      left_out: { ...leftOut("All of it is here.", "The tape"), sentences: [says("We left out the vote.", { cites })] },
    });
    const { exclusions } = (await w.shown(draft)).parts.left_out.words ?? { exclusions: [] };
    const citing = exclusions.map(({ key, what }) => says(`See: ${what}`, { cites: [{ to: "exclusion", key }] }));
    await w.write(draft, { account: citing });
    const link = await w.link(draft);
    assert.deepEqual((await both(w, draft, link)).outside.covered, []);

    w.composing.barred = new Set([question]);
    const { inside, outside } = await both(w, draft, link);
    assert.deepEqual(texts(outside.statement?.sentences), [MARK]);
    assert.deepEqual(
      outside.statement?.exclusions.map(({ what }) => what),
      ["The tape"],
    );
    assert.deepEqual(texts(outside.words.account), ["See: The tape"]);
    const covered = [{ part: "left_out", place: { sentence: 0 }, why: "not_shown" }];
    assert.deepEqual([outside.covered, inside.covered], [covered, covered]);
    const statement = outside.statement?.stamp ?? "";
    const sent = { is: "acknowledgment", statement, words: "I read it." } as const;
    assert.equal(await w.refused("stranger", C.sendReading, { ...link, sent }), "statement_covered");
    assert.equal(
      await w.refused("stranger", C.sendReading, { ...link, sent: { is: "comment", on: null, text: "Why?" } }),
      "accepted",
    );
  },

  // canon:fef1ad — The outside reviewer
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a sentence that cites what may not be shown now is covered whole outside, and where that can't be told": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [open, barred] = [await w.question("Was it leased?"), await w.question("Who tipped us?")];
    const draft = await w.start();
    const material = { to: "material", document: "INFO-1", capture: DIGEST };
    await w.write(draft, {
      findings: [open, barred].map((question) => ({ role: "relied_on", question })),
      account: [
        says("It was leased.", { cites: [onFinding(open)] }),
        says("Both say so.", { cites: [onFinding(open), onFinding(barred)] }),
        says("The letter says so.", { cites: [material] }),
        says("We think so."),
      ],
    });
    const link = await w.link(draft);
    const account = async () => (await both(w, draft, link)).outside.words.account;
    assert.deepEqual(texts(await account()), ["It was leased.", "Both say so.", "The letter says so.", "We think so."]);
    w.composing.barred = new Set([barred]);
    const [first, second] = (await account()) ?? [];
    assert.deepEqual(first?.cites, [{ to: "finding", finding: "f0" }]);
    // Nor is it told which of the evidence it cites.
    assert.deepEqual([second?.text, second?.cites], [MARK, [null, null]]);
    assert.deepEqual((await w.copy(draft)).copy.covered, [
      { part: "account", place: { sentence: 1 }, why: "not_shown" },
    ]);
    w.composing.barred = "throws";
    assert.deepEqual(texts(await account()), [MARK, MARK, MARK, "We think so."]);
  },

  // canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
  "a sentence that cites the edition before is shown outside": async (state, env) => {
    const w = await world(state, env);
    const question = await w.question("Was it put to a vote?");
    const { case: of } = await publish(w, { project: TIPS, question, papers: [PAPER] });
    const draft = await w.start({ case: of });
    const cites = [{ to: "previous_edition" }];
    await w.write(draft, { what_changed: [says("The first edition missed one lease.", { cites })] });
    const link = await w.link(draft);
    const { what_changed: said } = (await both(w, draft, link)).outside.words.statements;
    assert.deepEqual(texts(said), ["The first edition missed one lease."]);
  },

  // canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
  "while nothing composes a case, a copy has its words alone, and outside no sentence that cites a thing": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { composer: false });
    const question = await w.question("Was it leased?");
    const draft = await w.start();
    const parts = { account: [says("It was leased.", { cites: [onFinding(question)] }), says("We think so.")] };
    assert.equal((await w.write(draft, parts)).drawn, false);
    const { copy } = await w.done("stranger", C.openReviewCopy, await w.link(draft));
    assert.deepEqual(texts(copy.words.account), [MARK, "We think so."]);
    assert.deepEqual([copy.drawn, copy.missing.judged], [{ drawn: false, why: "not_drawn" }, "undetermined"]);
    const material = { to: "material", document: "INFO-1", capture: DIGEST };
    assert.equal(await w.refusedWrite(draft, { account: [says("So.", { cites: [material] })] }), "cite_unknown");
  },
});
