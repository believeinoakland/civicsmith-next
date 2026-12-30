// The events that a draft leaves out of the case's timeline.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { world } from "./support.ts";

export const Cases = casesObject({
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "an event left out reads as unseen to who may not see it, who keeps it by its key and can't guess at it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start();
    assert.equal((await w.shown(draft)).parts.timeline_out.words, null);
    const [open, hidden] = [{ event: "EVT-1" }, { event: "EVT-SECRET" }];
    await w.write(draft, { timeline_out: [hidden, open] });
    const chosen = (await w.shown(draft)).parts.timeline_out.words ?? [];
    assert.deepEqual(
      chosen.map(({ event }) => event),
      ["EVT-SECRET", "EVT-1"],
    );
    w.copies.hidden.add("SECRET");
    const [first, second] = (await w.shown(draft)).parts.timeline_out.words ?? [];
    assert.deepEqual([first, second], [{ key: chosen[0]?.key, event: { unseen: true } }, chosen[1]]);
    const kept = { key: String(first?.key) };
    for (const [timeline_out, code, place] of [
      [[kept, hidden], "cite_unknown", 1],
      [[open, { event: "EVT-SECRET-2" }], "cite_unknown", 1],
      [[open, { key: String(second?.key) }], "too_many", 1],
      [[open, open], "too_many", 1],
      [[{ key: "entry-none" }], "entry_unknown", 0],
    ] as const)
      assert.deepEqual(await w.toldOf(draft, { timeline_out }), { code, part: "timeline_out", place });
    const { stamp } = (await w.shown(draft)).parts.timeline_out;
    await w.write(draft, { timeline_out: [kept, open] });
    assert.equal((await w.shown(draft)).parts.timeline_out.stamp, stamp);
    // Put back into the timeline, it is among them no more.
    await w.write(draft, { timeline_out: [kept] });
    w.copies.hidden.clear();
    assert.deepEqual((await w.shown(draft)).parts.timeline_out.words, [chosen[0]]);
  },
});
