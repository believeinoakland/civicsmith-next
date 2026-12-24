// What a project sets out to establish, what the record must hold for it, and how far it has come: worked out from the
// record under each reader's own sight.
import assert from "node:assert/strict";
import { declareRelation } from "@civicsmith/substrate-entities";
import { recordFact } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DAY, id, MINE, own, PAGE, TIPS, value, type World, world } from "./support.ts";

const flowOf = (of: string, given: Partial<Extract<C.Need, { needs: "flow" }>> = {}): C.Need => ({
  needs: "flow",
  progression: "lease-payment" as never,
  of: of as never,
  through: null,
  ofKind: null,
  amount: null,
  stages: ["ordered", "paid"],
  letter: null,
  share: 100,
  ...given,
});
const evidenceOf = (question: string, capture: "A" | "B" | "C" = "B"): C.Need => ({
  needs: "evidence",
  question: question as never,
  capture,
  connection: null,
});
const progress = (w: World, who: "ann" | "bo" | "eve" = "bo", project: string = TIPS) =>
  w.done(who, C.progressOf, { project });
const gaps = (w: World, who: "ann" | "bo" = "bo", project: string = TIPS) =>
  w.done(who, C.gapsOf, { project, ...PAGE });

export const Cases = casesObject({
  // canon:v93nft — Members write the objective and its condition, and may revise them with a reason
  // canon:343836 — A write over a stale base is never silently applied
  // canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
  "an objective is revised with a reason over what the member read, and says nothing is met with no condition": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const port = await w.entity("body", "Port of Ellery");
    assert.deepEqual([(await w.page()).objective, (await progress(w)).why], [null, "no_objective"]);
    assert.equal(
      await w.refused("bo", C.setCondition, { project: TIPS, needs: [], reason: "So.", acknowledged: [], was: null }),
      "objective_missing",
    );
    await w.objective("Whether the port paid.", { scope: { about: [port], from: "2026-01-01", to: null } });
    const { last, objective, progress: none } = await w.page();
    assert.deepEqual([objective?.scope.about, none.state, none.why], [[port], "cannot_be_computed", "no_condition"]);
    const revise = {
      project: TIPS,
      statement: own("Whether it paid on time."),
      scope: { about: [], from: null, to: null },
      acknowledged: [],
    };
    const tries = (given: object) =>
      w.refused("bo", C.stateObjective, { ...revise, reason: null, was: last.objective, ...given });
    assert.equal(await tries({}), "reason_missing");
    assert.equal(await tries({ reason: "It is narrower.", was: null }), "moved");
    assert.equal(await tries({ scope: { about: [], from: "2026-02-30", to: null } }), "day_malformed");
    assert.equal(
      await tries({ scope: { about: ["ENT-2026-0000000000000000"], from: null, to: null } }),
      "entity_unknown",
    );
    const next = await w.objective("Whether it paid on time.", { reason: "It is narrower.", was: last.objective });
    assert.equal(next.why?.words, "It is narrower.");
    const { items } = await w.done("bo", C.objectiveHistory, { project: TIPS, ...PAGE });
    assert.deepEqual(
      items.map((one) => one.was === "objective" && one.objective.statement.words),
      ["Whether it paid on time.", "Whether the port paid."],
    );
    assert.deepEqual(C.factsReader(w.projects)(await w.as("bo"), TIPS), { about: [], days: null, places: [] });
    assert.deepEqual(C.projectPurposeWords(w.projects)(await w.as("bo"), { question: null, project: TIPS }), [
      "Whether it paid on time.",
    ]);
    assert.equal(C.projectPurposeWords(w.projects)(await w.as("bo"), { question: null, project: MINE }), null);
  },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "naming a person in no public role is warned of, and written once the member says they mean it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const person = await w.entity("person", "Rosa Lindqvist");
    const args = {
      project: TIPS,
      statement: own("Whether Rosa Lindqvist was paid."),
      scope: { about: [], from: null, to: null },
      reason: null,
      acknowledged: [] as string[],
      was: null,
    };
    const first = await w.ask("bo", C.stateObjective, args);
    assert.deepEqual(first, { ok: false, code: "person_unacknowledged", items: [person] });
    assert.equal(await w.refused("bo", C.stateObjective, { ...args, acknowledged: [person] }), "accepted");
  },

  // canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
  // canon:erj0js — Gap
  // canon:sjvtj7 — Showing that a rule was followed meets the objective as fully as showing it was broken
  "a flow's instances are counted from what is placed in it, and each short one is a gap of its own": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const port = await w.entity("body", "Port of Ellery");
    const [first, second] = [await w.entity("contract", "Lease one"), await w.entity("contract", "Lease two")];
    for (const from of [first, second])
      await w.done("ann", declareRelation, {
        from,
        to: port,
        kind: "member_of",
        justification: "It let them.",
        cites: null,
      } as never);
    await w.flow("lease-payment");
    await w.objective();
    const { condition } = await w.condition([flowOf(port, { through: "member_of", ofKind: "contract" })]);
    const key = condition?.needs[0]?.key as string;
    const none = await gaps(w);
    assert.deepEqual([none.progress, none.gaps.items.map(({ lacks }) => lacks)], ["not_met", ["any_instance"]]);
    const order = await w.read("The order.");
    for (const one of [first, second]) await w.place("lease-payment", one, "ordered", order);
    await w.place("lease-payment", first, "paid", await w.read("The receipt."));
    const half = (await progress(w)).needs[0];
    assert.deepEqual(half?.needs === "flow" && [half.matched, half.meeting, half.short], [2, 1, 1]);
    const { gaps: open } = await gaps(w);
    assert.deepEqual(
      open.items.map((gap) => gap.lacks === "stage" && [gap.of, gap.stage.stage]),
      [[second, "paid"]],
    );
    // The same thing missing has the same name, whoever asks and whenever.
    assert.deepEqual((await gaps(w, "ann")).gaps.items, open.items);
    const short = await w.done("bo", C.instancesOf, { project: TIPS, need: key, state: "short", ...PAGE });
    assert.deepEqual(
      short.items.map(({ of }) => of),
      [second],
    );
    // Half is enough where half is asked, and the need keeps no name it changed.
    const { condition: eased } = await w.condition([
      flowOf(port, { through: "member_of", ofKind: "contract", share: 50 }),
    ]);
    assert.notEqual(eased?.needs[0]?.key, key);
    assert.deepEqual([(await progress(w)).state, (await gaps(w)).gaps.items], ["met", []]);
  },

  // canon:jh2h1e — A gap closes when a records request for it was answered that no such record exists, and progress says so
  "a stage for which no record exists counts as met, and the instance says so": async (state, env) => {
    const w = await world(state, env);
    const lease = await w.entity("contract", "Lease one");
    await w.flow("lease-payment");
    await w.place("lease-payment", lease, "ordered", await w.read("The order."));
    await w.objective();
    const { condition } = await w.condition([flowOf(lease)]);
    assert.equal((await progress(w)).state, "not_met");
    const answered = { request: id("ACT-1"), at: "2026-12-01T00:00:00Z" as never };
    value(C.registerNoneExists(w.projects, (_ctx, { stage }) => (stage === "paid" ? [answered] : [])));
    assert.equal((await progress(w)).state, "met");
    const need = condition?.needs[0]?.key as string;
    const { items } = await w.done("bo", C.instancesOf, { project: TIPS, need, state: null, ...PAGE });
    assert.deepEqual(items[0]?.noneExists, [{ stage: "paid", ...answered }]);
    assert.equal(C.registerNoneExists(w.projects, () => null).ok, false);
  },

  // canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an amount counts an instance in or out exactly, and one that can't be added up leaves it untold": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const lease = await w.entity("contract", "Lease one");
    const paper = await w.read("The port paid $40.10 and then $60.00.");
    await w.flow("lease-payment", ["ordered"]);
    await w.place("lease-payment", lease, "ordered", paper);
    await w.objective();
    const bounds = { max: null, currency: "USD", kind: null, phase: null, from: null, to: null } as const;
    const { condition } = await w.condition([
      flowOf(lease, { stages: ["ordered"], amount: { min: "100.10", ...bounds } }),
    ]);
    const need = condition?.needs[0]?.key as string;
    const read = async () =>
      (await w.done("bo", C.instancesOf, { project: TIPS, need, state: null, ...PAGE })).items.map(
        ({ state: stands, amount }) => [stands, amount?.total],
      );
    assert.deepEqual(await read(), [["undetermined", null]]);
    assert.deepEqual([(await progress(w)).state, (await progress(w)).why], ["undetermined", "some_undetermined"]);
    const pay = (figure: string, over: object = {}) =>
      w.done("ann", recordFact, paid(lease, paper, figure, over) as never);
    await pay("$40.10");
    await pay("$60.00");
    assert.deepEqual(await read(), [["meets", "100.10"]]);
    await pay("$5.00", { kind: "contribution" });
    assert.deepEqual(await read(), [["undetermined", null]]);
  },

  // canon:k57r2b — Condition
  // canon:07h1b2 — The objective is the measure throughout, and the evidence decides it
  // canon:m3nb22 — A count is a disclosure
  "evidence is asked for by letter whatever the answer, and a need withheld from a member is told as no more": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Did the port pay?");
    const secret = await w.question("Who told us?", { project: MINE });
    await w.done("ann", C.stateObjective, {
      project: MINE,
      statement: own("Whether it is so."),
      scope: { about: [], from: null, to: null },
      reason: null,
      acknowledged: [],
      was: null,
    });
    assert.equal((await w.stance(asked)).reading.strength.capture.letter, "B");
    await w.objective();
    await w.condition([evidenceOf(asked)]);
    assert.deepEqual([(await progress(w)).state, (await gaps(w)).gaps.items], ["met", []]);
    await w.condition([evidenceOf(asked, "A")]);
    const { gaps: short } = await gaps(w);
    assert.deepEqual(
      short.items.map((gap) => gap.lacks === "evidence" && gap.on),
      [["capture"]],
    );
    // Ann asks for evidence on a question that is hers alone; bo is told that something is withheld, and nothing else.
    await w.condition([evidenceOf(asked), evidenceOf(secret)], {}, "ann");
    const page = await w.page("bo");
    assert.deepEqual([page.condition?.needs.length, page.condition?.withheld], [1, true]);
    assert.deepEqual(
      [page.progress.state, page.progress.why, page.progress.needs.length],
      ["undetermined", "withheld", 1],
    );
    // What is withheld from him stands though he writes the condition anew, and an empty one keeps it.
    const { condition } = await w.condition([]);
    assert.deepEqual([condition?.needs, condition?.withheld], [[], true]);
    assert.deepEqual(
      (await w.page("ann")).condition?.needs.map((need) => need.needs === "evidence" && need.question),
      [secret],
    );
  },

  // canon:gxsbf8 — An objective states what would satisfy it in the record's own vocabulary
  "a need not of its shape, or in words the record has not, is refused by its place": async (state, env) => {
    const w = await world(state, env);
    const lease = await w.entity("contract", "Lease one");
    await w.flow("lease-payment");
    await w.objective();
    const tries = async (...needs: readonly C.Need[]) => {
      const answer = await w.ask("bo", C.setCondition, {
        project: TIPS,
        needs: needs as never,
        reason: "So.",
        acknowledged: [],
        was: null,
      });
      return answer.ok ? "accepted" : [answer.code, answer.items];
    };
    const amount = { min: null, max: null, currency: "USD", kind: null, phase: null, from: null, to: null };
    assert.deepEqual(await tries(flowOf(lease), flowOf(lease, { share: 0 }), flowOf(lease, { amount })), [
      "need_malformed",
      ["1", "2"],
    ]);
    assert.deepEqual(await tries(flowOf(lease, { stages: ["paid", "audited"] })), ["stage_unknown", ["audited"]]);
    assert.deepEqual(await tries(flowOf(lease, { progression: "no-such-flow" as never })), [
      "progression_unknown",
      ["no-such-flow"],
    ]);
    assert.deepEqual(await tries(...Array.from({ length: 21 }, () => flowOf(lease))), ["too_many", undefined]);
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:z0917b — Pursuit record
  // canon:y4pt33 — Triage proposals and gaps
  "an open gap orders work, is told once for each need, and its closing is a measurement": async (state, env) => {
    const w = await world(state, env);
    const lease = await w.entity("contract", "Lease one");
    const order = await w.read("The order.");
    await w.flow("lease-payment");
    await w.place("lease-payment", lease, "ordered", order);
    await w.objective();
    await w.condition([flowOf(lease)]);
    await w.settle();
    const serves = C.openGapReader(w.projects);
    assert.deepEqual([serves(id(lease), TIPS), serves(order, null), serves(id(lease), MINE)], [true, true, false]);
    const resting = C.restingReader(w.projects)(null, 10);
    assert.deepEqual(resting?.sources, [{ document: order, project: TIPS }]);
    assert.deepEqual(await w.told(), ["project_gaps: stage"]);
    const [gap] = await w.items();
    assert.deepEqual([gap?.instances.map((one) => one.id), await w.told("cy")], [[lease], []]);
    await w.place("lease-payment", lease, "paid", await w.read("The receipt."));
    // What is told is worked out anew for its reader, though the consumer has not run since.
    assert.deepEqual(await w.told(), []);
    w.clock.advance(DAY);
    await w.settle();
    assert.equal(serves(id(lease), TIPS), false);
    const taken = async (who: "bo" | "cy") =>
      (
        await C.measurements(w.projects)(await w.as(who), {
          aspiration: "ASP-1" as never,
          projects: [TIPS],
          before: null,
          limit: 10,
        })
      )?.length;
    assert.deepEqual([await taken("bo"), await taken("cy")], [1, 0]);
  },
});

const paid = (concerns: string, document: string, figure: string, over: object) => ({
  figure,
  kind: "payment",
  phase: "actual",
  stage: "paid",
  adjusts: null,
  basis: "cash",
  period: { period: { value: "2026-03-01", precision: "day", zone: "America/Los_Angeles" }, fiscal: null },
  debtPart: null,
  payer: { stated: false },
  payee: { stated: false },
  balanceClass: null,
  buys: null,
  concerns: [concerns],
  source: { passage: { document, extent: { kind: "doc-para", ref: "¶1", para: 0 } } },
  method: "typed",
  inquiry: null,
  ...over,
});
