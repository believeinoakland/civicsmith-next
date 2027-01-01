// What a published record of actions tells of an escalation over an act whose event not all the project knew, once that was
// joined to one that everybody sees: nothing, since it would tell that the two are one.
import assert from "node:assert/strict";
import { beginDetermination } from "@civicsmith/slice-determinations";
import { askForDate, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { escalationActs } from "../../contract.ts";
import { breach, breathe, open, publishedIn, tellable } from "./breaches.ts";
import { escalationsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
  "of two escalations over one act, that over the event which not all knew is told of nowhere": async (state, env) => {
    const w = world(state, env);
    const one = await breach(w);
    await tellable(w, one.determination, one.norm, one.vote);
    const { document } = await bring(w, "The lease was let on 1 May 2026.", { limitedTo: [DUES] });
    const passage = { document, extent: paragraph(0) };
    const value = { value: "2026-05-01", precision: "day", zone: "America/Halifax" };
    const read = { passage, kind: "meeting", value, method: "read" };
    const { id: datedFact } = await w.done("ann", askForDate, read as never);
    const { id: hidden } = await w.done("ann", holdEvent, {
      ...{ kind: "award", status: "scheduled", where: null, concerns: [], within: null },
      attestation: { datedFact, passage: null },
    } as never);
    const findings = [await publishedIn(w, TIPS)];
    const begun = async (event: string) => {
      await breathe();
      const norms = [one.norm, one.vote].map((norm) => ({ norm, portion: null, rows: [] }));
      const act = { event, office: one.office, shownBy: [one.did] };
      const its = { project: TIPS, act, findings, norms, cause: null, comparison: null };
      return (await w.done("ann", beginDetermination, its as never)).determination;
    };
    const [ofHidden, ofOpen] = [await begun(hidden), await begun(one.event)];
    await w.pass(SECOND);
    await w.done("ann", mergeEvents, { keep: one.event, absorb: hidden, reason: "They are one letting." });
    await w.pass(SECOND);
    const told = async () => escalationActs(escalationsOf(w)).read(await w.as("bo"), TIPS)?.length;
    await open(w, ofHidden);
    assert.equal(await told(), 0);
    await open(w, ofOpen);
    assert.equal(await told(), 1);
  },
});
