// The text by which a package above learns that events were put right: another after each such act, and after no other.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attest,
  bringEventBack,
  eventsMoved,
  mergeEvents,
  partEvents,
  readEvent,
  splitEvent,
  withdrawEvent,
} from "../../contract.ts";
import { act, event, testimony, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "it is another once two are joined, parted or split, and once one is withdrawn or brought back, and the same after an event is recorded, attested or read":
    async (s) => {
      const w = await world(s);
      const told: string[] = [eventsMoved(w.time)];
      const [one, other] = [await event(w), await event(w, "meeting", "2026-12-08")];
      const attested = await wrote(w, attest, { event: one.id, attestation: testimony("I heard.", "2026-12-01") });
      value(await act(w, readEvent, { event: one.id }));
      assert.equal(eventsMoved(w.time), told[0]);
      const reason = "They are so.";
      const last = attested.attestations.at(1)?.id ?? assert.fail("it is attested twice");
      for (const put of [
        () => wrote(w, mergeEvents, { keep: one.id, absorb: other.id, reason }),
        () => wrote(w, partEvents, { event: other.id, theirs: [], reason }),
        () => wrote(w, splitEvent, { event: one.id, attestations: [last], reason }),
        () => wrote(w, withdrawEvent, { event: one.id, reason }),
        () => wrote(w, bringEventBack, { event: one.id }),
      ]) {
        await put();
        told.push(eventsMoved(w.time));
      }
      assert.equal(new Set(told).size, 6);
    },
});
