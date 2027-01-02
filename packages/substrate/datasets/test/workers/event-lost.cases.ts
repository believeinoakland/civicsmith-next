// What becomes of a frozen table of a duty's acts that says that it can't be told whether the duty was met, since Bo withdrew
// the filing that met it, which somebody else reads by a paper that he can't see, once another filing is joined into it.
import assert from "node:assert/strict";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { declareObligation, matchOccurrence } from "@civicsmith/substrate-obligations";
import { mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { freezeOccurrences, readTable } from "../../contract.ts";
import { act, attested, day, entity, event, later, world, wrote } from "./support.ts";

const reason = "I read the wrong line.";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a frozen table that rests on an event withdrawn for somebody is read still once another is joined into that, but where a row is that event":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const office = await entity(w);
      const of = async (kind: string, on: string) => (await event(w, kind, on, [office])).id;
      const award = await of("award", "2026-02-02");
      const filing = await of("filing", "2026-02-16");
      await attested(w, award, "2026-02-02", true);
      await attested(w, filing, "2026-02-16", true);
      const nobody = { obligee: null, actingFor: null, commitsTo: null, enforcer: null, observers: [], matter: null };
      const none = { reported: [], delegation: null, reviews: null, focus: null, exceptions: [] };
      const fields = {
        ...{ modality: "duty", obligor: office, ...nobody, ...none },
        performance: { act: "file the award", moneyFacts: [], reaches: [] },
        source: { kind: "dependency", why: "The board reads it before the money goes." },
        trigger: { kind: "event", eventKind: "award", entity: office },
        due: { basis: "window", date: day("2026-02-28") },
      };
      const { obligation } = await wrote(w, declareObligation, { fields, clause: "§ 2: shall file each award" });
      const occurrence = occurrenceKeyOf(obligation, "event", award);
      const match = { obligation, occurrence, event: filing, exception: null, payment: null };
      await wrote(w, matchOccurrence, { ...match, reason: "It was filed." });
      later(w, 1);
      await wrote(w, withdrawEvent, { event: filing, reason }, bo);
      const asked = { asOf: "2026-03-09T16:00:00Z", from: "2026-01-01", to: "2026-03-08", classBy: null, focus: null };
      const table = (await wrote(w, freezeOccurrences, { ...asked, obligation }, bo)).table.key;
      const isRead = async () => (await act(w, readTable, { table, after: null, limit: 1 }, bo)).ok;
      assert.equal(await isRead(), true);
      const joined = async (keep: string, absorb: string) => {
        later(w, 1);
        await wrote(w, mergeEvents, { keep, absorb, reason: "They are one." });
      };
      await joined(filing, await of("filing", "2026-02-10"));
      assert.equal(await isRead(), true, "the filing is named in no row");

      const second = await of("award", "2026-02-01");
      later(w, 1);
      await wrote(w, withdrawEvent, { event: award, reason }, bo);
      assert.equal(await isRead(), true);
      await joined(award, second);
      assert.equal(await isRead(), false, "its row names the award by an id that is the second's to him since");
    },
});
