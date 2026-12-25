// What governs how often a watched address is looked at, for every kind of document and every count of quiet looks.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FREQUENCIES, INTERVAL_HOURS } from "@civicsmith/slice-standing-acts";
import { scheduleOf } from "../src/schedule.ts";

const act = (given: object) => ({ kind: "watch", watching: null, own: null, degraded: 0, quiet: 0, ...given }) as never;
const now = (given: object) => {
  const schedule = scheduleOf(act(given));
  return "now" in schedule ? schedule.now : null;
};

// canon:3ws79s — An address's own authored frequency governs how often it is checked; otherwise its contract does
// canon:79x0sj — A quiet source earns a longer interval step by step, never past monthly, and only from a contract default
test("a list is looked at daily and anything else weekly, a step less often for each ten quiet looks, never past monthly", () => {
  const quiet = [0, 9, 10, 19, 20, 500];
  assert.deepEqual(
    quiet.map((count) => now({ watching: "membership", quiet: count })),
    ["daily", "daily", "weekly", "weekly", "monthly", "monthly"],
  );
  assert.deepEqual(
    quiet.map((count) => now({ watching: "substance", quiet: count })),
    ["weekly", "weekly", "monthly", "monthly", "monthly", "monthly"],
  );
  assert.equal(now({}), "weekly", "what nothing was told of yet");
});

// canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
test("a list whose entries were not all read is watched for its substance, and says so", () => {
  const schedule = scheduleOf(act({ watching: "membership", degraded: 1 }));
  assert.deepEqual(schedule, {
    governs: "contract",
    watching: "substance",
    degraded: true,
    starts: "weekly",
    now: "weekly",
    steps: 0,
    quiet: 0,
  });
});

// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
test("the words of frequency are closed, and one that is none of them is read as monthly", () => {
  assert.deepEqual([...FREQUENCIES], ["hourly", "daily", "weekly", "monthly", "per_meeting"]);
  assert.deepEqual(INTERVAL_HOURS, { hourly: 1, daily: 24, weekly: 168, monthly: 720 });
  const own = JSON.stringify({ frequency: "fortnightly", why: { reason: "unreliable" }, by: "ann", at: "2026" });
  const schedule = scheduleOf(act({ watching: "substance", own }));
  assert.ok(schedule.governs === "own" && schedule.set.frequency === "monthly");
  // canon:fkvkdf — An unmonitorable address has no frequency, and a look at one grades no change and raises no re-evaluation
  assert.equal(scheduleOf(act({ watching: "unmonitorable", own })).governs, "nothing");
});
