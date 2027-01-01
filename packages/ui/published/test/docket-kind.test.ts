// What a reader of a public docket is told of the file an entry carries, and of a response filed as contesting the edition.
import assert from "node:assert/strict";
import test from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { EntryCapture } from "@civicsmith/slice-public-docket";
import { keysIn } from "@civicsmith/ui-shell";
import { capturedAs } from "../src/docket.ts";

const captured: EntryCapture = {
  sha256: sha256("a letter"),
  sealed: false,
  copy: null,
  origin: "A letter to the team",
  grade: "B",
  archived: null,
  carried: true,
};
const UNTOLD = "screen.docket-public.kind-untold";
const told = (one: EntryCapture, isDeleted = false): readonly string[] =>
  (keysIn(capturedAs(one, isDeleted)) as readonly string[]).filter(
    (key) => key === UNTOLD || key.startsWith("public-docket.file-kind."),
  );

// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
// canon:8ghvb1 — Undetermined is a first-class answer
test("beside the way to a file stands what kind it is, or that the entry does not say, and neither where there is no file", () => {
  assert.deepEqual(told({ ...captured, kind: "docx" }), ["public-docket.file-kind.docx"]);
  assert.deepEqual(told(captured), [UNTOLD]);
  assert.deepEqual(told({ ...captured, kind: "docx" }, true), []);
  assert.deepEqual(told({ ...captured, carried: false }), []);
});
