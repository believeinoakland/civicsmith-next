import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilePlace } from "@civicsmith/slice-publication";
import { placeNamed } from "../src/published.ts";

// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
test("a file is in public at its path in an edition and as an entry's copy, and nowhere that carries it no more", () => {
  const at = { case: "CASE-2026-aaaaaaaaaaaaaaaa", edition: 2 };
  const docket = { case: at.case, entry: 7 };
  const places = [
    { at, path: "sources/lease.pdf" },
    { at, archive: 1 },
    { docket, as: "entry" },
    { docket, as: "captured_copy" },
    { at, fingerprintOnly: true },
    { at, deletedBy: docket },
    { docket, as: "captured_copy", deletedBy: docket },
  ] as unknown as readonly FilePlace[];
  assert.deepEqual(places.flatMap(placeNamed), [{ ...at, path: "sources/lease.pdf" }, docket]);
});
