// What a draft's owners say of words that a rule leaves open.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { world } from "./support.ts";

const RULE = { determination: "DETR-1", norm: "LAW-1", portion: null } as const;
const paper = (document: string) => ({ to: "material", document, capture: null }) as const;
const did = (says: string, cites: readonly (ReturnType<typeof paper> | { keep: { in: number; cite: number } })[]) =>
  ({ is: "did", says, cites }) as const;
const OPEN = {
  words: ["promptly"],
  says: [did("The office answered after 40 days.", [paper("INFO-1"), paper("INFO-SECRET")])],
  unsettledOn: null,
};

export const Cases = casesObject({
  // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
  // canon:343836 — A write over a stale base is never silently applied
  "what is said of a rule's open words stays with the rule until it is changed or taken away": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const rules = async () => (await w.shown(draft)).parts.rules;
    await w.write(draft, {
      rules: [
        { ...RULE, open: OPEN },
        { ...RULE, portion: "(b)" },
      ],
    });
    const first = await rules();
    const [one, other] = first.words ?? [];
    assert.deepEqual([one?.rule, one?.open, other?.open], [RULE, OPEN, undefined]);
    const [key, second] = [{ key: String(one?.key) }, { key: String(other?.key) }];
    // Given back by its key, or chosen again, it keeps what was said.
    await w.write(draft, { rules: [key, second] });
    await w.write(draft, { rules: [RULE, second] });
    assert.deepEqual(await rules(), first);
    await w.write(draft, { rules: [{ ...key, open: { ...OPEN, unsettledOn: "2020-01-31" } }, second] });
    assert.deepEqual((await rules()).words?.[0]?.open, { ...OPEN, unsettledOn: "2020-01-31" });
    assert.notEqual((await rules()).stamp, first.stamp);
    await w.write(draft, { rules: [{ ...key, open: null }, second] });
    assert.deepEqual((await rules()).words, [{ key: one?.key, rule: RULE }, other]);
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a cite of it that the reader may not see is told as unseen and kept by its place, and so is all of a hidden rule's":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      const hidden = { ...RULE, determination: "DETR-SECRET" };
      const seen = { ...OPEN, says: [did("The office waited.", [paper("INFO-1")])] };
      await w.write(draft, {
        rules: [
          { ...RULE, open: OPEN },
          { ...hidden, open: seen },
        ],
      });
      const whole = (await w.shown(draft)).parts.rules.words ?? [];
      w.copies.hidden.add("SECRET");
      const [one, other] = (await w.shown(draft)).parts.rules.words ?? [];
      assert.deepEqual(one?.open?.says[0]?.cites, [paper("INFO-1"), { unseen: true }]);
      assert.deepEqual(other, { key: whole[1]?.key, rule: { unseen: true } });
      const [key, kept] = [{ key: String(one?.key) }, { key: String(other?.key) }];
      const keep = (cite: number) => ({ keep: { in: 0, cite } });
      const saying = (cites: Parameters<typeof did>[1]) => ({
        ...key,
        open: { ...OPEN, says: [did("Again.", cites)] },
      });
      for (const [rules, code] of [
        [[{ ...kept, open: seen }], "cite_unknown"],
        [[{ ...kept, open: null }], "cite_unknown"],
        [[saying([paper("INFO-SECRET")])], "cite_unknown"],
        [[saying([keep(0)])], "keep_unknown"],
        [[saying([keep(2)])], "keep_unknown"],
      ] as const)
        assert.equal(await w.refusedWrite(draft, { rules }), code);
      await w.write(draft, { rules: [saying([keep(1), paper("INFO-2")]), kept] });
      w.copies.hidden.clear();
      const now = (await w.shown(draft)).parts.rules.words ?? [];
      assert.deepEqual(now[0]?.open?.says, [did("Again.", [paper("INFO-SECRET"), paper("INFO-2")])]);
      assert.deepEqual(now[1], whole[1]);
    },

  // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "what can't be held of it is refused with where and why": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const [said] = OPEN.says;
    const at = { part: "rules", place: 0 };
    for (const [over, told] of [
      [{ words: [] }, { code: "text_malformed", ...at, field: "open_words", reason: "blank" }],
      [
        { words: ["promptly\nor soon"] },
        { code: "text_malformed", ...at, field: "open_words", reason: "several_lines" },
      ],
      [{ words: ["promptly", "promptly"] }, { code: "too_many", part: "rules", field: "open_words", place: 1 }],
      [{ says: [said, said] }, { code: "too_many", part: "rules", field: "open_says", place: 1 }],
      [{ says: [did("It waited.", [])] }, { code: "text_malformed", ...at, field: "open_shown", reason: "blank" }],
      [{ unsettledOn: "2999-01-01" }, { code: "text_malformed", ...at, field: "unsettled_on", reason: "to_come" }],
    ] as const)
      assert.deepEqual(await w.toldOf(draft, { rules: [{ ...RULE, open: { ...OPEN, ...over } }] }), told);
    for (const over of [
      { unsettledOn: "2026-02-30" },
      { says: [{ ...said, is: "wanted" }] },
      { says: [did("It waited.", [{ to: "level", level: "documents" } as never])] },
      { spirit: "It is for the people." },
    ])
      assert.equal(
        await w.refusedWrite(draft, { rules: [{ ...RULE, open: { ...OPEN, ...over } as never }] }),
        "arguments_malformed",
      );
    assert.equal((await w.shown(draft)).parts.rules.words, null);
  },
});
