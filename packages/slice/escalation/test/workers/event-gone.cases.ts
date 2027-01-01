// What a published record of actions tells of an escalation once its act's event was withdrawn: nothing, whether or not a
// paper out of the project's sight still holds the event, so that no owner learns by it that there is one.
import assert from "node:assert/strict";
import { readDetermination, reevaluate } from "@civicsmith/slice-determinations";
import { askForDate, attest, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { escalationActs } from "../../contract.ts";
import { breach, breathe, open, publishedIn, tellable, wrote } from "./breaches.ts";
import { escalationsOf, world } from "./world.ts";

type Given = Parameters<typeof world>;
const gone = (isHeld: boolean) => async (state: Given[0], env: Given[1]) => {
  const w = world(state, env);
  const one = await breach(w);
  const { determination } = one;
  await tellable(w, determination, one.norm, one.vote);
  await open(w, determination);
  const findings = [await publishedIn(w, TIPS)];
  await breathe();
  const { seen } = (await w.done("ann", readDetermination, { determination })).determination;
  await w.done("ann", reevaluate, { determination, seen, findings, reason: wrote("It still stands.") });
  const told = async () => escalationActs(escalationsOf(w)).read(await w.as("bo"), TIPS)?.length;
  assert.equal(await told(), 1);

  if (isHeld) {
    const { document } = await bring(w, "The lease was let on 1 May 2026.", { limitedTo: [DUES] });
    const passage = { document, extent: paragraph(0) };
    const value = { value: "2026-05-01", precision: "day", zone: "America/Halifax" };
    const read = { passage, kind: "meeting", value, method: "read" };
    const { id: datedFact } = await w.done("ann", askForDate, read as never);
    await w.done("ann", attest, { event: one.event, attestation: { datedFact, passage } } as never);
  }
  await w.pass(SECOND);
  await w.done("bo", withdrawEvent, { event: one.event, reason: "It was entered by mistake." });
  await w.settle();
  assert.equal(await told(), 0);
};

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
  "nothing of an escalation is public once its act's event was withdrawn": gone(false),
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nor where a paper limited to another project holds the event still": gone(true),
});
