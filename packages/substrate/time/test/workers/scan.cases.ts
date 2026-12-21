// The overdue scan on the one scheduler alarm, and the feed of what it raised.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareProgression, holdEvent, overdueRaised, placeInStage } from "../../contract.ts";
import { datedFact, document, entity, event, fireOnce, type World, world, wrote } from "./support.ts";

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
    await minutesFlow(w);
    const meeting = await event(w, "meeting", "2026-12-15");
    await wrote(w, placeInStage, { progression: "meetings", entity: council, stage: "meeting", item: meeting.id });
    await fireOnce(w);
    assert.deepEqual(overdueRaised(w.time, w.ctx.ann, null, 10).items, [], "not yet overdue on 21 December");
    w.clock.set(Date.UTC(2026, 11, 26, 3, 0));
    await fireOnce(w);
    assert.deepEqual(
      overdueRaised(w.time, w.ctx.ann, null, 10).items,
      [],
      "26 December in universal time is still 25 December in Harbor Town: not overdue",
    );
    w.clock.set(Date.UTC(2026, 11, 26, 8, 30));
    const report = await fireOnce(w);
    assert.ok(report.ran.includes("overdue-scan" as never), "due again on the next local day");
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
    w.clock.set(Date.UTC(2026, 11, 27, 9, 0));
    await fireOnce(w);
    assert.equal(overdueRaised(w.time, w.ctx.ann, null, 10).items.length, 1, "raised once");
    assert.deepEqual(overdueRaised(w.time, w.ctx.ann, raised.next, 10), { items: [], next: raised.next });
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what the scan raised is read only where the call may see the item it was timed from and its when": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await minutesFlow(w);
    const hidden = document(w, true);
    const fact = await datedFact(w, hidden, "2026-12-01");
    const meeting = await wrote(w, holdEvent, {
      kind: "meeting",
      status: "scheduled",
      attestation: { datedFact: fact.id, passage: null },
      where: null,
      concerns: [],
      within: null,
    });
    await wrote(w, placeInStage, { progression: "meetings", entity: council, stage: "meeting", item: meeting.id });
    await fireOnce(w);
    const seen = overdueRaised(w.time, w.ctx.ann, null, 10);
    assert.deepEqual(
      seen.items.map((item) => [item.stage, item.derivation.from]),
      [["minutes", meeting.id]],
    );
    const unseen = overdueRaised(w.time, w.ctx.bo, null, 10);
    assert.deepEqual(unseen, { items: [], next: seen.next }, "read past, never shown");
  },
});

/** Declares a flow whose minutes are due ten days after the meeting. */
async function minutesFlow(w: World): Promise<void> {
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
}
