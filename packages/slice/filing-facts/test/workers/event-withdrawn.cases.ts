// What a letter says to a member who withdrew an event that it goes by, as recorded by mistake: that the day isn't known, and
// never that something is withheld, whether or not a paper that the member doesn't see still holds the event.
import assert from "node:assert/strict";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { addParticipant, askForDate, attest, holdEventFound, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { judged } from "@civicsmith/world-determinations/cases";
import { blanksGiven, sightOn, sightOnNone } from "../../contract.ts";
import { Eyes } from "../../src/sight.ts";
import { occurrenceTexts } from "../../src/worked-out.ts";
import { factsOf, opened, world } from "./world.ts";

const day = (value: string) => ({ value, precision: "day", zone: "America/Halifax" });
/** An event of an office on a day, by a paper that everybody sees. */
async function heldOn(w: World, kind: string, office: string, on: string) {
  const { document } = await bring(w, "The harbour master let a lease.");
  const its = { document, extent: paragraph(0) };
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind, status: "scheduled", passage: its, directness: "direct", where: null, concerns: [office], within: null },
    date: { passage: its, kind: "issued", value: day(on), method: "read" },
  } as never);
  return { document, event: id as string };
}
/** Has a paper that bo doesn't see hold an event of an office too, on the same day. */
async function hiddenIn(w: World, event: string, office: string, on: string): Promise<void> {
  const { document } = await bring(w, `The office did it on ${on}.`);
  await limit(w, document, [DUES]);
  const its = { document, extent: paragraph(0) };
  const read = { passage: its, kind: "meeting", value: day(on), method: "read" };
  const { id: datedFact } = await w.done("ann", askForDate, read as never);
  const { attestations } = await w.done("ann", attest, { event, attestation: { datedFact, passage: its } } as never);
  const added = attestations.find(({ by }) => "datedFact" in by && by.datedFact === datedFact)?.id ?? "";
  await w.done("ann", addParticipant, { event, entity: office, role: "author", attestation: added, vote: null });
}
async function withdrawn(w: World, event: string): Promise<void> {
  await w.pass(SECOND);
  await w.done("bo", withdrawEvent, { event, reason: "It was never done." });
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a duty set running by an event that a member withdrew says nothing to them, and not that anything is withheld":
    async (state, env) => {
      const w = world(state, env);
      const on = "2026-12-30";
      for (const isHeld of [false, true]) {
        const office = await entity(w, "office", `Harbour Master ${isHeld}`);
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
        const { event } = await heldOn(w, "award", office, on);
        const window = { obligation, asOf: "2026-12-22T09:30:00Z", from: "2026-01-01", to: "2027-06-01" };
        const [one = assert.fail("no occurrence")] = (await w.done("ann", occurrencesOf, window)).occurrences;
        const told = async (who: Who) => {
          const eyes = sightOnNone(factsOf(w), await w.as(who));
          const all = await occurrenceTexts(Eyes.of(eyes), { obligation, occurrence: one.key }, () => null);
          return [all !== null, eyes.withheld];
        };
        assert.deepEqual(await told("bo"), [true, false]);
        if (isHeld) await hiddenIn(w, event, office, on);
        await withdrawn(w, event);
        assert.deepEqual(
          [await told("bo"), await told("ann")],
          [
            [false, false],
            [isHeld, false],
          ],
        );
      }
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8ghvb1 — Undetermined is a first-class answer
  "the day of an act whose event a member withdrew fills no blank for them, and isn't called withheld": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    for (const isHeld of [false, true]) {
      const { document, event } = await heldOn(w, "discretion", one.office, "2026-05-01");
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
      const filled = async () => {
        const eyes = sightOn(factsOf(w), await w.as("bo"), action) ?? assert.fail("bo sees the action");
        const its = blanksGiven(eyes, new Map(), () => "undetermined").find(({ name }) => name === "act_day");
        return its?.value ?? (its !== undefined && "why" in its && its.why);
      };
      assert.equal(await filled(), "2026-05-01");
      if (isHeld) await hiddenIn(w, event, one.office, "2026-05-01");
      await withdrawn(w, event);
      assert.equal(await filled(), "undetermined");
    }
  },
});
