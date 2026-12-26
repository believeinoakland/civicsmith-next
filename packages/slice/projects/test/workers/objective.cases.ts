import assert from "node:assert/strict";
import { dependentsOf, onProject } from "@civicsmith/kernel-record";
import { setQuestionAside } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { declareRelation } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, TIPS, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import * as C from "../../contract.ts";
import { condition, evidence, FIRST, flow, objective, purchase, stated, why } from "./support.ts";
import { world } from "./world.ts";

const history = async (w: World, who: string) =>
  (await w.done(who, C.objectiveHistory, { project: TIPS, ...FIRST })).items;
const lastAct = async (w: World, on: "objective" | "condition", who = "ann") => {
  const one = (await history(w, who)).find(({ was }) => (on === "objective") === (was === "objective"));
  if (one === undefined) return null;
  return one.was === "objective"
    ? one.objective.statement.act
    : one.was === "condition"
      ? one.condition.why.act
      : one.why.act;
};

export const Cases = casesObject({
  // canon:v93nft — Members write the objective and its condition, and may revise them with a reason
  // canon:epy7ft — Objective
  "an objective is written by who takes part, and revised with a reason over the one they read": async (state, env) => {
    const w = world(state, env);
    const board = await entity(w, "body", "The harbor board");
    const scope = { about: [board], from: "2025-01-01", to: null };
    const first = await stated(w, "  Whether the tips were shared.  ", { scope });
    assert.equal(first.statement.words, "Whether the tips were shared.");
    assert.deepEqual([first.scope, first.by, first.why], [scope, "ann", null]);
    const { act } = first.statement;
    assert.deepEqual(await why(w.ask("bo", C.stateObjective, objective("Another."))), [
      "moved",
      [{ name: "act", value: act }],
    ]);
    assert.deepEqual(await why(w.ask("bo", C.stateObjective, objective("Another.", { was: act }))), [
      "reason_missing",
      [{ name: "field", code: "reason" }],
    ]);
    const second = await stated(w, "Who kept the tips.", { was: act, reason: "It was too wide." }, "bo");
    assert.deepEqual([second.why?.words, second.scope.about], ["It was too wide.", []]);
    assert.deepEqual(
      (await history(w, "ann")).map((one) => one.was === "objective" && one.objective.statement.words),
      ["Who kept the tips.", "Whether the tips were shared."],
    );
    const refusals = [
      [objective(" "), "text_malformed"],
      [objective("x".repeat(2001)), "text_malformed"],
      [objective("It.", { scope: { about: ["ENT-2026-9999"], from: null, to: null } }), "entity_unknown"],
      [objective("It.", { scope: { about: [board, board], from: null, to: null } }), "too_many"],
      [objective("It.", { scope: { about: [], from: "2025-02-30", to: null } }), "day_malformed"],
      [objective("It.", { scope: { about: [], from: "2025-02-03", to: "2025-01-01" } }), "day_malformed"],
    ] as const;
    for (const [asked, code] of refusals)
      assert.equal(
        await w.refused("ann", C.stateObjective, { ...asked, was: second.statement.act, reason: "So." }),
        code,
      );
    for (const [who, code] of [
      ["dee", "not_a_participant"],
      ["cy", "not_a_participant"],
    ] as const)
      assert.equal(await w.refused(who, C.stateObjective, objective("It.")), code);
    const bo = w.here.members.get("bo");
    if (bo) bo.contributes = false;
    assert.equal(await w.refused("bo", C.stateObjective, objective("It.")), "capability_missing");
  },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "whoever names a person in no public role says that they mean to": async (state, env) => {
    const w = world(state, env);
    const person = await entity(w, "person", "Pat Doe");
    const asked = objective("What was paid.", { scope: { about: [person], from: null, to: null } });
    assert.deepEqual(await why(w.ask("ann", C.stateObjective, asked)), ["person_unacknowledged", [person]]);
    await w.done("ann", C.stateObjective, { ...asked, acknowledged: [person] });
    await purchase(w);
    const needs = [flow(person)];
    assert.deepEqual(await why(w.ask("ann", C.setCondition, condition(needs))), ["person_unacknowledged", [person]]);
    await w.done("ann", C.setCondition, condition(needs, { acknowledged: [person] }));
  },

  // canon:gxsbf8 — An objective states what would satisfy it in the record's own vocabulary
  // canon:k57r2b — Condition
  "a condition is asked in the record's own terms, and a need keeps its key while it says the same": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const board = await entity(w, "body", "The harbor board");
    await purchase(w);
    const question = await opened(w, "Who took the tips?");
    assert.equal(await w.refused("ann", C.setCondition, condition([evidence(question)])), "objective_missing");
    await stated(w, "Whether the tips were shared.");
    const amount = { min: "100", max: null, currency: "USD", kind: "payment", phase: null, from: null, to: null };
    const refusals = [
      [flow(board, { share: 0 }), "need_malformed", "share"],
      [flow(board, { stages: [] }), "need_malformed", "stages"],
      [flow(board, { letter: "E" }), "need_malformed", "letter"],
      [flow(board, { amount: { ...amount, min: null } }), "need_malformed", "amount"],
      [flow(board, { amount: { ...amount, max: "99.5" } }), "need_malformed", "max"],
      [evidence(question, { capture: null }), "need_malformed", "letter"],
      [evidence(question, { capture: "D" }), "need_malformed", "capture"],
    ] as const;
    for (const [need, code, field] of refusals)
      assert.deepEqual(await why(w.ask("ann", C.setCondition, condition([evidence(question), need]))), [
        code,
        [
          { name: "position", value: 2 },
          { name: "field", code: field },
        ],
      ]);
    assert.equal(
      await w.refused("ann", C.setCondition, condition([flow(board, { progression: "sale" })])),
      "progression_unknown",
    );
    assert.deepEqual(
      await why(w.ask("ann", C.setCondition, condition([flow(board, { stages: ["award", "audit"] })]))),
      [
        "stage_unknown",
        [
          { name: "position", value: 1 },
          { name: "progression", value: "purchase" },
          { name: "stage", value: "audit" },
        ],
      ],
    );
    const one = flow(board, { amount });
    const same = flow(board, { stages: ["invoice", "award"], amount: { ...amount, min: "0100.00" } });
    assert.equal(await w.refused("ann", C.setCondition, condition([one, same])), "too_many");
    const first = await w.done("ann", C.setCondition, condition([one, evidence(question)]));
    assert.deepEqual([first.condition?.needs.length, first.watched], [2, null]);
    const again = await w.done("ann", C.setCondition, condition([same], { was: first.act }));
    assert.equal(again.condition?.needs[0]?.key, first.condition?.needs[0]?.key);
    const none = await w.done("ann", C.setCondition, condition([], { was: again.act, reason: "We ask too much." }));
    assert.equal(none.condition, null);
    assert.deepEqual(
      (await history(w, "bo")).map(({ was }) => was),
      ["no_condition", "condition", "condition", "objective"],
    );
    // What the work names no longer is still connected with it, and holds nothing up.
    const record = onProject(w.holds(C.PROJECTS_PACKAGE).record(), TIPS);
    assert.deepEqual(
      value(dependentsOf(record, w.whole(), question)).map(({ edge }) => [edge.kind, edge.status]),
      [["measured_by", "severed"]],
    );
  },

  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  // canon:m3nb22 — A count is a disclosure
  "a need on what a member may not see stands as it was, and they learn only that something does": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await stated(w, "Whether the tips were shared.");
    const hidden = await opened(w, "What do we know?", { project: MINE });
    const open = await opened(w, "Who took the tips?");
    const set = await w.done("ann", C.setCondition, condition([evidence(hidden), evidence(open)]));
    const act = await lastAct(w, "condition", "bo");
    assert.equal(act, set.act);
    const [shown] = await history(w, "bo");
    assert.ok(shown?.was === "condition");
    assert.deepEqual(
      [shown.condition.needs.map((need) => need.needs === "evidence" && need.question), shown.condition.withheld],
      [[open], true],
    );
    assert.deepEqual(await why(w.ask("bo", C.setCondition, condition([evidence(hidden)], { was: act }))), [
      "question_unknown",
      [hidden],
    ]);
    const emptied = await w.done("bo", C.setCondition, condition([], { was: act }));
    assert.deepEqual([emptied.condition?.needs, emptied.condition?.withheld], [[], true]);
    const [forAnn] = await history(w, "ann");
    assert.ok(forAnn?.was === "condition");
    assert.deepEqual(
      [forAnn.condition.needs.map((need) => need.needs === "evidence" && need.question), forAnn.condition.withheld],
      [[hidden], false],
    );
  },

  "a question that the team dismissed can't be named by a condition": async (state, env) => {
    const w = world(state, env);
    const [kept, over] = [await opened(w, "Who took the tips?"), await opened(w, "Who kept them?")];
    const { seen } = await w.done("ann", readQuestion, { question: over });
    const aside = { question: over, seen, to: "dismissed", reason: "It is settled." } as never;
    await w.done("ann", setQuestionAside, aside);
    await stated(w, "Whether the tips were shared.");
    assert.deepEqual(await why(w.ask("ann", C.setCondition, condition([evidence(kept), evidence(over)]))), [
      "question_unknown",
      [over],
    ]);
  },

  // canon:v93nft — Members write the objective and its condition, and may revise them with a reason
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an entity that a hidden document alone names is refused, and a need on what was purged goes with the next act":
    async (state, env) => {
      const w = world(state, env);
      await purchase(w);
      const [pier, board] = [await entity(w, "body", "Pier one"), await entity(w, "body", "The harbor board")];
      const document = String((await bring(w, "Told in confidence.", { limitedTo: [MINE] } as never)).document);
      await w.done("ann", declareRelation, {
        ...{ from: pier, to: board, kind: "member_of", justification: "It says so." },
        cites: { document, extent: paragraph(0) },
      } as never);
      const about = { about: [pier], from: null, to: null };
      assert.deepEqual(await why(w.ask("bo", C.stateObjective, objective("It.", { scope: about }))), [
        "entity_unknown",
        [pier],
      ]);
      await stated(w, "Whether the pier was bought lawfully.", { scope: about });
      assert.deepEqual(await why(w.ask("bo", C.setCondition, condition([flow(pier)]))), ["entity_unknown", [pier]]);
      const question = await opened(w, "Who took the tips?");
      const set = await w.done("ann", C.setCondition, condition([flow(pier), evidence(question)]));
      await w.purge(question);
      const left = await w.done("ann", C.setCondition, condition([flow(pier)], { was: set.act }));
      assert.deepEqual([left.condition?.needs.length, left.condition?.withheld], [1, false]);
      // What only this member may not see stands, as before.
      const less = await w.done("bo", C.setCondition, condition([], { was: left.act }));
      assert.deepEqual([less.condition?.needs, less.condition?.withheld], [[], true]);
    },
});
