// The order of two events where the day held for one gives none: it wasn't found in the words cited for it, or nothing took
// place on it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForDate,
  attest,
  holdEventFound,
  registerDayReader,
  relateEvents,
  sequence,
  setStatus,
} from "../../contract.ts";
import { act, document, event, onPage, refusedWith, testimony, value, world, wrote } from "./support.ts";

const UNTOLD = { order: "undetermined", by: null, precedes: null };
const BY_DATES = { order: "before", by: "dates", precedes: null };

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:rbda4a — "Precedes" is a cited order a member records only where the dates leave the order undetermined
  "a day that its words don't give orders nothing, so that a member may state the order, until another paper gives it":
    async (s) => {
      const given: { days: readonly string[] } = { days: [] };
      const w = await world(s, {
        before: (time) =>
          void value(registerDayReader(time, async (_ctx, _passage, date) => given.days.includes(date.value))),
      });
      const asRead = (doc: string) => ({
        ...{ passage: onPage(doc, 1), kind: "meeting", value: "2026-12-05", method: "I read it." },
      });
      const first = await event(w, "meeting", "2026-12-01");
      const doc = document(w);
      const later = await wrote(w, holdEventFound, {
        ...{ kind: "meeting", status: "scheduled", passage: onPage(doc, 2), date: asRead(doc), directness: "direct" },
        ...{ where: null, concerns: [], within: null },
      });
      const told = async () => value(await act(w, sequence, { a: first.id, b: later.id }));
      assert.deepEqual(await told(), UNTOLD);
      const stated = { from: first.id, to: later.id, kind: "precedes" };
      const { id } = await wrote(w, relateEvents, { ...stated, attestation: testimony("I was at both.") });
      assert.deepEqual(await told(), { order: "before", by: "precedes", precedes: { relation: id, agrees: null } });

      given.days = ["2026-12-05"];
      const fact = await wrote(w, askForDate, asRead(document(w)));
      await wrote(w, attest, { event: later.id, attestation: { datedFact: fact.id, passage: null } });
      assert.deepEqual(await told(), { order: "before", by: "dates", precedes: { relation: id, agrees: true } });
      refusedWith(
        await act(w, relateEvents, { ...stated, attestation: testimony("They were on one day.") }),
        "order_settled",
      );
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "nor does the day of an event that was canceled or put off": async (s) => {
    const w = await world(s);
    const first = await event(w, "meeting", "2026-12-01");
    for (const status of ["canceled", "postponed"]) {
      const later = await event(w, "meeting", "2026-12-08");
      const told = async () => value(await act(w, sequence, { a: first.id, b: later.id }));
      assert.deepEqual(await told(), BY_DATES);
      await wrote(w, setStatus, { event: later.id, status, attestation: testimony("It wasn't held.") });
      assert.deepEqual(await told(), UNTOLD, status);
    }
  },
});
