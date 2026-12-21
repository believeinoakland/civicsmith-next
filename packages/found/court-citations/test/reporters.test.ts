import assert from "node:assert/strict";
import { test } from "node:test";
import { reporterFor } from "../contract.ts";
import { isDeepFrozen, spellings } from "./support.ts";

const fold = (s: string): string => s.replace(/[\s.]+/gu, "");
const asWritten = spellings();
const byFold = spellings(fold);

test("every spelling the package gives, as written, stands for each reporter and edition it names, in its order", () => {
  for (const [s, want] of asWritten) assert.deepEqual(reporterFor(s), want, s);
  assert.ok(asWritten.size > 2369, "every variant and every edition");
});

test("a spelling that stands for several reporters or editions is never narrowed to one", () => {
  const several = [...asWritten].filter(([, l]) => new Set(l.map((x) => `${x.reporter}\u0000${x.edition}`)).size > 1);
  assert.ok(several.length >= 40, "the pinned data has spellings standing for several editions");
  for (const [s, l] of several) assert.equal(reporterFor(s)?.length, l.length, s);
  assert.deepEqual(
    reporterFor("Marsh.")?.map((x) => x.reporter),
    ["A.K. Marsh.", "J.J. Marsh."],
  );
});

test("a spelling not held as written is read after folding away white space and periods", () => {
  for (const [s] of asWritten) {
    const variant = ` ${fold(s).split("").join(" .")} `;
    if (asWritten.has(variant)) continue;
    assert.deepEqual(reporterFor(variant), byFold.get(fold(s)), s);
  }
  assert.deepEqual(reporterFor("A 2d"), [{ reporter: "A.", edition: "A.2d" }]);
  assert.deepEqual(reporterFor("F 3d"), [{ reporter: "F.", edition: "F.3d" }]);
});

test("a spelling held as written is answered as written, not with the spellings it folds together with", () => {
  const differ = [...asWritten].filter(([s, l]) => (byFold.get(fold(s))?.length ?? 0) > l.length);
  assert.ok(differ.length > 0, "the pinned data has spellings that fold together");
  for (const [s, l] of differ) assert.deepEqual(reporterFor(s), l, s);
});

test("a spelling that stands for no reporter is null, and letter case is not folded", () => {
  for (const s of ["No Such Rptr.", "", " . ", "\u0000", "x".repeat(100000), "a.2d", "u.s."]) {
    assert.equal(reporterFor(s), null, JSON.stringify(s.slice(0, 20)));
  }
});

test("a spelling's answer names only a reporter and an edition, and is frozen", () => {
  const got = reporterFor("F.3d");
  assert.deepEqual(got, [{ reporter: "F.", edition: "F.3d" }]);
  assert.ok(got?.every((x) => Object.keys(x).join() === "reporter,edition"));
  assert.ok(isDeepFrozen(got));
});

test("a value that is not a string, from untyped code, gives null and never throws", () => {
  for (const x of [null, undefined, 12, {}, [], Symbol.iterator])
    assert.equal(reporterFor(x as unknown as string), null);
});
