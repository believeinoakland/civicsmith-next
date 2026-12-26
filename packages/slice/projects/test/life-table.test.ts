// The table of a project's life, walked: each state as the acts kept here and authority's make it, and what each act
// then does.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  LIFE,
  type LifeAct,
  type Lifecycle,
  type LifecycleAct,
  landings,
  lifeSaid,
  lifeStands,
  lifeTold,
} from "../src/life-table.ts";

const at = (minute: number) => `2026-12-22T09:${String(minute).padStart(2, "0")}:00.000Z` as LifeAct["at"];
const act = (
  minute: number,
  did: "closed" | "reopened",
  as: LifeAct["as"] = null,
  ofAuthority: number | null = null,
  by = "ann",
): LifeAct =>
  ({
    n: minute,
    act: `a${minute}`,
    did,
    as,
    by,
    at: at(minute),
    ends: ofAuthority === null || did === "closed" ? null : at(ofAuthority),
    landed: ofAuthority === null || did === "reopened" ? null : at(ofAuthority),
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

// canon:5mwm51 — Recovery from interruption, and overlapping runs
test("each act that authority took up is told once, by authority's own history where it can be read", () => {
  const own = (active: boolean, minute: number, by = "ann") => ({ active, by, at: at(minute) }) as LifecycleAct;
  const cut = act(1, "closed", "abandoned");
  const again = [act(1, "closed", "abandoned", 2), act(3, "reopened", null, 2), act(4, "reopened", null, 2, "bo")];
  const both = [act(1, "closed", "resolved"), act(3, "reopened", null, 2)];
  const rows: readonly [string, readonly LifeAct[], readonly LifecycleAct[], readonly number[], readonly number[]][] = [
    ["landed, not noted, and opened by authority", [cut], [own(false, 2), own(true, 3)], [1], []],
    ["never landed, and another's was opened", [cut], [own(false, 2, "bo"), own(true, 3)], [], []],
    ["two openings, and neither landed", again, [own(false, 2)], [1], [1]],
    ["two openings, and the first landed", again, [own(false, 2), own(true, 5)], [1, 3], [1, 3]],
    [
      "what was closed here opened, and authority's part by another",
      both,
      [own(false, 2), own(true, 5, "bo")],
      [1, 3],
      [1, 3],
    ],
  ];
  for (const [name, acts, history, told, untold] of rows) {
    const { active, by, at: when } = history.at(-1) as LifecycleAct;
    const now = { active, by, at: when } as Lifecycle;
    assert.deepEqual([...lifeTold(acts, now, history).keys()], told, name);
    assert.deepEqual([...lifeTold(acts, now, null).keys()], untold, `${name}, to whom authority tells no history`);
  }
  // The same owner's own act, after one of theirs landed and was opened, is no landing of what never landed.
  const later = [own(false, 2), own(true, 3), own(false, 9)];
  assert.deepEqual([...landings([cut], later)], [[1, later[0]]]);
});

// canon:tg3dnr — A project's states
test("the words that stand are the closing's while it closes the project, and else the last opening's", () => {
  const abandoned = act(1, "closed", "abandoned", 2);
  const rows: readonly [string, readonly LifeAct[], Lifecycle, readonly number[]][] = [
    ["abandoned", [abandoned], authority(false, 2), [1]],
    ["abandoned, and opened by authority", [abandoned], authority(true, 3), []],
    ["never landed", [act(1, "closed", "abandoned")], never, []],
    ["resolved beneath authority's deactivation", [act(1, "closed", "resolved")], authority(false, 2), [1]],
    ["opened again", [act(1, "closed", "resolved"), act(2, "reopened")], never, [2]],
    [
      "opened again, then closed and opened by authority",
      [act(1, "closed", "resolved"), act(2, "reopened"), act(3, "closed", "abandoned", 4)],
      authority(true, 5),
      [],
    ],
  ];
  for (const [name, acts, held, said] of rows) assert.deepEqual([...lifeSaid(acts, held)], said, name);
});
