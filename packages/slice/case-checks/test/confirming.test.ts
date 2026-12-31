// What a case shows to confirm a document that was cut from an archive, by whether that archive goes with the case.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { ConfirmedHere } from "@civicsmith/slice-case-evidence";
import type { Attestation, StampedContainer } from "@civicsmith/slice-case-facts";
import { confirmedAs, isWithArchive } from "../src/confirming.ts";

type Confirming = Pick<ConfirmedHere, "shown" | "lacking" | "overArchive">;
const at = "2026-03-02T10:15:00Z" as Instant;
const own: Attestation = { by: "timestamp", authority: "tsa", at, token: sha256("its own") };
const over: StampedContainer = {
  ...{ by: "timestamp", over: "container", authority: "tsa", at },
  token: sha256("over the archive"),
};

// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
test("the archive's timestamp stands for the file while the archive goes along, and leaves with it", () => {
  const cut: Confirming = { shown: [], lacking: ["timestamp", "archive_save"], overArchive: over };
  assert.deepEqual(confirmedAs(cut, true), { shown: [over], lacking: ["archive_save"], overArchive: over });
  assert.deepEqual(confirmedAs(cut, false), { ...cut, overArchive: null });
  const both: Confirming = { shown: [own], lacking: [], overArchive: over };
  assert.deepEqual(confirmedAs(both, true).shown, [own, over]);
  assert.deepEqual(confirmedAs(both, false).shown, [own]);
  const none: Confirming = { shown: [], lacking: ["timestamp"], overArchive: null };
  assert.deepEqual(confirmedAs(none, true), none);
});

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
test("an archive goes along only with a document that travels whole and names it", () => {
  assert.equal(isWithArchive({ as: "whole", container: sha256("the archive") }), true);
  for (const travels of [undefined, { as: "whole", container: null }, { as: "passages_only" }, { as: "fingerprint" }])
    assert.equal(isWithArchive(travels), false);
});
