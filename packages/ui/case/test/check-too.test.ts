// What a save answers of the check is taken for the very question that Case asks, so that the case is composed once; and
// where a save tells nothing of it, Case asks as before.
import assert from "node:assert/strict";
import test from "node:test";
import type { AccountFraming } from "@civicsmith/slice-case-drafts";
import { theCase } from "../src/case.ts";
import { at, beside, checked, DRAFT, PROJECT, sentence, standing } from "./a-draft.ts";
import { AT, MEMBER, yes } from "./drawn.ts";

type Act = {
  readonly is: "act";
  readonly op: string;
  readonly options: {
    readonly answers?: (answer: object) => { readonly ask: object; readonly answer: unknown } | null;
  };
};
/** Every act of a view, with its options. */
function actsOf(view: object): readonly Act[] {
  const found: Act[] = [];
  JSON.stringify(view, (_, one) => {
    if (one?.is === "act") found.push(one as Act);
    return one;
  });
  return found;
}
const request = (ask: object): unknown => (ask as { readonly request: unknown }).request;

const PROPOSED = {
  ...{ id: `proposal-${"a".repeat(32)}`, request: null, by: "dev", machine: false, at: AT },
  proposal: {
    draft: DRAFT,
    is: "account",
    framing: "in_time" satisfies AccountFraming,
    sentences: [sentence("It was so.")],
  },
};

// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
test("whatever writes a part on Case hands on the check that it answered as what the page asks of the draft", () => {
  const { view } = at(
    { standing: standing("owner"), check: beside(checked()), suggested: yes([PROPOSED]) },
    { editing: PROPOSED.id },
  );
  const writing = actsOf(view).filter(({ op }) => op === "write_case_draft" || op === "take_up_drafting");
  assert.equal(writing.filter(({ op }) => op === "take_up_drafting").length, 2);
  assert.ok(writing.length > 2);
  const address = { subject: PROJECT, within: DRAFT, secret: null };
  const { check } = theCase.asks(address, { ...theCase.memory }, MEMBER as never, null, () => 0);
  assert.ok(check !== undefined);
  const answer = checked({ over: "x" });
  for (const { options } of writing) {
    const given = options.answers?.({ written: { draft: DRAFT, stamps: [], drawn: true, checked: answer } });
    assert.ok(given !== null && given !== undefined);
    assert.deepEqual([request(given.ask), given.answer], [request(check), answer]);
    assert.equal(options.answers?.({ written: { draft: DRAFT, stamps: [], drawn: true } }), null);
  }
});
