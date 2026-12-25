import sys; sys.path.insert(0,sys.path[0])
from sub import sub
B='/home/user/w5-document-deletion/packages/'
D='// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why\n'
sub(B+'slice/docket/src/items.ts',[
('import { affectedBy } from "@civicsmith/slice-content";\n','import { affectedBy } from "@civicsmith/slice-content";\nimport { placesCarrying } from "@civicsmith/slice-publication";\n'),
])
sub(B+'slice/public-read/contract.ts',[
(''' *  in part, the facts, each field an order withholds replaced by its `Withholding`; and of an edition deleted, the
 *  entry that deleted it, beside its number and its digest, which stay. Its signature is among the page's. */
''',''' *  in part, the facts, each field an order withholds replaced by its `Withholding`; and of an edition deleted, the
 *  entry that deleted it, beside its number and its digest, which stay. One from which a document was deleted is shown
 *  as it was: the note of what was done and why, which stands in the document's place, is its stamp `document_deleted`,
 *  by the fingerprint the text states of it. Its signature is among the page's. */
'''),
(''' *  edition; its case file, by digest; and how many entries its docket has. An edition deleted is answered as any other
''',''' *  edition; its case file, by digest, `files` being how many it was published with, one deleted since among them; and
 *  how many entries its docket has. An edition deleted is answered as any other
'''),
(''' *  had them in an edition since deleted, by the entry that deleted it, so that whoever holds a file of that edition still
 *  learns that the team published it; that they''',''' *  had them in an edition since deleted, or as or with a document deleted from one that stands, by the entry that
 *  deleted it, so that whoever holds the file still learns that the team published it and has destroyed it, whatever an
 *  order withholds; that they'''),
('''/** Why the door has no answer: nothing of that name is published; an order withholds the file; every edition that carried
 *  it was deleted, which the detail's `order`, a docket entry, says why; or''','''/** Why the door has no answer: nothing of that name is published; an order withholds the file; it was deleted wherever it
 *  was carried, which the detail's `order`, a docket entry, says why; or'''),
])
s=open(B+'slice/public-read/contract.ts').read()
for n in ['export type EditionShown =','export type FingerprintPage =']:
    i=s.index(n); s=s[:i]+D+s[i:]
open(B+'slice/public-read/contract.ts','w').write(s)
sub(B+'slice/public-read/src/pulled.ts',[
('''    ground: oneOf<DeletionGround["is"]>({ court_order: true, unlawful_to_hold: true }),
    reason: textOr(text, withheld),
  }),
''','''    ground: word("court_order"),
    reason: textOr(text, withheld),
  }),
  document_deleted: object({
    is: word("document_deleted"),
    at: instant,
    entry: ordinal,
    ground: oneOf<DeletionGround["is"]>({ court_order: true, unlawful_to_hold: true }),
    material: digest,
    reason: textOr(text, withheld),
  }),
'''),
('  deletion: true,\n','  deletion: true,\n  document_deletion: true,\n'),
])
sub(B+'slice/public-read/test/feed.test.ts',[('  "entry.deletion",\n','  "entry.deletion",\n  "entry.document_deletion",\n')])
sub(B+'slice/public-read/test/workers/support.ts',[
('''export const deletion = (reason = "It showed something nobody may hold."): EntryBody => ({
  kind: "deletion",
  shelf: "listed",
  ground: { is: "unlawful_to_hold" },
  reason,
});
''','''export const documentDeletion = (
  material: Sha256Hex,
  reason = "It showed something nobody may hold.",
): EntryBody => ({
  kind: "document_deletion",
  shelf: "listed",
  material,
  ground: { is: "unlawful_to_hold" },
  reason,
});
'''),
('''  return place(w, of, { ...deletion(), ground: { is: "court_order", order: { case: of, entry } } } as EntryBody);
''','''  const ground = { is: "court_order", order: { case: of, entry } } as const;
  return place(w, of, { kind: "deletion", shelf: "listed", ground, reason: "A judge ordered it." });
'''),
])
sub(B+'slice/public-read/test/workers/deleted.cases.ts',[
('  deleteOrdered,\n  deletion,\n','  deleteOrdered,\n  documentDeletion,\n'),
('const REASON = "It showed something nobody may hold.";','const REASON = "A judge ordered it.";'),
('      const by = { case: of, entry: await place(w, of, deletion()) };\n','      const by = { case: of, entry: await deleteOrdered(w, of) };\n'),
('''        const [stamp] = its.edition.standing.stamps;
        assert.ok(stamp?.is === "deleted" && stamp.reason === REASON && stamp.ground === "unlawful_to_hold");
''','''        const stamp = its.edition.standing.stamps.at(-1);
        assert.ok(stamp?.is === "deleted" && stamp.reason === REASON && stamp.ground === "court_order");
'''),
('''  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
''','''  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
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
    },

  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
'''),
('own("The first edition was deleted, since it showed something nobody may hold.")','own("The first edition was deleted, since a judge ordered it.")'),
])
sub(B+'edge/words/src/words/codes/slice-public-docket.ts',[
('  deleted: "Deleted",\n','  deleted: "Deleted",\n  document_deleted: "A document was destroyed, and the rest stays",\n'),
('  deletion: "Deletion",\n','  deletion: "Deletion",\n  document_deletion: "Destruction of one document",\n'),
])
sub(B+'edge/words/src/words/programs.ts',[
('  "entry.deletion": "Edition deleted",\n','  "entry.deletion": "Edition deleted",\n  "entry.document_deletion": "A document of an edition destroyed",\n'),
])
sub(B+'edge/words/src/words/refusals.ts',[
('''  must_be_listed: [
''','''  material_unknown: [
    "None of the editions named carries that document.",
    "Look again at what each edition carries. One that gives only a document's fingerprint has nothing to destroy.",
  ],
  must_be_listed: [
'''),
('''    "The entry carries no copy to delete, or one of the files given is not in what would be deleted.",
    "Look again at what the entry or the edition carries.",
''','''    "The entry carries no copy to delete.",
    "Look again at what the entry carries.",
'''),
('''    "That entry is no court order that stands and requires this to be deleted. An order that only seals, covers or removes something from view is no ground to delete it.",
''','''    "That entry is no court order that stands and requires this to be deleted. An order that only seals, covers or removes something from view is no ground to delete it, and one that names a document in an edition is no ground to delete the edition.",
'''),
])
sub(B+'edge/words/src/words/acts.ts',[
('''    "Nobody can read it any more, and its files are destroyed. Its number and a public entry with your reason stay. Copies that others have made are not reached. This can never be undone.",
''','''    "Nobody can read it any more, and its files are destroyed. A public entry with your reason stays. If you chose one document, its edition stays too, with a note in the document's place, and can never again be checked whole. Copies that others have made are not reached, and the hosting provider may be able to restore the files for a time. This can never be undone.",
'''),
])
sub(B+'ui/published/src/docket.ts',[
('''    case "deletion":
    case "copy_deletion":
      return paragraph(
''','''    // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
    case "deletion":
    case "document_deletion":
    case "copy_deletion":
      return paragraph(
        "material" in body ? together(identifier(body.material), called(" · ")) : null,
'''),
])
