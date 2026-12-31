// A timestamp of the archive that a document was cut from, as a published case tells it: of that archive, with the way to
// the archive's file beside the token.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, said } from "@civicsmith/ui-shell";
import { fileAt } from "../src/addresses.ts";
import { evidenceOf } from "../src/evidence.ts";

const [FILE, ARCHIVE, TOKEN] = ["a".repeat(64), "b".repeat(64), "c".repeat(64)];
const stamp = { by: "timestamp", authority: "An authority", at: "2024-03-04T09:05:00Z", token: TOKEN };
const drawn = (attestation: object, gone: Parameters<typeof evidenceOf>[2] = new Map()) => {
  const material = {
    ...{ is: "document", sha256: FILE, document: "INFO-2026-0001-port-minutes", title: "Minutes", text: null },
    ...{ custody: [], author: { named: "City Clerk" }, source: { named: "The Port", basis: "published_it" } },
    ...{ origin: null, cutFromServed: true, archivedCopy: null, captureGrade: "B", selfAttested: null },
    ...{ releases: [], sealed: false, travels: { as: "whole", container: ARCHIVE }, attestations: [attestation] },
  };
  const facts = { findings: [], chain: [], materials: [material] } as unknown as Parameters<typeof evidenceOf>[0];
  const view = evidenceOf(facts, true, gone, () => null);
  const keys = keysIn(view) as readonly string[];
  return {
    ofArchive: keys.includes("screen.published.timestamp-of-archive"),
    lacks: keys.includes("screen.published.lacks-timestamp"),
    leads: [TOKEN, ARCHIVE].map((one) => JSON.stringify(view).includes(fileAt(one))),
  };
};

// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
test("an archive's timestamp is said to be the archive's and leads to its file, and a document's own is said to be neither", () => {
  assert.deepEqual(drawn({ ...stamp, over: "container" }), { ofArchive: true, lacks: false, leads: [true, true] });
  assert.deepEqual(drawn(stamp), { ofArchive: false, lacks: false, leads: [true, false] });
  assert.deepEqual(drawn({ ...stamp, over: "container" }, "draft"), {
    ...{ ofArchive: true, lacks: false, leads: [false, false] },
  });
  // Once the document is destroyed its archive is too, and nothing leads there.
  const destroyed = new Map([[0, said("screen.published.deleted")]]);
  assert.deepEqual(drawn({ ...stamp, over: "container" }, destroyed).leads, [true, false]);
});
