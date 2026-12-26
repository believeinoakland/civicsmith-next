// The tables by which a milestone and a reminder stand, walked whole: every state of what is waited for, alone and beside
// each other, and every event that a reminder may meet from each of its states.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  dayLooks,
  itemStands,
  milestoneStands,
  REMINDER,
  type ReminderEvent,
  type ReminderState,
  reminderStands,
  WAITED,
} from "../src/milestone-table.ts";

// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
test("a milestone is met by nothing but a conclusion of the project's and an ended step, and dropped work is stuck", () => {
  const by = (stands: string) => [
    ...Object.keys(WAITED.question).filter((one) => itemStands({ question: one as never }) === stands),
    ...Object.keys(WAITED.step).filter((one) => itemStands({ step: one as never }) === stands),
  ];
  assert.deepEqual(by("done"), ["concluded", "ended"]);
  assert.deepEqual(by("not_yet"), ["open", "planned", "under_way"]);
  assert.deepEqual(by("stuck"), ["deferred", "dismissed", "left", "gone", "set_aside", "deleted"]);
});

test("how a milestone stands is decided by the first of stuck, withheld and not yet done", () => {
  const all = ["done", "not_yet", "stuck"] as const;
  const read: Record<string, string> = {};
  for (const off of [false, true])
    for (const withheld of [false, true])
      for (const shown of [[], ...all.map((one) => [one]), ...all.flatMap((a) => all.map((b) => [a, b]))])
        read[`${shown.join("+")}${withheld ? " withheld" : ""}${off ? " off" : ""}`] = milestoneStands({
          off,
          withheld,
          shown,
        });
  for (const [of, stands] of Object.entries(read)) {
    const expected = of.includes(" off")
      ? "taken_off"
      : of.includes("stuck")
        ? "stuck"
        : of.includes(" withheld")
          ? "undetermined"
          : of !== "" && !of.includes("not_yet")
            ? "met"
            : "open";
    assert.equal(stands, expected, of);
  }
});

// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
test("a day reads overdue only while something shown is left to do, and nothing once the milestone is met", () => {
  const looks = (shown: readonly ("done" | "not_yet" | "stuck")[], withheld: boolean, today: string) =>
    dayLooks({ off: false, shown, withheld }, "2027-03-10", today, 7);
  assert.equal(looks(["not_yet"], false, "2027-03-02"), "ahead");
  assert.equal(looks(["not_yet"], false, "2027-03-03"), "nearing");
  assert.equal(looks(["not_yet"], false, "2027-03-10"), "nearing");
  assert.equal(looks(["not_yet"], false, "2027-03-11"), "overdue");
  assert.equal(looks(["done", "stuck"], true, "2027-03-11"), "overdue");
  assert.equal(looks(["done"], true, "2027-03-11"), null);
  assert.equal(looks(["done"], true, "2027-03-01"), "ahead");
  assert.equal(looks(["done"], false, "2027-03-01"), null);
});

test("a reminder is due from its day, is moved by nothing but its member, and ends for good once they left", () => {
  const events: readonly ReminderEvent[] = ["asked", "asked_none", "day_came", "left"];
  const walked = (Object.keys(REMINDER) as ReminderState[]).map((from) => [
    from,
    events.map((event) => REMINDER[from][event] ?? from),
  ]);
  assert.deepEqual(walked, [
    ["none", ["set", "none", "none", "none"]],
    ["set", ["set", "none", "due", "ended"]],
    ["due", ["set", "none", "due", "ended"]],
    ["ended", ["set", "none", "ended", "ended"]],
  ]);
  const kept = { on: "2027-03-10", joinedSince: "2026-12-01T00:00:00.000Z" };
  const stands = (today: string, joinedSince: string | null) => reminderStands(kept, { today, joinedSince });
  assert.equal(reminderStands(null, { today: "2027-03-10", joinedSince: null }), "none");
  assert.equal(stands("2027-03-09", kept.joinedSince), "set");
  assert.equal(stands("2027-03-10", kept.joinedSince), "due");
  assert.equal(stands("2027-03-09", null), "ended");
  // Back before anybody looked, they are not reminded of what they asked before.
  assert.equal(stands("2027-03-10", "2027-01-01T00:00:00.000Z"), "ended");
});
