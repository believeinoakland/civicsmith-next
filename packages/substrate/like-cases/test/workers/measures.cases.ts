// Measures over tables that a member froze: asked, calculated and read back; the acts behind one by a column of people;
// what a calculation goes by; and who is told nothing.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CalculationId, InputRef } from "@civicsmith/substrate-analysis";
import {
  declareTable,
  freezeOccurrences,
  freezeSet,
  freezeUses,
  recordDraw,
  type SetKey,
  type TableKey,
} from "@civicsmith/substrate-datasets";
import { addIdentifier } from "@civicsmith/substrate-entities";
import { stateNoneOfAct, stateOfAct } from "@civicsmith/substrate-office-acts";
import {
  askForDate,
  attest,
  holdEvent,
  mergeEvents,
  readEvent,
  relateEvents,
  setStatus,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, TIPS, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { keptFromOf } from "@civicsmith/world/substrate-analysis";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  actsBehind,
  composeMeasure,
  type MeasureOf,
  measureColumns,
  measureFor,
  readMeasure,
  whatCalculationTells,
  whatItTells,
} from "../../contract.ts";
import { calculated, eventOn, inputOf, likeCasesOf, obligationOf, POWER, page, useOf, world } from "./world.ts";

const USES = { powers: null, office: null, from: "2026-01-01", to: null, classBy: null, focus: null };
const DENIED: MeasureOf = { kind: "outcome_share", ended: ["denied"] };
const testimony = { testimony: { basis: "The clerk said so.", date: null } };

/** Makes a measure and the calculation of it, as a member does. */
async function measured(w: World, table: string, measures: MeasureOf, within: readonly object[] = []) {
  const { give } = await w.done("ann", composeMeasure, { asked: { table, measures, within } });
  return calculated(w, give);
}
const shareOf = ({ results }: Awaited<ReturnType<typeof calculated>>) =>
  "figure" in results.value ? Number((results.value.figure as { readonly value?: string }).value) : results.value;

/** A day that a document gives, as a fact that an event can rest on. */
async function datedBy(w: World, document: string, on: string) {
  const value = { value: on, precision: "day", zone: "America/Los_Angeles" };
  const asked = { passage: page(document), kind: "meeting", value, method: "read" };
  const { id } = await w.done("ann", askForDate, asked as never);
  return { datedFact: id, passage: null };
}

/** An office with a power. */
async function using(w: World) {
  const office = await entity(w, "office", "Town Clerk");
  return { office, power: await obligationOf(w, office, POWER) };
}

/** The acts of a table by people of whom a captured list says the group. */
async function byGroup(w: World, groups: Readonly<Record<string, string>>) {
  const list = `number,group\r\n${Object.entries(groups)
    .map((one) => `${one.join(",")}\r\n`)
    .join("")}`;
  const { bytes } = await bring(w, list);
  const column = { type: "string", role: null, resolves: null, unit: null, combinedMeasure: false, locale: null };
  const declared = await w.done("ann", declareTable, {
    capture: sha256(bytes),
    extent: { whole: "file" },
    columns: [
      { ...column, name: "number", role: "entity_key", resolves: { space: "person" } },
      { ...column, name: "group" },
    ],
    header: ["number", "group"],
    vintage: null,
    focus: null,
  });
  const classBy = { by: "table", table: declared.key, column: "group", ofPeople: true };
  return (await w.done("ann", freezeUses, { ...USES, classBy })).table.key;
}
/** A person whom an identifier names. */
async function person(w: World, name: string, number: string | null) {
  const id = await entity(w, "person", name);
  const valid = { valid: { from: "2000-01-01", to: "2099-12-31", precision: "day" } };
  if (number !== null)
    await w.done("ann", addIdentifier, { entity: id, space: "person", value: number, valid, basis: null });
  return id;
}

export const Cases = casesObject({
  // canon:5bxtm2 — How often like cases ended alike is counted among the acts that have a like
  // canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
  // canon:xw0xb7 — Groups in a measure of what offices did stand in no order of merit
  "a measure is calculated as it was asked, and what is behind it adds up to its result": async (state, env) => {
    const w = world(state, env);
    const of = await using(w);
    const [zoe, abe] = [await entity(w, "person", "Zoe Quill"), await entity(w, "person", "Abe Marsh")];
    const decided = (on: string, who: string, how: string | null, reason: string | null = null) =>
      useOf(w, of, on, [who], how, reason);
    await decided("2026-02-01", zoe, "granted", "Hardship.");
    const reversed = await decided("2026-02-02", zoe, "denied", "Hardship.");
    const kept = await decided("2026-03-01", abe, "denied", "No plan.");
    await decided("2026-03-02", abe, "denied");
    await decided("2026-03-03", abe, "granted");
    await decided("2026-03-04", abe, null);
    const later = await eventOn(w, "order", "2026-03-05", [of.office]);
    const undone = await eventOn(w, "order", "2026-03-06", [of.office]);
    for (const [from, to] of [
      [later, reversed],
      [undone, kept],
    ])
      await w.done("ann", relateEvents, { from, to, kind: "reverses", attestation: testimony } as never);
    await w.done("ann", setStatus, {
      ...{ event: undone, status: "canceled", attestation: { testimony: { basis: "It was called off.", date: null } } },
    } as never);
    const { key } = (await w.done("ann", freezeUses, USES)).table;

    const told = await w.done("ann", measureColumns, { table: key });
    assert.equal(told.by, "decision");
    assert.deepEqual(
      told.columns.filter(({ ofPeople }) => ofPeople).map(({ column }) => column),
      ["reason"],
    );
    const alike = { kind: "consistency", alike: ["subject"] } as const;
    const composed = await w.done("ann", composeMeasure, { asked: { table: key, measures: alike, within: [] } });
    assert.deepEqual(composed.give.period, {
      value: "2026-01-01/2026-03-04",
      precision: "edtf",
      zone: "America/Halifax",
    });
    const consistency = await calculated(w, composed.give);
    assert.equal(shareOf(consistency), 0.6);
    const read = await w.done("ann", readMeasure, { of: { calculation: consistency.id }, by: null });
    assert.deepEqual([read.acts.all, read.acts.counted, read.acts.beside.takenBack], [6, 5, 1]);
    assert.deepEqual(read.acts.apart, [{ why: "ending_not_told", acts: 1 }]);
    const groups = [
      { values: [zoe], acts: 2, endings: ["granted", "denied"].map((ended) => ({ ended, acts: 1 })), commonest: null },
      {
        values: [abe],
        acts: 3,
        endings: [
          { ended: "granted", acts: 1 },
          { ended: "denied", acts: 2 },
        ],
        commonest: "denied",
      },
    ].sort((one, other) => ((one.values[0] as string) < (other.values[0] as string) ? -1 : 1));
    assert.deepEqual(read.behind, { like: groups, tied: { groups: 1, acts: 2 }, more: 0 });

    // Those that ended otherwise, in one group, by a column.
    const within = [{ column: "subject", value: abe }];
    const otherwise = {
      table: key,
      measures: { kind: "outcome_share", ended: ["granted", "granted_in_part"] },
      within,
    };
    const by = await w.done("ann", readMeasure, { of: { asked: otherwise }, by: "month" });
    const more = { before: null, untold: 0, ofPeople: false, more: 0 };
    assert.deepEqual(by.behind, { by: [{ value: "2026-03", part: 1, of: 3 }], ...more });

    const change = await measured(w, key, { kind: "before_after", ended: ["denied"], day: "2026-03-01" });
    const since = value(measureFor(likeCasesOf(w), await w.as("ann"), change.id as CalculationId, "act"));
    assert.deepEqual(since.behind, {
      ...more,
      by: [{ value: "waiver", part: 2, of: 3 }],
      before: [{ value: "waiver", part: 1, of: 2 }],
    });
    const repeated = await measured(w, key, { kind: "reasons_repeated" });
    const words = await w.done("ann", readMeasure, { of: { calculation: repeated.id }, by: null });
    assert.deepEqual(words.behind, { wordings: [{ reason: "Hardship.", acts: 2 }], more: 0 });
    assert.equal(shareOf(await measured(w, key, { kind: "waiver_share" })), 1);
    assert.deepEqual((await measured(w, key, { kind: "reasons_missing" })).results.denominator, {
      ...{ value: "3", sign: "+", precision: "exact" },
    });

    // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    const refused = await w.ask("ann", readMeasure, { of: { calculation: consistency.id }, by: "month" });
    assert.ok(!refused.ok && refused.code === "measure_refused");
    const [why] = refused.facts ?? [];
    assert.equal(why !== undefined && "code" in why && why.code, "tells_its_own");
  },

  // canon:7xt021 — People of whom no group is stated are counted, as "not stated"
  // canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
  "the acts behind a share are told by a column of people, each once with its person, as they are read today": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const of = await using(w);
    const [ann, ben, eve] = [
      await person(w, "Ann Tarn", "P100"),
      await person(w, "Ben Ruiz", "P200"),
      await person(w, "Eve Ito", null),
    ];
    const first = await useOf(w, of, "2026-02-01", [ann], "denied", "Hardship.");
    const second = await useOf(w, of, "2026-02-02", [ben], "granted", "Hardship.");
    const both = await useOf(w, of, "2026-02-03", [ann, ben], "granted", "No plan.");
    const last = await useOf(w, of, "2026-03-01", [eve], "denied");
    const { document } = await bring(w, "Denied on 1 March 2026.\n");
    await w.done("ann", attest, { event: last, attestation: await datedBy(w, document, "2026-03-01") });
    await w.done("ann", stateNoneOfAct, { act: { power: of.power, event: last }, part: "reason", document });
    const key = await byGroup(w, { P100: "Black", P200: "White" });
    const like = likeCasesOf(w);
    const ctx = await w.as("ann");
    const behind = (calculation: { readonly id: string }, by = "subject_class") =>
      actsBehind(like, ctx, calculation.id as CalculationId, by);
    const row = (act: string, counts: number, is: object, person: string | null) => ({ act, counts, is, person });
    const none = { none: "not_stated" };

    const share = await measured(w, key, DENIED);
    const all = [
      row(first, 0, { value: "Black" }, ann),
      row(second, 1, { value: "White" }, ben),
      row(both, 1, { value: "Black; White" }, null),
      row(last, 0, none, eve),
    ];
    const inOrder = (acts: readonly { readonly act: string }[]) =>
      [...acts].sort((one, other) => (one.act < other.act ? -1 : 1));
    const told = value(behind(share));
    assert.deepEqual([inOrder(told.acts), told.numbers], [inOrder(all), 2]);
    const silent = value(behind(share, "reason")).acts.find(({ act }) => act === last);
    assert.deepEqual(silent?.is, none, "that none is stated isn't told as a reason that can't be told");
    // Whether one group may be told is judged beside the others.
    const black = [{ column: "subject_class", value: "Black" }];
    const within = await measured(w, key, DENIED, black);
    assert.deepEqual(inOrder(value(behind(within)).acts), inOrder(all));
    const change = value(
      behind(await measured(w, key, { kind: "before_after", ended: ["denied"], day: "2026-03-01" })),
    );
    assert.deepEqual([change.numbers, change.acts.find(({ act }) => act === last)?.counts], [4, 2]);
    const reasons = value(behind(await measured(w, key, { kind: "reasons_repeated" }), "reason"));
    assert.deepEqual(
      inOrder(reasons.acts),
      inOrder([
        row(first, 0, { value: "Hardship." }, ann),
        row(second, 0, { value: "Hardship." }, ben),
        row(both, 1, { value: "No plan." }, null),
      ]),
    );

    const why = (read: ReturnType<typeof behind>) => {
      if (read.ok) return "told";
      const [fact] = (read as { readonly facts?: readonly { readonly code?: string }[] }).facts ?? [];
      return fact?.code ?? read.code;
    };
    const consistency = await measured(w, key, { kind: "consistency", alike: ["month"] });
    assert.deepEqual(
      [why(behind(consistency)), why(behind(share, "decider")), why(behind(within, "reason"))],
      ["no_part_of_its_own", "not_of_people", "two_of_people"],
    );
    await w.done("ann", mergeEvents, { keep: first, absorb: second, reason: "One act, entered twice." });
    assert.equal(why(behind(share)), "acts_moved");
  },

  // canon:75fk2q — A figure over how a duty's occurrences stand stays inside the team
  // canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
  "what a calculation goes by is told of a duty's states and of people, by a member's own steps and through another calculation too":
    async (state, env) => {
      const w = world(state, env);
      const of = await using(w);
      await useOf(w, of, "2026-02-01", [await person(w, "Ann Tarn", "P100")], "denied", "Hardship.");
      const uses = await byGroup(w, { P100: "Black" });
      const duty = await obligationOf(w, of.office, {
        modality: "duty",
        performance: { act: "post the award", moneyFacts: [], reaches: [] },
        trigger: { kind: "event", eventKind: "award", entity: of.office },
        due: { basis: "window", date: { value: "2026-02-28", precision: "day", zone: "America/Los_Angeles" } },
      });
      await eventOn(w, "award", "2026-02-02", [of.office]);
      const { table } = await w.done("ann", freezeOccurrences, {
        ...{ obligation: duty, asOf: "2026-03-09T16:00:00Z", from: "2026-01-01", to: "2026-03-08" },
        ...{ classBy: null, focus: null },
      });
      const like = likeCasesOf(w);
      const ctx = await w.as("ann");
      const told = ({ id }: { readonly id: string }) => value(whatItTells(like, ctx, id as CalculationId));
      const states = await measured(w, table.key, { kind: "outcome_share", ended: ["overdue"] });
      assert.equal(shareOf(states), 1);
      assert.deepEqual(told(states), { states: true, people: [], declared: [], measured: true, ofActs: true });
      assert.deepEqual(told(await measured(w, uses, DENIED)), {
        states: false,
        people: [],
        declared: [],
        measured: true,
        ofActs: true,
      });
      const reasons = { table: uses as TableKey, column: "reason" };
      const missing = await measured(w, uses, { kind: "reasons_repeated" });
      assert.deepEqual(told(missing), { states: false, people: [reasons], declared: [], measured: true, ofActs: true });

      const period = { value: "2026", precision: "edtf", zone: "America/Los_Angeles" };
      const acts = inputOf("mine", { table: uses as TableKey });
      const own = await calculated(w, {
        kind: "count",
        period,
        inputs: [acts],
        recipe: {
          method: "bio-calc/2",
          inputs: [{ name: "mine", kind: "table" }],
          steps: [
            { as: "groups", op: "group", from: "mine", by: ["subject_class"], measure: { op: "count" } },
            { as: "many", op: "count", from: "groups" },
          ],
          output: "many",
        },
      });
      const race = { table: uses as TableKey, column: "subject_class" };
      assert.deepEqual(told(own), { states: false, people: [race], declared: [], measured: false, ofActs: true });
      const over = await calculated(w, {
        kind: "difference",
        period,
        inputs: [inputOf("one", { calculation: own.id }), inputOf("other", { calculation: states.id })],
        recipe: {
          method: "bio-calc/1",
          inputs: ["one", "other"].map((name) => ({ name, kind: "figure" })),
          steps: [{ as: "apart", op: "difference", a: "one", b: "other" }],
          output: "apart",
        },
      });
      assert.deepEqual(told(over), { states: true, people: [race], declared: [], measured: false, ofActs: true });
      assert.deepEqual(await w.done("ann", whatCalculationTells, { calculation: over.id }), told(over));
      // Under a measure's kind a member's own steps are no measure.
      const { give } = await w.done("ann", composeMeasure, { asked: { table: uses, measures: DENIED, within: [] } });
      const mine = await calculated(w, {
        ...give,
        recipe: {
          ...give.recipe,
          steps: give.recipe.steps.map((one) =>
            one.as === "counted" ? { ...one, where: [{ field: "covered", test: "eq", value: "yes" }] } : one,
          ),
        },
      } as never);
      assert.equal(await w.refused("ann", readMeasure, { of: { calculation: mine.id }, by: null }), "not_a_measure");
    },

  // canon:75fk2q — A figure over how a duty's occurrences stand stays inside the team
  // canon:g8fs3a — No member picks the acts by which the use of a policy is counted, and what a count leaves out is said with it
  "what is counted over a sample drawn from a table of acts, or over events that a member picked, is told as of acts, and so is what takes it in; one over documents or duties isn't":
    async (state, env) => {
      const w = world(state, env);
      const of = await using(w);
      const event = await useOf(w, of, "2026-02-01", [await entity(w, "person", "Ann Example")], "denied");
      const [part] = (await w.done("ann", readEvent, { event })).participants;
      const { document } = await bring(w, "The fee was not waived.\n");
      const { key } = (await w.done("ann", freezeUses, USES)).table;
      const setOf = async (...ids: readonly unknown[]) =>
        (await w.done("ann", freezeSet, { query: "What was picked.", ids, focus: null } as never)).key;
      const period = { value: "2026", precision: "edtf", zone: "America/Los_Angeles" };
      const counted = async (kind: "count" | "estimate", ref: InputRef) =>
        calculated(w, {
          ...{ kind, period, inputs: [inputOf("drawn", ref)] },
          recipe: {
            method: "bio-calc/1",
            inputs: [{ name: "drawn", kind: "table" }],
            steps: [{ as: "n", op: "count", from: "drawn" }],
            output: "n",
          },
        });
      const estimated = async (from: string) => {
        const asked = { set: from, n: 1, seed: "s", question: "Was it answered?", focus: null };
        return counted("estimate", { draw: (await w.done("ann", recordDraw, asked as never)).key });
      };
      const overActs = await estimated(key);
      const takesIt = await calculated(w, {
        ...{ kind: "difference", period, inputs: [inputOf("one", { calculation: overActs.id })] },
        recipe: {
          method: "bio-calc/1",
          inputs: [{ name: "one", kind: "figure" }],
          steps: [{ as: "none", op: "difference", a: "one", b: "one" }],
          output: "none",
        },
      });
      const ctx = await w.as("ann");
      const ofActs = async ({ id }: { readonly id: string }) =>
        value(whatItTells(likeCasesOf(w), ctx, id as CalculationId)).ofActs;
      assert.deepEqual([await ofActs(overActs), await ofActs(takesIt)], [true, true]);
      const both = async (set: SetKey) => [
        await ofActs(await counted("count", { set })),
        await ofActs(await estimated(set)),
      ];
      assert.deepEqual(await both(await setOf(document, event)), [true, true]);
      assert.deepEqual(await both(await setOf(part?.id)), [true, true]);
      assert.deepEqual(await both(await setOf(document, of.power)), [false, false]);
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "of a table whose words are kept the assistant is told nothing, and one that a call may not see is none": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const of = await using(w);
    const event = await useOf(w, of, "2026-02-01", [], "denied");
    const { document } = await bring(w, "Hardship was shown.\n", { limitedTo: [TIPS] });
    // Nor is it told by a number that an act it can't see took one back.
    const open = (await w.done("ann", freezeUses, USES)).table.key;
    const hidden = await w.done("ann", holdEvent, {
      ...{ kind: "order", status: "scheduled", attestation: await datedBy(w, document, "2026-02-02") },
      ...{ where: null, concerns: [of.office], within: null },
    });
    await w.done("ann", relateEvents, { from: hidden.id, to: event, kind: "reverses", attestation: testimony });
    const takenBack = async (who: "bo" | "dee") =>
      (await w.done(who, readMeasure, { of: { asked: { table: open, measures: DENIED, within: [] } }, by: null })).acts
        .beside.takenBack;
    assert.deepEqual([await takenBack("bo"), await takenBack("dee")], [1, 0]);
    const act = { power: of.power, event };
    const cites = page(document);
    await w.done("ann", stateOfAct, { act, says: { part: "reason" }, said: "by_office", words: "Hardship", cites });
    const { key } = (await w.done("ann", freezeUses, USES)).table;
    const { id } = await measured(w, key, DENIED);
    const asked = { table: key, measures: DENIED, within: [] };
    const answers = async (who: Parameters<World["refused"]>[0]) => [
      await w.refused(who, composeMeasure, { asked }),
      await w.refused(who, composeMeasure, { asked: { ...asked, measures: { kind: "consistency", alike: ["none"] } } }),
      await w.refused(who, measureColumns, { table: key }),
      await w.refused(who, readMeasure, { of: { asked }, by: null }),
      await w.refused(who, readMeasure, { of: { calculation: id }, by: null }),
      await w.refused(who, whatCalculationTells, { calculation: id }),
    ];
    const ai = aiIn(TIPS);
    const told = ["accepted", "measure_refused", "accepted", "accepted", "accepted", "accepted"];
    assert.deepEqual([await answers(ai), await answers("bo")], [told, told]);
    assert.deepEqual(await answers("dee"), [
      ...new Array(4).fill("table_unknown"),
      "calculation_unknown",
      "calculation_unknown",
    ]);
    keptFromOf(w).from = (ctx) => (one) => (ctx.class === "assistant" && one === document ? () => true : null);
    assert.deepEqual(await answers(ai), new Array(6).fill("not_a_session"));
    assert.deepEqual(await answers("bo"), told);
  },
});
