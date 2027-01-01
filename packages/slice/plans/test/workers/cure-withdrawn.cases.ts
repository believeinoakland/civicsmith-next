// A matter whose cure goes by an event that a member withdrew, as recorded by mistake: to that member it reads neither as
// put right nor as one that nobody put right, whether or not a paper that they don't see still holds the event.
import assert from "node:assert/strict";
import { readDetermination } from "@civicsmith/slice-determinations";
import { askForDate, attest, withdrawEvent } from "@civicsmith/substrate-time";
import { type Case, casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { closePlan } from "../../contract.ts";
import * as deeds from "./deeds.ts";
import { lays, opens, phase, reads, words, world } from "./world.ts";

const told =
  (isHeld: boolean): Case =>
  async (state, env) => {
    const w = world(state, env);
    const one = await deeds.breach(w, DUES);
    const breach = { determination: one.determination, norm: one.norm, portion: null };
    const { plan } = await opens(w, { project: DUES, about: [breach] });
    const matter = plan.about[0]?.matter ?? assert.fail("a plan with no matter");
    await lays(w, plan.plan, [phase("fixed", { starts: { on: "matter", matter, reaches: "fixed" } })]);
    const later = await deeds.laterAct(w, one, DUES);
    await deeds.cured(w, one.determination, one.norm, later);
    const cy = async () => {
      const { about, scenarios, withheld } = await reads(w, plan.plan, "cy");
      return [about[0]?.stands, scenarios[0]?.phases[0]?.started, withheld];
    };
    assert.deepEqual(await cy(), ["fixed", true, false]);

    const { act } = (await w.done("ann", readDetermination, { determination: later })).determination;
    const event = act.event ?? assert.fail("no event");
    if (isHeld) {
      const { document } = await bring(w, "It was done on 20 May 2026.", { limitedTo: [TIPS] });
      const value = { value: "2026-05-20", precision: "day", zone: "America/Halifax" };
      const read = { passage: { document, extent: paragraph(0) }, kind: "meeting", value, method: "read" };
      const { id: datedFact } = await w.done("ann", askForDate, read as never);
      await w.done("ann", attest, { event, attestation: { datedFact, passage: null } });
    }
    await w.pass(SECOND);
    await w.done("cy", withdrawEvent, { event, reason: "It was never done." });
    assert.deepEqual(await cy(), ["undetermined", "undetermined", true]);

    await deeds.breathe();
    const { seen } = await reads(w, plan.plan);
    const why = { reason: words("The office answered."), differently: words("Ask sooner.") };
    await w.done("ann", closePlan, { plan: plan.plan, seen, ...why });
    const { closing } = await reads(w, plan.plan, "cy");
    assert.deepEqual([closing?.matters.map(({ stands }) => stands), closing?.withheld], [["undetermined"], true]);
  };

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a matter cured by an act whose event was withdrawn isn't told as one that nobody put right": told(false),
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the same where a paper that the member doesn't see still holds the event": told(true),
});
