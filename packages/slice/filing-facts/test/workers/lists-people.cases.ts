// Whether a document lists people by race or the like and isn't known to have been public, by what tells it: a table that the
// call sees declared from it, or what a member said of a photo.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { markPhoto } from "@civicsmith/slice-renditions";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { DRAFTS_FORGETTERS } from "@civicsmith/world-drafts";
import { listsPeople, sightOnNone } from "../../contract.ts";
import { factsOf, headingsOf, world } from "./world.ts";

/** A picture of one point. */
const PHOTO = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="),
  (one) => one.charCodeAt(0),
);

export const Cases = casesObject({
  // canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a document is a list of people by a heading of a table that the call sees, or by a member's word of a photo, unless it was public":
    async (state, env) => {
      const w = world(state, env, { forgetters: DRAFTS_FORGETTERS });
      const lists = async (document: Id<string>, who = "ann") =>
        listsPeople(sightOnNone(factsOf(w), await w.as(who)), document);
      const { document } = await bring(w, "Case,Race\r\n1,Black\r\n");
      assert.equal(await lists(document), null, "nobody declared a table");
      headingsOf(w).of = () => ["Case no.", "Outcome"];
      assert.equal(await lists(document), null);
      // A table that only ann sees, as one of her hidden project.
      headingsOf(w).of = ({ caller }) => (caller === "ann" ? ["Case no.", "Race"] : []);
      assert.deepEqual([await lists(document), await lists(document, "bo")], [true, null]);
      const open = await capture(w, "https://port.example.gov/asked", "Case,Race\r\n1,White\r\n");
      assert.equal(await lists(open.document), false);

      headingsOf(w).of = () => [];
      const photo = await bring(w, PHOTO, { name: "sheet.png", mediaType: "image/png" });
      assert.equal(await lists(photo.document), null, "nobody said what it shows");
      await w.done("ann", markPhoto, { document: photo.document, areas: [], lists: true, publicAt: null });
      assert.deepEqual([await lists(photo.document), await lists(photo.document, "bo")], [true, true]);
    },
});
