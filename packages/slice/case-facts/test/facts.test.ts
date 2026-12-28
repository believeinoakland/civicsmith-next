// What is read of a case's facts alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type AgainstOffice,
  type CitedPassage,
  isFindingKey,
  lackingVouchers,
  type Material,
  officeTexts,
  rowQuoted,
} from "../contract.ts";
import { digest } from "./support.ts";

test("a finding's key is lower-case words joined by hyphens, at most 64 characters, and no path", () => {
  for (const key of ["lease", "lease-2", "a".repeat(64)]) assert.ok(isFindingKey(key), key);
  for (const key of ["", "Lease", "lease-", "a--b", "../lease", "lease\n", "a".repeat(65)])
    assert.equal(isFindingKey(key), false, key);
});

test("a finding against an office states its texts in order, and leaves out what is not established or not stated", () => {
  const part = (says: string) => ({ says, legs: [0] });
  const against: AgainstOffice = {
    office: "The Port",
    criteria: part("Must vote"),
    condition: part("Did not"),
    cause: part("Nobody asked"),
    effect: part("Rent was lost"),
    recommendation: "Vote",
  };
  const all = ["The Port", "Must vote", "Did not", "Nobody asked", "Rent was lost", "Vote"];
  assert.deepEqual(officeTexts(against), all);
  const least = { ...against, cause: "not_established", effect: null, recommendation: null } as const;
  assert.deepEqual(officeTexts(least), all.slice(0, 3));
  assert.deepEqual(officeTexts(null), []);
});

// canon:jnt858 — A co-attested Grade B is sufficient to publish
test("a document lacks a timestamp and an archive's copy until each is there, and one from no address lacks no archive", () => {
  const lacking = (origin: string | null, ...by: readonly string[]) =>
    lackingVouchers({ origin, attestations: by.map((one) => ({ by: one })) } as unknown as Material);
  const site = "https://example.org/minutes";
  assert.deepEqual(lacking(site, "project", "team"), ["timestamp", "archive"]);
  assert.deepEqual(lacking(site, "timestamp"), ["archive"]);
  assert.deepEqual(lacking(site, "archive"), ["timestamp"]);
  assert.deepEqual(lacking(site, "archive", "timestamp"), []);
  assert.deepEqual(lacking(null), ["timestamp"]);
  assert.deepEqual(lacking(null, "timestamp"), []);
  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  const cut = { origin: null, cutFromServed: true, attestations: [{ by: "timestamp" }] } as unknown as Material;
  assert.deepEqual(lackingVouchers(cut), ["archive"]);
});

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
test("the row a passage quotes is found by its address, and none where the document travels otherwise or isn't listed", () => {
  const [first, second] = [{ address: digest("row 7") }, { address: digest("row 8") }];
  const travelling = (travels: object) => ({ travels }) as unknown as Material;
  const register = travelling({ as: "register_extract", rows: [first, second] });
  const at = (address: string) => ({ address }) as unknown as CitedPassage;
  assert.equal(rowQuoted(register, at(second.address)), second);
  assert.equal(rowQuoted(register, at(digest("row 9"))), null);
  assert.equal(rowQuoted(travelling({ as: "whole", container: null }), at(first.address)), null);
  assert.equal(rowQuoted(undefined, at(first.address)), null);
});
