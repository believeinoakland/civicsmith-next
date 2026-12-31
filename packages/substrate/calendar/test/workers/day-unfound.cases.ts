// A stage timed from a meeting whose day the passage cited for it was found not to give: by such a day nothing is overdue,
// and nothing counts as late.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { holdEvent, registerDayReader } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareProgression, lateStage, overdueRaised, placeInStage, workOutDeadline } from "../../contract.ts";
import { act, datedFact, document, entity, event, fireOnce, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:fb5vpr — Lateness and anomalies of sequence are calculations with a denominator from the registry, raised as "Noticed", never as violations
  "no minutes are overdue, or late, by the day of a meeting that its paper was found not to give": async (s) => {
    const given: { gives: boolean | null } = { gives: null };
    const w = await world(s, {
      before: (_calendar, _entities, { time }) => void value(registerDayReader(time, async () => given.gives)),
    });
    const minutes = { key: "minutes", name: "minutes", after: ["meeting"], holds: "any", required: "always" };
    await wrote(w, declareProgression, {
      ...{ key: "meetings", name: "Meetings", follows: ["body"], basis: null, revises: null },
      stages: [
        { key: "meeting", name: "meeting", after: [], holds: "one", timing: null, required: "always" },
        { ...minutes, timing: { due: "after", amount: 10, unit: "days" } },
      ],
    });
    const place = (body: string, stage: string, item: string) =>
      wrote(w, placeInStage, { progression: "meetings", entity: body, stage, item, reason: "It is so." });
    /** A body's meeting of 1 December, by a paper. */
    const met = async (label: string) => {
      const body = await entity(w, "body", label);
      const { id } = await wrote(w, holdEvent, {
        ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { datedFact: (await datedFact(w, document(w), "2026-12-01")).id, passage: null },
      });
      await place(body, "meeting", id);
      return { body, meeting: id };
    };
    const told = async (gives: boolean | null) => {
      given.gives = gives;
      const bare = await met(`Harbor Council ${gives}`);
      const { body, meeting } = await met(`Port Board ${gives}`);
      await place(body, "minutes", (await event(w, "publication", "2026-12-20", [meeting])).id);
      const asked = {
        scope: { entity: body, progression: "meetings" },
        since: null,
        asks: { stage: "minutes", days: 10 },
      };
      const late = lateStage(w.calendar).measure(w.ctx.ann, asked, "2026-12-21T17:30:00Z" as Instant);
      const asks = { from: meeting, rule: "minutes_due", office: null, on: null };
      const { due, stands, why } = value(await act(w, workOutDeadline, asks));
      return { bare: bare.body, late, deadline: { due, stands, why } };
    };
    const may = await told(null);
    const unfound = await told(false);
    assert.deepEqual(may.late, { holds: 1, of: 1, undetermined: 0 }, "it may be the paper's");
    assert.deepEqual(unfound.late, { holds: 0, of: 1, undetermined: 1 });
    assert.deepEqual(may.deadline, { due: "2026-12-11", stands: "after", why: null });
    assert.deepEqual(unfound.deadline, { due: null, stands: "undetermined", why: "anchor_undated" });
    await fireOnce(w);
    const { items } = value(overdueRaised(w.calendar, w.ctx.ann, null, 10));
    assert.deepEqual(
      items.map(({ stage, entity: body }) => [stage, body]),
      [["minutes", may.bare]],
    );
  },
});
