// One document under whichever fingerprint, and as whichever document of the same bytes: an order that names it keeps all
// of these out, on every docket and in every edition, and so does its deletion as unlawful to hold, until an owner lets
// it in again.
import assert from "node:assert/strict";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { caseFilePath } from "@civicsmith/slice-case-judging";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ActBrings,
  anyFindingWithheld,
  barsOver,
  casesBringing,
  deletionsOf,
  docketEntryAt,
  type EntryBody,
  type EntryRef,
  editionStanding,
  entriesStating,
  foreseeEntry,
  keepBytes,
  letInAgain,
  type OrderedPart,
  orderOver,
  orderOverFiles,
  unlawfulOver,
  withheldIn,
  withholdArchives,
} from "../../contract.ts";
import {
  ANA_M,
  CY_M,
  captured,
  caseId,
  clearing,
  copyDeletion,
  deleteEdition,
  deletion,
  disclosure,
  documentDeletion,
  documentOf,
  entryOf,
  file,
  id,
  order,
  place,
  publish,
  refused,
  UNLAWFUL,
  unseal,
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
  words: [],
});
const carrying = (carried: Sha256Hex): ActBrings => ({ documents: [], files: [carried], words: [] });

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
      code === null ? [] : [{ ok: false, code, file: named, order: by }],
      `${label} ${i}`,
    );
  assert.deepEqual(barsOver(w.docket, stating(OTHER, sha256("another, sealed"))), [], label);
}

export const Cases = casesObject({
  // canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  // canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
  "by whichever part an order names a document, each form of it is kept out until the order ends": async (state) => {
    const w = await recorded(state);
    // Only the sealed form is published, so nothing published gives the digest of the bytes.
    publish(w, ONE, { documents: [{ document: REPORT, material: SEALED, files: [COVERED] }] });
    publish(w, TWO, { documents: [{ document: OTHER, material: file("another report"), files: [ARCHIVE] }] });
    const entry = await place(w, ONE, covering(), {}, REPORT);
    const stated = await place(w, TWO, covering(false), {}, REPORT);
    barred(w, null, null, "before");
    const parts: readonly OrderedPart[] = [
      { part: "material", material: SEALED },
      { part: "material", material: COVERED },
      { part: "file", edition: 1, path: caseFilePath({ is: "original", material: SEALED }) },
      { part: "entry", entry },
    ];
    for (const part of parts) {
      const label = JSON.stringify(part);
      const by = { case: ONE, entry: await place(w, ONE, order("seal", [part])) };
      barred(w, "material_under_order", by, label);
      assert.deepEqual([orderOver(w.docket, REPORT), orderOver(w.docket, TWIN)], [by, by], label);
      assert.equal(orderOver(w.docket, OTHER), null, label);
      for (const [of, its] of [
        [ONE, entry],
        [TWO, stated],
      ] as const)
        assert.deepEqual(value(docketEntryAt(w.docket, of, its)).says, { withheld: by }, label);
      // The other case carries the archive with a document of its own, which stays.
      assert.deepEqual(orderOverFiles(w.docket, [file("nothing"), ARCHIVE]), { file: ARCHIVE, by }, label);
      const other = { case: TWO, edition: 1 };
      assert.deepEqual(
        withheldIn(w.docket, other).map(({ reached, withholding }) => [reached, withholding.at, withholding.by]),
        [["file", null, by]],
        label,
      );
      assert.deepEqual(
        editionStanding(w.docket, other).stamps.slice(-1),
        [
          {
            at: "2026-12-21T09:30:00.000Z",
            is: "ordered",
            by,
            effect: "seal",
            parts: [part],
            why: "A judge ordered that part of this case be withheld.",
            endedBy: [],
          },
        ],
        label,
      );
      await place(w, ONE, unseal(by.entry));
      barred(w, null, null, `${label}, ended`);
      assert.deepEqual(withheldIn(w.docket, other), [], label);
    }
    // The words of an order's own entry are withheld on its stamps too, by the order that withholds the entry.
    const first = await place(w, ONE, order("seal", [{ part: "material", material: SEALED }]));
    const over = { case: ONE, entry: await place(w, ONE, order("seal", [{ part: "entry", entry: first }])) };
    const stamp = editionStanding(w.docket, { case: TWO, edition: 1 }).stamps.at(-1);
    assert.deepEqual(stamp?.is === "ordered" ? stamp.why : null, { withheld: over });
  },

  // canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  "a document whose bytes nobody knows is refused, and an order without its copy waits for nothing": async (state) => {
    const w = await recorded(state);
    publish(w, ONE, { documents: [{ document: REPORT, material: PLAIN }] });
    const unknown = documentOf(file("gone"));
    assert.deepEqual(
      barsOver(w.docket, stating(unknown, SEALED)).map((one) => ({ ...one })),
      [{ ok: false, code: "bytes_unknown", file: SEALED }],
    );
    // What was kept as it was published answers once the record holds it no more.
    await place(w, ONE, covering(), {}, TWIN);
    w.now.bytes.delete(TWIN);
    w.now.archives.clear();
    const by = { case: ONE, entry: await place(w, ONE, order("remove", [{ part: "material", material: PLAIN }])) };
    refused(await clearing(w, entryOf(w, ONE, covering()), { brings: TWIN }), "material_under_order", {
      file: COVERED,
      order: by,
    });
    assert.deepEqual(orderOver(w.docket, TWIN), by);
    assert.deepEqual(
      barsOver(w.docket, carrying(ARCHIVE)).map((one) => one.code),
      ["material_under_order"],
    );
    const bare = (over: object) => order("seal", [{ part: "edition" }], { sha256: SEALED, sealed: true, ...over });
    value(await clearing(w, entryOf(w, ONE, bare({})), { brings: unknown }));
    value(await clearing(w, entryOf(w, ONE, bare({})), { brings: REPORT }));
    // Nor may an order carry what it names itself.
    const itself = order("seal", [{ part: "material", material: PLAIN }], { sha256: PLAIN, carried: true });
    await place(w, ONE, unseal(by.entry));
    const { entry } = entryOf(w, ONE, itself);
    refused(await clearing(w, entryOf(w, ONE, itself), { brings: REPORT }), "material_under_order", {
      file: PLAIN,
      order: { case: ONE, entry },
    });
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
    assert.deepEqual([read.copyDeleted?.by, "text" in read.says], [taking, true]);
    refused(await clearing(w, entryOf(w, TWO, copyDeletion(entry))), "already_deleted");
    barred(w, "material_unlawful", copy, "a copy");
    assert.deepEqual(
      barsOver(w.docket, carrying(COVERED)).map((one) => [one.code, one.order]),
      [["material_unlawful", copy]],
    );

    const gone = { case: ONE, entry: await place(w, ONE, documentDeletion(SEALED)) };
    assert.deepEqual(deletionsOf(w.docket, { case: ONE, edition: 1 }), {
      whole: null,
      documents: [{ material: SEALED, by: gone }],
    });
    assert.equal(anyFindingWithheld(w.docket), false);
    refused(await clearing(w, entryOf(w, ONE, documentDeletion(SEALED))), "already_deleted");
    refused(letInAgain(w.docket, copy, CY_M), "signer_not_owner");
    refused(letInAgain(w.docket, { case: TWO, entry }, ANA_M), "entry_unknown");
    for (let i = 0; i < 2; i++) value(letInAgain(w.docket, copy, ANA_M));
    barred(w, "material_unlawful", gone, "a document, the copy let in");
    assert.deepEqual(
      barsOver(w.docket, carrying(COVERED)).map((one) => [one.code, one.order]),
      [["material_unlawful", gone]],
      "the copy it carried",
    );
    assert.deepEqual([unlawfulOver(w.docket, REPORT), unlawfulOver(w.docket, TWIN)], [gone, gone]);
    value(letInAgain(w.docket, gone, ANA_M));
    barred(w, null, null, "all let in");
    assert.equal(unlawfulOver(w.docket, REPORT), null);
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an archive that carries what an order names is withheld wherever it is, though the record learns of it later":
    async (state) => {
      const w = await recorded(state);
      publish(w, ONE, { documents: [{ document: REPORT, material: PLAIN }] });
      publish(w, TWO, { documents: [{ document: OTHER, material: file("another report"), files: [ARCHIVE] }] });
      publish(w, THREE);
      const zipped = disclosure("Its archive.", captured("the report, zipped"));
      const entry = await place(w, THREE, zipped, {}, OTHER);
      const part = { part: "material", material: PLAIN } as const;
      const isWithheld = (by: EntryRef | null) => {
        const says = value(docketEntryAt(w.docket, THREE, entry)).says;
        assert.deepEqual("withheld" in says ? says.withheld : null, by);
        const { withheld } = editionStanding(w.docket, { case: TWO, edition: 1 });
        assert.deepEqual(
          withheld.map((one) => [one.part, one.by]),
          by === null ? [] : [[part, by]],
        );
        assert.deepEqual(orderOverFiles(w.docket, [ARCHIVE]), by === null ? null : { file: ARCHIVE, by });
      };
      const before = { case: ONE, entry: await place(w, ONE, order("seal", [part])) };
      isWithheld(before);
      await place(w, ONE, unseal(before.entry));

      w.now.archives.clear();
      const by = { case: ONE, entry: await place(w, ONE, order("seal", [part])) };
      assert.equal(withholdArchives(w.docket), false);
      isWithheld(null);
      w.now.archives.set(PLAIN, [ZIPPED]);
      w.editions.moves.length = 0;
      assert.equal(withholdArchives(w.docket), true);
      isWithheld(by);
      const stamped = editionStanding(w.docket, { case: TWO, edition: 1 }).stamps.at(-1);
      assert.ok(stamped?.is === "ordered");
      assert.deepEqual([stamped.by, stamped.parts, stamped.endedBy], [by, [part], []]);
      const moved = () => w.editions.moves.map((one) => [one.happened, one.case, "effect" in one ? one.effect : null]);
      assert.deepEqual(moved(), [["ordered", TWO, "seal"]]);
      assert.equal(withholdArchives(w.docket), false, "once");
      w.editions.moves.length = 0;
      await place(w, ONE, unseal(by.entry));
      isWithheld(null);
      assert.ok(moved().some(([, of, effect]) => of === TWO && effect === "unseal"));
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  // canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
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
    const by = { case: ONE, entry: await place(w, ONE, order("seal", [{ part: "material", material: PLAIN }])) };
    assert.deepEqual(orderOverFiles(w.docket, [ARCHIVE]), { file: ARCHIVE, by });
    for (const archive of [ARCHIVE, outer])
      assert.deepEqual(
        barsOver(w.docket, carrying(archive)).map((one) => ({ ...one })),
        [{ ok: false, code: "material_under_order", file: archive, order: by }],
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
      reaches: [],
      entries: [],
      otherForms: [TWIN_SEALED, ARCHIVE].map((one) => ({ material: one, part: null, editions: [second], entries: [] })),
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
    const { deletedBy, stamps } = editionStanding(w.docket, second);
    assert.equal(deletedBy, null);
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
    assert.deepEqual(deletionsOf(w.docket, { case: THREE, edition: 1 }).documents, [
      { material: ARCHIVE, by: { case: THREE, entry: 1 } },
    ]);
    // So is one that the record has learned since to hold that archive, though another edition stated it as a document.
    const [outer, OUTER] = [file("the outer archive"), id<string>("INFO-2026-0042-outer")];
    w.now.bytes.set(OUTER, outer);
    publish(w, THREE, { documents: [{ document: OTHER, material, files: [material, outer] }] });
    w.publishing((tx) => keepBytes(w.docket, tx, [{ document: OUTER, material: outer, sealed: false }]));
    refused(await clearing(w, entryOf(w, THREE, documentDeletion(outer), { edition: 2 })), "material_unknown");
    w.now.archives.set(ARCHIVE, [OUTER]);
    value(await clearing(w, entryOf(w, THREE, documentDeletion(outer), { edition: 2 })));
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  "an order is a ground to delete a document it names, on whichever docket, and an edition it names whole alone":
    async (state) => {
      const w = await recorded(state);
      publish(w, ONE, { documents: [{ document: REPORT, material: PLAIN }] });
      publish(w, TWO, { documents: [{ document: TWIN, material: TWIN_SEALED, files: [COVERED] }] });
      const by = { case: ONE, entry: await place(w, ONE, order("delete", [{ part: "material", material: PLAIN }])) };
      const ground = { is: "court_order", order: by } as const;
      refused(await clearing(w, entryOf(w, ONE, deletion(by))), "order_unmatched");
      value(await clearing(w, entryOf(w, TWO, documentDeletion(TWIN_SEALED, ground))));
      value(await clearing(w, entryOf(w, ONE, documentDeletion(PLAIN, ground))));
      await place(w, ONE, unseal(by.entry));
      refused(await clearing(w, entryOf(w, ONE, documentDeletion(PLAIN, ground))), "order_unmatched");
      for (const [effect, part] of [
        ["seal", { part: "edition" }],
        ["delete", { part: "file", edition: 1, path: caseFilePath({ is: "original", material: PLAIN }) }],
      ] as const) {
        const other = { case: ONE, entry: await place(w, ONE, order(effect, [part])) };
        refused(await clearing(w, entryOf(w, ONE, deletion(other))), "order_unmatched", {}, part.part);
      }
      const whole = { case: ONE, entry: await place(w, ONE, order("delete", [{ part: "edition" }])) };
      refused(
        await clearing(w, entryOf(w, ONE, documentDeletion(PLAIN, { is: "court_order", order: whole }))),
        "order_unmatched",
      );
      const gone = { case: ONE, entry: await place(w, ONE, deletion(whole)) };
      assert.deepEqual(deletionsOf(w.docket, { case: ONE, edition: 1 }), {
        whole: { by: gone, on: "2026-12-21" },
        documents: [],
      });
      assert.equal(anyFindingWithheld(w.docket), true);
      refused(await clearing(w, entryOf(w, ONE, deletion(whole))), "already_deleted");
      refused(await clearing(w, entryOf(w, ONE, documentDeletion(PLAIN))), "material_unknown");
    },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  "an order is a ground to delete a copy where it requires that and names the entry, its document or its bytes": async (
    state,
  ) => {
    const w = await recorded(state);
    publish(w, ONE, { documents: [{ document: REPORT, material: PLAIN }] });
    publish(w, TWO);
    const entry = await place(w, TWO, covering(), {}, REPORT);
    const deleting = async (on: Id<"CASE">, ordered: number) =>
      clearing(w, entryOf(w, TWO, copyDeletion(entry, { is: "court_order", order: { case: on, entry: ordered } })));
    const naming: readonly (readonly [Id<"CASE">, OrderedPart])[] = [
      [TWO, { part: "entry", entry }],
      [TWO, { part: "material", material: COVERED }],
      [ONE, { part: "material", material: PLAIN }],
    ];
    for (const [on, part] of naming) {
      const ordered = await place(w, on, order("delete", [part]));
      value(await deleting(on, ordered));
      await place(w, on, unseal(ordered));
      refused(await deleting(on, ordered), "order_unmatched");
    }
    const sealing = await place(w, TWO, order("seal", [{ part: "entry", entry }]));
    refused(await deleting(TWO, sealing), "order_unmatched");
    const elsewhere = await place(w, ONE, order("delete", [{ part: "edition" }]));
    refused(await deleting(ONE, elsewhere), "order_unmatched");
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an owner is told beforehand what an order reaches, and in which other forms what it names stands": async (state) => {
    const w = await recorded(state);
    publish(w, ONE, { documents: [{ document: REPORT, material: PLAIN }] });
    publish(w, TWO, { documents: [{ document: TWIN, material: TWIN_SEALED, files: [COVERED] }] });
    publish(w, THREE, { documents: [{ document: OTHER, material: file("another report") }] });
    // What an edition states is kept as it is published.
    const twin = { document: TWIN, material: TWIN_SEALED, sealed: true };
    w.publishing((tx) => keepBytes(w.docket, tx, [twin]));
    const covered = { case: THREE, entry: await place(w, THREE, covering(), {}, REPORT) };
    const foreseen = (parts: Parameters<typeof order>[1]) => {
      const entry = entryOf(w, ONE, order("seal", parts));
      return value(foreseeEntry(w.docket, entry, ANA_M, { brings: documentOf(file("order")) }));
    };
    const [one, two] = [
      { case: ONE, edition: 1 },
      { case: TWO, edition: 1 },
    ];
    assert.deepEqual(foreseen([{ part: "edition" }, { part: "material", material: PLAIN }]), {
      stamps: [one],
      reaches: [one, two],
      entries: [covered],
      otherForms: [
        { material: TWIN_SEALED, part: 1, editions: [two], entries: [] },
        { material: SEALED, part: 1, editions: [], entries: [covered] },
      ],
    });
    // One deleted is reached no more, and still names the document.
    await deleteEdition(w, TWO);
    const { reaches, otherForms } = foreseen([{ part: "material", material: PLAIN }]);
    assert.deepEqual([reaches, otherForms.map((one) => one.material)], [[one], [SEALED]]);
    const lone = entryOf(w, ONE, withdrawal());
    assert.deepEqual(value(foreseeEntry(w.docket, lone, ANA_M, { brings: null })), {
      stamps: [one],
      reaches: [],
      entries: [],
      otherForms: [],
    });
    // What ends an earlier order's hold puts no stamp.
    const by = await place(w, ONE, order("seal", [{ part: "edition" }]));
    const ending = entryOf(w, ONE, unseal(by));
    const nothing = { stamps: [], reaches: [], entries: [], otherForms: [] };
    assert.deepEqual(value(foreseeEntry(w.docket, ending, ANA_M, { brings: documentOf(file("ending")) })), nothing);
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "words an order withholds are gone from each entry that says them, and are not said again": async (state) => {
    const w = await world(state);
    const claim = "The lease was approved without a vote";
    publish(w, ONE, { words: { "chain[0].claim": claim } });
    publish(w, TWO, { words: { title: claim } });
    const saying = { case: TWO, entry: await place(w, TWO, disclosure(`  ${claim.replace(" ", "\n")}`)) };
    const part = { part: "field", edition: 1, at: "chain[0].claim" } as const;
    refused(
      await clearing(w, entryOf(w, ONE, { ...order("redact", [part]), says: claim } as EntryBody)),
      "words_under_order",
      { at: "body.says", order: { case: ONE, entry: 1 } },
    );
    const by = { case: ONE, entry: await place(w, ONE, order("redact", [part])) };
    assert.deepEqual(value(docketEntryAt(w.docket, TWO, saying.entry)).says, { withheld: by });
    assert.deepEqual(
      withheldIn(w.docket, { case: TWO, edition: 1 }).map(({ withholding }) => withholding.at),
      ["title"],
    );
    refused(await clearing(w, entryOf(w, ONE, disclosure(claim))), "words_under_order", { at: "body.says", order: by });
    assert.deepEqual(
      barsOver(w.docket, { documents: [], files: [], words: [{ at: "title", says: claim }] }).map((one) => ({
        ...one,
      })),
      [{ ok: false, code: "words_under_order", at: "title", order: by }],
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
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
  },

  "what is said of an entry fits its text, or is a defect": async (state) => {
    const w = await world(state);
    publish(w, ONE);
    await assert.rejects(clearing(w, entryOf(w, ONE, covering()), { brings: null }), TypeError);
    await assert.rejects(clearing(w, entryOf(w, ONE, withdrawal()), { brings: REPORT }), TypeError);
  },
});
