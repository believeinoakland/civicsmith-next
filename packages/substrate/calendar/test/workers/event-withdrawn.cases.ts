// What a stage reads, and what the scan raises, once an event placed in it, after it, or in the one it is timed from was
// withdrawn as recorded by mistake: nobody is called late for that, until a member takes the event out.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { attest, bringEventBack, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareProgression,
  type LateStageAsked,
  lateStage,
  overdueRaised,
  placeInStage,
  readInstance,
  takeOutOfStage,
} from "../../contract.ts";
import {
  act,
  datedFact,
  document,
  entity,
  event,
  fireOnce,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const reason = "I read the wrong line.";
const WITHDRAWN = ["undetermined", "item_withdrawn"];

/** A body's meetings, whose minutes are due ten days after, and the audit of these. The world begins on 21 December. */
async function begun(w: World) {
  const stage = (key: string, after: readonly string[], timing: object | null = null) => ({
    ...{ key, name: key, after, holds: "any", timing, required: "always" },
  });
  const tenDays = { due: "after", amount: 10, unit: "days" };
  const stages = [stage("meeting", []), stage("minutes", ["meeting"], tenDays), stage("audit", ["minutes"])];
  const flow = { key: "meetings", name: "Meetings", follows: ["body"], stages, basis: null, revises: null };
  await wrote(w, declareProgression, flow);
  return async (body: string) => {
    const council = await entity(w, "body", body);
    const at = (stage: string, item: string) => ({
      ...{ progression: "meetings", entity: council, stage, item, reason: "It is so." },
    });
    return {
      council,
      at,
      /** Holds an event of a day and places it in a stage; answers its id. */
      place: async (stage: string, kind: string, on: string, concerns: readonly string[] = []) => {
        const { id } = await event(w, kind, on, concerns);
        await wrote(w, placeInStage, at(stage, id));
        return id as string;
      },
      /** How the minutes stand for a call, and why where that isn't known. */
      minutes: async (ctx: CallContext = w.ctx.ann) => {
        const read = value(await act(w, readInstance, { progression: "meetings", entity: council }, ctx));
        const one = read.stages.find((found) => found.stage === "minutes");
        return [one?.state, one?.why];
      },
      /** How many overdue stages of this body the scan has raised for a call. */
      raised: (ctx: CallContext = w.ctx.ann) =>
        value(overdueRaised(w.calendar, ctx, null, 50)).items.filter((one) => one.entity === council).length,
    };
  };
}

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:v0nj5a — An instance's grade, missing stages and overdue stages are derived on every read and never stored
  "a stage isn't called overdue, or missing, since what stood in it or after it was withdrawn, till that is taken out":
    async (s) => {
      const w = await world(s);
      const body = await begun(w);
      const own = await body("Harbor Council");
      await own.place("meeting", "meeting", "2026-12-01");
      const minutes = await own.place("minutes", "publication", "2026-12-05");
      assert.deepEqual(await own.minutes(), ["present", null]);
      await wrote(w, withdrawEvent, { event: minutes, reason });
      assert.deepEqual(await own.minutes(), WITHDRAWN);
      refusedWith(await act(w, placeInStage, own.at("audit", minutes)), "event_unknown");

      const later = await body("Parks Board");
      await later.place("meeting", "meeting", "2026-12-01");
      const audit = await later.place("audit", "publication", "2026-12-06");
      assert.deepEqual(await later.minutes(), ["missing", null]);
      await wrote(w, withdrawEvent, { event: audit, reason });
      assert.deepEqual(await later.minutes(), WITHDRAWN);

      await fireOnce(w);
      assert.deepEqual([own.raised(), later.raised()], [0, 0]);
      await wrote(w, takeOutOfStage, own.at("minutes", minutes));
      await wrote(w, takeOutOfStage, later.at("audit", audit));
      assert.deepEqual(
        [await own.minutes(), await later.minutes()],
        [
          ["overdue", null],
          ["overdue", null],
        ],
      );
      w.clock.set(Date.UTC(2026, 11, 22, 17, 0));
      await fireOnce(w);
      assert.deepEqual([own.raised(), later.raised()], [1, 1]);
    },

  // canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a stage timed from another meeting since the first was withdrawn isn't overdue by that one; one placed after it changes nothing":
    async (s) => {
      const w = await world(s);
      const body = await begun(w);
      const first = await body("Harbor Council");
      const wrong = await first.place("meeting", "meeting", "2026-12-15");
      await first.place("meeting", "meeting", "2026-12-01");
      assert.deepEqual(await first.minutes(), ["not_yet_due", null]);
      await wrote(w, withdrawEvent, { event: wrong, reason });
      assert.deepEqual(await first.minutes(), WITHDRAWN);

      const after = await body("Parks Board");
      await after.place("meeting", "meeting", "2026-12-01");
      await wrote(w, withdrawEvent, { event: await after.place("meeting", "meeting", "2026-12-15"), reason });
      assert.deepEqual(await after.minutes(), ["overdue", null]);
      await fireOnce(w);
      assert.deepEqual([first.raised(), after.raised()], [0, 1]);
      await wrote(w, bringEventBack, { event: wrong });
      assert.deepEqual(await first.minutes(), ["not_yet_due", null]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
  "where a limited paper still gives the first meeting, the scan raises nothing for whoever it was withdrawn for, and for whoever sees the paper by its day":
    async (s) => {
      const w = await world(s);
      const council = await (await begun(w))("Harbor Council");
      const meeting = await council.place("meeting", "meeting", "2026-12-02");
      const fact = await datedFact(w, document(w, true), "2026-12-02");
      await wrote(w, attest, { event: meeting, attestation: { datedFact: fact.id, passage: null } });
      await council.place("meeting", "meeting", "2026-12-01");
      await wrote(w, withdrawEvent, { event: meeting, reason }, w.ctx.bo);
      assert.deepEqual(await council.minutes(w.ctx.bo), WITHDRAWN);
      assert.deepEqual(await council.minutes(), ["overdue", null]);
      await fireOnce(w);
      assert.deepEqual([council.raised(w.ctx.bo), council.raised()], [0, 1]);
      await wrote(w, takeOutOfStage, council.at("meeting", meeting), w.ctx.bo);
      w.clock.set(Date.UTC(2026, 11, 22, 17, 0));
      await fireOnce(w);
      assert.deepEqual([council.raised(w.ctx.bo), council.raised()], [1, 1]);
    },

  // canon:jh23xx — A measured pattern: the legitimate form of what a verdict would be
  // canon:8ghvb1 — Undetermined is a first-class answer
  "minutes withdrawn that came in time leave the measure of lateness undetermined, for everybody alike, till they are taken out":
    async (s) => {
      const w = await world(s);
      const council = await (await begun(w))("Harbor Council");
      const scope = { entity: council.council, progression: "meetings" };
      const asked = { scope, since: null, asks: { stage: "minutes", days: 21 } } as unknown as LateStageAsked;
      const count = (ctx: CallContext) => {
        const read = lateStage(w.calendar).measure(ctx, asked, "2026-12-21T17:30:00Z" as Instant);
        return read === null ? null : [read.holds, read.of, read.undetermined];
      };
      const meeting = await council.place("meeting", "meeting", "2026-03-01");
      const inTime = await council.place("minutes", "publication", "2026-03-10", [meeting]);
      await council.place("minutes", "publication", "2026-04-30", [meeting]);
      assert.deepEqual(count(w.ctx.ann), [0, 1, 0]);
      await wrote(w, withdrawEvent, { event: inTime, reason });
      assert.deepEqual(
        [count(w.ctx.ann), count(w.ctx.bo)],
        [
          [0, 1, 1],
          [0, 1, 1],
        ],
      );
      await wrote(w, takeOutOfStage, council.at("minutes", inTime));
      assert.deepEqual(count(w.ctx.ann), [1, 1, 0]);

      // Another meeting withdrawn gives this one no minutes that name none, and takes from it none of its own.
      await council.place("minutes", "publication", "2026-03-11");
      const wrong = await council.place("meeting", "meeting", "2026-04-01");
      assert.deepEqual(count(w.ctx.ann), [1, 2, 1]);
      await wrote(w, withdrawEvent, { event: wrong, reason });
      assert.deepEqual(count(w.ctx.ann), [1, 1, 0]);
    },
});
