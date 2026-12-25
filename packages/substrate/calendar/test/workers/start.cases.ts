// Starting calendar: its kind registered with the dimensions' registry, its slots closing at its first served call, and
// what a second start meets.
import assert from "node:assert/strict";
import { dimensions } from "@civicsmith/kernel-dimension";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  CALENDAR_PACKAGE,
  readProgression,
  registerGoverningLines,
  registerInForceResolver,
  registerLiveDeadlines,
  stageKinds,
  startCalendar,
} from "../../contract.ts";
import { act, refusedWith, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
  "calendar registers one kind, of what is placed in a stage, graded with a hub bound of 1,000": async (s) => {
    const w = await world(s);
    assert.equal(stageKinds(w.calendar).placed, "placed_in_stage");
    const entry = dimensions(w.reader).find((d) => d.owner === CALENDAR_PACKAGE.name);
    assert.equal(entry?.relationshipKinds.length, 1);
    assert.ok(entry?.relationshipKinds.every((k) => k.graded && k.hubBound === 1000 && k.class === "evidenced"));
  },

  "every slot takes its filler before calendar serves, a one-filler slot once, and none after the first call served":
    async (s) => {
      const w = await world(s, {
        before: (calendar) => {
          value(registerInForceResolver(calendar, () => ({ ok: true, value: null })));
          refusedWith(
            registerInForceResolver(calendar, () => ({ ok: true, value: null })),
            "slot_closed",
            "one filler",
          );
          value(registerGoverningLines(calendar, []));
          refusedWith(registerGoverningLines(calendar, []), "slot_closed");
          value(registerLiveDeadlines(calendar, "obligations", () => ({ ok: true, value: [] })));
          refusedWith(
            registerLiveDeadlines(calendar, "obligations", () => ({ ok: true, value: [] })),
            "source_name_taken",
          );
        },
      });
      await act(w, readProgression, { key: "meetings", version: null });
      refusedWith(
        registerLiveDeadlines(w.calendar, "action", () => ({ ok: true, value: [] })),
        "slot_closed",
      );
    },

  "a second start meets the registrations the first made, and is refused naming the kernel and its code": async (s) => {
    let again: ReturnType<typeof startCalendar> | null = null;
    await world(s, { before: (_calendar, _entities, start) => (again = startCalendar(start)) });
    assert.deepEqual(again, {
      ok: false,
      code: "registration_refused",
      kernel: "dimension",
      kernelCode: "dimension_registered",
    });
  },
});
