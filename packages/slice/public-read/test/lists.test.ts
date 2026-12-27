// What a page tells of a list of questions that a release corrected after the edition was signed.
import assert from "node:assert/strict";
import { test } from "node:test";
import { listsCorrected } from "../src/shown.ts";

type Given = Parameters<typeof listsCorrected>[0];
type Known = NonNullable<Parameters<typeof listsCorrected>[1]>;

// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
test("a corrected list is told once, by its newest version and each reason, and one still current or not known here isn't", () => {
  const by = (list: string) => ({ list: { list, version: 1, sha256: list } });
  const document = {
    determinations: [
      { norms: [] },
      { rules: [by("notice"), { none: "not_stated" }, by("contracts")] },
      { rules: [by("contracts"), by("altered")] },
    ],
  } as unknown as Given;
  const corrections = [
    { version: 2, why: "It counted the day of the act.", changed: [] },
    { version: 3, why: "It passed over an exception.", changed: [] },
  ];
  const known: Known = ({ list }) =>
    list === "contracts"
      ? { is: "corrected", by: 3, corrections }
      : { is: list === "altered" ? "not_known" : "current" };
  assert.deepEqual(listsCorrected(document, known), [
    { list: "contracts", version: 1, by: 3, why: corrections.map(({ why }) => why) },
  ]);
});
