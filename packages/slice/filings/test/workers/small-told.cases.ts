// What is told of a small number in an approved letter, over a count of people by race that whoever approved it doesn't see:
// to them nothing, and to an owner who sees it a To-do.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { acceptCalculation, createCalculation, occurrenceEvidence } from "@civicsmith/substrate-analysis";
import { declareTable } from "@civicsmith/substrate-datasets";
import { declareObligation, occurrencesOf, registerOccurrenceEvidence } from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, value, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import { entity } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { DRAFTS_FORGETTERS } from "@civicsmith/world-drafts";
import { FILINGS_PACKAGE } from "../../contract.ts";
import { findingOf, mark } from "./cited.ts";
import { approve, prepare, revise } from "./saying.ts";
import { opened, world } from "./world.ts";

const FOUR = "4 Black applicants asked for a permit.";
const FEWER = "Fewer than ten Black applicants asked for a permit.";

export const Cases = casesObject({
  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an approved letter that says fewer than ten of a race by a count its approver doesn't see is told to an owner who sees it, until it is written anew":
    async (state, env) => {
      const w = world(state, env, { forgetters: DRAFTS_FORGETTERS });
      value(registerOccurrenceEvidence(obligationsOf(w), "analysis", occurrenceEvidence(analysisOf(w))));
      const office = await entity(w, "office", "Harbour Master");
      const day = (on: string) => ({ value: on, precision: "day", zone: "America/Halifax" });
      const { obligation } = await w.done("ann", declareObligation, {
        clause: "Before the season opens.",
        fields: {
          ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, commitsTo: null, exceptions: [] },
          performance: { act: "publish the lease", moneyFacts: [], reaches: [] },
          source: { kind: "dependency", why: "The season opens after it." },
          trigger: { kind: "date", date: day("2026-04-01") },
          due: { basis: "window", date: day("2026-04-17") },
          ...{ enforcer: null, observers: [], matter: null, reported: [], delegation: null, reviews: null },
          focus: null,
        },
      } as never);
      const window = { obligation, asOf: "2026-12-22T09:30:00Z", from: null, to: null };
      const [one] = (await w.done("ann", occurrencesOf, window)).occurrences;
      const occurrence = one?.key ?? assert.fail("no occurrence");

      const { asked: finding } = await findingOf(w, {
        also: [{ target: { kind: "occurrence", obligation, occurrence } }],
      });

      const rows = `Race\r\n${"Black\r\n".repeat(4)}${"White\r\n".repeat(11)}`;
      const { bytes } = await bring(w, rows, { limitedTo: [DUES] });
      const column = { type: "string", role: null, resolves: null, unit: null, combinedMeasure: false, locale: null };
      const { key } = await w.done("ann", declareTable, {
        ...{ capture: sha256(bytes), extent: { whole: "file" }, columns: [{ ...column, name: "Race" }] },
        ...{ header: ["Race"], vintage: null, focus: null },
      } as never);
      const { id: calculation } = await w.done("ann", createCalculation, {
        question: "How many asked for a permit?",
        terms: { counts: "applicants", population: null, definition: null, measuresOn: null },
        period: { value: "2025", precision: "edtf", zone: "America/Halifax" },
        kind: "count",
        inputs: [{ name: "a", ref: { table: key } }],
        recipe: {
          method: "bio-calc/2",
          inputs: [{ name: "a", kind: "table" }],
          steps: [{ as: "n", op: "group", from: "a", by: ["Race"], measure: { op: "count" } }],
          output: "n",
        },
        ...{ threshold: null, methodNote: null, evidenceOf: [{ obligation, occurrence }], focus: null },
      } as never);
      await w.done("ann", acceptCalculation, { calculation, reason: "It is so." });

      const marks = (sentence: string) => [mark(sentence, { cites: [{ finding }] })];
      const fed = async (who: Who) => (await w.items(who, FILINGS_PACKAGE)).map(({ summary }) => summary.code);
      const { text } = await prepare(w, await opened(w, office), FOUR, { marks: marks(FOUR), who: "bo" });
      assert.deepEqual(await fed("ann"), [], "nobody approved it yet");
      await approve(w, text, "bo");
      assert.deepEqual([await fed("bo"), await fed("ann")], [["approved_unsent"], ["approved_small_count"]]);

      await revise(w, text, FEWER, { marks: marks(FEWER), who: "bo" });
      await approve(w, text, "bo");
      assert.deepEqual([await fed("bo"), await fed("ann")], [["approved_unsent"], []]);
    },
});
