// The office of an act is told in public by its published numbers too, by which it is no other office of its name.
import assert from "node:assert/strict";
import { test } from "node:test";
import { againstOfficeStated, writeCaseDocument } from "../contract.ts";
import { byRules, told } from "./rules-support.ts";
import { caseOf, namedOf } from "./support.ts";

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
test("where the office has a published number, the page gives it beside the name, at the act and against the office", () => {
  const office = "City Clerk";
  const one = byRules([told()]);
  const pageOf = (numbers: readonly { readonly scheme: string; readonly value: string }[]) => {
    const named = { ...namedOf(office), office: { name: office, numbers } };
    const document = caseOf({ determinations: [{ ...one, act: { ...one.act, office, named } }] });
    const [against] = againstOfficeStated(document, "lease");
    const page = writeCaseDocument(document)
      .split("\n")
      .filter((line) => !line.startsWith("{"))
      .join("\n");
    return { page, office: against?.office };
  };
  const numbered = pageOf([{ scheme: "port-ellery/office/number", value: "12-7" }]);
  assert.equal(numbered.office, "City Clerk (number 12-7)");
  assert.ok(numbered.page.includes("City Clerk (number 12-7): "));
  const bare = pageOf([]);
  assert.ok(bare.office === office && bare.page.includes("City Clerk: ") && !bare.page.includes("City Clerk (number"));
});
