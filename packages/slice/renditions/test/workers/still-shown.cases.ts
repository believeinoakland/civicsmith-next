// What a covered copy answers of where something covered can still be read in it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { coverDocument, type ToCover } from "../../contract.ts";
import { id, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a copy names where the last name of somebody covered still stands by itself, and of one made before it isn't known":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", "a.txt", "Nils Rose\n\nMr Rose left.\n\nThe lease ends in May.\n");
      const ctx = await w.as("ann");
      const marked = (para: number): ToCover => {
        return {
          what: "home_address",
          place: { at: "extent", extent: { kind: "doc-para", ref: `¶${para + 1}`, para } },
        };
      };
      const made = async (para: number) =>
        value(await coverDocument(w.renditions, ctx, id(document), [marked(para)])).stillShown;
      assert.deepEqual(
        (await made(0))?.map((one) => one.kind === "doc-para" && one.para),
        [1],
      );
      assert.deepEqual(await made(2), []);
      const [table] = state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_renditions%_covered'")
        .toArray();
      state.storage.sql.exec(`UPDATE "${String(table?.name)}" SET still_shown = NULL`);
      assert.equal(await made(0), null);
    },
});
