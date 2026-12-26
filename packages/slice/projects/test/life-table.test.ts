// The table of a project's life, walked: each state as the acts kept here and authority's make it, and what each act
// then does.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LIFE, type LifeAct, type Lifecycle, lifeStands } from "../src/life-table.ts";

const at = (minute: number) => `2026-12-22T09:${String(minute).padStart(2, "0")}:00.000Z` as LifeAct["at"];
const act = (
  minute: number,
  did: "closed" | "reopened",
  as: LifeAct["as"] = null,
  lifecycle: number | null = null,
  by = "ann",
): LifeAct =>
  ({
    n: minute,
    act: `a${minute}`,
    did,
    as,
    by,
    at: at(minute),
    lifecycle: lifecycle === null ? null : at(lifecycle),
  }) as LifeAct;
const authority = (active: boolean, minute: number | null, by = "ann") =>
  ({ active, by: minute === null ? null : by, at: minute === null ? null : at(minute) }) as Lifecycle;
const never = authority(true, null);

// canon:tg3dnr — A project's states
// canon:c8ww8a — Only owners deactivate and reactivate a project
test("where a life stands follows from what was closed here and what authority did, whoever did it", () => {
  const rows: readonly [string, readonly LifeAct[], Lifecycle, string, string | null][] = [
    ["nothing was closed", [], never, "open", null],
    ["closed as resolved", [act(1, "closed", "resolved")], never, "closed", "a1"],
    ["opened again", [act(1, "closed", "resolved"), act(2, "reopened")], never, "open", null],
    ["abandoned, and authority not reached", [act(1, "closed", "abandoned")], never, "closing", "a1"],
    [
      "abandoned, and cut off before it was noted",
      [act(1, "closed", "abandoned")],
      authority(false, 2),
      "abandoned",
      "a1",
    ],
    ["abandoned, and noted", [act(1, "closed", "abandoned", 2)], authority(false, 2), "abandoned", "a1"],
    [
      "never landed, and another owner did it later",
      [act(1, "closed", "abandoned")],
      authority(false, 9, "bo"),
      "deactivated",
      null,
    ],
    [
      "landed, opened by authority, and done anew there",
      [act(1, "closed", "abandoned", 2)],
      authority(false, 9),
      "deactivated",
      null,
    ],
    ["landed, and opened by authority", [act(1, "closed", "abandoned", 2)], authority(true, 3), "open", null],
    ["not noted, and opened by authority", [act(1, "closed", "abandoned")], authority(true, 3), "open", null],
    ["authority's own act alone", [], authority(false, 1), "deactivated", null],
    ["resolved, then deactivated", [act(1, "closed", "resolved")], authority(false, 2), "deactivated", null],
    ["resolved, deactivated, and active again", [act(1, "closed", "resolved")], authority(true, 3), "closed", "a1"],
    [
      "resolved, then abandoned beside authority's act, and active again",
      [act(1, "closed", "resolved"), act(3, "closed", "abandoned", 2)],
      authority(true, 4),
      "closed",
      "a1",
    ],
    [
      "opened here, and authority not reached",
      [act(1, "closed", "abandoned", 2), act(3, "reopened", null, 2)],
      authority(false, 2),
      "abandoned",
      "a1",
    ],
  ];
  for (const [name, acts, held, stands, closing] of rows) {
    const life = lifeStands(acts, held);
    assert.deepEqual([life.stands, life.closing?.act ?? null], [stands, closing], name);
  }
  const reopening = lifeStands([act(1, "closed", "abandoned", 2), act(3, "reopened", null, 2)], authority(false, 2));
  assert.equal(reopening.reopening?.act, "a3");
  assert.deepEqual(new Set(rows.map(([, , , stands]) => stands)), new Set(Object.keys(LIFE)));
});
