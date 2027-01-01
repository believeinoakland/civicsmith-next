// A stranger makes Civicsmith's sentences again with the office as the case's details give it, and reads a case that was
// signed with the office's name alone as it was signed.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ACT, ruled, stated } from "./rules-support.ts";
import { checkOf, codes, of } from "./support.ts";

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:pmnrez — An older case document is read in the form it was signed in
test("a statement agrees by the office's name with its published number, and by the name alone, and by no other number", async () => {
  const came = async (office: string) => {
    const check = await checkOf(ruled([stated({}, { ...ACT, office })]));
    const [rule] = check.rules;
    return [rule !== undefined && "reads" in rule ? rule.agrees : null, codes(of(check, "lease").differs)];
  };
  assert.deepEqual(await came(`${ACT.office} (number town-clerk)`), [true, []]);
  assert.deepEqual(await came(ACT.office), [true, []]);
  assert.deepEqual(await came(`${ACT.office} (number harbour-master)`), [false, ["stated_fails"]]);
});
