// An act that the office itself undid, by a letter that not every owner may see: a case that would say nothing of the
// undoing for that alone isn't given to whoever may not, and nothing names the letter to them.
import assert from "node:assert/strict";
import { linkCure } from "@civicsmith/slice-breach-effects";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { canceled } from "@civicsmith/world-determinations/cases";
import { carryOutcome } from "../../contract.ts";
import { caseOf, readsOf } from "./given.ts";
import { breach, carrying } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "whoever may not see the letter that undid the act is told that something is out of their sight, and no case leaves the undoing out unsaid":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { document: letter, piece } = await canceled(w, { on: "2024-08-04", by: its.office });
      const linking = { breach: its.id, norm: its.norm, portion: null, cure: { undone: piece }, why: null };
      const { cure } = (await w.done("ann", linkCure, linking)).cure;
      const { carried } = (await w.done("ann", carryOutcome, carrying({ cure }, its))).carried;
      const given = caseOf(w, its.found);
      assert.deepEqual([(await given.read("bo"))?.carried, (await given.read("bo"))?.unseen], [[carried], false]);

      // A case holds back from every rule what the call that prepares it may not see.
      await limit(w, letter, [DUES]);
      given.kept.add(letter);
      const bo = await given.read("bo");
      assert.deepEqual([bo?.outcomes, bo?.carried, bo?.unbroken, bo?.unseen], [[], [], [], true]);
      assert.equal(JSON.stringify(bo).includes(letter), false);
      // Who may see it is told that the case can't show the undoing, and states the breach.
      const ann = await given.read("ann");
      assert.deepEqual([ann?.outcomes, ann?.unbroken, ann?.unseen], [[], [carried], false]);
      assert.deepEqual(readsOf(ann), [["not_followed"]]);
    },
});
