// Whose a document is, once a member withdrew the event that told it, and another paper that said so too is removed for good:
// nothing tells it still, to anybody, though a paper that the member doesn't see says so.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { addParticipant, askForDate, attest, holdEvent, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { judged } from "@civicsmith/world-determinations/cases";
import { linkCure } from "../../contract.ts";
import { begun, day, event, seenBy } from "./support.ts";
import { world } from "./world.ts";

/** The event of a letter, which the letter itself and a register tell to bo, and another paper to ann too. He withdraws it;
 *  `isJoined` says whether ann then joins into it an event that both see; and the register is removed. */
async function paperRemoved(w: World, isJoined: boolean): Promise<void> {
  const { of, its, office } = await begun(w);
  const breachOf = async () => judged(w, { ...of, event: await event(w, day("2026-06-03")) }, "noncompliant");
  const breach = await breachOf();
  const letter = (await bring(w, "Of 2026-08-04: the contract is canceled.")).document;
  const on = { passage: { document: letter, extent: paragraph(0) }, kind: "issued", value: day("2026-08-04") };
  const { id: datedFact } = await w.done("ann", askForDate, { ...on, method: "read" } as never);
  const paper = (await bring(w, "The register: the office wrote that letter.")).document;
  const hidden = (await bring(w, "The office wrote that letter.", { limitedTo: [DUES] })).document;
  const by = (document: string) => ({ datedFact, passage: { document, extent: paragraph(0) } });
  const own = await w.done("ann", holdEvent, {
    ...{ kind: "termination", status: "scheduled", where: null, concerns: [], within: null },
    attestation: by(paper),
  } as never);
  const held = await w.done("ann", attest, { event: own.id, attestation: by(hidden) } as never);
  assert.equal(held.attestations.length, 2);
  const author = { event: own.id, entity: office, role: "author", vote: null };
  for (const { id: attestation } of held.attestations) await w.done("ann", addParticipant, { ...author, attestation });
  const linking = { norm: its.norm, portion: null, why: null, cure: { undone: await passage(w, letter) } };
  // What the register says of the letter isn't what the letter states itself.
  assert.equal(await w.refused("ann", linkCure, { ...linking, breach }), "not_a_cure");
  const itself = { event: own.id, attestation: { datedFact, passage: null } };
  const known = new Set<string>(held.attestations.map(({ id }) => id));
  const read = (await w.done("ann", attest, itself as never)).attestations.find(({ id }) => !known.has(id));
  await w.done("ann", addParticipant, { ...author, attestation: read?.id ?? assert.fail("it isn't attested anew") });
  await w.done("ann", linkCure, { ...linking, breach });
  const told = async (who: "ann" | "bo", id: string) =>
    (await seenBy(w, id, who)).curedBy.map(({ stands, because }) => [stands, because]);
  assert.deepEqual(await told("bo", breach), [[true, null]]);

  await w.pass(SECOND);
  await w.done("bo", withdrawEvent, { event: own.id, reason: "The office never wrote it." });
  await w.pass(SECOND);
  if (isJoined) {
    const open = await event(w, day("2026-08-04"));
    await w.done("ann", mergeEvents, { keep: own.id, absorb: open, reason: "They are one act." });
    await w.pass(SECOND);
  }
  const since = await breachOf();
  assert.equal(await w.refused("ann", linkCure, { ...linking, breach: since }), "not_a_cure");
  const all = async () => [
    [await told("bo", breach), await told("bo", since)],
    [await told("ann", breach), await told("ann", since)],
  ];
  const lost = [[[false, "not_the_office"]], []];
  const before = [lost, lost];
  assert.deepEqual(await all(), before);

  const ground = { ground: "unlawful_to_hold" } as const;
  await w.done("ann", expungeDocument, { document: paper, ground, reason: "It names a child." });
  await w.settle();
  assert.deepEqual(await all(), before);
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "a letter isn't told to be the office's own again once a withdrawn paper that said so too is removed": (state, env) =>
    paperRemoved(world(state, env), false),

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "nor where another event was joined into the letter's since": (state, env) => paperRemoved(world(state, env), true),
});
