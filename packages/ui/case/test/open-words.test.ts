// Writing what a case says of words that a rule leaves open, beside the rule in its draft; and what is shown of it.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { CaseRule } from "@civicsmith/slice-case-document";
import { keysIn } from "@civicsmith/ui-shell";
import { statementsBack, withOpen } from "../src/case-open.ts";
import type { Draft } from "../src/case-seen.ts";
import { ruleStated } from "../src/rules-stated.ts";
import { at, draft, part } from "./a-draft.ts";
import { yes } from "./drawn.ts";

const RULE = { determination: "DETR-1", norm: "LAW-1", portion: null };
const OPEN = {
  words: ["promptly"],
  says: [
    { is: "did", says: "The office answered late.", cites: [{ to: "finding", question: "INQ-1" }, { unseen: true }] },
    { is: "gained", says: "The builder waited less.", cites: [{ to: "finding", question: "INQ-1" }] },
  ],
  unsettledOn: "2026-08-30",
} as const;
type Statements = Parameters<typeof statementsBack>[0];
const with_ = (...words: readonly object[]) => draft({ rules: part(words) });
const page = (...words: readonly object[]) => at({ draft: yes(with_(...words)) });

// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
test("whoever writes the draft names a rule's open words, and then adds, changes or takes out a statement on them", () => {
  const bare = page({ key: "a", rule: RULE });
  assert.ok(bare.says("screen.case.open-none") && bare.says("screen.case.open-say"));
  assert.ok(!bare.says("screen.case.open-new"));
  const { says, keys } = page({ key: "a", rule: RULE, open: OPEN });
  for (const key of ["open-help", "open-new", "open-shown-by"]) assert.ok(says(`screen.case.${key}`), key);
  for (const is of ["did", "gained"] as const) assert.ok(says(codeWord("case-document", is) as string), is);
  assert.ok(says(codeWord("case-drafts", "unsettled_on") as string));
  assert.equal(keys.includes("screen.case.open-say"), false);
  // Of a rule out of the reader's sight there is nothing to say anything of.
  assert.ok(!page({ key: "a", rule: { unseen: true } }).says("screen.case.open-none"));
});

// canon:343836 — A write over a stale base is never silently applied
// canon:yw3b6b — A hidden project answers as an id that names nothing
test("what is said goes back with its rule alone, a hidden cite by its place, and every other rule as it was", () => {
  const says = statementsBack(OPEN.says as unknown as Statements);
  assert.deepEqual(says, [
    { ...OPEN.says[0], cites: [OPEN.says[0].cites[0], { keep: { in: 0, cite: 1 } }] },
    OPEN.says[1],
  ]);
  const other = { ...RULE, portion: "(b)" };
  const held = with_(
    { key: "a", rule: RULE, open: OPEN },
    { key: "b", rule: { unseen: true } },
    { key: "c", rule: other, open: OPEN },
  );
  assert.deepEqual(withOpen(held as unknown as Draft, RULE, null), [{ ...RULE, open: null }, { key: "b" }, other]);
});

// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
test("wherever what a case says of a rule is shown, what the team says of its open words stands with it", () => {
  const rule = { none: "no_list", words: "Answer promptly.", rows: [] };
  const shown = (over: object) => keysIn(ruleStated({ ...rule, ...over } as unknown as CaseRule)) as readonly string[];
  const says = OPEN.says.map(({ is, says }) => ({ is, says, shownBy: [] }));
  const keys = shown({ open: { ...OPEN, says } });
  for (const key of ["", "-whose", "-did", "-gained", "-no_reading", "-unsettled"])
    assert.ok(keys.includes(`screen.published.rule-open${key}`), key);
  assert.ok(!shown({}).some((key) => key.startsWith("screen.published.rule-open")));
});
