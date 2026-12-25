// The records a case names, by the fields that give an id.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { recordsNamed } from "../contract.ts";
import { caseOf, DELETED, DREDGING, digest, everyForm, MINUTES_ID, QUESTION } from "./support.ts";

const named = (doc: CaseDocument) => new Map(recordsNamed(doc).map(({ id, as }) => [id as string, as]));

// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
test("every record a field gives the id of is named once, by the most it is, and none that only words give", () => {
  const every = everyForm();
  const doc: CaseDocument = {
    ...every,
    title: "What INFO-2026-0099-other says",
    findings: every.findings.filter(({ key }) => key === "lease"),
  };
  const all = named(doc);
  assert.deepEqual(
    [doc.case, doc.project, QUESTION, DREDGING, MINUTES_ID].map((id) => all.get(id)),
    ["case", "project", "finding", "question", "document"],
  );
  for (const [id, as] of [
    ["CASE-2025-0001-old-lease", "case"],
    ["INQ-2025-0001-old-lease", "question"],
    ["IMP-2026-0001-pier-watch", "imported"],
    ["STD-2026-0001-port-rules", "standard"],
    ["DUT-2026-0001-post-agenda", "obligation"],
    ["CALC-2026-0004-by-sheet", "calculation"],
    ["ENT-2026-0001-bo-chen", "entity"],
    ["OBS-2026-0001-at-the-gate", "document"],
    ["DETR-2026-2k7m2p9qa3xtn6bw", "determination"],
    ["GAIN-2026-2k7m2p9qa3xtn6bw", "success"],
    ["HARM-2026-2k7m2p9qa3xtn6bw", "consequence"],
    // What a determination rests on that another case published.
    ["CASE-2026-0005-new-lease", "case"],
    ["INQ-2026-0009-new-lease", "question"],
    // The dockets whose orders the edition before is withheld by.
    ["CASE-2025-0007-pier", "case"],
    ["CASE-2025-0008-pier", "case"],
    ["CASE-2025-0009-pier", "case"],
  ] as const)
    assert.equal(all.get(id), as, id);
  assert.ok(!all.has("INFO-2026-0099-other"));
  assert.equal(recordsNamed(doc).length, all.size, "each once");
});

// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
test("an edition deleted names no record but its own case, whose docket says so", () => {
  const doc = caseOf();
  assert.deepEqual(
    named({ ...doc, previous: { edition: 1, document: digest("one"), deletedBy: DELETED } }),
    named(doc),
  );
});
