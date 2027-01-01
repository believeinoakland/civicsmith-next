// What an escalation tells a member who withdrew the act's event of a determination made since: nothing, for only who sees
// another paper that holds the event can have made it.
import assert from "node:assert/strict";
import { supersede } from "@civicsmith/slice-determinations";
import { askForDate, attest, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { beforeEscalating, escalations, readEscalation } from "../../contract.ts";
import { breach, heldIn, open, wrote } from "./breaches.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
  "an escalation ends, for a member who withdrew the act's event, with the determination that they know": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await breach(w);
    const { escalation } = await open(w, one.determination);
    const { document } = await bring(w, "The lease was let on 1 May 2026.", { limitedTo: [DUES] });
    const passage = { document, extent: paragraph(0) };
    const value = { value: "2026-05-01", precision: "day", zone: "America/Halifax" };
    const { id: datedFact } = await w.done("ann", askForDate, {
      passage,
      kind: "meeting",
      value,
      method: "read",
    } as never);
    await w.done("ann", attest, { event: one.event, attestation: { datedFact, passage } } as never);
    await w.pass(SECOND);
    await w.done("bo", withdrawEvent, { event: one.event, reason: "It was entered by mistake." });
    await w.pass(SECOND);
    const act = { event: one.event, office: one.office, shownBy: [one.did] };
    const norms = [{ norm: one.norm, portion: null, rows: [] }];
    const by = { act, findings: [heldIn(one)], norms, cause: null, comparison: null };
    const made = await w.done("ann", supersede, { determination: one.determination, by, reason: wrote("Anew.") });
    const later = made.determination;

    const read = async (who: "ann" | "bo") =>
      (await w.done(who, readEscalation, { escalation })).escalation.determination;
    assert.deepEqual([await read("ann"), await read("bo")], [later, one.determination]);
    const listed = async (who: "ann" | "bo", determination: string) => {
      const by = { project: null, determination, stage: null, state: null, after: null, limit: 10 };
      return (await w.done(who, escalations, by)).items.map((its) => its.determination);
    };
    assert.deepEqual([await listed("ann", later), await listed("bo", later)], [[later], []]);
    assert.deepEqual(await listed("bo", one.determination), [one.determination]);
    const before = await w.done("bo", beforeEscalating, { determination: one.determination });
    assert.deepEqual(before.refusedFor, ["breach_withheld", "already_escalated"]);
  },
});
