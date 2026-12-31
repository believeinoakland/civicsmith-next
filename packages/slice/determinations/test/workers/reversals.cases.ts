// How a determination is marked once a letter says that a later vote reversed the one by which its rule was adopted, or
// enacted.
import assert from "node:assert/strict";
import { declareNorm } from "@civicsmith/substrate-norms";
import { askForDate, relateEvents, withdrawEventRelation } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { adopts, begun, day, determined, event, looked, norm, seenBy } from "./support.ts";
import { world } from "./world.ts";

/** Records what a letter of ann's other project, which bo doesn't see, says of a vote and a later one. */
async function tells(w: World, vote: string, kind: "reverses" | "answers") {
  const { document } = await bring(w, `A letter on ${vote}, which a later vote ${kind}.`, { limitedTo: [DUES] });
  const fact = await w.done("ann", askForDate, {
    ...{ passage: { document, extent: paragraph(0) }, kind: "meeting", value: day("2025-02-20"), method: "read" },
  } as never);
  const from = await event(w, day("2025-02-03"));
  const attestation = { datedFact: fact.id, passage: null };
  return (await w.done("ann", relateEvents, { from, to: vote, kind, attestation })).id;
}

export const Cases = casesObject({
  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that a vote was taken back is marked beside the rule it adopted or enacted, for whoever sees the letter that says so, until they look; and the determination stands":
    async (state, env) => {
      const w = world(state, env);
      const { of } = await begun(w);
      const marked = async (id: string) => {
        const [ann, bo] = [await seenBy(w, id), await seenBy(w, id, "bo")];
        assert.equal(ann.standing.is, "live");
        return [ann, bo].map(({ norms }) => norms[0]?.changed);
      };
      const look = async (id: string, who: Who) => {
        await w.pass(SECOND);
        assert.equal((await looked(w, id, null, who)).ok, true);
      };

      const adopted = await norm(w, "LP 202");
      const adopting = await event(w, day("2020-01-01"));
      await adopts(w, adopted, of.office, { event: adopting });
      const first = await determined(w, { ...of, norms: [adopted] });
      await tells(w, adopting, "answers");
      assert.deepEqual(await marked(first), [false, false], "it took nothing back");
      const relation = await tells(w, adopting, "reverses");
      assert.deepEqual(await marked(first), [true, false]);
      await look(first, "bo");
      assert.deepEqual(await marked(first), [true, false], "his look leaves it to be told");
      await look(first, "ann");
      assert.deepEqual(await marked(first), [false, false]);
      await w.done("ann", withdrawEventRelation, { relation, reason: "The letter was misread." });
      assert.deepEqual(await marked(first), [true, false], "that it was withdrawn is a change too");

      const enacting = await event(w, day("1999-12-01"));
      const { document } = await bring(w, "LP 303: a lease is put to a vote.");
      const cites = { document, extent: paragraph(0) };
      const bound = (on: string) => ({ stated: true, date: day(on), cites });
      const { id } = await w.done("ann", declareNorm, {
        ...{ citation: "LP 303", kind: "policy", issuer: { name: "The League of Ports" } },
        held: { state: "text", text: [cites] },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start: bound("2000-01-01"), end: bound("2030-12-31") },
        ...{ basis: { enactment: { event: enacting } }, supersedes: null, reason: "The league enacted it." },
        ...{ inquiry: null, restrictedTo: null, detail: null },
      } as never);
      const second = await determined(w, { ...of, norms: [{ norm: String(id), document: String(document) }] });
      assert.deepEqual(await marked(second), [false, false]);
      await tells(w, enacting, "reverses");
      assert.deepEqual(await marked(second), [true, false]);
    },
});
