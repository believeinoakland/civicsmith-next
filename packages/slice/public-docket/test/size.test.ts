// What an entry says of the size of the file it carries: where it is said and where refused, that an entry signed before
// reads as it did, and that it is the published file's own.
import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { workersSuite } from "@civicsmith/workers-test";
import {
  type CapturedAsSent,
  DOCKET_FORMAT,
  type DocketEntry,
  type EntryBody,
  readDocketEntry,
  writeDocketEntry,
} from "../contract.ts";

const captured: CapturedAsSent = {
  sha256: sha256("a letter"),
  sealed: false,
  copy: null,
  origin: "A letter to the team",
  grade: "B",
  archived: null,
  carried: true,
};
const from = { who: "subject", name: "The Port of Oakland" } as const;
const response: EntryBody = { kind: "response", shelf: "listed", from, received: "2026-12-30", captured };
const entry = {
  format: DOCKET_FORMAT,
  team: "oakland-team" as DocketEntry["team"],
  case: "CASE-2026-2k7m2p9qa3xtn6bw" as DocketEntry["case"],
  entry: 1,
  previous: null,
  date: "2026-12-30",
  edition: 1,
};
/** The field a text is refused at, `null` for one that is an entry and reads back as it was written. */
const refusedAt = (body: object): string | null => {
  const read = readDocketEntry(canonicalJson({ ...entry, body } as unknown as JsonValue));
  if (!read.ok) return read.at;
  assert.deepEqual(read.value.body, body);
  return null;
};

// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
test("an entry says how large the file it carries is, and one signed before entries did reads as it was", () => {
  const before = writeDocketEntry({ ...entry, body: response });
  assert.equal(before.includes("bytes"), false);
  assert.ok(readDocketEntry(before).ok);
  assert.equal(refusedAt({ ...response, captured: { ...captured, bytes: 1_048_576 } }), null);
  for (const bytes of [-1, 1.5, "9", null])
    assert.equal(refusedAt({ ...response, captured: { ...captured, bytes } }), "body.captured.bytes", String(bytes));
  const disclosure = { kind: "disclosure", shelf: "listed", says: "We learned more." };
  const uncarried = { ...captured, carried: false };
  assert.equal(refusedAt({ ...disclosure, captured: uncarried }), null);
  assert.equal(refusedAt({ ...disclosure, captured: { ...uncarried, bytes: 9 } }), "body.captured.bytes");
});

workersSuite(new URL("./workers/size.cases.ts", import.meta.url));
