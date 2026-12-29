// The table by which the lines between two bodies tell whether the one is part of the other on a day.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { ValidityBound } from "@civicsmith/found-civil-time";
import type { PartLine } from "../contract.ts";
import { partOn } from "../src/part-on.ts";

/** A line named by what it says, its days plain days or, where given so, EDTF. */
const line = (name: string, from: ValidityBound, to: ValidityBound, shownOn: string | null = null): PartLine =>
  ({
    line: name,
    of: "ENT-2026-0001",
    valid: { valid: { from, to, precision: "edtf", zone: "America/Halifax" } },
    shownOn,
  }) as unknown as PartLine;
const list = (day: string) => line(`list ${day}`, null, null, day);
const decade = line("decade", "2010-01-01", "2020-12-31");
const until2015 = line("until 2015", null, "2015-12-31");
const from2018 = line("from 2018", "2018-01-01", null);
const roughly = line("2015 to 2020", "2015", "2020");
const paper = line("in a paper", "2015-01-01", null, "2022-06-01");
const putOff = line("put off", null, { event: "EVT-2026-0001", edge: "start", at: null }, "2018-06-01");
const inverted = line("inverted", "2018-01-01", "2015-12-31", "2016-06-01");
const turned = [line("until the turn", "2010-01-01", "2016-01-01"), line("from the turn", "2016-01-01", null)];

type Row = readonly [readonly PartLine[], day: string, part: "yes" | "no" | "not_known", by?: readonly string[]];
const TABLE: readonly Row[] = [
  // A line's own days.
  [[decade], "2015-06-01", "yes", ["decade"]],
  [[decade], "2010-01-01", "yes", ["decade"]],
  [[decade], "2020-12-31", "yes", ["decade"]],
  [[decade], "2021-01-01", "no"],
  [[decade, line("to 2015", null, "2015-06-30")], "2017-06-01", "yes", ["decade"]],
  // Shown on that day, or on both sides of it.
  [[list("2018-06-01"), list("2022-06-01")], "2020-06-01", "yes", ["list 2018-06-01", "list 2022-06-01"]],
  [[list("2018-06-01"), list("2022-06-01")], "2018-06-01", "yes", ["list 2018-06-01"]],
  [[list("2018-06-01")], "2020-06-01", "not_known"],
  [[list("2018-06-01")], "2017-06-01", "not_known"],
  [[paper], "2018-06-01", "yes", ["in a paper"]],
  [[paper], "2023-06-01", "not_known"],
  [[paper], "2014-06-01", "no"],
  // One ends or another begins between.
  [[until2015, from2018], "2016-06-01", "no"],
  [[until2015, from2018, list("2020-06-01")], "2019-06-01", "yes", ["from 2018", "list 2020-06-01"]],
  [[until2015, from2018, list("2020-06-01")], "2016-06-01", "not_known"],
  [[list("2008-06-01"), list("2016-06-01"), line("to 2010", null, "2010-06-30")], "2012-06-01", "not_known"],
  [[list("2008-06-01"), list("2016-06-01"), line("to 2010", null, "2010-06-30")], "2009-06-01", "yes"],
  [[list("2018-03-01"), line("from 2019", "2019-01-01", null), list("2021-06-01")], "2018-06-01", "not_known"],
  [[list("2018-03-01"), line("from 2019", "2019-01-01", null), list("2021-06-01")], "2020-06-01", "yes"],
  [[until2015, line("from 2016", "2016-01-01", null), list("2018-06-01")], "2017-06-01", "yes"],
  [[...turned, list("2018-06-01")], "2017-06-01", "not_known"],
  // A document whose day lies outside the line's own days shows nothing.
  [[line("told after", null, "2020-12-31", "2021-06-01")], "2021-03-01", "no"],
  [[line("told after", null, "2020-12-31", "2021-06-01"), list("2018-06-01")], "2021-01-01", "not_known"],
  [[line("founded ahead", "2020-01-01", null, "2019-06-01"), list("2022-06-01")], "2019-06-01", "not_known"],
  // Days known only as a year or roughly, or not at all.
  [[roughly], "2017-06-01", "yes", ["2015 to 2020"]],
  [[roughly], "2015-06-01", "not_known"],
  [[roughly], "2020-06-01", "not_known"],
  [[roughly], "2014-12-31", "no"],
  [[roughly], "2021-01-01", "no"],
  [[list("2014-06-01"), line("from 2015", "2015", null), list("2016-06-01")], "2015-06-01", "not_known"],
  [[line("about", "2015-06-01~", null, "2022-06-01")], "2018-06-01", "not_known"],
  [[line("about", "2015-06-01~", null)], "2014-06-01", "not_known"],
  [[putOff, list("2022-06-01")], "2020-06-01", "not_known"],
  [[putOff], "2018-06-01", "not_known"],
  // An instant names no zone, so the day before and the day after may be it.
  [[line("instant", { at: "2015-06-02T02:00:00Z" }, null)], "2015-06-01", "not_known"],
  [[line("instant", { at: "2015-06-02T02:00:00Z" }, null)], "2015-05-31", "no"],
  // One whose last day lies before its first.
  [[inverted], "2016-06-01", "not_known"],
  [[inverted], "2021-06-01", "not_known"],
  [[inverted, list("2014-06-01"), list("2020-06-01")], "2016-06-01", "not_known"],
];

// canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
for (const [lines, day, part, by] of TABLE)
  test(`on ${day}, by ${lines.map((one) => one.line).join(" and ")}: ${part}`, () => {
    const told = partOn(lines, day);
    assert.equal(told.part, part);
    if (by !== undefined)
      assert.deepEqual(
        told.by.map((one) => one.line),
        by,
      );
  });
