// One document under whichever fingerprint, and as whichever document of the same bytes: its deletion as unlawful to hold
// keeps all of these out, on every docket and in every edition, until an owner lets it in again.
import assert from "node:assert/strict";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ActBrings,
  barsOver,
  casesBringing,
  docketEntryAt,
  documentBroughtBy,
  type EntryBody,
  type EntryRef,
  editionStanding,
  entriesStating,
  foreseeEntry,
  keepBytes,
  letInAgain,
  unlawfulOver,
} from "../../contract.ts";
import {
  ANA_M,
  CY_M,
  captured,
  caseId,
  clearing,
  copyDeletion,
  disclosure,
  documentDeletion,
  documentOf,
  entryOf,
  file,
  id,
  place,
  publish,
  refused,
  UNLAWFUL,
  value,
  type World,
  withdrawal,
  world,
} from "./support.ts";

const [ONE, TWO, THREE] = [caseId(1), caseId(2), caseId(3)];
const [REPORT, TWIN, OTHER, ZIPPED] = ["report", "twin", "other", "zipped"].map((name) =>
  id<string>(`INFO-2026-0042-${name}`),
) as [Id<string>, Id<string>, Id<string>, Id<string>];
/** The report as it came, the archive it was cut from, a covered copy of it, and the fingerprints that seal it. */
const [PLAIN, ARCHIVE, COVERED] = [file("the report"), file("the report, zipped"), file("the report, covered")];
const [SEALED, TWIN_SEALED] = [sha256("the report, sealed"), sha256("the twin, sealed")];
const ZIPPED_SEALED = sha256("the report, zipped and sealed");

/** What an act brings of a document that it states and carries nothing of. */
const stating = (document: Id<string>, material: Sha256Hex, sealed = true): ActBrings => ({
  documents: [{ document, material, sealed }],
  files: [],
});
const carrying = (carried: Sha256Hex): ActBrings => ({ documents: [], files: [carried] });

/** What the stamps on a case's first edition say was deleted from it, each with the entry that did. */
const deletedFrom = (w: World, of: Id<"CASE">): readonly (readonly [Sha256Hex | null, number])[] =>
  editionStanding(w.docket, { case: of, edition: 1 }).stamps.map((one) => [
    one.is === "document_deleted" ? one.material : null,
    one.entry,
  ]);

/** An entry that carries a covered copy of the report, or states it alone. */
const covering = (carried = true): EntryBody =>
  disclosure("We learned more.", {
    ...captured("unused"),
    sha256: SEALED,
    sealed: true,
    copy: carried ? { as: "cleaned_copy", copy: COVERED, nothingToClean: false } : null,
    carried,
  });

/** A world whose record holds the report twice, and knows of an archive that holds it. */
async function recorded(state: DurableObjectState): Promise<World> {
  const w = await world(state);
  w.now.bytes.set(REPORT, PLAIN).set(TWIN, PLAIN).set(OTHER, file("another report")).set(ZIPPED, ARCHIVE);
  w.now.archives.set(PLAIN, [ZIPPED]);
  return w;
}

/** Asserts what is said against the report in each form: under another fingerprint, as another document of its bytes, and
 *  inside an archive that comes with another document or is a document itself. */
function barred(w: World, code: string | null, by: EntryRef | null, label: string): void {
  const all: readonly (readonly [ActBrings, Sha256Hex])[] = [
    [stating(REPORT, SEALED), SEALED],
    [stating(REPORT, PLAIN, false), PLAIN],
    [stating(TWIN, TWIN_SEALED), TWIN_SEALED],
    [stating(TWIN, PLAIN, false), PLAIN],
    [carrying(PLAIN), PLAIN],
    [carrying(ARCHIVE), ARCHIVE],
    [stating(ZIPPED, ZIPPED_SEALED), ZIPPED_SEALED],
    [stating(ZIPPED, ARCHIVE, false), ARCHIVE],
  ];
  for (const [i, [brings, named]] of all.entries())
    assert.deepEqual(
      barsOver(w.docket, brings).map((one) => ({ ...one })),
      code === null ? [] : [{ ok: false, code, file: named, by }],
      `${label} ${i}`,
    );
  assert.deepEqual(barsOver(w.docket, stating(OTHER, sha256("another, sealed"))), [], label);
}

export const Cases = casesObject({
  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  "a document whose bytes nobody knows is refused, and what was kept of one tells it once the record holds it no more":
    async (state) => {
      const w = await recorded(state);
      publish(w, ONE, { documents: [{ document: REPORT, material: PLAIN }] });
      assert.deepEqual(
        barsOver(w.docket, stating(documentOf(file("gone")), SEALED)).map((one) => ({ ...one })),
        [{ ok: false, code: "bytes_unknown", file: SEALED }],
      );
      await place(w, ONE, covering(), {}, TWIN);
      w.now.bytes.delete(TWIN);
      w.now.archives.clear();
      const by = { case: ONE, entry: await place(w, ONE, documentDeletion(PLAIN)) };
      refused(await clearing(w, entryOf(w, ONE, covering()), { brings: TWIN }), "material_unlawful", {
        file: SEALED,
        by,
      });
      assert.deepEqual(unlawfulOver(w.docket, TWIN), by);
      assert.deepEqual(
        barsOver(w.docket, carrying(ARCHIVE)).map((one) => one.code),
        ["material_unlawful"],
      );
    },

  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "what an entry deleted as unlawful to hold is kept out in each form until an owner lets it in again": async (
    state,
  ) => {
    const w = await recorded(state);
    publish(w, ONE, { documents: [{ document: REPORT, material: SEALED, files: [COVERED] }] });
    publish(w, TWO);
    const entry = await place(w, TWO, covering(), {}, REPORT);
    const taking = await place(w, TWO, copyDeletion(entry));
    const copy = { case: TWO, entry: taking };
    assert.deepEqual(w.editions.deletions.at(-1), {
      by: copy,
      ground: UNLAWFUL,
      key: w.keys.get(ANA_M)?.key,
      deletes: "copy",
      entry: { case: TWO, entry },
      file: COVERED,
    });
    const read = value(docketEntryAt(w.docket, TWO, entry));
    assert.equal(read.copyDeleted?.by, taking);
    refused(await clearing(w, entryOf(w, TWO, copyDeletion(entry))), "already_deleted");
    barred(w, "material_unlawful", copy, "a copy");
    assert.deepEqual(
      barsOver(w.docket, carrying(COVERED)).map((one) => [one.code, one.by]),
      [["material_unlawful", copy]],
    );

    const gone = { case: ONE, entry: await place(w, ONE, documentDeletion(SEALED)) };
    assert.deepEqual(deletedFrom(w, ONE), [[SEALED, gone.entry]]);
    refused(await clearing(w, entryOf(w, ONE, documentDeletion(SEALED))), "already_deleted");
    refused(letInAgain(w.docket, copy, CY_M), "signer_not_owner");
    refused(letInAgain(w.docket, { case: TWO, entry }, ANA_M), "entry_unknown");
    for (let i = 0; i < 2; i++) value(letInAgain(w.docket, copy, ANA_M));
    barred(w, "material_unlawful", gone, "a document, the copy let in");
    assert.deepEqual(
      barsOver(w.docket, carrying(COVERED)).map((one) => [one.code, one.by]),
      [["material_unlawful", gone]],
      "the copy it carried",
    );
    assert.deepEqual([unlawfulOver(w.docket, REPORT), unlawfulOver(w.docket, TWIN)], [gone, gone]);
    value(letInAgain(w.docket, gone, ANA_M));
    barred(w, null, null, "all let in");
    assert.equal(unlawfulOver(w.docket, REPORT), null);
  },

  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  "an archive that the team removed since is still known to hold what was cut from it": async (state) => {
    const w = await recorded(state);
    const [other, outer] = [file("another report"), file("the outer archive")];
    const OUTER = id<string>("INFO-2026-0042-outer");
    w.now.bytes.set(OUTER, outer);
    w.now.archives.set(other, [ZIPPED]).set(ARCHIVE, [OUTER]);
    // The archive is carried with another document cut from it, and no act states it as one of its own.
    publish(w, TWO, { documents: [{ document: OTHER, material: other, files: [ARCHIVE] }] });
    w.publishing((tx) => keepBytes(w.docket, tx, [{ document: OTHER, material: other, sealed: false }]));
    w.now.bytes.delete(ZIPPED);
    w.now.archives.delete(ARCHIVE);

    publish(w, ONE, { documents: [{ document: REPORT, material: PLAIN }] });
    const by = { case: ONE, entry: await place(w, ONE, documentDeletion(PLAIN)) };
    for (const archive of [ARCHIVE, outer])
      assert.deepEqual(
        barsOver(w.docket, carrying(archive)).map((one) => ({ ...one })),
        [{ ok: false, code: "material_unlawful", file: archive, by }],
      );
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
  "a document is deleted from each edition its entry concerns, in each form, and the editions stand": async (state) => {
    const w = await recorded(state);
    const material = file("another report");
    // The first edition carries it whole; the second a copy of its twin, and the archive beside another document.
    publish(w, ONE, { documents: [{ document: REPORT, material: PLAIN }] });
    publish(w, ONE, {
      documents: [
        { document: TWIN, material: TWIN_SEALED, files: [COVERED] },
        { document: OTHER, material, files: [material, ARCHIVE] },
      ],
    });
    publish(w, ONE, { documents: [{ document: REPORT, material: SEALED, files: [] }] });
    publish(w, TWO, { documents: [{ document: REPORT, material: PLAIN }] });
    w.publishing((tx) => keepBytes(w.docket, tx, [{ document: TWIN, material: TWIN_SEALED, sealed: true }]));
    const [first, second] = [
      { case: ONE, edition: 1 },
      { case: ONE, edition: 2 },
    ];
    const through = { edition: { through: 3 } };
    refused(await clearing(w, entryOf(w, ONE, documentDeletion(material), { edition: 1 })), "material_unknown");
    refused(await clearing(w, entryOf(w, ONE, documentDeletion(SEALED), { edition: 3 })), "material_unknown");
    refused(await clearing(w, entryOf(w, ONE, documentDeletion(PLAIN), { edition: { through: 2 } })), "entry_stale");

    const deleting = documentDeletion(PLAIN);
    assert.deepEqual(value(foreseeEntry(w.docket, entryOf(w, ONE, deleting, through), ANA_M, { brings: null })), {
      stamps: [first, second],
      otherForms: [TWIN_SEALED, ARCHIVE].map((one) => ({ material: one, editions: [second] })),
    });
    w.editions.moves.length = 0;
    const entry = await place(w, ONE, deleting, through);
    const by = { case: ONE, entry };
    const from = [
      { at: first, material: PLAIN },
      { at: second, material: TWIN_SEALED },
      { at: second, material: ARCHIVE },
    ];
    const placed = { by, ground: UNLAWFUL, key: w.keys.get(ANA_M)?.key, deletes: "document", from };
    assert.deepEqual(w.editions.deletions, [placed]);
    assert.deepEqual(
      w.editions.moves.map((one) => [one.happened, one.case, "edition" in one ? one.edition : null]),
      [
        ["entry_placed", ONE, null],
        ["document_deleted", ONE, 1],
        ["document_deleted", ONE, 2],
      ],
    );
    const { stamps } = editionStanding(w.docket, second);
    const said = { is: "document_deleted", entry, ground: "unlawful_to_hold", reason: deleting["reason" as never] };
    assert.deepEqual(
      stamps.map(({ at: _, ...stamp }) => stamp),
      [TWIN_SEALED, ARCHIVE].map((one) => ({ ...said, material: one })),
    );
    assert.deepEqual(editionStanding(w.docket, { case: TWO, edition: 1 }).stamps, [], "another case's is its own");
    refused(await clearing(w, entryOf(w, ONE, deleting, through)), "already_deleted");
    refused(
      await clearing(w, entryOf(w, ONE, { kind: "take_back", shelf: "listed", entry, reason: "No." })),
      "entry_final",
    );

    // An edition that states another document of an archive alone gives the archive by its digest.
    publish(w, THREE, { documents: [{ document: OTHER, material, files: [material, ARCHIVE] }] });
    w.publishing((tx) => keepBytes(w.docket, tx, [{ document: REPORT, material: PLAIN, sealed: false }]));
    await place(w, THREE, documentDeletion(ARCHIVE));
    assert.deepEqual(deletedFrom(w, THREE), [[ARCHIVE, 1]]);
    // So is one that the record has learned since to hold that archive, though another edition stated it as a document.
    const [outer, OUTER] = [file("the outer archive"), id<string>("INFO-2026-0042-outer")];
    w.now.bytes.set(OUTER, outer);
    publish(w, THREE, { documents: [{ document: OTHER, material, files: [material, outer] }] });
    w.publishing((tx) => keepBytes(w.docket, tx, [{ document: OUTER, material: outer, sealed: false }]));
    refused(await clearing(w, entryOf(w, THREE, documentDeletion(outer), { edition: 2 })), "material_unknown");
    w.now.archives.set(ARCHIVE, [OUTER]);
    value(await clearing(w, entryOf(w, THREE, documentDeletion(outer), { edition: 2 })));
  },

  // canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
  "an owner is told beforehand which editions a withdrawal stamps, and that other entries stamp none": async (
    state,
  ) => {
    const w = await recorded(state);
    publish(w, ONE);
    const foreseen = (body: EntryBody) => value(foreseeEntry(w.docket, entryOf(w, ONE, body), ANA_M, { brings: null }));
    assert.deepEqual(foreseen(withdrawal()), { stamps: [{ case: ONE, edition: 1 }], otherForms: [] });
    assert.deepEqual(foreseen(disclosure("We learned more.")), { stamps: [], otherForms: [] });
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "which entries bring a document, and which cases, is told by it and by its bytes": async (state) => {
    const w = await recorded(state);
    for (const of of [ONE, TWO, THREE]) publish(w, of);
    const one = { case: ONE, entry: await place(w, ONE, covering(), {}, REPORT) };
    const two = { case: TWO, entry: await place(w, TWO, covering(false), {}, REPORT) };
    await place(w, THREE, disclosure("Another.", captured("another report")), {}, OTHER);
    const first = { docket: one, material: SEALED, file: COVERED };
    const second = { docket: two, material: SEALED, file: null };
    assert.deepEqual(entriesStating(w.docket, REPORT, null, 1), [first]);
    assert.deepEqual(entriesStating(w.docket, REPORT, one, 5), [second]);
    assert.deepEqual(casesBringing(w.docket, [TWIN]), [ONE, TWO]);
    await place(w, ONE, copyDeletion(one.entry));
    assert.deepEqual(casesBringing(w.docket, [TWIN]), [TWO]);
    assert.deepEqual(entriesStating(w.docket, REPORT, null, 5), [{ ...first, file: null }, second]);
    // Of an entry whose copy went too; the entry that took it brings none, and the last isn't there.
    const entries = [one, two, { ...one, entry: one.entry + 1 }, { ...one, entry: one.entry + 2 }];
    assert.deepEqual(
      entries.map((at) => documentBroughtBy(w.docket, at)),
      [REPORT, REPORT, null, null],
    );
  },

  "what is said of an entry fits its text, or is a defect": async (state) => {
    const w = await world(state);
    publish(w, ONE);
    await assert.rejects(clearing(w, entryOf(w, ONE, covering()), { brings: null }), TypeError);
    await assert.rejects(clearing(w, entryOf(w, ONE, withdrawal()), { brings: REPORT }), TypeError);
  },
});
