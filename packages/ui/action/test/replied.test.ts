// What these screens say of a date that passed once a reply is recorded: that one is, and never that none came or that it
// brought what was due; the rule that sets a date; and the day in the words of what waits. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { action as screen } from "../src/action.ts";
import { actions } from "../src/actions.ts";
import { clock, drawn, OWN, page, whole, words, yes } from "./drawn.ts";

const READINGS = {
  ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), zone: yes({ zone: "America/Los_Angeles" }) },
  ...{ letters: yes({ given: page(), more: {} }), proposed: yes({ dates: [] }) },
  ...{ proposals: yes({ given: [], more: {} }), holds: yes({ ...page(), unseen: [] }) },
  invited: yes({ given: [], more: {} }),
};
/** The page of an action that runs under these dates. */
const shown = (dates: readonly object[], more: object = {}) =>
  drawn(screen, { subject: "ACTN-1", readings: { ...READINGS, whole: whole(more), clocks: yes(page(...dates)) } });
const SILENT = clock({ stands: "overdue" });
const REPLIED = clock({ clock: "CLOCK-2", stands: "overdue", replied: { on: "2026-10-20" } });
const UNDATED = clock({ clock: "CLOCK-3", stands: "overdue", replied: { on: null } });
const NONE = ["screen.action.passed-them", "screen.action.silence-says"];
const ONE = ["screen.action.passed-them-replied", "screen.action.date-open", "screen.action.replied-says"];

// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
test("a date with a reply recorded says so and leads to its settling, and one without still says that none is", () => {
  const says = (dates: readonly object[]) => {
    const { says: told } = shown(dates);
    return [NONE.map(told), ONE.map(told)];
  };
  assert.deepEqual(says([SILENT]), [
    [true, true],
    [false, false, false],
  ]);
  assert.deepEqual(says([REPLIED]), [
    [false, false],
    [true, true, true],
  ]);
  assert.deepEqual(says([SILENT, UNDATED]), [
    [true, true],
    [true, true, true],
  ]);
});

test("the last reply is told with its day only where that is known, and nobody is named for a date that is nobody's", () => {
  const dated = shown([REPLIED]);
  assert.ok(dated.says("screen.action.replied-last") && !dated.says("screen.action.replied-undated"));
  const undated = shown([UNDATED]);
  assert.ok(undated.says("screen.action.replied-undated") && !undated.says("screen.action.replied-last"));
  const nobodys = shown([{ ...REPLIED, owedBy: "undetermined" }]);
  assert.ok(nobodys.says("screen.action.passed-nobody-replied") && !nobodys.says("screen.action.passed-nobody"));
});

test("the dashboard counts the dates with a reply recorded apart, and writes out a day in what waits", () => {
  const counted = (...dates: readonly object[]) => {
    const { says } = drawn(actions, { readings: { passed: yes(page(...dates)) } });
    return [says("screen.actions.passed-them"), says("screen.actions.passed-them-replied")];
  };
  assert.deepEqual(
    [counted(SILENT), counted(REPLIED), counted(SILENT, UNDATED)],
    [
      [true, false],
      [false, true],
      [true, true],
    ],
  );
  const item = {
    ...{ id: "I1", kind: "action_date_passed", class: "noticed", homes: { cases: [] }, snoozed: null, deadline: null },
    ...{ subject: { kind: "action", id: "ACTN-1", title: null }, instances: [], basis: { rests: [] }, whose: null },
    ...{ machineWork: false, door: null, options: [] },
    summary: { code: "reply_recorded", values: { day: "2026-10-13", came: "2026-10-20" } },
  };
  const classes = { to_do: "read", noticed: "read", status: "read" };
  const feed = yes({ ...page(item), sources: [], classes, quieted: 0 });
  const { text } = drawn(actions, { readings: { feed } });
  assert.ok(text.includes("October 13, 2026") && text.includes("October 20, 2026") && !text.includes("2026-10-13"));
});

// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
test("a date that a rule gives names the rule's own law as what sets it, and never another law of the action", () => {
  const law = { law: "L-1", level: "state", citation: words("Gov. Code § 1"), norm: null };
  const ruled = shown([], { next: clock({ law }) }).text;
  assert.ok(ruled.includes("Gov. Code § 7922.535") && !ruled.includes("Gov. Code § 1"));
  const { due } = clock({});
  const untold = shown([], { next: clock({ law, due: { ...due, trace: { ...due.trace, citation: null } } }) }).text;
  assert.ok(!untold.includes("Gov. Code § 1"));
});

// canon:01a54q — An action is addressed to a role, never to a private individual
test("where nobody can be told to hold the office today, the action's page says so", () => {
  const to = (heldBy: string | null) =>
    shown([], { to: { is: "office", office: "ENT-1", heldBy, holderRemoved: [] } }).says(
      "screen.action.held-by-untold",
    );
  assert.deepEqual([to(null), to("ENT-2")], [true, false]);
});
