// An edition a document was destroyed in, as a stranger meets it: it stands as it was, and says which document is gone,
// why, and by which entry.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { caseFilePath } from "@civicsmith/slice-case-judging";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type PulledTarget, readPulledPage } from "../../contract.ts";
import {
  caseOf,
  documentDeletion,
  file,
  LEASE_Q,
  MINUTES,
  newCase,
  open,
  page,
  place,
  publish,
  refused,
  settle,
  TWO_FINDINGS,
  value,
  type World,
  world,
} from "./support.ts";

async function published(w: World): Promise<Id<"CASE">> {
  const of = newCase(w);
  await publish(w, caseOf(of, TWO_FINDINGS, [{ key: "lease" }, { key: "dredging", role: "supporting" }]));
  await settle(w);
  return of;
}

export const Cases = casesObject({
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
  // canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
  "an edition a document was destroyed in is shown as it was, with a note of which and why": async (state, env) => {
    const w = await world(state, env);
    const of = await published(w);
    const before = await page(w, { at: "case", case: of, edition: 1 });
    const reason = "It showed something nobody may hold.";
    const served = await file(w, { at: "file", sha256: MINUTES });
    const by = { case: of, entry: await place(w, of, documentDeletion(MINUTES)) };
    // A file being taken as its document is deleted stops there.
    refused(await served.read({ offset: 0, length: 1 }), "file_deleted", { by });
    await settle(w);
    const its = await page(w, { at: "case", case: of, edition: 1 });
    assert.deepEqual(its.edition.document, before.edition.document);
    assert.deepEqual([its.findings, its.signatures], [before.findings, before.signatures]);
    const { stamps } = its.edition.standing;
    assert.deepEqual(
      stamps.map(({ at: _, ...stamp }) => stamp),
      [{ is: "document_deleted", entry: by.entry, ground: "unlawful_to_hold", material: MINUTES, reason }],
    );
    assert.equal(before.removed, null);
    assert.deepEqual(its.removed, { by: stamps, conclusions: "unchanged", next: null });
    assert.deepEqual([before.documentsTaken, its.documentsTaken], [[], [{ at: 0, deleted: by }]]);
    const [named] = (await page(w, { at: "finding", question: LEASE_Q, after: null })).published;
    assert.deepEqual(named?.removed, its.removed);
    const paths = (["extracted_text", "original"] as const).map((is) => caseFilePath({ is, material: MINUTES }));
    assert.deepEqual(
      [before.caseFile.filesDeleted, its.caseFile.filesDeleted],
      [[], paths.sort().map((path) => ({ path, by }))],
    );
    const found = await page(w, { at: "fingerprint", sha256: MINUTES });
    assert.ok(found.found === "published");
    assert.deepEqual(found.places, [{ at: { case: of, edition: 1 }, deletedBy: by }]);
    refused(await open(w, { at: "file", sha256: MINUTES }), "file_deleted", { by });
    await file(w, { at: "complete_edition", case: of, edition: 1 });
    // Another team's copy reads the page, and the docket that says why, as they are given.
    const docket = await page(w, { at: "docket", case: of, after: null });
    for (const [asked, given] of [
      [{ at: "case", case: of, edition: 1 }, its],
      [{ at: "docket", case: of, after: null }, docket],
    ] as const)
      assert.deepEqual(value(readPulledPage(asked as PulledTarget, JSON.stringify(sorted(given)))), given);
    // One that says nothing was taken, or sends its reader to an edition it doesn't list, is no page of ours.
    for (const removed of [null, { ...its.removed, next: 2 }]) {
      const said = JSON.stringify(sorted({ ...its, removed }));
      refused(readPulledPage({ at: "case", case: of, edition: 1 }, said), "public_page_malformed", { at: "removed" });
    }
  },
});

/** A value with the keys of every object in order, as canonical JSON has them. */
const sorted = (given: unknown): unknown =>
  Array.isArray(given)
    ? given.map(sorted)
    : typeof given === "object" && given !== null
      ? Object.fromEntries(
          Object.entries(given)
            .sort(([a], [b]) => (a < b ? -1 : 1))
            .map(([name, one]) => [name, sorted(one)]),
        )
      : given;
