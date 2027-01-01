// What a member is told of a document that was removed for good, and what nobody is.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import * as storeContract from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack } from "@civicsmith/workers-test/copies";
import { expungeDocument, removalTold } from "../../contract.ts";
import { TIPS, type World, world } from "./world.ts";

const ORDER = { ground: "court_order", order: "No. 24-117, 3 December" } as const;
const CONFIDENTIAL = { ground: "confidential" } as const;
const NEVER = "INFO-2026-zzzzzzzzzzzzzzzz" as Id<string>;
const remove = (w: World, document: string, ground: ExpungeGround) =>
  w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });

export const Cases = casesObject({
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a removal is told to whoever could see the document, with who, when and the kind of ground, in a copy put back too":
    async (state, env) => {
      const w = await world(state, env);
      const open = await w.bring("ann", "for the whole team");
      const limited = await w.bring("ann", "for one project", { limitedTo: [TIPS] });
      const purged = await w.bring("ann", "cleared since");
      const held = await w.bring("ann", "still here");
      await w.settle();
      const at = w.now();
      await remove(w, open, CONFIDENTIAL);
      await remove(w, limited, ORDER);
      await remove(w, purged, CONFIDENTIAL);
      await w.purge(purged);

      const judged = async (on: World) => {
        // Bo is in the project; cy is in another. Of the order nothing but its kind is told.
        const ofOpen = { document: open, at, act: { by: "ann", ground: "confidential" } };
        assert.deepEqual(await on.done("bo", removalTold, { document: open }), ofOpen);
        assert.deepEqual(await on.done("cy", removalTold, { document: open }), ofOpen);
        assert.deepEqual(await on.done("bo", removalTold, { document: limited }), {
          document: limited,
          at,
          act: { by: "ann", ground: "court_order" },
        });
        const untold = [await on.ask("cy", removalTold, { document: limited })];
        for (const document of [purged, held, NEVER]) untold.push(await on.ask("ann", removalTold, { document }));
        const never = untold.at(-1);
        assert.equal(never?.ok === false && never.code, "document_unknown");
        for (const one of untold) assert.deepEqual(one, never);
      };
      await judged(w);

      const [copy, team] = [w.copy(), state.id.toString()];
      await state.storage.deleteAll();
      const back = await world(state, env, { team });
      putBack(storeContract, back.store, "@civicsmith/slice-restore", copy);
      await judged(back);
    },
});
