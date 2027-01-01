// An act that the office itself undid, by a letter that another project alone holds since: the case is the same for every
// owner, who isn't kept from it nor told that there is anything, and who may see the letter is told what the case can't show.
import assert from "node:assert/strict";
import { linkCure } from "@civicsmith/slice-breach-effects";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { canceled } from "@civicsmith/world-determinations/cases";
import { carryOutcome } from "../../contract.ts";
import { caseOf, readsOf } from "./given.ts";
import { breach, carrying } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "a letter that undid the act and that another project alone holds since keeps nobody from the case, and who may not see it is told nothing of it":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { document: letter } = await canceled(w, { on: "2024-08-04", by: its.office });
      const piece = await passage(w, letter, 0);
      const linking = { breach: its.id, norm: its.norm, portion: null, cure: { undone: piece }, why: null };
      const { cure } = (await w.done("ann", linkCure, linking)).cure;
      const { carried } = (await w.done("ann", carryOutcome, carrying({ cure }, its))).carried;
      const given = caseOf(w, its.found);
      assert.deepEqual([(await given.read("bo"))?.carried, (await given.read("bo"))?.unseen], [[carried], false]);

      // A case holds back from every rule what the call that prepares it may not see.
      await limit(w, letter, [DUES]);
      given.kept.add(letter);
      const bo = await given.read("bo");
      // Until this rule Bo was kept from the case, which told that something hidden undid the act.
      assert.deepEqual([bo?.outcomes, bo?.carried, bo?.unbroken, bo?.unseen], [[], [], [], false]);
      assert.deepEqual(readsOf(bo), [["not_followed"]]);
      assert.equal(JSON.stringify(bo).includes(letter), false);
      // Who may see it is told that the case can't show the undoing, and states the breach.
      const ann = await given.read("ann");
      assert.deepEqual([ann?.outcomes, ann?.unbroken, ann?.unseen], [[], [carried], false]);
      assert.deepEqual(readsOf(ann), [["not_followed"]]);
    },
});
