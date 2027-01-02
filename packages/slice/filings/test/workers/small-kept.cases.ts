// A letter that says how many people of a race there were, fewer than ten, where what tells it was added, changed or fell
// since, or is kept from who approves.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { recordConsequence } from "@civicsmith/slice-breach-effects";
import { readDetermination } from "@civicsmith/slice-determinations";
import { acceptCalculation, createCalculation, occurrenceEvidence } from "@civicsmith/substrate-analysis";
import { declareTable } from "@civicsmith/substrate-datasets";
import {
  declareObligation,
  occurrencesOf,
  registerOccurrenceEvidence,
  reviseObligation,
} from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { cited, concluded } from "@civicsmith/world/slice-inquiry";
import { analysisOf } from "@civicsmith/world/substrate-analysis";
import { entity } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { preparedOf } from "@civicsmith/world-actions";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { DRAFTS_FORGETTERS } from "@civicsmith/world-drafts";
import { findingOf, mark } from "./cited.ts";
import { prepare, refusals } from "./saying.ts";
import { opened, words, world } from "./world.ts";

const FOUR = "4 Black applicants asked for a permit.";
type Given = { readonly hidden?: boolean; readonly evidenceOf?: readonly object[] };
/** How many Black applicants a list has that a member brought, four of them, beside so many others. */
async function four(w: World, others: number, { hidden = false, evidenceOf = [] }: Given = {}): Promise<string> {
  const rows = `Race\r\n${"Black\r\n".repeat(4)}${"White\r\n".repeat(others)}`;
  const { bytes } = await bring(w, rows, { limitedTo: hidden ? [DUES] : null });
  const column = { type: "string", role: null, resolves: null, unit: null, combinedMeasure: false, locale: null };
  const { key } = await w.done("ann", declareTable, {
    ...{ capture: sha256(bytes), extent: { whole: "file" }, columns: [{ ...column, name: "Race" }] },
    ...{ header: ["Race"], vintage: null, focus: null },
  } as never);
  const { id } = await w.done("ann", createCalculation, {
    question: "How many asked for a permit?",
    terms: { counts: "applicants", population: null, definition: null, measuresOn: null },
    period: { value: "2025", precision: "edtf", zone: "America/Halifax" },
    kind: "count",
    inputs: [{ name: "a", ref: { table: key } }],
    recipe: {
      method: "bio-calc/2",
      inputs: [{ name: "a", kind: "table" }],
      steps: [
        { as: "some", op: "select", from: "a", where: [{ field: "Race", test: "eq", value: "Black" }] },
        { as: "n", op: "count", from: "some" },
      ],
      output: "n",
    },
    ...{ threshold: null, methodNote: null, evidenceOf, focus: null },
  } as never);
  return id;
}
const SMALL = [["sentence_small_count", FOUR]];
const WITHHELD = [["text_withheld", FOUR]];
/** For which of the two an approval would be refused now, each with the sentences that it is about. */
const told = async (w: World, text: string, who: Who = "ann") =>
  (await refusals(w, text, who)).flatMap(({ code, sentences }) =>
    code === "sentence_small_count" || code === "text_withheld" ? [[code, ...sentences]] : [],
  );
const falls = (w: World): void => {
  preparedOf(w).held = { ...preparedOf(w).held, stands: () => ({ is: "void" }) as never };
};

export const Cases = casesObject({
  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  "no letter says fewer than ten of a race by a calculation that was cited for the finding after it was concluded":
    async (state, env) => {
      const w = world(state, env, { forgetters: DRAFTS_FORGETTERS });
      const office = await entity(w, "office", "Harbour Master");
      const { question, asked: finding } = await findingOf(w);
      const { text } = await prepare(w, await opened(w, office), FOUR, {
        marks: [mark(FOUR, { cites: [{ finding }] })],
      });
      assert.deepEqual(await told(w, text), []);
      await cited(w, question, { target: { kind: "calculation", calculation: await four(w, 11) } } as never);
      assert.deepEqual(await told(w, text), SMALL);
    },

  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "one that measured a duty is told still once the duty falls due by another day, and withheld from who may not see the duty":
    async (state, env) => {
      const w = world(state, env, { forgetters: DRAFTS_FORGETTERS });
      value(registerOccurrenceEvidence(obligationsOf(w), "analysis", occurrenceEvidence(analysisOf(w))));
      const office = await entity(w, "office", "Harbour Master");
      const { document } = await bring(w, "The season opens in May.", { limitedTo: [DUES] });
      const day = (on: string) => ({ value: on, precision: "day", zone: "America/Halifax" });
      const { obligation } = await w.done("ann", declareObligation, {
        clause: "Before the season opens.",
        fields: {
          ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, commitsTo: null, exceptions: [] },
          performance: { act: "publish the lease", moneyFacts: [], reaches: [] },
          source: { kind: "dependency", why: "The season opens after it." },
          trigger: { kind: "date", date: day("2026-04-01") },
          due: { basis: "window", date: day("2026-04-17") },
          ...{ enforcer: null, observers: [], matter: { document }, reported: [], delegation: null, reviews: null },
          focus: null,
        },
      } as never);
      const window = { obligation, asOf: "2026-12-22T09:30:00Z", from: null, to: null };
      const [one] = (await w.done("ann", occurrencesOf, window)).occurrences;
      const occurrence = one?.key ?? assert.fail("no occurrence");
      const { question, asked: finding } = await findingOf(w);
      const target = { kind: "occurrence", obligation, occurrence };
      await cited(w, question, { target } as never, { limited: true });
      const marks = [mark(FOUR, { cites: [{ finding }] })];
      const { text } = await prepare(w, await opened(w, office), FOUR, { marks });
      // Once the finding falls its legs are judged no more, so nothing but the measure is left to tell of.
      falls(w);
      assert.deepEqual([await told(w, text), await told(w, text, "bo")], [[], []]);
      const calculation = await four(w, 12, { evidenceOf: [{ obligation, occurrence }] });
      await w.done("ann", acceptCalculation, { calculation, reason: "It is so." });
      assert.deepEqual([await told(w, text), await told(w, text, "bo")], [SMALL, WITHHELD]);
      const changes = { trigger: { kind: "date", date: day("2026-04-02") } };
      await w.done("ann", reviseObligation, { obligation, changes, reason: "It opened a day later." });
      assert.deepEqual([await told(w, text), await told(w, text, "bo")], [SMALL, WITHHELD]);
    },

  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nor by a question by which a member said how much harm was done, and one that gives the harm is withheld from who may not see it though the determination fell":
    async (state, env) => {
      const w = world(state, env, { forgetters: DRAFTS_FORGETTERS });
      const { determination, norm, office } = await oneOfEach(w);
      const harm = (extent: object) =>
        w.done("ann", recordConsequence, {
          determination,
          states: {
            ...{ norm, portion: null, period: { from: null, to: null }, followsBy: null },
            affected: { is: "class", says: words("Applicants for a permit"), entity: null },
            measure: { in: "people" },
            extent,
          },
        } as never);
      const { document } = await bring(w, "Some were turned away.");
      const { question } = await concluded(w, "How many were turned away?", "Some were.", document);
      await cited(w, question, { target: { kind: "calculation", calculation: await four(w, 13) } } as never);
      const how = words("By our own count.");
      await harm({ state: "assessed", least: "4", most: "4", how, restsOn: [{ question }] });
      const action = await opened(w, office, { tier: "file_freely" });
      const { text } = await prepare(w, action, FOUR, { marks: [mark(FOUR, { cites: [{ determination }] })] });
      assert.deepEqual(await told(w, text, "bo"), SMALL);
      await harm({ state: "computed", from: { calculation: await four(w, 14, { hidden: true }) } });
      falls(w);
      const read = await w.done("ann", readDetermination, { determination });
      assert.notEqual(read.determination.standing.is, "live");
      assert.deepEqual([await told(w, text), await told(w, text, "bo")], [SMALL, WITHHELD]);
    },
});
