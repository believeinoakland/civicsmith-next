// What a copy shows of what the owners say of a rule's open words, which stands within the evidence.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "./both.ts";
import { world } from "./support.ts";

const MARK = C.COVER_MARK;
const [SHOWN, OTHER] = [
  { determination: "DETR-1", norm: "LAW-1", portion: null },
  { determination: "DETR-2", norm: "LAW-1", portion: null },
] as const;
const [FIRST, SECOND] = ["The clerk answered from 555-555-0199.", "Callers rang 555-555-0188."] as const;
const paper = { to: "material", document: "INFO-1", capture: null } as const;
const open = {
  words: ["promptly"],
  says: [
    { is: "did", says: FIRST, cites: [paper] },
    { is: "bore", says: SECOND, cites: [paper] },
  ],
  unsettledOn: null,
} as const;

export const Cases = casesObject({
  // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a number in what is said of a rule's open words is covered outside, and told of once a rule and where it is shown":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      const stated = { ...open, says: open.says.map(({ is, says }) => ({ is, says, shownBy: [] })) };
      const { determination, ...rule } = SHOWN;
      w.composing.evidence = { determinations: [{ determination, rules: [{ ...rule, open: stated }, rule] }] };
      await w.write(draft, {
        rules: [
          { ...SHOWN, open },
          { ...OTHER, open },
        ],
      });
      const { copy: outside } = await w.done("stranger", C.openReviewCopy, await w.link(draft));
      const { copy: inside } = await w.copy(draft);
      const saidIn = ({ evidence }: C.ReviewCopy) =>
        evidence?.facts.determinations?.[0]?.rules?.map((one) => one.open?.says.map(({ says }) => says));
      assert.deepEqual(saidIn(outside), [[`The clerk answered from ${MARK}.`, `Callers rang ${MARK}.`], undefined]);
      assert.deepEqual(saidIn(inside), [[FIRST, SECOND], undefined]);
      const covered = (entry: number) => ({ part: "rules", place: { entry, field: "open" }, why: "contact" });
      assert.deepEqual([outside.covered, inside.covered], [[covered(0)], [covered(0), covered(1)]]);
      assert.deepEqual([outside.unshown, inside.unshown], [[], []]);
    },

  // canon:fef1ad — The outside reviewer
  // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
  "a statement on open words that cites what may not be shown now is covered whole outside, and what shows it untold":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      const { determination, ...rule } = SHOWN;
      const shownBy = [{ to: "finding", finding: "f0" }];
      const words = ["promptly", "at 555-555-0199"];
      const says = [
        { is: "did", says: "The clerk answered.", cites: [paper] },
        { is: "bore", says: "The one who told us waited.", cites: [paper, { ...paper, document: "INFO-2" }] },
      ];
      const stated = { words, says: says.map(({ is, says }) => ({ is, says, shownBy })), unsettledOn: null };
      w.composing.evidence = { determinations: [{ determination, rules: [{ ...rule, open: stated }] }] };
      await w.write(draft, { rules: [{ ...SHOWN, open: { ...open, words, says } }] });
      w.composing.barred = new Set(["INFO-2"]);
      const { copy: outside } = await w.done("stranger", C.openReviewCopy, await w.link(draft));
      assert.deepEqual(outside.evidence?.facts.determinations?.[0]?.rules?.[0]?.open, {
        words: ["promptly", `at ${MARK}`],
        says: [
          { is: "did", says: "The clerk answered.", shownBy },
          { is: "bore", says: MARK, shownBy: [] },
        ],
        unsettledOn: null,
      });
      const place = { entry: 0, field: "open" };
      const covered = ["contact", "not_shown"].map((why) => ({ part: "rules", place, why }));
      assert.deepEqual([outside.covered, (await w.copy(draft)).copy.covered], [covered, covered]);
      assert.deepEqual((await w.copy(draft)).copy.evidence?.facts.determinations?.[0]?.rules?.[0]?.open, stated);
    },

  // canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
  "where what was determined is not drawn, a copy says that what is said of a rule's words isn't there": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start();
    w.composing.evidence = { determinations: null };
    await w.write(draft, { rules: [SHOWN] });
    assert.deepEqual((await w.copy(draft)).copy.unshown, []);
    await w.write(draft, { rules: [{ ...SHOWN, open }] });
    assert.deepEqual((await w.copy(draft)).copy.unshown, ["rules"]);
  },
});
