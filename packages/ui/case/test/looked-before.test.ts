// What whoever looked through a document before said of it stands beside the question that the next one is asked.
import assert from "node:assert/strict";
import test from "node:test";
import { at, beside, checked, standing } from "./a-draft.ts";
import { yes } from "./drawn.ts";

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
test("where an earlier member said that anybody can get a document is told, and stands in no field", () => {
  const want = { want: "home_details_check", document: "INFO-1" };
  const looking = {
    ...{ document: "INFO-1", from: want.want, marks: null, over: null, stood: null, page: null, on: [], missing: null },
  };
  const shown = {
    ...{ document: "INFO-1", shown: "x", found: [], marked: [], lists: null, unread: [], unheaded: [] },
    ...{ readsStreets: true, notLookedThrough: null, checked: null, copy: null, cannot: null },
  };
  for (const where of [{ address: "https://port.example.gov/minutes" }, { office: "The clerk" }]) {
    const home = yes({ ...shown, publicBy: { by: "member", member: "bo", where } });
    const { view, keys } = at(
      { standing: standing("owner"), check: beside(checked({ wants: [want] })), home },
      { looking },
    );
    const starts: unknown[] = [];
    JSON.stringify(view, (_, one) => {
      if (typeof one?.name === "string" && /-public-(?:at|office)$/.test(one.name)) starts.push(one.starts ?? null);
      return one;
    });
    assert.deepEqual(starts, [null, null]);
    assert.equal(keys.filter((key) => key === "screen.case.home-public-said").length, 1);
    assert.ok(JSON.stringify(view).includes(Object.values(where).join()));
  }
});
