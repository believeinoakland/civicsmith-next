// What an entry says of the file it carries, by the ending of its kind, and that the team filed it as contesting the
// edition: where each is said, and where it is refused.
import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import {
  type CapturedAsSent,
  DOCKET_FORMAT,
  type DocketEntry,
  FILED_AS_CONTESTING,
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
const response = { kind: "response", shelf: "listed", from, received: "2026-12-30", captured } as const;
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
const linked = { ...captured, archived: "https://archive.example/1", carried: false };
const reaction = { kind: "reaction", shelf: "reactions", from, received: "2026-12-30", summary: "It says so." };
const disclosure = { kind: "disclosure", shelf: "listed", says: "We learned more." };

// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
test("an entry says what kind of file it carries, and one that says nothing of it reads as it did", () => {
  const plain = writeDocketEntry({ ...entry, body: response });
  assert.equal(/"kind":"(?!response)|filedAs/.test(plain), false);
  assert.ok(readDocketEntry(plain).ok);
  for (const kind of ["pdf", "docx", "docm", "txt", "7z"]) {
    assert.equal(refusedAt({ ...response, captured: { ...captured, kind } }), null, kind);
    assert.equal(refusedAt({ ...response, kind: "statement", captured: { ...captured, kind } }), null, kind);
    assert.equal(refusedAt({ ...disclosure, captured: { ...captured, kind } }), null, kind);
  }
});

// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
test("a kind is one of those an entry can say, and is said only of a file that is carried", () => {
  for (const kind of ["exe", "PDF", ".pdf", "toString", "", null, 7])
    assert.equal(refusedAt({ ...response, captured: { ...captured, kind } }), "body.captured.kind", String(kind));
  assert.equal(refusedAt({ ...reaction, captured: linked }), null);
  assert.equal(refusedAt({ ...reaction, captured: { ...linked, kind: "html" } }), "body.captured.kind");
  const uncarried = { ...captured, carried: false };
  assert.equal(refusedAt({ ...disclosure, captured: uncarried }), null);
  assert.equal(refusedAt({ ...disclosure, captured: { ...uncarried, kind: "pdf" } }), "body.captured.kind");
});

// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
test("that it was filed as contesting is said in the format's own words alone, of a response and a statement and nothing else", () => {
  assert.equal(FILED_AS_CONTESTING, "The team filed this as contesting this edition.");
  for (const kind of ["response", "statement"]) {
    const body = { ...response, kind };
    assert.equal(refusedAt({ ...body, filedAs: FILED_AS_CONTESTING }), null);
    for (const filedAs of [true, null, "", "This response contests the edition."])
      assert.equal(refusedAt({ ...body, filedAs }), "body.filedAs", String(filedAs));
  }
  const filedAs = FILED_AS_CONTESTING;
  const receipt = { kind: "receipt", shelf: "listed", from, received: "2026-12-30", reason: "It names a person." };
  for (const body of [{ ...reaction, captured: linked }, receipt, { ...disclosure, captured: null }])
    assert.deepEqual([refusedAt(body), refusedAt({ ...body, filedAs })], [null, "body.filedAs"]);
});
