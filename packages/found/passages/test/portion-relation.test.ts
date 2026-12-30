import assert from "node:assert/strict";
import { test } from "node:test";
import { type PortionPath, type PortionRelation, parsePortionPath, portionRelation } from "../contract.ts";

const path = (text: string): PortionPath => {
  const read = parsePortionPath(text);
  assert.ok(read.ok, text);
  return read.path;
};
/** What the first is to the second, by what the second is to the first. */
const BACK = {
  same: "same",
  within: "around",
  around: "within",
  apart: "apart",
  unsettled: "unsettled",
} as const satisfies Readonly<Record<PortionRelation, PortionRelation>>;

/** By what the second is to the first, pairs of paths of a law. */
const LAW: Readonly<Partial<Record<PortionRelation, readonly (readonly [string, string])[]>>> = {
  same: [
    ["5(a)", "5(a)"],
    ["§ 5(a)", "5 (a)"],
    ["Section 5", "Sections 5"],
    ["2.20.030.A.1", "2.20.030(A)(1)"],
    ["832.7, subd. (b)", "832.7(b)"],
    ["Art. IV", "article IV"],
  ],
  within: [
    ["5", "5(a)"],
    ["5.", "5(a)"],
    ["5(a)", "5(a)(1)"],
    ["832.7", "832.7(b)(1)(A)(i)"],
    ["section 832.7, subdivision (b)", "832.7(b)(1)"],
    ["2.20.030(A)", "2.20.030 A.1"],
    ["A", "A.1.a"],
    ["Article IV", "Article IV, Section 3"],
    ["5", "5, first sentence"],
    ["¶ 12", "para. 12(a)"],
  ],
  apart: [
    ["5", "6"],
    ["5(a)", "5(b)(1)"],
    ["5(a)", "5(aa)"],
    ["5(h)", "5(i)"],
    ["5", "5.1"],
    ["5", "5A"],
    ["832", "832.7"],
    ["832.7", "832.70"],
    ["832.7, subd. (b)", "832.7(c)"],
    ["2.20.030", "2.20.040"],
    ["2.20.030 A.1", "2.20.030.B"],
    ["A.1", "B"],
    ["II.A", "II.B.2"],
    ["II", "III"],
    ["(a)", "(b)(1)"],
    ["Rule 5", "Rule 6"],
    ["Article IV, § 3", "Article V"],
    ["12-3", "12-4"],
    ["12-30", "12-40"],
    ["5-7", "9"],
    ["5, first sentence", "6"],
    ["5(a)(1.5)", "5(a)(1)"],
    ["1170.9(a)", "1170(a)"],
    ["Chapter 3", "Chapter 3.5"],
  ],
  unsettled: [
    ["5(a)", "5(1)"],
    ["5(a)", "5(A)"],
    ["5(b)", "5(ii)"],
    ["5a", "5"],
    ["5A", "5a"],
    ["5 A", "5A"],
    ["S.1", "1"],
    ["5 A", "5"],
    ["5.A", "5A.1"],
    ["2.20.030", "2.20.030A"],
    ["2.20.030.A", "2.20.030A.1"],
    ["2.20.030", "2.20.30"],
    ["832.5-832.8", "832.7"],
    ["5-7", "6-8"],
    ["Item 5", "Item 5.1"],
    ["Exhibit 1", "Exhibit 1A"],
    ["2.20", "2.20.040"],
    ["2", "2.20.040"],
    ["Chapter 2.20", "2.20.040"],
    ["12", "12-3"],
    ["5-7", "6"],
    ["(a)", "12(a)"],
    ["(a)", "(i)"],
    ["II", "B"],
    ["V", "B"],
    ["A", "(a)"],
    ["Part 3", "12"],
    ["Part 3", "Chapter 2, Part 3"],
    ["Article IV, § 3", "3"],
    ["Section 5, Article IV", "5"],
    ["§ 5, § 6", "6"],
    ["5, first sentence", "5(a)"],
    ["5, 6 and 7", "6"],
    ["§§ 5–7", "6"],
    ["5(a)-(c)", "5(b)"],
    ["5(a) and (b)", "5(b)"],
    ["5(a), (b)", "5(b)"],
    ["5(a)(b)", "5(a)"],
    ["5, except (b)", "5(b)"],
    ["6254 et seq.", "6254(a)"],
    ["Schedule A, row 3", "Schedule A"],
    ["Purpose", "5"],
  ],
};

// canon:xhmky6 — Portion, of an instrument
test("what one path is to another is told by how laws number, both ways, and what that doesn't settle is unsettled", () => {
  const isSaid = (one: string, other: string, isLaw: boolean, said: PortionRelation): void => {
    const [a, b] = [path(one), path(other)];
    const told = [portionRelation(a, b, isLaw), portionRelation(b, a, isLaw)];
    assert.deepEqual(told, [said, BACK[said]], `${one} | ${other}`);
  };
  for (const said of ["same", "within", "apart", "unsettled"] as const)
    for (const [one, other] of LAW[said] ?? []) isSaid(one, other, true, said);
  // Of anything else than a law, a clause so numbered may lie in the shorter one.
  for (const [one, other] of [
    ["5", "5.1"],
    ["5", "5A"],
    ["4.4", "4.4.2"],
    ["Task 5", "Task 5.1"],
  ] as const)
    isSaid(one, other, false, "unsettled");
  isSaid("4.4", "4.5", false, "apart");
  isSaid("3.1(a)", "3.1(a)(ii)", false, "within");
});
