// The overdue scan on the one scheduler alarm, and the feed of what it raised.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareProgression, overdueRaised, placeInStage } from "../../contract.ts";
import { DAY, entity, event, fireOnce, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  // canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
  // canon:jfns9s — Something is overdue on the local day, never on the day in universal time
  // canon:kgagp5 — An expected document that has not appeared by its due date is a dated fact about the body
  "the scan raises each stage overdue on the local day once, with its derivation, and raises nothing again": async (
    s,
  ) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await wrote(w, declareProgression, {
      key: "meetings",
      name: "Meetings",
      follows: ["body"],
      stages: [
        { key: "meeting", name: "meeting", after: [], holds: "one", timing: null, required: "always" },
        {
          key: "minutes",
          name: "minutes",
          after: ["meeting"],
          holds: "any",
          timing: { due: "after", amount: 10, unit: "days" },
          required: "always",
        },
      ],
      basis: null,
      revises: null,
    });
    const meeting = await event(w, "meeting", "2026-12-15");
    await wrote(w, placeInStage, { progression: "meetings", entity: council, stage: "meeting", item: meeting.id });
    await fireOnce(w);
    assert.deepEqual(overdueRaised(w.time, w.ctx.ann, null, 10).items, [], "not yet overdue on 21 December");
    w.clock.advance(5 * DAY);
    const report = await fireOnce(w);
    assert.ok(report.ran.includes("overdue-scan" as never));
    const raised = overdueRaised(w.time, w.ctx.ann, null, 10);
    assert.deepEqual(raised.items, [
      {
        progression: "meetings",
        entity: council,
        stage: "minutes",
        day: "2026-12-26",
        derivation: {
          from: meeting.id,
          fromWhen: { value: "2026-12-15", precision: "day", zone: "America/Los_Angeles" },
          timing: { due: "after", amount: 10, unit: "days" },
          due: { value: "2026-12-25", precision: "day", zone: "America/Los_Angeles" },
        },
      },
    ]);
    w.clock.advance(DAY);
    await fireOnce(w);
    assert.equal(overdueRaised(w.time, w.ctx.ann, null, 10).items.length, 1, "raised once");
    assert.deepEqual(overdueRaised(w.time, w.ctx.ann, raised.next, 10), { items: [], next: raised.next });
  },
});
