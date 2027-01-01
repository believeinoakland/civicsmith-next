// What becomes of an empty file, of which no copy can be made and no range can be read.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { howItTravels, printedDetails } from "../../contract.ts";
import { authored } from "./images.ts";
import { container } from "./made.ts";
import { DAY, id, world } from "./support.ts";

export const Cases = casesObject({
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an empty file is settled at once as one of which no copy is made, and keeps no other waiting": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    // A firing in which a consumer threw fails the case, in `read` and in `pass` alike.
    const archive = await w.read(container({ "a.txt": "", "b.txt": "The lease ends in May.\n" }), {
      name: "two.zip",
    });
    const entries = await w.entries(archive);
    const travels = await Promise.all(entries.map((document) => w.done("ann", howItTravels, { document })));
    assert.deepEqual(
      travels.map((one) => (one.as === "cannot" ? one.why : one.as)),
      ["not-a-cleanable-format", "cleaned_copy"],
    );
    const [empty = ""] = entries;
    assert.equal((await printedDetails(w.renditions, await w.as("ann"), id(empty))).ok, false);
    await w.pass(2 * DAY);
    const after = await w.read(authored("The lease ends in June", "Ada Marsh"));
    assert.equal((await w.done("ann", howItTravels, { document: after })).as, "cleaned_copy");
  },
});
