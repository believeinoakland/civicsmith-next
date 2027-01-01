// Whose a document is, to a member who withdrew the event that told it, once who sees that event by a hidden paper joined
// it to one that everybody sees: nothing tells it to that member still, until somebody reads it in the document anew.
import assert from "node:assert/strict";
import { addParticipant, attest, eventsConcerning, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { timeOf } from "@civicsmith/world/substrate-time";
import { canceled, judged } from "@civicsmith/world-determinations/cases";
import { linkCure } from "../../contract.ts";
import { begun, day, event, seenBy } from "./support.ts";
import { world } from "./world.ts";

/** What bo and ann are told of a cure by a letter whose event he withdrew, before and after she joined that to another that both
 *  see; `isOwnKept` says whether the letter's event keeps its id. */
async function letterJoined(w: World, isOwnKept: boolean): Promise<void> {
  const { of, its, office } = await begun(w);
  const breach = await judged(w, { ...of, event: await event(w, day("2026-06-03")) }, "noncompliant");
  const { piece } = await canceled(w, { on: "2026-08-04", by: office });
  const linking = { norm: its.norm, portion: null, why: null, cure: { undone: piece } };
  await w.done("ann", linkCure, { ...linking, breach });
  const days = { from: "2026-08-04", to: null };
  const concerning = eventsConcerning(timeOf(w), await w.as("ann"), office, ["termination"], 100, days);
  const own = (concerning.ok ? concerning.value.events : []).at(-1) ?? assert.fail("the letter tells of an event");
  const by = own.attestations[0]?.by;
  assert.ok(by !== undefined && "datedFact" in by);
  const { document } = await bring(w, "The office wrote that letter.", { limitedTo: [DUES] });
  const attestation = { datedFact: by.datedFact, passage: { document, extent: paragraph(0) } };
  const { attestations } = await w.done("ann", attest, { event: own.id, attestation } as never);
  const known = new Set<string>(own.attestations.map(({ id }) => id));
  const added = attestations.find(({ id }) => !known.has(id))?.id ?? assert.fail("it isn't attested anew");
  const author = { event: own.id, entity: office, role: "author", attestation: added, vote: null };
  await w.done("ann", addParticipant, author);
  const open = await event(w, day("2026-08-04"));
  const [keep, absorb] = isOwnKept ? [own.id, open] : [open, own.id];
  const told = async (who: "ann" | "bo", of = breach) =>
    (await seenBy(w, of, who)).curedBy.map(({ stands, because }) => [stands, because]);
  assert.deepEqual(await told("bo"), [[true, null]]);
  await w.pass(SECOND);
  await w.done("bo", withdrawEvent, { event: own.id, reason: "The office never wrote it." });
  const lost = [[false, "not_the_office"]];
  assert.deepEqual([await told("bo"), await told("ann")], [lost, [[true, null]]]);
  await w.pass(SECOND);
  const joined = await w.done("ann", mergeEvents, { keep, absorb, reason: "They are one act." });
  await w.pass(SECOND);
  const stands = [[true, null]];
  assert.deepEqual([await told("bo"), await told("ann")], [lost, stands]);

  // Linked since, by what the hidden paper tells alone, it is told to who sees that paper, and to bo not at all.
  const again = await judged(w, { ...of, event: await event(w, day("2026-06-03")) }, "noncompliant");
  await w.done("ann", linkCure, { ...linking, breach: again });
  assert.deepEqual([await told("bo", again), await told("ann", again)], [[], stands]);

  const before = new Set<string>(joined.event.attestations.map(({ id }) => id));
  const anew = { event: keep, attestation: { datedFact: by.datedFact, passage: null } };
  const read = (await w.done("ann", attest, anew as never)).attestations.find(({ id }) => !before.has(id));
  const reading = { ...author, event: keep, attestation: read?.id ?? assert.fail("it isn't read anew") };
  await w.done("ann", addParticipant, reading);
  assert.deepEqual([await told("bo"), await told("bo", again)], [stands, stands]);
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "the office's letter isn't told to be its own by an event that was withdrawn, also once that was joined to another": (
    state,
    env,
  ) => letterJoined(world(state, env), false),

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "nor where the letter's event is the one that kept its id": (state, env) => letterJoined(world(state, env), true),
});
