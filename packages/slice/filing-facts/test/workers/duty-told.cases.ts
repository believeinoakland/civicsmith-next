// What a sentence may rest on of a duty set running by an event: no day counted from one that no paper gives, and nothing
// where an amount in sight sets it aside.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { recordFact } from "@civicsmith/substrate-money";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { holdEvent, holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { daysReadOf } from "@civicsmith/world/substrate-time";
import { sightOnNone } from "../../contract.ts";
import { Eyes } from "../../src/sight.ts";
import { occurrenceTexts } from "../../src/worked-out.ts";
import { factsOf, world } from "./world.ts";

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
      const eyes = sightOnNone(factsOf(w), await w.as("ann"));
      const all = await occurrenceTexts(Eyes.of(eyes), { obligation, occurrence: one.key }, () => null);
      return all?.filter((text) => text !== null);
    };
    assert.deepEqual(await texts(null), ["publish the award", on, on]);
    assert.deepEqual(await texts(false), ["publish the award"]);
  },

  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  "a duty that an amount in sight sets aside says nothing, and not that another amount is withheld": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const day = (value: string) => ({ value, precision: "day", zone: "America/Halifax" });
    const amount = async (figure: string, concerns: readonly string[], limitedTo: readonly Id<string>[] | null) => {
      const { document } = await bring(w, `The award was ${figure}.`, { limitedTo } as never);
      const given = {
        ...{ figure, kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
        ...{ basis: "budgetary", period: { period: day("2026-02-01"), fiscal: null }, debtPart: null, concerns },
        ...{ payer: { stated: false }, payee: { stated: false }, balanceClass: null, buys: null, inquiry: null },
        ...{ source: { passage: { document, extent: paragraph(0) } }, method: "typed" },
      };
      return (await w.done("ann", recordFact, given as never)).fact;
    };
    const limit = await amount("$50,000", [], null);
    const adopted = { kind: "allocation", phase: "adopted", stage: null };
    const onlyWhere = { from: { limit, including: false }, upTo: null, of: adopted };
    const { obligation } = await w.done("ann", declareObligation, {
      clause: "Once it is awarded.",
      fields: {
        ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, commitsTo: null, exceptions: [] },
        performance: { act: "publish the award", moneyFacts: [], reaches: [] },
        source: { kind: "dependency", why: "The board reads it." },
        trigger: { kind: "event", eventKind: "award", entity: office, onlyWhere },
        due: { basis: "window", date: day("2026-04-17") },
        ...{ enforcer: null, observers: [], matter: null, reported: [], delegation: null, reviews: null, focus: null },
      },
    } as never);
    const testimony = { basis: "I was there.", date: day("2026-02-01") };
    const award = await w.done("ann", holdEvent, {
      ...{ kind: "award", status: "scheduled", attestation: { testimony }, where: null },
      ...{ concerns: [office], within: null },
    } as never);
    await amount("$40,000", [award.id], null);
    await amount("$60,000", [award.id], [TIPS]);
    const window = { obligation, asOf: "2026-12-22T09:30:00Z", from: null, to: null };
    const [one = assert.fail("no occurrence")] = (await w.done("ann", occurrencesOf, window)).occurrences;
    const read = async (who: Who) => {
      const eyes = sightOnNone(factsOf(w), await w.as(who));
      return [
        (await occurrenceTexts(Eyes.of(eyes), { obligation, occurrence: one.key }, () => null)) !== null,
        eyes.withheld,
      ];
    };
    assert.deepEqual(
      [await read("ann"), await read("dee")],
      [
        [true, false],
        [false, false],
      ],
    );
  },
});
