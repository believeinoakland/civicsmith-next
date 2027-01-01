// A letter that says how many people of a race there were, fewer than ten, by where the list came from.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { declareTable } from "@civicsmith/substrate-datasets";
import { declareObligation, occurrencesOf, registerOccurrenceEvidence } from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";
import { preparedOf } from "@civicsmith/world-actions";
import { DRAFTS_FORGETTERS } from "@civicsmith/world-drafts";
import { beforeApproving } from "../../contract.ts";
import { findingOf, mark } from "./cited.ts";
import { approve, prepare, refusals, revise } from "./saying.ts";
import { opened, world } from "./world.ts";

/** The applicants of a list by their race, counted by a member. */
async function byRace(w: World, bytes: Uint8Array): Promise<string> {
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
      steps: [{ as: "n", op: "group", from: "a", by: ["Race"], measure: { op: "count" } }],
      output: "n",
    },
    ...{ threshold: null, methodNote: null, evidenceOf: [], focus: null },
  } as never);
  return id;
}
const rows = (white: number) => `Race\r\n${"Black\r\n".repeat(4)}${"White\r\n".repeat(white)}`;

export const Cases = casesObject({
  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  "a letter that says fewer than ten of a race by their number isn't approved where the list wasn't public, and is where it was or the number is wider":
    async (state, env) => {
      const w = world(state, env, { forgetters: DRAFTS_FORGETTERS });
      const office = await entity(w, "office", "Harbour Master");
      const four = "4 Black applicants asked for a permit.";
      const wide = (white: number) => `${white} White applicants asked for a permit.`;
      const letter = async (calculation: string, white: number) => {
        const { asked } = await findingOf(w, { also: [{ target: { kind: "calculation", calculation } }] });
        const said = (...sentences: readonly string[]) => ({
          words: sentences.join("\n\n"),
          marks: sentences.map((one) => mark(one, { cites: [{ finding: asked }] })),
        });
        const { words, marks } = said(four, wide(white));
        const { text } = await prepare(w, await opened(w, office), words, { marks });
        return { text, said };
      };
      const stays = async (text: string) =>
        (await w.done("ann", beforeApproving, { text })).stays.map(({ sentence }) => sentence);

      const mine = await letter(await byRace(w, (await bring(w, rows(15))).bytes), 15);
      assert.deepEqual(await refusals(w, mine.text), [{ code: "sentence_small_count", sentences: [four], blanks: [] }]);
      // No reason lets it stand, so none is asked for.
      assert.deepEqual(await stays(mine.text), [wide(15)]);
      const { words, marks } = mine.said("Fewer than ten Black applicants asked for a permit.", wide(15));
      await revise(w, mine.text, words, { marks });
      assert.deepEqual(await refusals(w, mine.text), []);

      const { bytes } = await capture(w, "https://port.example.gov/asked", rows(16));
      const open = await letter(await byRace(w, bytes), 16);
      assert.deepEqual(await stays(open.text), [four, wide(16)]);
      await approve(w, open.text);
    },

  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  "nor is one whose number measures a duty beneath the finding, and no more once that finding stands no longer": async (
    state,
    env,
  ) => {
    const w = world(state, env, { forgetters: DRAFTS_FORGETTERS });
    let measure: string | null = null;
    const source = () => {
      const one = { calculation: measure, when: null, grade: null, current: true, meets: null };
      return { ok: true, value: { evidence: measure === null ? [] : [one], removed: [] } } as never;
    };
    value(registerOccurrenceEvidence(obligationsOf(w), "analysis", source));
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
        ...{ enforcer: null, observers: [], matter: null, reported: [], delegation: null, reviews: null, focus: null },
      },
    } as never);
    const window = { obligation, asOf: "2026-12-22T09:30:00Z", from: null, to: null };
    const [occurrence] = (await w.done("ann", occurrencesOf, window)).occurrences;
    const key = occurrence?.key ?? assert.fail("no occurrence");
    const { asked } = await findingOf(w, { also: [{ target: { kind: "occurrence", obligation, occurrence: key } }] });
    const four = "4 Black applicants asked for a permit.";
    const marks = [mark(four, { cites: [{ finding: asked }] })];
    const { text } = await prepare(w, await opened(w, office), four, { marks });
    const small = async () =>
      (await refusals(w, text)).filter(({ code }) => code === "sentence_small_count").map(({ sentences }) => sentences);
    measure = await byRace(w, (await bring(w, rows(15))).bytes);
    assert.deepEqual(await small(), [[four]]);
    preparedOf(w).held = { ...preparedOf(w).held, stands: () => ({ is: "void" }) as never };
    assert.deepEqual(await small(), [[four]]);
  },
});
