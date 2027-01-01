// What a case states of a paper that an office handed to the team: read back, told on the page, and taken only of what the
// record's keeper wrote and as two members said.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type CaseRule, readCaseDocument, writeCaseDocument } from "../contract.ts";
import { byRules, told } from "./rules-support.ts";
import { caseOf, withFacts } from "./support.ts";

type Laid = { of: { had: unknown } };
type Ruled = { answers: { readonly laid: Laid[]; readonly keeper: Laid[] }[] };
const handed = (agreed: boolean) => ({ handed: { from: "the Town Clerk", on: "2026-03-11", agreed } });
/** Has a paper of the question on the vote be had so: what the keeper wrote, or a passage. */
const having = (rule: unknown, where: "keeper" | "laid", agreed: boolean): void => {
  const one = (rule as Ruled).answers[1]?.[where][0] ?? assert.fail("nothing is laid there");
  one.of = { ...one.of, had: handed(agreed) };
};

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("the page says by whom and when a paper of the keeper's was handed over, and a case holds no such word that nobody agreed to", () => {
  const rule: CaseRule = structuredClone(told());
  having(rule, "keeper", true);
  const document = caseOf({ determinations: [byRules([rule])] });
  const page = writeCaseDocument(document);
  const read = readCaseDocument(page);
  if (!read.ok) assert.fail(`refused with ${read.code} at ${read.at}`);
  assert.deepEqual(read.value, document);
  assert.ok(page.includes("The team says that this paper was given to it by “the Town Clerk” on 2026-03-11."));
  for (const [where, agreed] of [
    ["keeper", false],
    ["laid", true],
  ] as const) {
    const text = withFacts(caseOf({ determinations: [byRules([told()])] }), (facts) => {
      const { determinations } = facts as unknown as { determinations: { rules: unknown[] }[] };
      having(determinations[0]?.rules[0], where, agreed);
    });
    const other = readCaseDocument(text);
    assert.ok(!other.ok, where);
    assert.equal(other.code, "case_malformed", where);
  }
});
