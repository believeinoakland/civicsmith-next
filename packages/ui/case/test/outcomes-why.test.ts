// Why an outcome is left out, on the page of a draft: the one cause, the document that it is about, and the way to the act.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { at, beside, checked, draft, standing } from "./a-draft.ts";
import { yes } from "./drawn.ts";

const NEXT = { stands: { as: "next_edition", case: "CASE-2026-0001", edition: 3 } };
const outcome = (more: object = {}) => ({
  ...{ carried: "A-1", determination: "DETR-7", holds: true, out: null, withheld: false },
  says: { act: "A-1", words: "The office canceled the contract itself.", gone: null, drafted: null },
  ...more,
});
const waiting = (one: object) => beside(draft({}, NEXT), [{ carried: [one], past: [] }]);
const text = ({ view }: ReturnType<typeof at>): string => JSON.stringify(view);
const [LEFT_OUT, IN_NO_CASE] = ["screen.case.outcome-left-out", "screen.case.outcome-no-case"];

// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
test("an owner reads the one cause, why its document can't go, and the ways to both", () => {
  const why = { why: "cannot_go", paper: "INFO-77", cannotGo: "no_copy" };
  const notices = [{ notice: "outcome_left_out", carried: "A-1", determination: "DETR-7", ...why }];
  const owner = at({
    ...{ standing: standing("owner"), draft: yes(draft({}, NEXT)), outcomes: waiting(outcome()) },
    check: beside(checked({ notices })),
  });
  for (const key of [LEFT_OUT, codeWord("case-checks", "cannot_go"), codeWord("case-checks", "no_copy")])
    assert.ok(owner.says(key), key);
  assert.ok(text(owner).includes("INFO-77") && text(owner).includes("/app/matter/DETR-7"));
  assert.ok(!owner.says(IN_NO_CASE));
});

// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
test("another member reads why no case could state it, where the record tells that, and nothing of the owners' check", () => {
  const out = { why: "day_not_in_line", paper: "INFO-77", cannotGo: null };
  const member = (one: object) => at({ draft: yes(draft({}, NEXT)), outcomes: waiting(one) });
  const told = member(outcome({ out }));
  assert.ok(told.says(IN_NO_CASE) && told.says(codeWord("case-checks", "day_not_in_line")));
  assert.ok(!told.says(LEFT_OUT));
  const goes = member(outcome());
  assert.ok(!goes.says(IN_NO_CASE) && text(goes).includes("/app/matter/DETR-7"));
});
