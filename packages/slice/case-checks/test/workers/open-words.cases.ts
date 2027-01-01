// What a case says of words that a rule leaves open: taken from the draft beside the rule that the record gives, judged
// with the rest, told where the case has no place for it, and no part of what moves a case prepared.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import type { CaseRule } from "@civicsmith/slice-case-document";
import { drawCaseId } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { findingKey } from "../../src/chain.ts";
import { determinedOn, RULE } from "./ruled.ts";
import { composed, drafted, finding, judged, kept, worded } from "./support.ts";
import { NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const CHOSEN: RuleOf = { determination: "DETR-2026-2k7m2p9qa3xtn6bw" as Id<string>, norm: RULE, portion: null };
const OTHER: RuleOf = { ...CHOSEN, portion: "(b)" };

async function begun(w: World) {
  const { document: lease } = await capture(w, "https://port.example.gov/lease", "The lease runs for ten years.");
  const question = await finding(w, [lease]);
  const draft = await drafted(w, [question], [lease]);
  const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
  const open = {
    words: ["shall keep a copy"],
    says: [
      { is: "did", says: "The office let the harbor out", cites: [{ to: "finding", question }, { unseen: true }] },
      { is: "bore", says: "Callers waited at the gate", cites: [{ to: "material", document: lease, capture: null }] },
    ],
    unsettledOn: "2020-01-31",
  };
  /** The case composed as though its owners had said this of the open words of the rule, and of another. */
  const saying = (over: object | null, more: readonly object[] = []) => {
    const rule = { key: "rule-0", rule: CHOSEN, ...(over === null ? {} : { open: { ...open, ...over } }) };
    return composed(w, draft, { as }, "ann", { ...worded(question), rules: [rule, ...more] });
  };
  return { question, open, saying, slots: slotsOf(w) };
}

export const Cases = casesObject({
  // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "what owners say of a rule's open words stands beside the rule, each cite at its place, and moves no case prepared":
    async (state, env) => {
      const w = world(state, env);
      const { question, open, saying, slots } = await begun(w);
      slots.determined = { ...NOTHING_DETERMINED, determinations: [determinedOn(question)] };
      const made = await saying({});
      const [material] = made.document?.materials ?? [];
      const [did, bore] = open.says;
      const stated = {
        ...open,
        says: [
          { is: did?.is, says: did?.says, shownBy: [{ to: "finding", finding: findingKey(question) }] },
          { is: bore?.is, says: bore?.says, shownBy: [{ to: "material", material: material?.sha256 }] },
        ],
      };
      assert.deepEqual(made.document?.determinations[0]?.rules?.[0]?.open, stated);
      assert.deepEqual(made.evidence.facts.determinations?.[0]?.rules?.[0]?.open, stated);
      const plain = await judged(w, await saying(null));
      const now = await judged(w, made);
      assert.deepEqual(now.faults, plain.faults);
      assert.ok(!now.notices.some(({ notice }) => notice === "open_words_out"));
      // The record gives the rule without it, and the case prepared is held to the rest.
      assert.deepEqual((await judged(w, kept(made))).faults, (await judged(w, kept(await saying(null)))).faults);

      const wrong = await judged(w, await saying({ words: ["shall resign"] }));
      assert.ok(wrong.faults.some(({ check }) => check === "rule_words_differ"));
      const bare = await judged(w, await saying({ says: [{ ...did, cites: [{ unseen: true }] }] }));
      assert.ok(bare.faults.some(({ check }) => check === "determination_unsupported"));
    },

  // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
  "owners are told of what they said on a rule that the case doesn't state, or whose words it doesn't give": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { question, open, saying, slots } = await begun(w);
    const { norm, title, citedAs, portion, inForce, binding } = determinedOn(question).rules?.[0] as CaseRule;
    const unread = {
      ...{ norm, title, citedAs, portion, inForce, binding },
      ...{ words: null, heldIn: [], none: "words_unread", rows: [] },
    } as CaseRule;
    slots.determined = { ...NOTHING_DETERMINED, determinations: [determinedOn(question, unread)] };
    const made = await saying({}, [{ key: "rule-1", rule: OTHER, open }]);
    assert.equal(made.document?.determinations[0]?.rules?.[0]?.open, undefined);
    const { notices } = await judged(w, made);
    assert.deepEqual(
      notices.filter(({ notice }) => notice === "open_words_out"),
      [
        { notice: "open_words_out", ...CHOSEN },
        { notice: "open_words_out", ...OTHER },
      ],
    );
  },
});
