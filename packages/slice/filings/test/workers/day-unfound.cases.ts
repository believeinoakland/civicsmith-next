// What a letter says of a day that the passage cited for it was found not to give: nothing, by a blank or by a sentence.
import assert from "node:assert/strict";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { daysReadOf } from "@civicsmith/world/substrate-time";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { judged } from "@civicsmith/world-determinations/cases";
import { beforePreparing } from "../../contract.ts";
import { Eyes } from "../../src/sight.ts";
import { occurrenceTexts } from "../../src/worked-out.ts";
import { codes, mark } from "./cited.ts";
import { stateOf } from "./kept.ts";
import { OWN, prepare } from "./saying.ts";
import { opened, world } from "./world.ts";

/** An event of an office on a day, by a paper; `gives` says whether that paper gives the day, `null` for that it can't be
 *  told. */
async function heldOn(w: World, kind: string, office: string, on: string, gives: boolean | null) {
  daysReadOf(w).gives = () => gives;
  const { document } = await bring(w, "The harbour master let a lease.");
  const its = { document, extent: paragraph(0) };
  const value = { value: on, precision: "day", zone: "America/Halifax" };
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind, status: "scheduled", passage: its, directness: "direct", where: null, concerns: [office], within: null },
    date: { passage: its, kind: "issued", value, method: "read" },
  } as never);
  return { document, event: id as string };
}

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  "the day of an act that no paper gives fills no blank, and a sentence that says it isn't borne out": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const told = async (gives: boolean | null) => {
      const { document, event } = await heldOn(w, "discretion", one.office, "2026-05-01", gives);
      const determination = await judged(
        w,
        {
          ...{ project: one.project, event, office: one.office, rule: one.rule },
          shownBy: [await passage(w, document, 0)],
          findings: [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: one.question }],
        },
        "unclear",
      );
      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      const action = await opened(w, one.office, { tier: "file_freely", rests });
      const { blanks } = await w.done("ann", beforePreparing, { action, purpose: OWN });
      const day = blanks.find(({ name }) => name === "act_day");
      const said = "The lease was let on May 1, 2026.";
      const { sentences } = await prepare(w, action, said, { marks: [mark(said, { cites: [{ determination }] })] });
      return [day?.value ?? (day !== undefined && "why" in day && day.why), sentences.map(codes)];
    };
    assert.deepEqual(await told(null), ["2026-05-01", [[]]], "it may be the paper's");
    assert.deepEqual(await told(false), ["undetermined", [["sentence_fact_not_cited"]]]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  "no sentence rests on the day by which something is still due, counted from one that no paper gives": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const on = "2026-12-30";
    const texts = async (gives: boolean | null) => {
      const office = await entity(w, "office", `Harbour Master ${gives}`);
      const { obligation } = await w.done("ann", declareObligation, {
        clause: "Once it is awarded.",
        fields: {
          ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, commitsTo: null, exceptions: [] },
          performance: { act: "publish the award", moneyFacts: [], reaches: [] },
          source: { kind: "dependency", why: "The board reads it." },
          trigger: { kind: "event", eventKind: "award", entity: office },
          due: { basis: "window", date: null },
          ...{ enforcer: null, observers: [], matter: null, reported: [], delegation: null, reviews: null },
          focus: null,
        },
      } as never);
      await heldOn(w, "award", office, on, gives);
      const window = { obligation, asOf: "2026-12-22T09:30:00Z", from: "2026-01-01", to: "2027-06-01" };
      const [one = assert.fail("no occurrence")] = (await w.done("ann", occurrencesOf, window)).occurrences;
      assert.equal(one.state, "pending");
      const eyes = Eyes.onNone(stateOf(w), await w.as("ann"));
      const all = await occurrenceTexts(eyes, { obligation, occurrence: one.key }, () => null);
      return all?.filter((text) => text !== null);
    };
    assert.deepEqual(await texts(null), ["publish the award", on, on]);
    assert.deepEqual(await texts(false), ["publish the award"]);
  },
});
