import assert from "node:assert/strict";
import { test } from "node:test";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { readWeek, type SealWeek, weekOf, weekSpan } from "../contract.ts";
import { value } from "./support.ts";

const of = (at: string): string => weekOf(at as Instant);

test("a week runs from Monday 00:00 to the next in UTC, in either precision of an instant", () => {
  assert.equal(of("2026-12-20T23:59:59.999Z"), "2026-W51");
  assert.equal(of("2026-12-21T00:00:00Z"), "2026-W52");
  assert.equal(of("2026-12-21T00:00:00.000Z"), "2026-W52");
  assert.equal(of("2026-12-27T23:59:59Z"), "2026-W52");
  assert.deepEqual(weekSpan(value(readWeek("2026-W52"))), {
    from: "2026-12-21T00:00:00Z",
    until: "2026-12-28T00:00:00Z",
  });
});

test("at a year's turn a week belongs to the year its Thursday is in", () => {
  for (const [at, week] of [
    ["2027-01-01T12:00:00Z", "2026-W53"],
    ["2027-01-04T00:00:00Z", "2027-W01"],
    ["2024-12-30T00:00:00Z", "2025-W01"],
    ["2021-01-03T23:59:59Z", "2020-W53"],
    ["1969-12-29T00:00:00Z", "1970-W01"],
    ["1969-12-28T23:59:59Z", "1969-W52"],
    ["0050-01-03T00:00:00Z", "0050-W01"],
  ] as const) {
    assert.equal(of(at), week, at);
  }
});

test("each week begins as the one before ends, and is read back by its name", () => {
  // A cycle of 400 years, after which the calendar repeats.
  let from = Date.parse("2000-01-03T00:00:00Z");
  const names = new Set<string>();
  while (from < Date.parse("2400-01-03T00:00:00Z")) {
    const week = weekOf(instantAt(from, "second"));
    assert.equal(value(readWeek(week)), week);
    assert.equal(weekSpan(week).from, instantAt(from, "second"));
    names.add(week);
    from = Date.parse(weekSpan(week).until);
  }
  assert.equal(names.size, 20_871);
});

test("a text that names no week that exists is refused, and nothing throws", () => {
  for (const text of [
    "",
    "2026-W00",
    "2025-W53",
    "2026-W54",
    "2026-W99",
    "2026-W1",
    "2026W51",
    "2026-w51",
    "2026-W51-1",
    " 2026-W51",
    "2026-W51\n",
    "12026-W51",
    // Begins in the year 9999 and ends in the next, which no instant is written in.
    "9999-W52",
    null,
    7,
  ]) {
    assert.deepEqual(readWeek(text as string), { ok: false, code: "week_malformed" }, String(text));
  }
  assert.equal(value(readWeek("0000-W01")), "0000-W01");
  assert.equal(value(readWeek("9999-W51")), "9999-W51");
});

test("an instant whose week is not wholly within the years an instant is written in is a defect", () => {
  assert.throws(() => of("0000-01-01T00:00:00Z"), RangeError);
  assert.throws(() => of("9999-12-31T00:00:00Z"), RangeError);
  assert.throws(() => weekSpan("soon" as SealWeek), TypeError);
});
