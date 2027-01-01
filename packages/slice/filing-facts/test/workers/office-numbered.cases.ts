// By what an office is named in Civicsmith's statement as a letter or a packet has it: its name, with the number that it is
// published by once the paper that gives that may be told of outside the team, and the name alone until then.
import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import { statementOf } from "@civicsmith/slice-determinations";
import { addIdentifier } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, value, type World } from "@civicsmith/world";
import { arrivedAt, bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { determinationsOf } from "@civicsmith/world-actions";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { statementOutside } from "../../contract.ts";
import { factsOf, world } from "./world.ts";

/** Says of a paper that nobody gave it, so that it may be told of outside. */
const opened = (w: World, document: Id<string>) =>
  w.refused("ann", recordGiver, {
    ...{ document, arrived: arrivedAt(w, document), giver: "no_one", reason: "It lay there." },
  } as never);

export const Cases = casesObject({
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  "the statement in a letter names the office with its published number, and by its name alone while the paper of that may not be told of":
    async (state, env) => {
      const w = world(state, env);
      const { office, determination, norm } = await oneOfEach(w);
      const of = { determination, norm: id(norm) as never, portion: null };
      const papers = new Set<Id<string>>();
      statementOf(determinationsOf(w), await w.as("ann"), determination, of, (paper) => {
        papers.add(paper);
        return true;
      });
      for (const paper of papers) await opened(w, paper);
      const said = async () => value(statementOutside(factsOf(w), await w.as("ann"), of));
      const before = await said();
      assert.ok(!before.says.includes("(number "), before.says);

      const { document } = await bring(w, "The office has the number SEAT-007.");
      const basis = { document, extent: paragraph(0) };
      const number = { entity: office, space: "office", value: "SEAT-007", valid: null, basis };
      await w.done("ann", addIdentifier, number as never);
      assert.deepEqual(await said(), before);

      await opened(w, document);
      const now = await said();
      assert.ok(now.says.includes(" (number SEAT-007)"), now.says);
      assert.equal(now.says.replaceAll(" (number SEAT-007)", ""), before.says, "nothing else of it moves");
      assert.ok(now.from.includes(document) && !before.from.includes(document));
    },
});
