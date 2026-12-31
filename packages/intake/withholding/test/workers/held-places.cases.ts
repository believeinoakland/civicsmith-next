// What is kept of a place that is flagged or taken out: a passage by the name that its place bears out, and of the hidden
// fields that a machine flags none but those that the document's reading gave.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { flagForRedaction, type Removal, redactDocument, redactionsOf } from "../../contract.ts";
import { codeOf, value, world } from "./world.ts";

const OWN = "Jane Doe, 12 Elm Street";
const of = (place: Removal["place"]): Removal => ({ place, class: "other", reason: "It may be private." });
const passage = (extent: JsonValue): Removal => of({ at: "extent", extent });
const nameOf = ({ place }: Pick<Removal, "place">): unknown =>
  place.at === "extent" ? (place.extent as { readonly ref: string }).ref : place.at === "metadata" ? place.field : null;

export const Cases = casesObject({
  // canon:ca9j12 — An extent names its kind and carries a form a person can read
  "what a member's own copy removes is kept at its place as it was read, and ends a flag of that place under any name":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.bring("ann", "The plan is by J. Doe.");
      const paragraph = { kind: "doc-para", para: 3 };
      const header = { kind: "doc-part", part: "word/header1.xml", element: "word/header1.xml" };
      const flags = [passage({ ...paragraph, ref: "¶4" }), passage({ ...header, ref: "part" })];
      assert.deepEqual(await w.done("bo", flagForRedaction, { document, removals: flags }), { flagged: 2 });
      const copy = { made: "by_member", upload: await w.uploaded("ann", "The plan is by [removed].") } as const;
      const redact = (...removals: readonly Removal[]) => w.ask("ann", redactDocument, { document, removals, copy });
      assert.equal(codeOf(await redact(passage({ note: OWN }))), "arguments_malformed");
      const { removals } = value(
        await redact(passage({ ...paragraph, ref: OWN }), passage({ ...header, ref: "word/header1.xml" })),
      );
      assert.deepEqual(removals.map(nameOf), ["¶4", "part"]);
      assert.deepEqual((await w.done("ann", redactionsOf, { document })).candidates, []);
    },
});
