// What a case may call a document that wasn't public by the name of its file.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, profileId } from "@civicsmith/found-jurisdictions";
import { nameFree } from "../src/person-facts.ts";

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
test("a file's name in which a home or a telephone number stands is not what a case calls it, unless it is an office's", () => {
  const id = profileId("test-port-ellery");
  const profile = id === null ? null : get(id);
  assert.ok(profile);
  const made = combine([profile]);
  assert.ok(made.ok);
  const { view } = made;
  for (const name of [
    "letters/Kim Lee, 1221 Oak Street.txt",
    "1221 Oak Street/a.txt",
    "1221_Oak_Street.pdf",
    "1221-oak-street.pdf",
    "1221OakStreet.pdf",
    "Kim 510-555-0142.txt",
  ])
    assert.equal(nameFree(view, name, []), null, name);
  for (const name of ["letters/lease 12.txt", "Minutes of 2026-05-02.pdf", "a.txt"])
    assert.equal(nameFree(view, name, []), name);
  const pier = "1221 Oak Street.pdf";
  assert.equal(nameFree(view, pier, ["1221 Oak Street"]), pier);
});
