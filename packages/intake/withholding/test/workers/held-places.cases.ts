// What is kept of a place that is flagged or taken out: a passage by the name that its place bears out, and of the hidden
// fields that a machine flags none but those that the document's reading gave.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { flagForRedaction, type Removal, redactDocument, redactionsOf, registerHiddenFields } from "../../contract.ts";
import { codeOf, value, type Who, world } from "./world.ts";

const OWN = "Jane Doe, 12 Elm Street";
const of = (place: Removal["place"]): Removal => ({ place, class: "other", reason: "It may be private." });
const passage = (extent: JsonValue): Removal => of({ at: "extent", extent });
const field = (name: string): Removal => of({ at: "metadata", field: name });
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

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a machine flags a hidden field by no name but one that the document's reading gave, and a member by any": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "The plan is by J. Doe.");
    const flag = (who: Who, ...removals: readonly Removal[]) => w.ask(who, flagForRedaction, { document, removals });
    const refused = async (...removals: readonly Removal[]) =>
      assert.equal(codeOf(await flag("assistant", ...removals)), "arguments_malformed");
    await refused(field("creator"));
    let read: readonly string[] | null = null;
    value(registerHiddenFields(w.withholding, (_, one) => (one === document ? read : null)));
    assert.equal(codeOf(registerHiddenFields(w.withholding, () => null)), "hidden_fields_registered");
    await refused(field("creator"));
    read = ["creator", "title"];
    await refused(field("creator"), field(OWN));
    // Of a document that the call doesn't see it is told nothing by way of a name.
    const elsewhere = { document: "INFO-999", removals: [field(OWN)] };
    assert.equal(await w.refused("assistant", flagForRedaction, elsewhere), "document_unknown");
    assert.deepEqual(value(await flag("assistant", field("creator"))), { flagged: 1 });
    assert.deepEqual(value(await flag("bo", field("Client"))), { flagged: 1 });
    const { candidates } = await w.done("bo", redactionsOf, { document });
    assert.deepEqual(candidates.map(nameOf), ["creator", "Client"]);
  },
});
