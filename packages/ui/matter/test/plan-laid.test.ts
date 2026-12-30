// What a member gives as they judge a checkpoint, lay a scenario out again and take up what was proposed.
import assert from "node:assert/strict";
import test from "node:test";
import type { Given, Missing } from "@civicsmith/ui-shell";
import type { Taken } from "../src/ops.ts";
import type { Memory } from "../src/plan-seen.ts";
import { givenTo } from "./drawn.ts";
import { givenIn, planOn } from "./plan-drawn.ts";
import { PLAN, type PlanGiven, SCENARIOS } from "./plan-given.ts";

type Scenario = PlanGiven["scenarios"][number];
type Phase = Scenario["phases"][number];
/** The scenario in use alone, its phases changed. */
const inUse = (change: (phase: Phase) => Phase): PlanGiven["scenarios"] =>
  SCENARIOS.filter(({ aside }) => aside === null).map((one) => ({ ...one, phases: one.phases.map(change) }));
type Judges = { readonly args: (given: Given) => Taken<"judgeCheckpoint"> | Missing };
const judges = ({ acts }: ReturnType<typeof planOn>): number => acts.filter((act) => act === "judge_checkpoint").length;

// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
test("a checkpoint can be judged once its day has come, and judged again only with why", () => {
  // One phase's day came; another's isn't known; that of the scenario set aside came too.
  const now = planOn({ scenarios: SCENARIOS });
  assert.equal(judges(now), 1);
  const later = inUse((phase) => ({
    ...phase,
    checkpoint: phase.checkpoint && { ...phase.checkpoint, day: "2099-01-01" },
  }));
  assert.equal(judges(planOn({ scenarios: later })), 0);

  const { args } = givenTo<Judges>(now.view, "judge_checkpoint");
  assert.deepEqual(args(givenIn(now.fields)), { missing: "screen.plan.judge-needed" });
  const says = { chosen: { "met-SCEN-1-one": "no" } };
  assert.deepEqual(args(givenIn(now.fields, says)), {
    ...{ plan: "PLAN-1", seen: "seen-1", scenario: "SCEN-1", phase: "one", met: false, note: null },
  });
  const judged = inUse((phase) => ({
    ...phase,
    checkpoint: phase.checkpoint && {
      ...phase.checkpoint,
      judged: { met: true, note: null, by: "dev", at: "2026-10-08T16:12:00.000Z" },
    },
  }));
  const again = planOn({ scenarios: judged });
  assert.deepEqual(givenTo<Judges>(again.view, "judge_checkpoint").args(givenIn(again.fields, says)), {
    missing: "screen.plan.judge-why-needed",
  });
});

// canon:343836 — A write over a stale base is never silently applied
test("laid out again, a scenario keeps what is withheld from the member, and is never put over a colleague's change", () => {
  const scenarios = inUse((phase) => (phase.key === "three" ? { ...phase, starts: null } : phase));
  const kept: Partial<Memory>[] = [];
  const remember = (change: Partial<Memory>): void => void kept.push(change);
  givenTo<{ readonly does: () => void }>(planOn({ scenarios }, "joined", {}, remember).view, "lay-SCEN-1").does();
  const memory = kept[0] ?? {};
  type Lays = { readonly args: (given: Given) => Taken<"layOutScenario"> | Missing };
  const form = planOn({ scenarios }, "joined", memory);
  const sent = givenTo<Lays>(form.view, "lay_out_scenario").args(givenIn(form.fields));
  assert.ok(!("missing" in sent), JSON.stringify(sent));
  assert.deepEqual(
    sent.phases.map(({ key, options, starts, answersHostile }) => ({ key, options, starts, answersHostile })),
    [
      { key: "one", options: ["OPTION-1"], starts: { on: "start" }, answersHostile: false },
      { key: "two", options: ["OPTION-4"], starts: { on: "judged", phase: "one", met: true }, answersHostile: false },
      { key: "three", options: [], starts: null, answersHostile: true },
    ],
  );
  const moved = scenarios.map((one) => ({ ...one, name: { ...one.name, words: "Logs first" } }));
  const over = planOn({ scenarios: moved }, "joined", memory);
  assert.deepEqual(givenTo<Lays>(over.view, "lay_out_scenario").args(givenIn(over.fields)), {
    missing: "screen.plan.form-stale",
  });
});

// canon:343836 — A write over a stale base is never silently applied
test("what the team wants of a matter is never put over a colleague's newer words", () => {
  const [first, ...rest] = PLAN.about;
  assert.ok(first?.wants);
  const { matter, wants } = first;
  const kept: Partial<Memory>[] = [];
  const opens = planOn({}, "joined", {}, (change) => void kept.push(change));
  givenTo<{ readonly does: () => void }>(opens.view, `reword-wants-${matter}`).does();
  type Changes = { readonly args: (given: Given) => Taken<"changePlan"> | Missing };
  const form = planOn({}, "joined", kept[0]);
  const sent = givenTo<Changes>(form.view, "change_plan").args(givenIn(form.fields));
  assert.ok(!("missing" in sent), JSON.stringify(sent));
  assert.deepEqual(sent.change, { set: "wants", matter, wants: { words: wants.words, drafted: null } });
  const newer = { ...wants, act: "ACT-newer", words: "An answer in writing." } as typeof wants;
  const over = planOn({ about: [{ ...first, wants: newer }, ...rest] }, "joined", kept[0]);
  assert.deepEqual(givenTo<Changes>(over.view, "change_plan").args(givenIn(over.fields)), {
    missing: "screen.plan.form-stale",
  });
});

// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
test("what is proposed is taken up only with the reasons that it leaves to the member", () => {
  const { view, fields } = planOn();
  const { args } = givenTo<{ readonly args: (given: Given) => Taken<"adoptOption"> | Missing }>(view, "adopt_option");
  assert.deepEqual(args(givenIn(fields)), { missing: "screen.plan.whom-why-needed" });
  const typed = { "nobody-WPROP-2": "The committee has no clerk yet." };
  assert.deepEqual(args(givenIn(fields, { typed })), { missing: "screen.due-date.why-needed" });
  const both = { ...typed, "before-WPROP-2-0": "They set the agenda two weeks ahead." };
  assert.deepEqual(args(givenIn(fields, { typed: both })), {
    proposal: "WPROP-2",
    taken: { uptake: "as_proposed" },
    reasons: {
      nobodyYet: { words: "The committee has no clerk yet.", drafted: null },
      dates: [{ words: "They set the agenda two weeks ahead.", drafted: null }, null],
    },
  });
});
