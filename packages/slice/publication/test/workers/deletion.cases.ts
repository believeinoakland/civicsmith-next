// An edition deleted for cause: nothing it said is given from the commit on, what it held is destroyed after, what others
// carry stays, and that it was published, and why it is gone, is said wherever it would have stood.
import assert from "node:assert/strict";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  exportRows,
  exportTombstones,
  hasFile,
  type NamedBytes,
  nameExporter,
  registerHoldCheck,
} from "@civicsmith/kernel-store";
import { readCaseDocument, writeCaseDocument } from "@civicsmith/slice-case-document";
import { caseFilePath } from "@civicsmith/slice-case-judging";
import {
  anyFindingWithheld,
  barsOver,
  type DeletionGround,
  docketEntryAt,
  docketOf,
  type EntryBody,
  type EntryRef,
  foreseeEntry,
  letInAgain,
} from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  armCaseFiles,
  caseFileOf,
  destroyedAt,
  dropCarried,
  editionAsSigned,
  editionsNaming,
  editionsOf,
  editionsOfFinding,
  findingAt,
  findingEdition,
  hasPublished,
  linkPublished,
  movesAfter,
  nextEdition,
  PUBLICATION_PACKAGE,
  PUBLICATION_READINGS,
  placesCarrying,
  publishEdition,
  publishedCases,
  publishedEdition,
  publishedFileSize,
  publishedPlaces,
  publishedRemovedUnderHold,
  readPublishedFile,
  readyEdition,
  restingDocuments,
  signaturesOf,
  signingKeys,
  whereIs,
} from "../../contract.ts";
import {
  ANA_M,
  actor,
  at,
  CLAIM,
  carry,
  caseOf,
  clearing,
  clearingEntry,
  contentLeg,
  DREDGING_Q,
  deletion,
  document,
  entryOf,
  everyRow,
  factsOf,
  file,
  finding,
  json,
  keyOf,
  LEASE,
  LEASE_Q,
  LEASE_TEXT,
  MINUTES,
  MINUTES_TEXT,
  newCase,
  now,
  order,
  own,
  PROJECT,
  place,
  publish,
  QUOTED,
  REPLY,
  refused,
  response,
  revised,
  runCaseFiles,
  unseal,
  value,
  type World,
  world,
} from "./support.ts";

const range = { offset: 0, length: 4_000_000 };
const REASON = "It showed something nobody may hold.";
const said = (reason: string) => new RegExp(reason);

/** Every file the bucket holds for the world's team, by its digest. */
async function held(w: World): Promise<ReadonlySet<string>> {
  const { objects } = await w.env.FILES.list();
  return new Set(
    objects
      .map(({ key }) => key)
      .filter((key) => key.includes(w.name))
      .map((key) => key.slice(-64)),
  );
}

/** A case on a letter of its own, which no other case carries. */
const LETTER = file("a letter only one case carries");
const onLetter = (of: Id<"CASE">) =>
  caseOf(
    of,
    {
      title: "The letter nobody else has",
      chain: [
        finding({
          key: "dredging",
          inquiry: DREDGING_Q,
          legs: [contentLeg(LETTER, "INFO-2026-0009-letter", "Skip it.")],
        }),
      ],
      materials: [document(LETTER, "INFO-2026-0009-letter", { text: file("the letter, as text") })],
      statements: { ...caseOf(of).statements, says: [own("It is about a letter.")] },
      account: [],
    },
    [{ key: "dredging" }],
  );

export const Cases = casesObject({
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "a deleted edition gives nothing it said from the commit on, says that it was deleted and why, and is then destroyed":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      const receipt = await publish(w, caseOf(of));
      await place(w, of, response());
      await runCaseFiles(w);
      const { manifest, sha256: manifestDigest, archives } = value(caseFileOf(w.publication, at(of)));
      assert.ok(archives.state === "written");
      const digests = [
        ...manifest.files.map((one) => one.sha256),
        manifestDigest,
        ...archives.parts.map((one) => one.sha256),
      ];

      const deletedBy: EntryRef = { case: of, entry: await place(w, of, deletion()) };
      const stamp = { at: now(w), is: "deleted", entry: deletedBy.entry, ground: "unlawful_to_hold", reason: REASON };
      const gone = async () => {
        const edition = value(publishedEdition(w.publication, at(of)));
        assert.deepEqual(edition.document, { shown: "deleted", by: deletedBy });
        assert.deepEqual([edition.sha256, edition.edition, edition.links], [receipt.document, 1, []]);
        assert.deepEqual(edition.standing.deletedBy, deletedBy);
        assert.equal(edition.standing.stamps.length, 1);
        for (const read of [signaturesOf, editionAsSigned, caseFileOf] as const)
          refused(read(w.publication, at(of)), "edition_deleted", { order: deletedBy });
        const [listed] = publishedCases(w.publication, null, null, 10).items;
        assert.deepEqual([listed?.title, listed?.standing.deletedBy], [null, deletedBy]);
        assert.deepEqual(
          editionsOf(w.publication, of).map(({ edition: number, sha256 }) => [number, sha256]),
          [[1, receipt.document]],
        );
        assert.equal(value(findingAt(w.publication, at(of), LEASE_Q)).claim, null);
        assert.deepEqual(editionsNaming(w.publication, { id: LEASE_Q }, null, 10).items, []);
        assert.deepEqual(restingDocuments(w.publication, null, 10).items, []);
        // Whoever holds any file of it is told that it was published, and where it is no more.
        for (const digest of digests) {
          assert.deepEqual(value(whereIs(w.publication, digest))[0], { at: at(of), deletedBy });
          refused(publishedFileSize(w.publication, digest), "file_deleted", { order: deletedBy });
          refused(await readPublishedFile(w.publication, digest, range), "file_deleted", { order: deletedBy });
        }
        // Its key stays the team's, so that no one takes the case file they hold for a stranger's.
        assert.deepEqual(signingKeys(w.publication), [keyOf(w, ANA_M).key]);
      };
      assert.deepEqual(value(publishedEdition(w.publication, at(of))).standing.stamps, [stamp]);
      await gone();

      assert.equal(await armCaseFiles(w.publication), stamp.at);
      await runCaseFiles(w);
      await gone();
      const rows = everyRow(w);
      for (const words of [CLAIM, "The harbor lease", QUOTED, "Title of", "Was the harbor lease put"])
        assert.ok(!said(words).test(rows), words);
      const left = await held(w);
      for (const digest of digests) assert.ok(!left.has(digest), "no byte of it is held");
      // What an entry of the docket carries is its own, and stays.
      const { items } = value(docketOf(w.docket, of, null, 10));
      assert.deepEqual(
        items.map(({ kind }) => kind),
        ["response", "deletion"],
      );
      assert.ok((await readPublishedFile(w.publication, file(REPLY), range)).ok);
      assert.equal(await armCaseFiles(w.publication), null, "nothing is owed, its archives least of all");
      assert.equal(hasPublished(w.publication, PROJECT), true);
    },

  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  "what another edition carries stays there, and goes with the last of them": async (state, env) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    await publish(w, caseOf(one));
    await publish(w, caseOf(two, { title: "The same lease again" }));
    const first = value(caseFileOf(w.publication, at(one))).manifest.files;
    const deletedBy = { case: one, entry: await place(w, one, deletion()) };
    await runCaseFiles(w);
    for (const digest of [MINUTES, MINUTES_TEXT, LEASE]) {
      assert.ok((await readPublishedFile(w.publication, digest, range)).ok);
      const places = value(whereIs(w.publication, digest));
      assert.equal(places.length, 2);
      assert.deepEqual(places[0], { at: at(one), deletedBy });
      assert.ok("path" in (places[1] ?? {}));
    }
    assert.equal(value(publishedEdition(w.publication, at(two))).document.shown, "whole");
    // The finding's own text and its two signatures' are one in both cases, or are not, as the bytes are.
    const text = first.find(({ path }) => path === "findings/lease/finding.json");
    assert.ok(text !== undefined && (await readPublishedFile(w.publication, text.sha256, range)).ok);
    const page = first.find(({ path }) => path === "case.md");
    assert.ok(page !== undefined);
    refused(await readPublishedFile(w.publication, page.sha256, range), "file_deleted", { order: deletedBy });

    await place(w, two, deletion());
    await runCaseFiles(w);
    refused(await readPublishedFile(w.publication, MINUTES, range), "file_deleted", { order: deletedBy });
    const left = await held(w);
    for (const digest of [MINUTES, MINUTES_TEXT, LEASE, LEASE_TEXT]) assert.ok(!left.has(digest));
    assert.ok(!said(CLAIM).test(everyRow(w)));
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an edition destroyed while a hold stands, or can't be asked, is told once to whoever keeps the holds, and waits for none":
    async (state, env) => {
      const w = await world(state, env);
      let stands: boolean | null = true;
      value(registerHoldCheck(w.store, async () => stands));
      const told = () => publishedRemovedUnderHold(w.publication, null, 10).removed;
      const by = actor(keyOf(w, ANA_M).key);
      const [one, two, three] = [newCase(w), newCase(w), newCase(w)];
      await publish(w, caseOf(one));
      await publish(w, onLetter(two));
      await publish(w, caseOf(three, { title: "The same lease again" }));
      await place(w, one, deletion());
      assert.deepEqual(told(), [], "nothing is removed yet");
      await runCaseFiles(w);
      const [first, ...more] = told();
      assert.ok(first !== undefined && more.length === 0);
      const { at: when, ...what } = first;
      assert.deepEqual(what, {
        what: { was: "edition", edition: at(one) },
        project: PROJECT,
        ground: "unlawful_to_hold",
        by,
        hold: "in_place",
      });
      assert.ok(when <= now(w));

      stands = false;
      await place(w, two, deletion());
      await runCaseFiles(w);
      assert.equal(told().length, 1, "with no hold standing there is nothing to tell");
      stands = null;
      const ordered = { case: three, entry: await place(w, three, order("delete", [{ part: "edition" }])) };
      await place(w, three, deletion({ is: "court_order", order: ordered }, "A judge ordered it."));
      await runCaseFiles(w);
      const { next } = publishedRemovedUnderHold(w.publication, null, 1);
      const rest = publishedRemovedUnderHold(w.publication, next, 10);
      assert.deepEqual(
        rest.removed.map(({ what: its, ground, hold }) => [its, ground, hold]),
        [[{ was: "edition", edition: at(three) }, "court_order", "unknown"]],
      );
      assert.deepEqual(publishedRemovedUnderHold(w.publication, rest.next, 10), { removed: [], next: rest.next });

      const sent = await place(w, two, response());
      const ground = { is: "unlawful_to_hold" } as const;
      await place(w, two, { kind: "copy_deletion", shelf: "listed", entry: sent, ground, reason: REASON });
      await runCaseFiles(w);
      const { removed } = publishedRemovedUnderHold(w.publication, rest.next, 10);
      assert.deepEqual(
        removed.map(({ what: its, project, hold }) => [its, project, hold]),
        [[{ was: "copy", docket: { case: two, entry: sent } }, PROJECT, "unknown"]],
      );
    },

  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "what was destroyed and stored again for an act that came to nothing doesn't stay": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, onLetter(of));
    const ordered = { case: of, entry: await place(w, of, order("delete", [{ part: "edition" }])) };
    await place(w, of, deletion({ is: "court_order", order: ordered }, "A judge ordered it."));
    await runCaseFiles(w);
    assert.ok(!(await held(w)).has(LETTER));
    // An order over an edition whole names no document, so the letter may be brought again.
    await carry(w, value(await clearing(w, onLetter(newCase(w)))));
    assert.ok((await held(w)).has(LETTER));
    assert.equal(value(await dropCarried(w.publication, LETTER)), "dropped");
    assert.ok(!(await held(w)).has(LETTER));
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "where a document's bytes stand in public is each path of an edition and each entry's copy, and no archive": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    const page = file(REPLY);
    // One document's text is another document whole, so its bytes stand at two paths of the edition.
    const materials = [
      document(LETTER, "INFO-2026-0009-letter", { text: page }),
      document(page, "INFO-2026-0010-page", { text: file("the page, as text") }),
      ...caseOf(one).materials,
    ];
    const legs = [
      ...finding().legs,
      ...materials.slice(0, 2).map((its) => contentLeg(its.sha256, its.document, "It was posted late.")),
    ];
    await publish(w, caseOf(one, { materials, chain: [finding({ legs })] }));
    await publish(w, caseOf(two, {}, [{ key: "lease", edition: 2 }]));
    const sent = await place(w, two, response());
    await runCaseFiles(w);
    const { archives } = value(caseFileOf(w.publication, at(one)));
    assert.ok(archives.state === "written");
    const paths = [
      caseFilePath({ is: "extracted_text", material: LETTER }),
      caseFilePath({ is: "original", material: page }),
    ];
    const places = [...paths.sort().map((path) => ({ case: one, edition: 1, path })), { case: two, entry: sent }];
    const find = publishedPlaces(w.publication);
    assert.deepEqual(find(page), places);
    for (const { sha256: archive } of archives.parts) assert.deepEqual(find(archive), []);
    const entry = value(docketEntryAt(w.docket, two, sent));
    assert.deepEqual(find(entry.sha256), [], "an entry's own text is no document");
    assert.deepEqual(find(value(caseFileOf(w.publication, at(one))).sha256), [], "nor is a manifest");
    await place(w, one, order("seal", [{ part: "material", material: page }]));
    assert.deepEqual(find(page), places, "whatever an order withholds");
    const ground = { is: "unlawful_to_hold" } as const;
    await place(w, two, { kind: "copy_deletion", shelf: "listed", entry: sent, ground, reason: REASON });
    assert.deepEqual(find(page), places.slice(0, 2));
  },

  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  "an edition made ready before a file it carries was destroyed is not published over the gap": async (state, env) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    await publish(w, caseOf(one));
    const cleared = value(await clearing(w, caseOf(two, { title: "The same lease again" })));
    await carry(w, cleared);
    const ready = value(await readyEdition(w.publication, w.ctx, cleared));
    // An owner may let what the deletion was for in again, and still nothing is published over what is going.
    const by = { case: one, entry: await place(w, one, deletion()) };
    refused(publishEdition(w.publication, ready), "material_unlawful", { file: MINUTES, order: by });
    assert.deepEqual(
      barsOver(w.docket, { documents: [], files: [MINUTES_TEXT], words: [] }).map((one) => ({ ...one })),
      [{ ok: false, code: "material_unlawful", file: MINUTES_TEXT, order: by }],
      "each file it carried of a document too",
    );
    value(letInAgain(w.docket, by, ANA_M));
    refused(publishEdition(w.publication, ready), "file_being_destroyed", { file: MINUTES });
    await runCaseFiles(w);
    refused(publishEdition(w.publication, ready), "file_being_destroyed", { file: MINUTES });
    // Cleared again, it carries the file anew.
    await publish(w, caseOf(two, { title: "The same lease again" }));
    assert.ok((await readPublishedFile(w.publication, MINUTES, range)).ok);
  },

  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  // canon:krb8v7 — A published case is revised only as a new edition
  "the next edition states the deleted one by its fingerprint and the entry that says why, and one prepared before is stale":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      const receipt = await publish(w, caseOf(of));
      w.clock.advance(1_000);
      const before = revised(w, of, {}, [{ key: "lease" }]);
      const entry = await place(w, of, deletion());
      refused(await clearing(w, before), "edition_stale");
      const next = nextEdition(w.publication, of);
      assert.deepEqual(next, {
        edition: 2,
        previous: {
          edition: 1,
          document: receipt.document,
          deletedBy: { entry, on: now(w).slice(0, 10), ground: "unlawful_to_hold" },
        },
        withheld: [],
      });

      const doc = {
        ...onLetter(of),
        edition: next.edition,
        previous: next.previous,
        preparedAt: now(w),
        statements: {
          ...onLetter(of).statements,
          what_changed: [
            own("The first edition carried a picture nobody may hold, so it was deleted. This one does without it."),
          ],
        },
      };
      value(letInAgain(w.docket, { case: of, entry }, ANA_M));
      // While the first is being destroyed, nothing that stood in it may come to be needed again.
      refused(await clearing(w, revised(w, of, {}, [{ key: "lease" }])), "file_being_destroyed", { file: MINUTES });
      await publish(w, doc);
      const second = value(publishedEdition(w.publication, at(of, 2)));
      assert.ok(second.document.shown === "whole" && second.document.text.includes(receipt.document));
      assert.ok(readCaseDocument(writeCaseDocument(doc)).ok);
      assert.equal(value(publishedEdition(w.publication, at(of))).standing.newest, 2);
      // An order over the deleted edition has nothing left to withhold, and is placed all the same.
      await place(w, of, order("seal", [{ part: "edition" }]));
      refused(
        await clearingEntry(w, entryOf(w, of, order("seal", [{ part: "field", edition: 1, at: "title" }]))),
        "order_unmatched",
        { part: 0 },
      );
      await runCaseFiles(w);
      w.clock.advance(1_000);
      // Its lawful evidence may be carried again once it is destroyed.
      await publish(w, revised(w, of, {}, [{ key: "lease" }]));
      assert.ok((await readPublishedFile(w.publication, MINUTES, range)).ok);
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  "a court order is a ground only while it stands, requires deletion and reaches the edition, on whichever docket it is":
    async (state, env) => {
      const w = await world(state, env);
      const [one, two] = [newCase(w), newCase(w)];
      await publish(w, caseOf(one));
      await publish(w, caseOf(two, { title: "The same lease again" }));
      const on = async (of: Id<"CASE">, by: EntryRef) =>
        clearingEntry(w, entryOf(w, of, deletion({ is: "court_order", order: by }, "A judge ordered it.")));
      const minutes = [{ part: "material", material: MINUTES }] as const;
      const seal = { case: one, entry: await place(w, one, order("seal", minutes)) };
      refused(await on(one, seal), "order_unmatched");
      refused(await on(one, { case: one, entry: 9 }), "order_unmatched");
      refused(await on(one, { case: newCase(w), entry: 1 }), "order_unmatched");

      const ordered = { case: one, entry: await place(w, one, order("delete", minutes)) };
      // It withholds at once, in both cases, and deletes nothing by itself.
      for (const of of [one, two])
        assert.equal(value(publishedEdition(w.publication, at(of))).document.shown, "in_part");
      assert.ok((await on(two, ordered)).ok, "it reaches the other case too");
      const ending = await place(w, one, unseal(ordered.entry));
      refused(await on(one, ordered), "order_unmatched");
      const again = { case: one, entry: await place(w, one, order("delete", [{ part: "edition" }])) };
      assert.ok(again.entry > ending);
      refused(await on(two, again), "order_unmatched");
      const entry = await place(w, one, deletion({ is: "court_order", order: again }, "A judge ordered it."));
      const { standing } = value(publishedEdition(w.publication, at(one)));
      const stamp = standing.stamps.at(-1);
      assert.ok(stamp?.is === "deleted");
      assert.deepEqual([stamp.entry, stamp.ground, stamp.reason], [entry, "court_order", "A judge ordered it."]);
      // The end of the order brings nothing back.
      await place(w, one, unseal(again.entry));
      assert.equal(value(publishedEdition(w.publication, at(one))).document.shown, "deleted");
    },

  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an order to delete an edition withholds what the next one says again of it, and is no ground to delete that one":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      await publish(w, caseOf(of));
      w.clock.advance(1_000);
      await publish(w, revised(w, of, {}, [{ key: "lease" }]));
      const on = async (edition: number, by: EntryRef) =>
        clearingEntry(
          w,
          entryOf(w, of, deletion({ is: "court_order", order: by }, "A judge ordered it."), { edition }),
        );
      const placing = async (parts: Parameters<typeof order>[1]) => ({
        case: of,
        entry: await place(w, of, order("delete", parts), { edition: 1 }),
      });
      for (const parts of [[{ part: "edition" }], [{ part: "file", edition: 1, path: "case.md" }]] as const) {
        const by = await placing(parts as never);
        const { standing, document } = value(publishedEdition(w.publication, at(of, 2)));
        assert.ok(standing.withheld.some((one) => one.by.entry === by.entry && one.at?.startsWith("previous.")));
        assert.equal(document.shown, "in_part");
        refused(await on(2, by), "order_unmatched");
        assert.ok((await on(1, by)).ok);
      }
      // What an order names by itself is a ground wherever it is said, in what the next one says of this one too.
      const role = await placing([{ part: "field", edition: 1, at: "findings[0].role" }]);
      assert.ok((await on(2, role)).ok);
      const minutes = await placing([{ part: "material", material: MINUTES }]);
      assert.ok((await on(2, minutes)).ok);
    },

  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "words an order requires deleted are a ground to delete an edition that says them only of the one before it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    w.clock.advance(1_000);
    await publish(w, { ...revised(w, of, {}, [{ key: "lease" }]), title: "What the Board signed" });
    const title = [{ part: "field", edition: 1, at: "title" }] as const;
    const by = { case: of, entry: await place(w, of, order("delete", title), { edition: 1 }) };
    const { standing } = value(publishedEdition(w.publication, at(of, 2)));
    assert.deepEqual(
      standing.withheld.filter((one) => one.by.entry === by.entry).map((one) => one.at),
      ["previous.title"],
    );
    const entry = entryOf(w, of, deletion({ is: "court_order", order: by }, "A judge ordered it."), { edition: 2 });
    assert.ok((await clearingEntry(w, entry)).ok);
  },

  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  // canon:17htym — Publication is one-way
  "a deletion is of one published edition, once, and is never taken back, nor its edition published again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    const doc = caseOf(of);
    await publish(w, doc);
    refused(await clearingEntry(w, entryOf(w, of, deletion(), { edition: 2 })), "edition_unknown");
    const entry = await place(w, of, deletion());
    refused(await clearingEntry(w, entryOf(w, of, deletion())), "already_deleted");
    const takeBack = { kind: "take_back", shelf: "listed", entry, reason: "It was a slip" } as const;
    refused(await clearingEntry(w, entryOf(w, of, takeBack)), "entry_final");
    refused(await clearing(w, doc), "edition_deleted", { order: { case: of, entry } });
    // A withdrawal, and a response, may still concern it.
    await place(w, of, { kind: "withdrawal", shelf: "listed", reason: "We were wrong" });
    await place(w, of, response());
    const { items } = movesAfter(w.publication, null, 50);
    assert.ok(items.some((move) => move.happened === "deleted" && move.edition === 1 && move.entry === entry));
  },

  // canon:z7fmf4 — A published finding cannot be set down
  // canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
  "a finding of a deleted edition stays one that was published, and a link to it says that it is gone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [child, parent] = [newCase(w), newCase(w)];
    const dividedFrom = { parent: "not_published", siblings: [], othersNotPublished: false } as const;
    await publish(w, caseOf(child, { chain: [finding({ dividedFrom })] }));
    await publish(w, onLetter(parent));
    const to = { ...at(parent), finding: DREDGING_Q };
    const link = { at: at(child), finding: LEASE_Q, as: "parent", to } as const;
    value(linkPublished(w.publication, link));
    assert.equal(anyFindingWithheld(w.docket), false);
    const deletedBy = { case: parent, entry: await place(w, parent, deletion()) };
    await runCaseFiles(w);
    assert.equal(anyFindingWithheld(w.docket), true, "said on every answer alike");
    const [published] = editionsOfFinding(w.publication, DREDGING_Q, null, null, 10).items;
    assert.deepEqual([published?.at, published?.claim], [at(parent), null]);
    assert.equal(findingEdition(w.publication, DREDGING_Q, "0".repeat(64) as Sha256Hex), 2);
    assert.deepEqual(value(publishedEdition(w.publication, at(child))).links, [
      { at: at(child), finding: LEASE_Q, as: "parent", deletedBy },
    ]);
    refused(linkPublished(w.publication, { ...link, at: at(parent), finding: DREDGING_Q }), "edition_deleted", {
      order: deletedBy,
    });
    refused(linkPublished(w.publication, link), "link_unpublished");
  },

  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a bucket that fails is asked again until the last file is gone, an archive under way and its upload among them":
    async (state, env) => {
      let down = false;
      // The bucket fails where a part is put, so that an archive's upload stays open, and later wherever a file is removed.
      let parts = 0;
      let aborted = 0;
      const wrapUpload = (upload: R2MultipartUpload): R2MultipartUpload =>
        new Proxy(upload, {
          get: (its, name) => {
            const found = Reflect.get(its, name) as unknown;
            if (typeof found !== "function") return found;
            return async (...given: unknown[]) => {
              if (name === "uploadPart" && ++parts > 1) throw new Error("the bucket is down");
              if (name === "abort") aborted++;
              return (await Reflect.apply(found, its, given)) as unknown;
            };
          },
        });
      const bucket = new Proxy(env.FILES, {
        get: (its, name) => {
          const found = Reflect.get(its, name) as unknown;
          if (typeof found !== "function") return found;
          if (name === "resumeMultipartUpload")
            return (key: string, id: string) => wrapUpload(its.resumeMultipartUpload(key, id));
          return async (...given: unknown[]) => {
            if (down && name === "delete") throw new Error("the bucket is down");
            const answer = (await Reflect.apply(found, its, given)) as unknown;
            return name === "createMultipartUpload" ? wrapUpload(answer as R2MultipartUpload) : answer;
          };
        },
      });
      const w = await world(state, env, bucket);
      const of = newCase(w);
      const big = file(`a file of megabytes ${"harbor ".repeat(1_700_000)}`);
      await publish(
        w,
        caseOf(of, {
          chain: [finding({ legs: [...finding().legs, contentLeg(big, "INFO-2026-0004-memo", "Skip the vote.")] })],
          materials: [...caseOf(of).materials, document(big, "INFO-2026-0004-memo", { text: LEASE })],
        }),
      );
      await runCaseFiles(w);
      assert.ok(parts > 1, "an archive is under way");
      assert.equal(value(caseFileOf(w.publication, at(of))).archives.state, "being_written");

      down = true;
      await place(w, of, deletion());
      await runCaseFiles(w);
      assert.ok(aborted > 0, "its upload is dropped");
      assert.ok(await hasFile(w.files, big));
      assert.notEqual(await armCaseFiles(w.publication), null, "it is still owed");
      assert.ok(!said(CLAIM).test(everyRow(w)), "its texts are gone meanwhile");
      down = false;
      w.clock.advance(2 * 60 * 60_000);
      await runCaseFiles(w);
      const left = await held(w);
      for (const digest of [big, MINUTES, LEASE]) assert.ok(!left.has(digest));
      assert.equal(await armCaseFiles(w.publication), null);
    },

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  "an export of a copy that deleted an edition misses no text its markers don't account for": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    await place(w, of, deletion());
    await runCaseFiles(w);
    const exporter = value(nameExporter(w.store, PUBLICATION_PACKAGE.name));
    const texts = new Set<string>();
    const named: NamedBytes[] = [];
    for (const [table, reading] of Object.entries(PUBLICATION_READINGS.tables)) {
      const page = value(exportRows(exporter, "published", PUBLICATION_PACKAGE.name, table, null, 1_000));
      for (const row of page.rows) {
        const read = reading.read(row, "published");
        assert.ok(read !== null, table);
        named.push(...read.names);
        for (const one of read.texts) texts.add(one.sha256);
      }
    }
    const { tombstones: markers } = value(exportTombstones(exporter, "published", 0, 1_000));
    const accounted = new Set(markers.flatMap((one): readonly string[] => PUBLICATION_READINGS.accounts(one).texts));
    assert.ok(accounted.size > 0);
    for (const one of named)
      if (one.held === "text") assert.ok(texts.has(one.sha256) || accounted.has(one.sha256), one.sha256);
    assert.ok(!json(markers).includes("harbor"), "a marker holds no word of it");
  },

  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "the copy an entry carried is deleted by an entry of its own, and the entry stays whole and says so": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    await publish(w, caseOf(one));
    await publish(w, caseOf(two, { title: "The same lease again" }));
    const words = "a letter that shows what nobody may hold";
    const copy = file(words);
    const carried = await place(w, one, response(words));
    const elsewhere = await place(w, two, response(words));
    const without = await place(w, one, { kind: "withdrawal", shelf: "listed", reason: "We were wrong." });
    const copyDeletion = (entry: number, ground: DeletionGround = { is: "unlawful_to_hold" }): EntryBody => ({
      kind: "copy_deletion",
      shelf: "listed",
      entry,
      ground,
      reason: REASON,
    });
    const before = value(docketEntryAt(w.docket, one, carried));
    refused(await clearingEntry(w, entryOf(w, one, copyDeletion(without))), "entry_unknown");
    assert.deepEqual(
      placesCarrying(w.publication, [copy, MINUTES_TEXT]).map(({ at: places }) => places.length),
      [2, 2],
    );

    const by = { case: one, entry: await place(w, one, copyDeletion(carried)) };
    refused(await clearingEntry(w, entryOf(w, one, copyDeletion(carried))), "already_deleted");
    refused(
      await clearingEntry(w, entryOf(w, one, { kind: "take_back", shelf: "listed", entry: by.entry, reason: "No." })),
      "entry_final",
    );
    const after = value(docketEntryAt(w.docket, one, carried));
    assert.deepEqual(after, { ...before, copyDeleted: { by: by.entry, date: now(w).slice(0, 10) } });
    // Another case's docket carries the same letter, which stays there until its own is deleted.
    assert.deepEqual(value(whereIs(w.publication, copy)), [
      { docket: { case: one, entry: carried }, as: "captured_copy", deletedBy: by },
      { docket: { case: two, entry: elsewhere }, as: "captured_copy" },
    ]);
    assert.equal(destroyedAt(w.publication, by), null);
    await armCaseFiles(w.publication);
    await runCaseFiles(w);
    assert.ok(destroyedAt(w.publication, by) !== null, "nothing of its own is left");
    assert.ok((await readPublishedFile(w.publication, copy, range)).ok);

    // An order to seal is no ground; one to delete those bytes is, on whichever docket it stands.
    const material = [{ part: "material", material: copy }] as const;
    const seal = { case: one, entry: await place(w, one, order("seal", material)) };
    const ground = (by: EntryRef): DeletionGround => ({ is: "court_order", order: by });
    refused(await clearingEntry(w, entryOf(w, two, copyDeletion(elsewhere, ground(seal)))), "order_unmatched");
    const ordered = { case: one, entry: await place(w, one, order("delete", material)) };
    const last = { case: two, entry: await place(w, two, copyDeletion(elsewhere, ground(ordered))) };
    refused(await readPublishedFile(w.publication, copy, range), "file_deleted", { order: by });
    refused(await clearingEntry(w, entryOf(w, two, response(words))), "material_under_order", {
      file: copy,
      order: seal,
    });
    await armCaseFiles(w.publication);
    await runCaseFiles(w);
    assert.ok(!(await held(w)).has(copy));
    assert.ok(destroyedAt(w.publication, last) !== null);
    assert.deepEqual(placesCarrying(w.publication, [copy]), [{ file: copy, at: [] }]);
    assert.equal(await armCaseFiles(w.publication), null);
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an entry is foreseen before anyone signs it: what it would stamp and reach, or what would refuse it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    await publish(w, caseOf(one));
    await publish(w, caseOf(two, { title: "The same lease again" }));
    const foreseen = (body: EntryBody, over: object = {}) => {
      const entry = entryOf(w, one, body, over);
      return foreseeEntry(w.docket, entry, ANA_M, factsOf(entry));
    };
    const nothing = { stamps: [], reaches: [], entries: [], otherForms: [] };
    assert.deepEqual(value(foreseen(response())), nothing);
    const minutes = [{ part: "material", material: MINUTES }] as const;
    const { stamps, reaches } = value(foreseen(order("seal", minutes)));
    assert.deepEqual(stamps, [at(one)]);
    assert.deepEqual(new Set(reaches.map(({ case: of }) => of)), new Set([one, two]));
    assert.deepEqual(value(foreseen(deletion())), { ...nothing, stamps: [at(one)] });
    refused(foreseen(deletion({ is: "court_order", order: { case: one, entry: 1 } })), "order_unmatched");
    refused(foreseen(response(), { edition: 2 }), "edition_unknown");
    refused(foreseen(response(), { team: "another-team" }), "team_differs");
    refused(foreseen({ kind: "withdrawal", shelf: "listed", reason: "x".repeat(70_000) }), "entry_malformed", {
      at: null,
    });
    assert.equal(value(docketOf(w.docket, one, null, 10)).items.length, 0, "nothing is placed");
  },
});
