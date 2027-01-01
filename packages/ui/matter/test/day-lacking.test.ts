// A writing of the record's keeper that covers fewer days than are asked for: which it lacks, and what to ask the office for.
import assert from "node:assert/strict";
import test from "node:test";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { drawn, whole } from "./drawn.ts";
import { determination, norm, OWN, question, read, yes } from "./given.ts";

const shown = (lacks: object | undefined, reads: "not_known" | "no" = "not_known") => {
  const gave = [{ by: "L-1", why: "other_day", sentences: [], ...(lacks !== undefined && { lacks }) }];
  const asked = question(reads, { reads: read(reads, { why: reads === "no" ? [] : ["other_day"], gave }) });
  return drawn(matter, {
    subject: "DETR-1",
    readings: {
      ...{ own: yes(OWN), court: yes({ tell: false, told: [] }) },
      judged: whole(
        { determination: determination({ norms: [norm("undetermined", { answers: [asked] })] }) },
        namedByJudged([]),
      ),
    },
  });
};

// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
test("the one day lacking is named, and what to ask for only where it is the last", () => {
  const day = { from: "2026-09-01", to: "2026-09-01" };
  const last = shown({ ...day, last: true });
  assert.ok(last.says("screen.matter.doesnt-cover") && last.says("screen.matter.ask-with-day"));
  assert.ok(last.text.includes("2026-09-01"));
  const first = shown({ from: "2026-01-10", to: "2026-01-31", last: false });
  assert.ok(first.says("screen.matter.doesnt-cover-from") && first.says("screen.matter.doesnt-cover-to"));
  assert.ok(!first.says("screen.matter.ask-with-day"));
  // Where another paper answers the question nothing more is wanted of the office.
  const answered = shown({ ...day, last: true }, "no");
  assert.ok(answered.says("screen.matter.doesnt-cover") && !answered.says("screen.matter.ask-with-day"));
  const untold = shown(undefined);
  assert.ok(untold.says("screen.matter.gave-nothing") && !untold.says("screen.matter.doesnt-cover"));
});
