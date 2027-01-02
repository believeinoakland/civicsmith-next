// A calculation counts a frozen table of a duty's acts and is accepted as evidence of that duty. Frozen again the same acts
// are the same table, which now rests on that calculation too. Ann is in project A, and Bo isn't.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { OutsideReader } from "@civicsmith/kernel-passages";
import { freezeOccurrences, readTable } from "@civicsmith/substrate-datasets";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptCalculation,
  calculationsOutside,
  createCalculation,
  gradeFactsOf,
  readCalculation,
} from "../../contract.ts";
import {
  act,
  capture,
  captured,
  column,
  day,
  entity,
  expungeDocument,
  fireOnce,
  later,
  looked,
  occurrenceOf,
  PROJECT_A,
  refusedWith,
  statedEvent,
  table,
  value,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const asOf = "2026-03-09T16:00:00Z";

export const Cases = casesObject({
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a table that rests on a calculation which counts it is seen by all else that either takes, and so is the calculation":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const [office, letter] = [await entity(w), captured(w)];
      await statedEvent(w, letter, "award", "2026-02-02", [office]);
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
      later(w, 1);
      const evidenceOf = [{ obligation, occurrence: await occurrenceOf(w, obligation) }];
      const counted = async (over: string) => {
        const { id } = await wrote(w, createCalculation, {
          question: "How many were filed?",
          terms: { counts: "awards", population: null, definition: null, measuresOn: day("2026-02-20") },
          ...{ period: YEAR, kind: "count", inputs: [{ name: "n", ref: { table: over } }], recipe: null },
          ...{ threshold: null, methodNote: null, evidenceOf, focus: null },
        });
        await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
        return id;
      };
      const frozen = async (focus: string | null) => {
        const asked = { obligation, asOf, from: "2026-01-01", to: "2026-03-08", classBy: null, focus };
        return (await wrote(w, freezeOccurrences, asked)).table.key;
      };
      const first = await counted(value(await table(w, "office\r\nClerk\r\n", [column("office")])).written.key);
      const key = await frozen(PROJECT_A);
      const second = await counted(key);
      const ofTable = { table: key, after: null, limit: 50 };
      refusedWith(await act(w, readCalculation, { calculation: second }, bo), "calculation_unknown");
      refusedWith(await act(w, readTable, ofTable, bo), "table_unknown");

      assert.equal(await frozen(null), key);
      assert.equal((await looked(w, readCalculation, { calculation: second }, bo)).id, second);
      assert.equal((await looked(w, readTable, ofTable, bo)).table.key, key);
      const [one = assert.fail("the award set it off")] = (
        await looked(w, occurrencesOf, { obligation, asOf, from: null, to: null }, bo)
      ).occurrences;
      assert.deepEqual(
        [one.state, one.reason, one.evidence.map(({ calculation }) => calculation).toSorted()],
        ["undetermined", "measure_not_judged", [first, second].toSorted()],
      );
      const behind = () => value(gradeFactsOf(w.analysis, bo, second)).restsOn();
      const before = behind();
      assert.ok(before.some(({ documents }) => documents.some((document) => document === letter)));

      // Frozen once more, it rests on a calculation over a table of project A's too, of whose document Bo is told nothing.
      const ports = "office\r\nPorts\r\n";
      const address = capture(w, ports, true);
      const hidden = value(await table(w, ports, [column("office")], { capture: address }));
      await counted(hidden.written.key);
      assert.equal(await frozen(null), key);
      assert.deepEqual(behind(), before);

      // Once the letter that states the award's day is limited, what was counted over the table goes, and nothing else.
      const noneHidden = () => ({ hidden: false, lastHidden: null });
      const stands: OutsideReader = () => (id) => (id === letter ? "goes" : "apart");
      const asked = { documents: [letter as Id<string>], within: [PROJECT_A] as const, projects: [PROJECT_A] };
      const how = calculationsOutside(w.analysis, noneHidden, stands)(asked);
      assert.deepEqual(
        [first, second].map((id) => how(id)),
        ["apart", "goes"],
      );

      // Once that document is expunged, the calculation over it is gone, and what is behind the other is told still, to whoever
      // sees the whole record too.
      await expungeDocument(w, w.fakes.captures.get(address)?.document as string, { ground: "unlawful_to_hold" });
      later(w, 1);
      await fireOnce(w);
      assert.deepEqual(behind(), before);
      const [all = assert.fail("it has one input")] = value(
        gradeFactsOf(w.analysis, w.ctx.scheduler, second),
      ).restsOn();
      assert.deepEqual([all.whole, all.documents.includes(letter as never)], [false, true]);
    },
});
