// What the scan raises where members read different days of one event, each by the papers they see: whoever is told that a
// stage is overdue reads it so, and whoever reads it so is told.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { read, run, sql } from "@civicsmith/kernel-store";
import { attest, holdEvent, registerDayReader } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareProgression,
  dischargeStage,
  overdueRaised,
  placeInStage,
  readInstance,
  takeOutOfStage,
} from "../../contract.ts";
import { RAISED } from "../../src/tables.ts";
import {
  act,
  datedFact,
  document,
  entity,
  fireOnce,
  heldApart,
  PROJECT_A,
  PROJECT_B,
  value,
  type World,
  whole,
  world,
  writing,
  wrote,
} from "./support.ts";

/** A paper's day, and the project it is limited to, if any. */
type Paper = readonly [on: string, to?: Id<string>];

/** Bodies' meetings, whose minutes are due ten days after. The world begins on 21 December. */
async function begun(w: World) {
  const stage = { holds: "any", required: "always" };
  const stages = [
    { ...stage, key: "meeting", name: "meeting", after: [], timing: null },
    {
      ...stage,
      key: "minutes",
      name: "minutes",
      after: ["meeting"],
      timing: { due: "after", amount: 10, unit: "days" },
    },
  ];
  const flow = { key: "meetings", name: "Meetings", follows: ["body"], stages, basis: null, revises: null };
  await wrote(w, declareProgression, flow);
  const bodies = new Map<string, string>();
  const { admin } = w.ctx;
  const told = (ctx: CallContext) =>
    value(overdueRaised(w.calendar, ctx, null, 50))
      .items.map(({ entity: body, derivation }) => [bodies.get(body) ?? "", derivation.fromWhen.value])
      .sort();
  return {
    body: async (label: string) => {
      const body = await entity(w, "body", label);
      bodies.set(body, label);
      return body as string;
    },
    given: async ([on, to]: Paper) => ({
      datedFact: (await datedFact(w, document(w, to ?? false), on, "meeting", "B", 1, admin)).id,
      passage: null,
    }),
    /** Holds a meeting by what attests it, the first of which governs, and places it. */
    met: async (body: string, first: object, ...others: readonly object[]) => {
      const meeting = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
      const { id } = await wrote(w, holdEvent, { ...meeting, attestation: first }, admin);
      for (const attestation of others) await wrote(w, attest, { event: id, attestation }, admin);
      const at = { progression: "meetings", entity: body, stage: "meeting", item: id, reason: "It is so." };
      await wrote(w, placeInStage, at, admin);
    },
    told,
    /** The bodies whose minutes a member is told are overdue, and those whose minutes they read overdue. */
    both: async (ctx: CallContext) => {
      const overdue: string[] = [];
      for (const [body, label] of bodies) {
        const { stages } = value(await act(w, readInstance, { progression: "meetings", entity: body }, ctx));
        if (stages.some(({ state }) => state === "overdue")) overdue.push(label);
      }
      return [told(ctx).map(([label]) => label), overdue.sort()];
    },
  };
}

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
  "each member is told that a stage is overdue by the day they read of the meeting, whatever day a paper that they can't see gives":
    async (s) => {
      const w = await world(s);
      const { body, given, met, told, both } = await begun(w);
      const held = async (label: string, first: Paper, ...others: readonly Paper[]) => {
        const id = await body(label);
        const governs = await given(first);
        const rest: object[] = [];
        for (const one of others) rest.push(await given(one));
        await met(id, governs, ...rest);
        return id;
      };
      // The same day by both, and a second meeting, by which nobody may be told that the minutes are late.
      const council = await held("Council", ["2026-12-15", PROJECT_A], ["2026-12-15"]);
      await met(council, await given(["2026-12-01"]));
      await held("Parks", ["2026-12-15", PROJECT_A], ["2026-12-01"]);
      await held("Port", ["2026-12-15", PROJECT_A], ["2026-12-01", PROJECT_B], ["2026-12-15"]);
      await held("School", ["2026-12-01", PROJECT_A], ["2026-12-02"]);
      await fireOnce(w);
      assert.deepEqual(told(w.ctx.ann), [["School", "2026-12-01"]]);
      assert.deepEqual(told(w.ctx.bo), [
        ["Parks", "2026-12-01"],
        ["School", "2026-12-02"],
      ]);
      const sight = { projects: [PROJECT_B], skeleton: [], administers: false };
      assert.deepEqual(told({ ...w.ctx.bo, sight } as unknown as CallContext), [
        ["Parks", "2026-12-01"],
        ["Port", "2026-12-01"],
        ["School", "2026-12-02"],
      ]);
      for (const ctx of [w.ctx.ann, w.ctx.bo]) {
        const [raised, reads] = await both(ctx);
        assert.deepEqual(raised, reads);
      }
    },

  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  // canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
  "what was raised while one day alone was held of a meeting ends at the next scan for whoever reads another, and a position made of it stays good":
    async (s) => {
      const w = await world(s);
      const { body, given, met, told } = await begun(w);
      const council = await body("Council");
      await met(council, await given(["2026-12-15", PROJECT_A]), await given(["2026-12-15"]));
      await met(council, await given(["2026-12-01"]));
      await fireOnce(w);
      const [row, ...others] = value(read(heldApart(s), sql`SELECT position, observed FROM ${RAISED}`));
      assert.equal(others.length, 0);
      const observed = JSON.parse(String(row?.observed));
      assert.equal(observed.anchors.length, 3);
      observed.anchors.splice(1, 1);
      writing(s, (tx) => {
        value(run(tx, sql`UPDATE ${RAISED} SET observed = ${JSON.stringify(observed)}`));
      });
      assert.deepEqual(told(w.ctx.bo), [["Council", "2026-12-01"]], "as it was held before");
      const { next } = value(overdueRaised(w.calendar, w.ctx.bo, null, 10));

      w.clock.set(Date.UTC(2026, 11, 22, 17, 0));
      await fireOnce(w);
      assert.deepEqual([told(w.ctx.bo), told(w.ctx.ann)], [[], []]);
      assert.deepEqual(value(overdueRaised(w.calendar, w.ctx.bo, next, 10)), { items: [], next });

      w.clock.set(Date.UTC(2026, 11, 26, 17, 0));
      await fireOnce(w);
      const late = [["Council", "2026-12-15"]];
      assert.deepEqual([told(w.ctx.bo), told(w.ctx.ann)], [late, late]);
      const rows = value(read(heldApart(s), sql`SELECT position FROM ${RAISED}`));
      assert.equal(rows.length, 3, "one for the day that both papers give");
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a day not found in the paper that gives it times a stage for those alone who see another paper that gives it":
    async (s) => {
      const reader: { gives: boolean | null } = { gives: false };
      const w = await world(s, {
        before: (_calendar, _entities, { time }) => void value(registerDayReader(time, async () => reader.gives)),
      });
      const { body, given, met, told, both } = await begun(w);
      const council = await body("Council");
      const unfound = await given(["2026-12-01"]);
      reader.gives = null;
      await met(council, unfound, await given(["2026-12-01", PROJECT_A]));
      await met(council, await given(["2026-12-02"]));
      await fireOnce(w);
      assert.deepEqual(told(w.ctx.ann), [["Council", "2026-12-01"]]);
      assert.deepEqual(told(w.ctx.bo), [["Council", "2026-12-02"]]);
      assert.deepEqual(await both(w.ctx.bo), [["Council"], ["Council"]]);
    },

  // canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a stage is told as overdue no more once a scan finds something placed in it, for whoever sees that, or finds it excused or gone, and anew once that is taken out":
    async (s) => {
      const w = await world(s);
      const { body, given, met, told, both } = await begun(w);
      const bodies = [await body("Council"), await body("Parks"), await body("Port")];
      for (const one of bodies) await met(one, await given(["2026-12-01"]));
      const scan = async (day: number) => {
        w.clock.set(Date.UTC(2026, 11, day, 17, 0));
        await fireOnce(w);
      };
      const agree = async () => {
        for (const ctx of [w.ctx.ann, w.ctx.bo]) {
          const [raised, reads] = await both(ctx);
          assert.deepEqual(raised, reads);
        }
      };
      await fireOnce(w);
      const { items, next } = value(overdueRaised(w.calendar, w.ctx.ann, null, 10));
      assert.equal(items.length, 3);

      const [council, parks, port] = bodies.map((one) => ({ progression: "meetings", entity: one, stage: "minutes" }));
      const reason = "It is so.";
      const minutes = { ...council, item: document(w), reason };
      await wrote(w, placeInStage, minutes);
      await wrote(w, placeInStage, { ...parks, item: document(w, PROJECT_A), reason });
      await wrote(w, dischargeStage, { ...port, document: document(w), reason });
      await scan(22);
      assert.deepEqual([told(w.ctx.ann), told(w.ctx.bo)], [[], [["Parks", "2026-12-01"]]]);
      await agree();

      await wrote(w, takeOutOfStage, minutes);
      await scan(23);
      const anew = value(overdueRaised(w.calendar, w.ctx.ann, next, 10)).items.map(({ entity: one }) => one);
      assert.deepEqual(anew, [bodies[0]]);
      await agree();

      const meeting = { key: "meeting", name: "meeting", after: [], holds: "any", timing: null, required: "always" };
      const basis = { statement: "No minutes are kept.", cites: whole(document(w)) };
      const without = { key: "meetings", name: "Meetings", follows: ["body"], stages: [meeting], basis, revises: 1 };
      await wrote(w, declareProgression, without);
      await scan(24);
      assert.deepEqual([told(w.ctx.ann), told(w.ctx.bo)], [[], []]);
    },
});
