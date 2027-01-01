// What becomes of a frozen table of acts once one of them was withdrawn, as an event recorded by mistake.
import assert from "node:assert/strict";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { declareObligation, matchOccurrence } from "@civicsmith/substrate-obligations";
import { bringEventBack, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { freezeOccurrences, freezeUses, readTable } from "../../contract.ts";
import { act, attested, day, entity, event, heldUses, looked, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a frozen table of acts is read as it was once an act in it was withdrawn": async (s) => {
    const w = await world(s);
    const { events } = await heldUses(w, ["waiver"]);
    const uses = { powers: null, office: null, from: null, to: null, classBy: null, focus: null };
    const { key } = (await wrote(w, freezeUses, uses)).table;
    const rows = async () =>
      (await looked(w, readTable, { table: key, after: null, limit: 50 })).rows.items.map(({ cells }) => cells);
    const before = await rows();
    assert.equal(before.length, 1);
    const [used = assert.fail("the power was used")] = events;
    await wrote(w, withdrawEvent, { event: used.id, reason: "I read the wrong line." });
    assert.deepEqual(await rows(), before);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a frozen table that says it can't be told whether a duty was met, since the event matched to it was withdrawn, is read by whoever saw that by the same papers":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const office = await entity(w);
      const award = (await event(w, "award", "2026-02-02", [office])).id;
      const nobody = { obligee: null, actingFor: null, commitsTo: null, enforcer: null, observers: [], matter: null };
      const none = { reported: [], delegation: null, reviews: null, focus: null, exceptions: [] };
      const fields = {
        ...{ modality: "duty", obligor: office, ...nobody, ...none },
        performance: { act: "file the award", moneyFacts: [], reaches: [] },
        source: { kind: "dependency", why: "The board reads it before the money goes." },
        trigger: { kind: "event", eventKind: "award", entity: office },
        due: { basis: "window", date: day("2026-02-28") },
      };
      /** The table of a duty that a filing met which was withdrawn since, and the filing: known by Ann's word, which
       *  everybody sees, and, where asked, by a paper that Bo doesn't see too. */
      const frozen = async (isInPaper: boolean) => {
        const { obligation } = await wrote(w, declareObligation, { fields, clause: "§ 2: shall file each award" });
        const filing = (await event(w, "filing", "2026-02-16", [office])).id;
        if (isInPaper) await attested(w, filing, "2026-02-16", true);
        const occurrence = occurrenceKeyOf(obligation, "event", award);
        const match = { obligation, occurrence, event: filing, exception: null, payment: null };
        await wrote(w, matchOccurrence, { ...match, reason: "It was filed." });
        await wrote(w, withdrawEvent, { event: filing, reason: "I read the wrong line." });
        const asked = {
          asOf: "2026-03-09T16:00:00Z",
          from: "2026-01-01",
          to: "2026-03-08",
          classBy: null,
          focus: null,
        };
        return { key: (await wrote(w, freezeOccurrences, { ...asked, obligation })).table.key, filing };
      };
      const seen = async (table: string) =>
        Promise.all([ann, bo].map(async (ctx) => (await act(w, readTable, { table, after: null, limit: 1 }, ctx)).ok));
      const [byWord, byPaper] = [await frozen(false), await frozen(true)];
      assert.deepEqual(
        [await seen(byWord.key), await seen(byPaper.key)],
        [
          [true, true],
          [true, false],
        ],
      );
      // To Bo the filing stands again, and the duty reads as met.
      await wrote(w, bringEventBack, { event: byPaper.filing }, bo);
      assert.deepEqual(await seen(byPaper.key), [true, false]);
    },
});
