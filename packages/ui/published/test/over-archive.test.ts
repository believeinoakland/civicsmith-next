// A timestamp of the archive that a document was cut from, as a published case tells it: of that archive, with the way to
// the archive's file beside the token.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, said } from "@civicsmith/ui-shell";
import { fileAt } from "../src/addresses.ts";
import { evidenceOf } from "../src/evidence.ts";

const [FILE, ARCHIVE, TOKEN, OTHER] = ["a".repeat(64), "b".repeat(64), "c".repeat(64), "d".repeat(64)];
const stamp = { by: "timestamp", authority: "An authority", at: "2024-03-04T09:05:00Z", token: TOKEN };
/** The first of two documents cut from one archive, as the page tells it with this one who vouches for it. */
const drawn = (attestation: object, gone: Parameters<typeof evidenceOf>[2] = new Map()) => {
  const material = {
    ...{ is: "document", sha256: FILE, document: "INFO-2026-0001-port-minutes", title: "Minutes", text: null },
    ...{ custody: [], author: { named: "City Clerk" }, source: { named: "The Port", basis: "published_it" } },
    ...{ origin: null, cutFromServed: true, archivedCopy: null, captureGrade: "B", selfAttested: null },
    ...{ releases: [], sealed: false, travels: { as: "whole", container: ARCHIVE }, attestations: [attestation] },
  };
  const other = {
    ...material,
    sha256: OTHER,
    document: "INFO-2026-0002-port-agenda",
    attestations: [{ ...stamp, token: OTHER }],
  };
  const facts = { findings: [], chain: [], materials: [material, other] } as unknown as Parameters<
    typeof evidenceOf
  >[0];
  const view = evidenceOf(facts, true, gone, () => null);
  const keys = keysIn(view) as readonly string[];
  return {
    ofArchive: keys.includes("screen.published.timestamp-of-archive"),
    lacks: keys.includes("screen.published.lacks-timestamp"),
    goes: keys.filter((key) => key === "screen.published.archive-goes").length,
    leads: [TOKEN, ARCHIVE].map((one) => JSON.stringify(view).includes(fileAt(one))),
  };
};

// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
test("an archive's timestamp is said to be the archive's and leads to its file, and a document's own is said to be neither", () => {
  assert.deepEqual(drawn({ ...stamp, over: "container" }), {
    ofArchive: true,
    lacks: false,
    goes: 2,
    leads: [true, true],
  });
  assert.deepEqual(drawn(stamp), { ofArchive: false, lacks: false, goes: 2, leads: [true, false] });
  assert.deepEqual(drawn({ ...stamp, over: "container" }, "draft"), {
    ...{ ofArchive: true, lacks: false, goes: 2, leads: [false, false] },
  });
  // Once a document is destroyed its archive is too: nothing leads there, from the other that came in it neither.
  for (const at of [0, 1]) {
    const destroyed = new Map([[at, said("screen.published.deleted")]]);
    const { goes, leads } = drawn({ ...stamp, over: "container" }, destroyed);
    assert.deepEqual([goes, leads], [0, [true, false]]);
  }
});
