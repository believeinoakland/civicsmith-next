// By which act a row of a register went, as the feed tells it to whoever quotes its words.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { removeRow, rowsMovedAfter } from "../../contract.ts";
import { ADA, BEN, csv, rowNamed } from "./support.ts";
import { named, reads, registersOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "the feed tells on what ground a row was removed and by whom, and of a file's document no act, since it names no file":
    async (state, env) => {
      const w = world(state, env);
      const read = await named(w);
      const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
      await w.settle();
      const { row } = await rowNamed(w, first, "Ada Lane");
      const unlawful = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", removeRow, { row, ground: unlawful, reason: "It names a person." });
      await w.settle();
      const acts = () =>
        rowsMovedAfter(registersOf(w), null, 100).moved.flatMap((one) =>
          one.did === "removed" || one.did === "origin_changed" ? [[one.row, "act" in one ? one.act : "untold"]] : [],
        );
      assert.deepEqual(acts(), [[row, { ground: unlawful, by: "ann" }]]);
      const document = String(first.file.from.document);
      await w.done("ann", expungeDocument, { document, ground: unlawful, reason: "It names a person." });
      await w.settle();
      assert.deepEqual(acts(), [
        [row, { ground: unlawful, by: "ann" }],
        [null, "untold"],
      ]);
    },
});
