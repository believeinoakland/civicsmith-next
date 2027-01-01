// By which act a row, or the document of a register's file, went, as the feed tells it to whoever quotes its words.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { removeRow, rowsMovedAfter } from "../../contract.ts";
import { ADA, BEN, csv, rowNamed } from "./support.ts";
import { named, reads, registersOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "the feed tells on what ground a row was removed, or a file's document expunged, and by whom": async (state, env) => {
    const w = world(state, env);
    const read = await named(w);
    const first = await reads(w, read, csv(ADA, BEN), { on: "2024-02-01" });
    await w.settle();
    const { row } = await rowNamed(w, first, "Ada Lane");
    const unlawful = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", removeRow, { row, ground: unlawful, reason: "It names a person." });
    await w.settle();
    const acts = (did: "removed" | "origin_changed") =>
      rowsMovedAfter(registersOf(w), null, 100).moved.flatMap((one) =>
        "act" in one && one.did === did ? [[one.row, one.act]] : [],
      );
    assert.deepEqual(acts("removed"), [[row, { ground: unlawful, by: "ann" }]]);
    const confidential = { ground: "confidential" } as const;
    const document = String(first.file.from.document);
    await w.done("ann", expungeDocument, { document, ground: confidential, reason: "It was given in confidence." });
    await w.settle();
    assert.deepEqual(acts("origin_changed"), [[null, { ground: confidential, by: "ann" }]]);
  },
});
