// What is given anew for each edition: confirming words from before the last one, and saying the same again as it did.
import assert from "node:assert/strict";
import test from "node:test";
import { partAgain } from "../src/case-confirming.ts";
import { at, beside, checked, copy, draft, fault, part, sentence, standing } from "./a-draft.ts";
import { AT, yes } from "./drawn.ts";

type Parts = Parameters<typeof partAgain>[0];
type Cite = NonNullable<Parts["acknowledgment"]["words"]>[number]["cites"][number];
type Question = Extract<Cite, { readonly to: "finding" }>["question"];
/** An id as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;
const NEXT = { stands: { as: "next_edition", case: "CASE-1", edition: 2 } };
const LEFT = { sentences: [sentence("Whether the rents are fair.", [], "own_reason")], exclusions: [] };
const BIAS = [sentence("It bears on no finding here.")];
const lastWith = (parts: object) => beside(draft({}, NEXT), [{ given: {}, each: [yes(draft(parts))] }]);

// canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
// canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
test("words from before the last edition are confirmed, by whoever may write them, until they are", () => {
  const written = yes(draft({ left_out: part(LEFT), acknowledgment: part(BIAS) }, NEXT));
  const faults = [
    fault("statement_unconfirmed", { part: "left_out" }),
    fault("statement_unconfirmed", { part: "acknowledgment" }),
  ];
  const count = (keys: readonly string[], key: string): number => keys.filter((one) => one === key).length;
  const owner = at({ standing: standing("owner"), draft: written, check: beside(checked({ faults })) });
  assert.equal(count(owner.keys, "screen.case.confirm"), 2);
  assert.equal(count(owner.keys, "screen.case.unconfirmed"), 2);
  const confirmed = at({ standing: standing("owner"), draft: written, check: beside(checked()) });
  assert.ok(!confirmed.says("screen.case.confirm") && !confirmed.says("screen.case.unconfirmed"));

  // Any other member goes by the draft's copy, and the account of the bias isn't theirs to give.
  const missing = { judged: "whole", missing: faults, more: false };
  const drawnAt = (at_: string) => copy({ copy: { missing, drawn: { drawn: true, at: at_, moved: [] } } });
  const member = at({ draft: written, copy: drawnAt(AT) });
  assert.equal(count(member.keys, "screen.case.confirm"), 1);
  assert.equal(count(member.keys, "screen.case.unconfirmed"), 2);
  // A copy drawn before the words were written tells nothing of them.
  assert.ok(!at({ draft: written, copy: drawnAt("2026-10-01T00:00:00.000Z") }).says("screen.case.unconfirmed"));
});

// canon:1m777p — The acknowledgment is authored by the publisher, never prefilled
test("where nothing is written yet the last edition's words stand beside the field, to be said again by an act", () => {
  const last = lastWith({ left_out: part(LEFT), acknowledgment: part(BIAS) });
  const count = (readings: object) =>
    at({ last, check: beside(checked()), ...readings }).keys.filter((key) => key === "screen.case.again").length;
  const empty = yes(draft({}, NEXT));
  assert.equal(count({ standing: standing("owner"), draft: empty }), 2);
  assert.equal(count({ standing: standing("joined"), draft: empty }), 1);
  assert.equal(count({ standing: standing("owner"), draft: yes(draft({ left_out: part(LEFT) }, NEXT)) }), 1);
  assert.equal(count({ standing: standing("owner"), draft: empty, last: lastWith({}) }), 0);
  assert.equal(count({ standing: standing("owner"), draft: empty, last: beside(draft({}, NEXT), []) }), 0);
});

// canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
test("said again, a sentence cites nothing that only the last draft has, or that the member may not see", () => {
  const finding = { to: "finding", question: id<Question>("INQ-1") } as const;
  const parts: Parts = {
    left_out: {
      ...{ removed: null, stamp: id("s1"), by: null, at: null, began: null },
      words: {
        sentences: [
          {
            ...{ text: "Not the rents.", as: "fact", framedBy: null },
            cites: [finding, { to: "exclusion", key: id("k1") }, { unseen: true }],
          },
        ],
        exclusions: [{ key: id("k1"), what: "The rents", why: "They are another matter." }],
      },
    },
    acknowledgment: { ...{ words: null, removed: null, stamp: id("s1") }, ...{ by: null, at: null, began: null } },
  };
  assert.deepEqual(partAgain(parts, "left_out"), {
    sentences: [{ text: "Not the rents.", as: "fact", framedBy: null, cites: [finding] }],
    exclusions: [{ key: null, what: "The rents", why: "They are another matter." }],
  });
  assert.equal(partAgain(parts, "acknowledgment"), null);
});
