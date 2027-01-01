// Where anybody can get the original of what a docket entry carries, as a reader of the published docket is told it.
import assert from "node:assert/strict";
import test from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { EntryCapture } from "@civicsmith/slice-public-docket";
import { keysIn } from "@civicsmith/ui-shell";
import { capturedAs } from "../src/docket.ts";

const captured: EntryCapture = {
  sha256: sha256("a sealed original"),
  sealed: true,
  copy: { as: "photo_copy", copy: sha256("its copy"), pixels: sha256("its pixels"), covered: true },
  origin: "The city's roll",
  grade: "B",
  archived: null,
  carried: true,
};
const [AT, COVERED] = ["screen.docket-public.original-at", "screen.docket-public.original-covered"];
const told = (one: EntryCapture, isDeleted = false) => {
  const view = capturedAs(one, isDeleted);
  const keys = keysIn(view) as readonly string[];
  return { text: JSON.stringify(view), says: [AT, COVERED].filter((key) => keys.includes(key)) };
};

// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
test("a reader is told where anybody can get the original, where the entry says it, and what this copy then covers", () => {
  const address = "https://city.example.org/roll?page=2";
  for (const original of [{ address }, { office: "The clerk's counter" }]) {
    const shown = told({ ...captured, original });
    assert.deepEqual(shown.says, [AT, COVERED]);
    assert.ok(shown.text.includes("address" in original ? original.address : original.office));
    // Once the copy was deleted there is none here that could cover anything.
    assert.deepEqual(told({ ...captured, original }, true).says, [AT]);
  }
  assert.deepEqual(told(captured).says, []);
});
