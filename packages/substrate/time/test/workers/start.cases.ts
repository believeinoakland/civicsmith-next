// Starting time: its kinds registered with the dimensions' registry and walked by traverse, its slots closing at its
// first served call, its work kind, and what a second start meets.
import assert from "node:assert/strict";
import { dimensions } from "@civicsmith/kernel-dimension";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  eventKinds,
  readEvent,
  registerFollowReader,
  registerHypothesisTest,
  registerTimelineSource,
  startTime,
  TIME_PACKAGE,
  TIME_WORK_KIND,
} from "../../contract.ts";
import { act, refusedWith, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
  "time registers one kind per role, concerns and one per relation, each graded with a hub bound of 1,000": async (
    s,
  ) => {
    const w = await world(s);
    const kinds = eventKinds(w.time);
    assert.equal(kinds.roles.voted, "event_voted");
    assert.equal(kinds.relations.within, "event_within");
    assert.equal(kinds.concerns, "event_concerns");
    const entry = dimensions(w.reader).find((d) => d.owner === TIME_PACKAGE.name);
    assert.equal(entry?.relationshipKinds.length, 16 + 1 + 7);
    assert.ok(entry?.relationshipKinds.every((k) => k.graded && k.hubBound === 1000 && k.class === "evidenced"));
    assert.equal(TIME_WORK_KIND.name, "time_proposal");
    assert.equal(TIME_WORK_KIND.vouches, false);
  },

  "every slot takes its filler before time serves, a one-filler slot once, and none after the first call served":
    async (s) => {
      const w = await world(s, {
        hypothesisTest: false,
        followReader: false,
        before: (time) => {
          value(registerTimelineSource(time, "money", () => ({ ok: true, value: [] })));
          refusedWith(
            registerTimelineSource(time, "money", () => ({ ok: true, value: [] })),
            "source_name_taken",
          );
          refusedWith(
            registerTimelineSource(time, "Money!", () => ({ ok: true, value: [] })),
            "source_name_taken",
          );
          value(registerHypothesisTest(time, () => false));
          refusedWith(
            registerHypothesisTest(time, () => false),
            "slot_closed",
          );
          value(registerFollowReader(time, () => ({ ok: true, value: true })));
          refusedWith(
            registerFollowReader(time, () => ({ ok: true, value: true })),
            "slot_closed",
          );
        },
      });
      await act(w, readEvent, { event: "EVT-2026-abcdefghijklmnop" });
      refusedWith(
        registerTimelineSource(w.time, "action", () => ({ ok: true, value: [] })),
        "slot_closed",
      );
    },

  "a second start meets the registrations the first made, and is refused naming the kernel and its code": async (s) => {
    let again: ReturnType<typeof startTime> | null = null;
    await world(s, { before: (_time, _entities, start) => (again = startTime(start)) });
    assert.deepEqual(again, {
      ok: false,
      code: "registration_refused",
      kernel: "record",
      kernelCode: "row_kind_taken",
    });
  },
});
