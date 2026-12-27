// Every other sum of money in a document from which an amount is laid: while a member hasn't said what each is, or one
// can't be read, no outcome rests on the amount.
import assert from "node:assert/strict";
import { askHold, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring } from "@civicsmith/world/intake-capture";
import {
  answersWrote,
  NORM_ANSWERS_PACKAGE,
  normAnswersChangedAfter,
  normStatement,
  normsHeld,
  readBeforeLaying,
  removeAnswers,
  sayOfSums,
} from "../../contract.ts";
import { begun, contract, expunge, laid, laying, questionOf, read, says, whyOf } from "./support.ts";
import { answersOf, storeOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
  "each other sum is answered for once by a member, and until then the amount laid gives no outcome": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const answers = answersOf(w);
    const more = "Insurance is £1,000,000 and the fee £5,000.\n\nThe fee of £5,000.00 is paid on 1 May 2026.";
    const { of, contract: paper } = await begun(w, `${contract("£48,000")}\n\n${more}`);
    const lays = await laying(w, paper, "signed_contract", 1, [0]);
    const tried = await w.done("ann", readBeforeLaying, { ...of, question: "over_limit", lays });
    assert.deepEqual(
      tried.sums.map(({ read: words, said }) => [words, said]),
      [
        ["£1,000,000", null],
        ["£5,000", null],
      ],
      "the amount laid is none of them, and one sum written twice is one",
    );
    const { norm } = await laid(w, of, "over_limit", lays);
    assert.deepEqual([norm.reads, whyOf(norm, "over_limit")], ["undetermined", ["sum_unanswered"]]);
    const [insurance, fee] = (questionOf(norm, "over_limit")?.sums ?? []).map(({ sum }) => String(sum));
    const saying = (sums: readonly (string | undefined)[], words = "Neither is the price.", question = "over_limit") => ({
      ...of,
      question,
      document: paper,
      sums: sums.map(String),
      is: says(words),
    });
    const refused = (args: ReturnType<typeof saying>, who = "ann") => w.refused(who, sayOfSums, args);
    assert.equal(await refused(saying([])), "no_such_sum");
    assert.equal(await refused(saying([fee, "72000"])), "no_such_sum");
    assert.equal(await refused({ ...saying([fee]), document: of.event }), "no_such_sum");
    assert.equal(await refused(saying([fee], "It is so.", "with_public_body")), "nothing_asked");
    assert.equal(await refused(saying([fee], "The council broke the law.")), "words_accuse");
    assert.equal(await refused(saying([fee]), "dee"), "event_unknown");
    const one = await w.done("ann", sayOfSums, saying([fee], "It is the fee."));
    assert.deepEqual([one.norm.reads, whyOf(one.norm, "over_limit")], ["undetermined", ["sum_unanswered"]]);
    const both = await w.done("bo", sayOfSums, saying([insurance, fee], "Insurance and a fee of Whistlejack's."));
    assert.equal(both.norm.reads, "asked_nothing");
    const told = questionOf(both.norm, "over_limit")?.sums ?? [];
    assert.deepEqual(
      told.map(({ said, by }) => [said?.words, by]),
      Array(2).fill(["Insurance and a fee of Whistlejack's.", "bo"]),
      "what was said anew holds",
    );
    const last = normAnswersChangedAfter(answers, null, 100).changes.at(-1);
    assert.deepEqual([last?.did, last?.had, last?.by], ["restated", "undetermined", "bo"]);

    // What was said of them goes out as the member's own word, and not once it was removed for good.
    await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
    const ann = await w.as("ann");
    const out = () => normStatement(answers, ann, of, () => true);
    const stated = out();
    const given = stated.ok ? stated.value.states.from.answers[0]?.laid[0]?.sums?.each : null;
    assert.deepEqual(new Set(given?.map(({ said }) => said)), new Set([null, "Insurance and a fee of Whistlejack's."]));
    const [held] = normsHeld(answers, [of], null);
    const act = told[0]?.said?.act ?? "";
    assert.equal(answersWrote(answers, ann, act)?.stands, true);
    const by = { producedBy: { component: NORM_ANSWERS_PACKAGE.name, version: "0" }, actor: ann.caller };
    await askHold(storeOf(w), { form: "bundle", bundle: of.project as never }, (hold) =>
      transact(storeOf(w), by, (tx) => {
        const on = { ground: { ground: "unlawful_to_hold" }, hold, reason: "It may not be held." } as const;
        return { ok: true, value: removeAnswers(answers, tx, ann, [act], on) };
      }),
    );
    assert.deepEqual([w.keeps(NORM_ANSWERS_PACKAGE, "Whistlejack"), answersWrote(answers, ann, act)?.stands], [[], false]);
    const after = await read(w, of);
    assert.deepEqual([after.reads, questionOf(after, "over_limit")?.sums[0]?.said?.gone], ["asked_nothing", "expunged"]);
    const barred = out();
    assert.equal(barred.ok ? "stated" : barred.code, "not_publishable");
    const inside = normStatement(answers, ann, of, null);
    assert.equal(JSON.stringify(inside).includes("\\u0000"), false);
    assert.notEqual(normsHeld(answers, [of], null)[0]?.mark, held?.mark);

    // The amounts go with their document.
    await expunge(w, paper);
    await w.pass(25 * 60 * 60 * 1000);
    assert.deepEqual(w.keeps(NORM_ANSWERS_PACKAGE, "1000000"), []);
    assert.equal((await read(w, of)).reads, "undetermined");
  },

  // canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
  "a sum that can't be read, or stands in two units, can't be passed over": async (state, env) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    const tried = async (text: string) => {
      const { document } = await bring(w, text);
      const lays = await laying(w, document, "signed_contract", 1, [0]);
      return w.done("ann", readBeforeLaying, { ...of, question: "over_limit", lays });
    };
    // Whatever else is said of it, the first paper is unread until it is laid.
    await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
    const parted = await tried(`${contract("£48,000")}\n\n£\n\n90,000`);
    assert.deepEqual([parted.outcome, parted.question?.why], ["undetermined", ["read_in_part"]]);
    const unread = await tried(`${contract("£48,000")}\n\nA bond of forty dollars is held.`);
    assert.deepEqual([unread.outcome, unread.sums.map(({ sum, read: words }) => [sum, words])], [
      "undetermined",
      [[null, "forty dollars"]],
    ]);
    const plain = await tried(`${contract("£48,000")}\n\nSo agreed.`);
    assert.deepEqual([plain.outcome, plain.sums], ["asked_nothing", []]);
  },
});
