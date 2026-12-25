// The digest that is stated of a document's content, of the units its reading gave.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { BodyText } from "@civicsmith/intake-text";
import { contentHash } from "../src/ending.ts";

type Unit = {
  readonly kind: string;
  readonly text: string;
  readonly place: object;
  readonly says?: "document" | "envelope";
};
const bodyOf = (format: string, units: readonly Unit[]): BodyText =>
  ({
    profile: { format: { format } },
    units: units.map((unit) => ({ says: "document", ...unit })),
  }) as unknown as BodyText;
const row = (text: string, n: number, more: object = {}): Unit => ({
  kind: "row",
  text,
  place: { kind: "sheet-range", sheet: null, row: n, ...more },
});

// canon:djfzcv — Structured content travels as a normalized dataset with that dataset's content hash
test("a table is stated as a dataset under one digest, however its rows were cut, and a text as text, by its own words", () => {
  const table = contentHash(bodyOf("delimited", [row("Vendor\tAmount", 0), row("Bay Paving\t1200", 1)]));
  const cut = [row("Vendor\tAmount", 0), row("Bay Pav", 1), row("ing\t1200", 1, { run: 1 })];
  assert.equal(table?.of, "dataset");
  assert.deepEqual(contentHash(bodyOf("delimited", cut)), table);
  assert.notDeepEqual(contentHash(bodyOf("delimited", [row("Vendor\tAmount", 0), row("Bay Paving\t1201", 1)])), table);

  const paragraph: Unit = { kind: "paragraph", text: "The council met.", place: { kind: "docx-paragraph" } };
  const text = contentHash(bodyOf("docx", [paragraph]));
  assert.equal(text?.of, "text");
  const beside: Unit = { ...paragraph, kind: "picture-words", text: "A chart." };
  assert.deepEqual(contentHash(bodyOf("docx", [paragraph, beside, { ...paragraph, says: "envelope" }])), text);
  assert.equal(contentHash(bodyOf("docx", [beside])), null);
});
