// An edition deleted for cause, as a stranger meets it: no page and no file gives anything it said, and each says that it
// was published and deleted, and which entry says why.
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { caseFilePath } from "@civicsmith/slice-case-judging";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type CasePage, type PulledTarget, readPulledPage } from "../../contract.ts";
import {
  ANA_M,
  CLAIM,
  caseOf,
  clearing,
  DREDGING_Q,
  deleteOrdered,
  documentDeletion,
  file,
  keyOf,
  LEASE_Q,
  MINUTES,
  newCase,
  now,
  open,
  opened,
  order,
  own,
  page,
  place,
  publish,
  refused,
  revised,
  settle,
  TWO_FINDINGS,
  textOf,
  value,
  type World,
  withCalculation,
  world,
} from "./support.ts";

const TITLE = "The harbor lease";
const REASON = "A judge ordered it.";

async function published(w: World): Promise<Id<"CASE">> {
  const of = newCase(w);
  await publish(w, caseOf(of, TWO_FINDINGS, [{ key: "lease" }, { key: "dredging", role: "supporting" }]));
  w.now.openings.push(opened(w, of, [LEASE_Q], 1));
  await settle(w);
  return of;
}

export const Cases = casesObject({
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  "every page of a deleted edition says that it was deleted and where that is said, and none gives anything it said":
    async (state, env) => {
      const w = await world(state, env);
      const of = await published(w);
      const before = await page(w, { at: "case", case: of, edition: 1 });
      const by = { case: of, entry: await deleteOrdered(w, of) };
      const deleted = { deleted: by };
      const pages = async () => {
        const its = await page(w, { at: "case", case: of, edition: 1 });
        assert.deepEqual([its.findings, its.signatures, its.caseFile], [deleted, deleted, deleted]);
        assert.deepEqual(its.edition.document, { shown: "deleted", by });
        assert.deepEqual(
          [its.edition.sha256, its.edition.publishedAt],
          [before.edition.sha256, before.edition.publishedAt],
        );
        const stamp = its.edition.standing.stamps.at(-1);
        assert.ok(stamp?.is === "deleted" && stamp.reason === REASON && stamp.ground === "court_order");
        assert.deepEqual(
          its.editions.map(({ document, standing }) => [document, standing.deletedBy]),
          [[before.edition.sha256, by]],
        );
        // Asked for as it stands, the case answers its newest edition, which this is, and puts no other in its place.
        const newest = await page(w, { at: "case", case: of, edition: null });
        assert.deepEqual([newest.asked, newest.edition], ["newest", its.edition]);
        const docket = await page(w, { at: "docket", case: of, after: null });
        const feed = await page(w, { at: "feed", case: of });
        const seals = await page(w, { at: "seals", case: of, edition: 1, after: null });
        assert.deepEqual([docket.title, feed.title, seals.title, seals.openings], [deleted, deleted, deleted, deleted]);
        assert.equal(feed.firstEdition, before.edition.sha256);
        const cases = await page(w, { at: "cases", after: null });
        assert.deepEqual([cases.cases[0]?.title, cases.cases[0]?.firstReliedOn], [null, null]);
        const question = await page(w, { at: "finding", question: LEASE_Q, after: null });
        assert.deepEqual([question.published, question.someWithheld, question.next], [[], true, null]);
        const entry = await page(w, { at: "entry", case: of, entry: by.entry });
        assert.ok("text" in entry.entry.says && entry.entry.says.text.includes(REASON));
        // Its key stays the team's: a case file held elsewhere is no stranger's.
        const team = await page(w, { at: "team" });
        assert.ok(team.keys.keys.some(({ key }) => key === keyOf(w, ANA_M).key));
        const all = JSON.stringify([
          its,
          newest,
          docket,
          feed,
          seals,
          cases,
          { ...question, question: null, address: null },
        ]);
        for (const words of [CLAIM, TITLE, LEASE_Q, DREDGING_Q]) assert.ok(!all.includes(words), words);
        // Another team's copy reads the pages it takes as they are given.
        for (const [asked, given] of [
          [{ at: "docket", case: of, after: null }, docket],
          [{ at: "cases", after: null }, cases],
          [{ at: "case", case: of, edition: 1 }, its],
          [{ at: "case", case: of, edition: null }, newest],
        ] as const)
          assert.deepEqual(value(readPulledPage(asked as PulledTarget, JSON.stringify(sorted(given)))), given);
        // One that gives what a deleted edition said is no page of ours.
        for (const part of ["findings", "signatures", "caseFile"] as const) {
          const said = JSON.stringify(sorted({ ...its, [part]: before[part] }));
          refused(readPulledPage({ at: "case", case: of, edition: 1 }, said), "public_page_malformed", { at: part });
        }
      };
      await pages();
      await settle(w);
      await pages();
    },

  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  // canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
  "whoever holds a file of a deleted edition, or an opened seal of it, still learns that the team published it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = await published(w);
    const { caseFile, edition } = await page(w, { at: "case", case: of, edition: 1 });
    assert.ok("manifest" in caseFile);
    const seal = sha256(w.now.openings[0]?.text ?? "");
    const digests = [MINUTES, edition.sha256, caseFile.manifest, caseFile.completeEdition, seal];
    // A file being taken as the edition is deleted stops there.
    const served = await Promise.all(digests.map((digest) => file(w, { at: "file", sha256: digest })));
    const by = { case: of, entry: await deleteOrdered(w, of) };
    const at = { case: of, edition: 1 };
    for (const [i, digest] of digests.entries()) {
      const found = await page(w, { at: "fingerprint", sha256: digest });
      assert.ok(found.found === "published", digest);
      assert.deepEqual(found.places, [{ at, deletedBy: by }]);
      refused(await open(w, { at: "file", sha256: digest }), "file_deleted", { order: by });
      refused((await served[i]?.read({ offset: 0, length: 1 })) ?? assert.fail(), "file_deleted", { order: by });
    }
    refused(await open(w, { at: "complete_edition", ...at }), "file_deleted", { order: by });
    refused(await open(w, { at: "complete_edition", case: of, edition: 2 }), "edition_unknown");
    const never = await page(w, { at: "fingerprint", sha256: sha256("never published") });
    assert.equal(never.found, "not_published");
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
  // canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
  "an edition a document was destroyed in is shown as it was, with a note of which and why, and never as deleted":
    async (state, env) => {
      const w = await world(state, env);
      const of = await published(w);
      const before = await page(w, { at: "case", case: of, edition: 1 });
      const reason = "It showed something nobody may hold.";
      const by = { case: of, entry: await place(w, of, documentDeletion(MINUTES)) };
      await settle(w);
      const its = await page(w, { at: "case", case: of, edition: 1 });
      assert.deepEqual(its.edition.document, before.edition.document);
      assert.deepEqual([its.findings, its.signatures], [before.findings, before.signatures]);
      const { stamps, deletedBy } = its.edition.standing;
      assert.equal(deletedBy, null);
      assert.deepEqual(
        stamps.map(({ at: _, ...stamp }) => stamp),
        [{ is: "document_deleted", entry: by.entry, ground: "unlawful_to_hold", material: MINUTES, reason }],
      );
      assert.equal(before.removed, null);
      assert.deepEqual(its.removed, { by: stamps, conclusions: "unchanged", next: null });
      assert.deepEqual([before.documentsTaken, its.documentsTaken], [[], [{ at: 0, deleted: by }]]);
      const [named] = (await page(w, { at: "finding", question: LEASE_Q, after: null })).published;
      assert.deepEqual(named?.removed, its.removed);
      const gone = ({ caseFile }: CasePage) => ("manifest" in caseFile ? caseFile.filesDeleted : null);
      const paths = (["extracted_text", "original"] as const).map((is) => caseFilePath({ is, material: MINUTES }));
      assert.deepEqual([gone(before), gone(its)], [[], paths.sort().map((path) => ({ path, by }))]);
      const found = await page(w, { at: "fingerprint", sha256: MINUTES });
      assert.ok(found.found === "published");
      assert.deepEqual(found.places, [{ at: { case: of, edition: 1 }, deletedBy: by }]);
      refused(await open(w, { at: "file", sha256: MINUTES }), "file_deleted", { order: by });
      await file(w, { at: "complete_edition", case: of, edition: 1 });
      // Another team's copy reads the page, and the docket that says why, as they are given.
      const docket = await page(w, { at: "docket", case: of, after: null });
      for (const [asked, given] of [
        [{ at: "case", case: of, edition: 1 }, its],
        [{ at: "docket", case: of, after: null }, docket],
      ] as const)
        assert.deepEqual(value(readPulledPage(asked as PulledTarget, JSON.stringify(sorted(given)))), given);
      // One that says nothing was taken, or sends its reader to an edition it doesn't list, is no page of ours.
      const isRefused = (given: CasePage, removed: unknown): void => {
        const said = JSON.stringify(sorted({ ...given, removed }));
        refused(readPulledPage({ at: "case", case: of, edition: 1 }, said), "public_page_malformed", { at: "removed" });
      };
      for (const removed of [null, { ...its.removed, next: 2 }]) isRefused(its, removed);
      // A path is made with the document's fingerprint, and isn't said where an order withholds that.
      const field = { part: "field", edition: 1, at: "materials[0].sha256" } as const;
      const withholding = { case: of, entry: await place(w, of, order("seal", [field])) };
      const during = gone(await page(w, { at: "case", case: of, edition: 1 }));
      assert.deepEqual(
        during,
        paths.map(() => ({ path: { withheld: withholding }, by })),
      );
      // Nor is one that leaves out an order.
      const ordered = await page(w, { at: "case", case: of, edition: 1 });
      assert.equal(ordered.removed?.by.length, 2);
      for (const removed of [null, its.removed]) isRefused(ordered, removed);
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "no path of a file that went with a document is said while an order withholds the whole edition": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of, withCalculation()));
    await place(w, of, documentDeletion(MINUTES));
    const gone = async () => {
      const { caseFile } = await page(w, { at: "case", case: of, edition: 1 });
      return "manifest" in caseFile ? caseFile.filesDeleted.map(({ path }) => path) : null;
    };
    const paths = await gone();
    assert.equal(paths?.filter((path) => String(path).startsWith("calculations/")).length, 2);
    const by = { case: of, entry: await place(w, of, order("seal", [{ part: "edition" }])) };
    assert.deepEqual(
      await gone(),
      paths?.map(() => ({ withheld: by })),
    );
  },

  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  "a later edition stands, says that the one before was deleted, and heads the case again": async (state, env) => {
    const w = await world(state, env);
    const of = await published(w);
    const by = { case: of, entry: await deleteOrdered(w, of) };
    const early = await clearing(w, revised(w, of));
    assert.ok(!early.ok && early.code === "file_being_destroyed");
    for (let i = 0; i < 6; i++) {
      await settle(w);
      w.clock.advance(1_000);
    }
    const statements = {
      ...caseOf(of).statements,
      what_changed: [own("The first edition was deleted, since a judge ordered it.")],
    };
    await publish(w, revised(w, of, { statements, preparedAt: now(w) }));
    const newest = await page(w, { at: "case", case: of, edition: null });
    assert.ok(newest.edition.document.shown === "whole" && newest.edition.edition === 2);
    assert.deepEqual(
      newest.editions.map(({ standing }) => standing.deletedBy),
      [by, null],
    );
    const complete = await textOf(await file(w, { at: "complete_edition", case: of, edition: 2 }));
    const first = newest.editions[0]?.document ?? "";
    assert.ok(complete.includes(first) && complete.includes(`Entry ${by.entry} of the docket of case ${of}`));
    assert.equal((await page(w, { at: "docket", case: of, after: null })).title, TITLE);
    // An order beside a deletion changes nothing of what is said of the deleted edition.
    await place(w, of, order("seal", [{ part: "edition" }]));
    const gone = await page(w, { at: "case", case: of, edition: 1 });
    assert.deepEqual(gone.edition.document, { shown: "deleted", by });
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
