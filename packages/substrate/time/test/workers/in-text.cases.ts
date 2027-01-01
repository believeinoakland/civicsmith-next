// A day entered from a document whose passage doesn't give it: it is held, told so wherever it is told, and is none of the
// document's own dates.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptTimeProposal,
  askForDate,
  datedFactOf,
  datedFactsFor,
  holdEventFound,
  ownDaysOf,
  proposeToTime,
  readEvent,
  recordDatedFacts,
  registerDayReader,
} from "../../contract.ts";
import { act, document, finding, onPage, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a day that its passage doesn't give is held as entered, and is told so by every act and read, and as no date of the document's":
    async (s) => {
      const given: { days: readonly string[] | null } = { days: ["2026-09-14"] };
      const w = await world(s, {
        before: (time) =>
          void value(registerDayReader(time, async (_ctx, _passage, date) => given.days?.includes(date.value) ?? null)),
      });
      const doc = document(w);
      const requestedBy = finding(w, [doc]);
      const one = (day: string, page = 1) => ({
        ...{ passage: onPage(doc, page), kind: "issued", value: day, method: "typed" },
      });
      const record = async (day: string, page?: number) =>
        (await wrote(w, recordDatedFacts, { document: doc, requestedBy, facts: [one(day, page)] }))[0] ??
        assert.fail("it is held");
      const own = () => ownDaysOf(w.time, w.ctx.ann, [doc as never]);

      const mistyped = await record("2026-09-15");
      assert.deepEqual([mistyped.value.value, mistyped.inText], ["2026-09-15", false]);
      assert.deepEqual(own(), [null], "it is nobody's but the member's");
      assert.equal((await record("2026-09-14")).inText, true);
      assert.deepEqual(own(), ["2026-09-14"]);
      const asked = await wrote(w, askForDate, one("2026-09-16", 2));
      assert.equal(asked.inText, false);

      const found = { kind: "meeting", status: "scheduled", passage: onPage(doc, 3), directness: "direct" };
      const more = { where: null, concerns: [], within: null };
      const event = await wrote(w, holdEventFound, { ...found, ...more, date: one("2026-09-17", 3) });
      assert.deepEqual(
        event.attestations.map(({ inText }) => inText),
        [false],
      );
      const sent = { datedFact: { passage: onPage(doc, 4), kind: "issued", value: "2026-09-18" } };
      const { proposal } = value(await act(w, proposeToTime, { request: null, proposal: sent }, w.ctx.assistant));
      await wrote(w, acceptTimeProposal, { proposal, taken: { uptake: "as_proposed" } });

      // Its text is read anew and gives the day; what can't be told then takes nothing back.
      given.days = ["2026-09-15"];
      assert.equal((await record("2026-09-15")).inText, true);
      given.days = null;
      assert.equal((await record("2026-09-15")).inText, true);
      assert.equal((await record("2026-09-19", 5)).inText, null);
      const all = value(await act(w, datedFactsFor, { document: doc }));
      assert.deepEqual(all.map((fact) => [fact.value.value.slice(8), fact.inText]).sort(), [
        ["14", true],
        ["15", true],
        ["16", false],
        ["17", false],
        ["18", false],
        ["19", null],
      ]);
      assert.equal(datedFactOf(w.time, w.ctx.ann, asked.id)?.inText, false);
      assert.equal(value(await act(w, readEvent, { event: event.id })).attestations[0]?.inText, false);
    },
});
