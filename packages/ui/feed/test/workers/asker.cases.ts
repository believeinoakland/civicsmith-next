import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { askForCheck, FEED_ITEMS } from "../../contract.ts";
import { type FeedWorld, world } from "./world.ts";

const label = "accounting";
/** What one asked for a check is told of who asked, and everything their item holds. */
const told = async (w: FeedWorld, who: string) => {
  const [item, ...more] = await w.ofKind(who, FEED_ITEMS.checkAsked);
  assert.ok(item !== undefined && more.length === 0, `${who} is asked once`);
  return { how: item.basis.derivation, of: item.case, all: JSON.stringify(item) };
};

export const Cases = casesObject({
  // canon:z00r6r — Sight: discoverable and hidden
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "a check asked for in a hidden project says who asked alike to those inside and outside it, and never as its owner":
    async (state, env) => {
      const w = world(state, env);
      (w.here.projects.get(TIPS) ?? assert.fail("there is a project")).hidden = true;
      for (const who of ["bo", "dee"]) w.said.expertise.set(who, [{ label, confirmed: false }]);
      const { document } = await bring(w, "The accounts of the pier.\n");
      const of = { kind: "document", id: document };
      const { reached } = await w.done("ann", askForCheck, { project: TIPS, of, expertise: label, note: null });
      assert.equal(reached, 2);
      const [inside, outside] = [await told(w, "bo"), await told(w, "dee")];
      assert.deepEqual(outside.how, { shown: true, how: { code: "asked_by", values: { by: "ann" } } });
      assert.deepEqual(inside.how, outside.how);
      assert.deepEqual([inside.of, outside.of], [{ kind: "project", id: TIPS }, null]);
      assert.ok(!outside.all.includes(TIPS), "nothing else of the item names the project");
    },
});
