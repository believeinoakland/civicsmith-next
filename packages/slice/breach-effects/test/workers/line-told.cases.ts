// What came of a breach, and what cured it, as a member reads it who withdrew the event of the act: on the determination that
// they know, whoever set the act out anew since by a paper that they don't see, and on that later one nothing.
import assert from "node:assert/strict";
import { supersede } from "@civicsmith/slice-determinations";
import { addParticipant, askForDate, attest, eventsConcerning, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage as pieceOf } from "@civicsmith/world/slice-content";
import { timeOf } from "@civicsmith/world/substrate-time";
import { canceled, judged } from "@civicsmith/world-determinations/cases";
import { consequencesOf, linkCure } from "../../contract.ts";
import { begun, day, event, partOf, recorded, says, seenBy } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a harm and a cure stay where a member who withdrew the act's event knew them, though another set the act out anew":
    async (state, env) => {
      const w = world(state, env);
      const { of, its, office } = await begun(w);
      const act = await event(w, day("2026-06-03"));
      const first = await judged(w, { ...of, event: act }, "noncompliant");
      await recorded(w, first, partOf(its));
      const { piece } = await canceled(w, { on: "2026-08-04", by: office });
      await w.done("ann", linkCure, {
        breach: first,
        norm: its.norm,
        portion: null,
        why: null,
        cure: { undone: piece },
      });
      const { document } = await bring(w, "It was done on 2026-06-03.");
      await limit(w, document, [DUES]);
      const passage = { document, extent: paragraph(0) };
      const read = { passage, kind: "meeting", value: day("2026-06-03"), method: "read" };
      const { id: datedFact } = await w.done("ann", askForDate, read as never);
      await w.done("ann", attest, { event: act, attestation: { datedFact, passage } } as never);

      const told = async (who: Who, id: string) => {
        const { curedBy } = await seenBy(w, id, who);
        const { parts } = await w.done(who, consequencesOf, { determination: id });
        return [curedBy.map(({ breach }) => breach), parts.map(({ determination }) => determination)];
      };
      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event: act, reason: "It was never done." });
      const before = await told("bo", first);
      assert.deepEqual(before, [[first], [first]]);
      await w.pass(SECOND);
      // By a paper that counts for another project alone the rule comes to no outcome, and the act is set out all the same.
      const shown = await pieceOf(w, (await bring(w, "The minutes: the paper was signed.")).document, 0);
      const norms = [{ norm: its.norm, portion: null, rows: [] }];
      const again = { act: { event: act, office, shownBy: [shown] }, findings: of.findings, norms };
      const by = { ...again, cause: null, comparison: null };
      const made = await w.done("ann", supersede, { determination: first, by, reason: says("Anew.") });
      const second = made.determination as string;
      assert.deepEqual(await told("ann", second), [[second], [second]]);
      assert.deepEqual([await told("bo", first), await told("bo", second)], [before, [[], []]]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a cure by a letter isn't told to a member who had withdrawn the letter's event, which a hidden paper alone holds":
    async (state, env) => {
      const w = world(state, env);
      const { of, its, office } = await begun(w);
      const breach = await judged(w, { ...of, event: await event(w, day("2026-06-03")) }, "noncompliant");
      const { piece } = await canceled(w, { on: "2026-08-04", by: office });
      const days = { from: "2026-08-04", to: null };
      const read = eventsConcerning(timeOf(w), await w.as("ann"), office, ["termination"], 100, days);
      const own = (read.ok ? read.value.events : []).at(-1) ?? assert.fail("the letter tells of an event");
      const by = own.attestations[0]?.by;
      assert.ok(by !== undefined && "datedFact" in by);
      const { document } = await bring(w, "The office wrote that letter.");
      await limit(w, document, [DUES]);
      const attestation = { datedFact: by.datedFact, passage: { document, extent: paragraph(0) } };
      const { attestations } = await w.done("ann", attest, { event: own.id, attestation } as never);
      const known = new Set<string>(own.attestations.map(({ id }) => id));
      const added = attestations.find(({ id }) => !known.has(id))?.id ?? assert.fail("it isn't attested anew");
      const author = { event: own.id, entity: office, role: "author", attestation: added, vote: null };
      await w.done("ann", addParticipant, author as never);
      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event: own.id, reason: "The office never wrote it." });
      await w.pass(SECOND);
      const linking = { breach, norm: its.norm, portion: null, cure: { undone: piece }, why: null };
      assert.equal(await w.refused("bo", linkCure, linking), "not_a_cure");
      const { cure } = (await w.done("ann", linkCure, linking)).cure;
      const told = async (who: Who) => (await seenBy(w, breach, who)).curedBy.map((one) => [one.cure, one.stands]);
      assert.deepEqual([await told("ann"), await told("bo")], [[[cure, true]], []]);
    },
});
