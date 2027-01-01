// What an unclear outcome says of a document that was brought and doesn't tell surely.
import assert from "node:assert/strict";
import { test } from "node:test";
import { stateRule } from "../contract.ts";
import { ACT, given, listing, price, rule } from "./rules-support.ts";

// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
test("a document that was brought and doesn't tell surely is named as brought, and not as what is needed", () => {
  const stated = stateRule(rule, given("undetermined", [price("the parties agree")]), ACT, listing());
  const says = stated?.says ?? assert.fail("an outcome is stated");
  assert.ok(says.includes("Brought, without telling it surely: the signed contract."), says);
  assert.ok(!/Needed to tell: [^.]*the signed contract/.test(says), says);
});
