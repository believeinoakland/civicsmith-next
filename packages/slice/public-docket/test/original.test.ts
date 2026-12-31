// Where anybody can get the original of what an entry carries: said where a member said it, and left out elsewhere.
import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { DOCKET_FORMAT, type DocketEntry, type EntryCapture, readDocketEntry, writeDocketEntry } from "../contract.ts";

const captured: EntryCapture = {
  sha256: sha256("a sealed original"),
  sealed: true,
  copy: { as: "photo_copy", copy: sha256("its copy"), pixels: sha256("its pixels"), covered: true },
  origin: "The clerk's page",
  grade: "B",
  archived: null,
  carried: true,
};
const entry: DocketEntry = {
  format: DOCKET_FORMAT,
  team: "oakland-team" as DocketEntry["team"],
  case: "CASE-2026-2k7m2p9qa3xtn6bw" as DocketEntry["case"],
  entry: 1,
  previous: null,
  date: "2026-12-30",
  edition: 1,
  body: { kind: "disclosure", shelf: "listed", says: "One of us worked for the Port.", captured },
};
const from = { who: "subject", name: "The Port of Oakland" } as const;
const PLACES = [{ address: "https://city.example.org/roll?page=2" }, { office: "The clerk's counter" }] as const;
/** The field a text is refused at, `null` for one that is an entry. */
const refusedAt = (body: object): string | null => {
  const read = readDocketEntry(canonicalJson({ ...entry, body } as unknown as JsonValue));
  return read.ok ? null : JSON.stringify(read);
};

// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
test("an entry says where anybody can get the original of what it carries, and an entry without it is as it was", () => {
  const written = writeDocketEntry(entry);
  assert.equal(written.includes("original"), false);
  assert.ok(readDocketEntry(written).ok);
  for (const original of PLACES)
    for (const body of [
      { ...entry.body, captured: { ...captured, original } },
      {
        ...{ kind: "outcome", shelf: "listed", outcome: "cure", on: "2026-12-30", says: "It voted." },
        captured: { ...captured, original },
      },
      { kind: "statement", shelf: "listed", from, received: "2026-12-30", captured: { ...captured, original } },
    ] as DocketEntry["body"][]) {
      const text = writeDocketEntry({ ...entry, body } as DocketEntry);
      const read = readDocketEntry(text);
      assert.ok(read.ok, JSON.stringify(read));
      assert.deepEqual(read.value.body, body);
    }
});

// canon:yq4kcs — Only the submitter redacts its own material
test("where the original is, is refused in any other form, of what others sent, and where nothing is carried", () => {
  const says = (original: unknown) => ({ ...entry.body, captured: { ...captured, original } });
  const forms = [null, {}, { office: " " }, { address: "the clerk's page" }, { address: "javascript:alert(1)" }];
  const joined = { ...PLACES[0], ...PLACES[1] };
  for (const original of [...forms, joined, "The clerk's counter"])
    assert.match(refusedAt(says(original)) ?? "read", /body\.captured\.original/);
  const whole = { ...captured, sealed: false, copy: null };
  const [original] = PLACES;
  const response = { kind: "response", shelf: "listed", from, received: "2026-12-30" };
  assert.equal(refusedAt({ ...response, captured: whole }), null);
  assert.match(refusedAt({ ...response, captured: { ...whole, original } }) ?? "read", /original/);
  const uncarried = { ...whole, carried: false, archived: "https://archive.example/1" };
  const reaction = { kind: "reaction", shelf: "reactions", from, received: "2026-12-30", summary: "It says so." };
  assert.equal(refusedAt({ ...reaction, captured: uncarried }), null);
  assert.match(refusedAt({ ...reaction, captured: { ...uncarried, original } }) ?? "read", /original/);
  assert.equal(refusedAt({ ...entry.body, captured: uncarried }), null);
  assert.match(refusedAt({ ...entry.body, captured: { ...uncarried, original } }) ?? "read", /original/);
});
