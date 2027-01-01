// What a copy of a draft leaves out of what is said of a rule's open words: cut by what shows it, as any row is.
import assert from "node:assert/strict";
import { test } from "node:test";
import { determinationCut } from "../src/cut-rules.ts";
import { namesAny } from "../src/stated.ts";

const [MINUTES, LAW] = ["a".repeat(64), "b".repeat(64)] as const;
const HIDDEN = "510-555-0142";
const isUnlooked = (one: string) => one === MINUTES;
const cutting = {
  isUnlooked,
  names: (value: unknown) => namesAny(value, isUnlooked),
  shows: (by: object) => "material" in by && by.material === MINUTES,
  none: () => "[left out]",
  cut: (text: string) => text.replaceAll(HIDDEN, "[number]"),
};
const by = (material: string) => [{ to: "material", material }];
const did = `The office gave ${HIDDEN}`;
const RULE = {
  ...{ norm: "LAW-1", title: "Notices", citedAs: "s 1", portion: null, inForce: {}, binding: {}, rows: [] },
  words: "Answer promptly.",
  none: "no_list",
  open: {
    words: ["promptly"],
    says: [
      { is: "did", says: did, shownBy: by(MINUTES) },
      { is: "bore", says: `Callers paid ${HIDDEN}`, shownBy: by(LAW) },
    ],
    unsettledOn: "2026-02-01",
  },
};
const made = (heldIn: string, act = "An answer") => {
  const rule = { ...RULE, heldIn: [{ document: heldIn, extent: {} }] };
  const given = { act: { what: act }, rests: [], norms: [], rules: [rule], cause: "not_established", effect: null };
  return determinationCut(cutting as never, given as never, act !== "An answer").rules?.[0]?.open;
};

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
test("a number in what is said of open words is cut where a paper nobody looked through shows it, and nowhere else", () => {
  assert.deepEqual(made(LAW), {
    ...RULE.open,
    says: [{ ...RULE.open.says[0], says: "The office gave [number]" }, RULE.open.says[1]],
  });
  // The words are the rule's, and go where the rule's own go; and one that tells the act as it is called goes with it.
  assert.deepEqual(made(MINUTES)?.words, ["[left out]"]);
  assert.deepEqual(
    made(LAW, did)?.says.map(({ says }) => says),
    ["[left out]", `Callers paid ${HIDDEN}`],
  );
});
