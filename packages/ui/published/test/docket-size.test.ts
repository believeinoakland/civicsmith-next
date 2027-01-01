// What a reader of a public docket is told of how large an entry's file is.
import assert from "node:assert/strict";
import test from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { EntryCapture } from "@civicsmith/slice-public-docket";
import { keysIn, together } from "@civicsmith/ui-shell";
import { capturedAs, sizeSaid } from "../src/docket.ts";

const captured: EntryCapture = {
  sha256: sha256("a letter"),
  sealed: false,
  copy: null,
  origin: "A letter to the team",
  grade: "B",
  archived: null,
  carried: true,
  kind: "pdf",
};
const SIZE = "screen.docket-public.size-";
const told = (one: EntryCapture, isDeleted = false): readonly string[] =>
  (keysIn(capturedAs(one, isDeleted)) as readonly string[]).filter((key) => key.startsWith(SIZE));

// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
test("beside the way to a file stands how large it is, where its entry says so and the file is there", () => {
  assert.deepEqual(told({ ...captured, bytes: 2048 }), [`${SIZE}kb`]);
  assert.deepEqual(told(captured), []);
  assert.deepEqual(told({ ...captured, bytes: 2048 }, true), []);
  const unit = (bytes: number) => (keysIn(together(sizeSaid(bytes))) as readonly string[])[0];
  assert.deepEqual(
    [0, 1023, 1024, 1_048_576, 3 * 1024 ** 3, 5 * 1024 ** 4].map(unit),
    ["bytes", "bytes", "kb", "mb", "gb", "gb"].map((one) => SIZE + one),
  );
});
