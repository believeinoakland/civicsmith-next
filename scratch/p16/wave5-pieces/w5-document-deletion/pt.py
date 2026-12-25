import sys,re; sys.path.insert(0,sys.path[0])
from sub import sub
K='  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why\n'
M='  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why\n'
T='test/workers/'
# the readers of archives and the failing bucket move to support
s=open(T+'case-files.cases.ts').read()
a=s.index('const archives = (w: World'); b=s.index('const big = (n: number)')
moved=s[a:b]; s=s[:a]+s[b:]
s=s.replace('import { readContainer, readPart } from "@civicsmith/found-formats-container";\n','')
s=s.replace('import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";','import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";')
s=s.replace('import {\n  at,\n','import {\n  archives,\n  at,\n  bytesAt,\n',1).replace('  document,\n  file,\n','  document,\n  failing,\n  file,\n',1).replace('  runCaseFiles,\n  unseal,','  runCaseFiles,\n  sound,\n  unseal,',1).replace('  world,\n} from "./support.ts"','  world,\n  written,\n} from "./support.ts"',1)
open(T+'case-files.cases.ts','w').write(s)
moved=re.sub(r'^(const archives|const written|async function bytesAt|async function sound|function failing)',r'export \1',moved,flags=re.M)
moved=moved.replace('''/** Asserts that the archives hold the manifest and every file it lists, each in its part, and nothing else. */''','''/** Asserts that the archives hold the manifest and every file it lists but those deleted, each in its part, and nothing
 *  else. */''').replace('''async function sound(w: World, of: Id<"CASE">): Promise<void> {
  const { manifest } = value(caseFileOf(w.publication, at(of)));
  const parts = written(w, of);''','''async function sound(w: World, of: Id<"CASE">, edition = 1): Promise<void> {
  const { manifest, deleted } = value(caseFileOf(w.publication, at(of, edition)));
  const gone = new Set(deleted.map(({ path }) => path));
  const parts = written(w, of, edition);''').replace('files.filter(({ part }) => part === i + 1)','files.filter(({ part, path }) => part === i + 1 && !gone.has(path))').replace('''const written = (w: World, of: Id<"CASE">) => {
  const its = archives(w, of);''','''const written = (w: World, of: Id<"CASE">, edition = 1) => {
  const its = archives(w, of, edition);''')
moved+='''/** Every file the bucket holds for the world's team, by its digest. */
export async function held(w: World): Promise<ReadonlySet<string>> {
  const { objects } = await w.env.FILES.list();
  return new Set(
    objects
      .map(({ key }) => key)
      .filter((key) => key.includes(w.name))
      .map((key) => key.slice(-64)),
  );
}

'''
u=open(T+'support.ts').read()
u=u.replace('// ---- the docket ----\n','// ---- the archives ----\n\n'+moved+'// ---- the docket ----\n',1)
u=u.replace('import { contentAddress, readExtent } from "@civicsmith/found-passages";','import { readContainer, readPart } from "@civicsmith/found-formats-container";\nimport { contentAddress, readExtent } from "@civicsmith/found-passages";')
u=u.replace('import {\n  appendDocketEntry,','import { MANIFEST_PATH, writeManifest } from "@civicsmith/slice-case-judging";\nimport {\n  appendDocketEntry,',1)
u=u.replace('''  type ClearedEdition,
  carryFile,''','''  type CaseArchives,
  type ClearedEdition,
  carryFile,
  caseFileOf,''').replace('  publishEdition,\n','  publishEdition,\n  publishedFileSize,\n  readPublishedFile,\n',1)
u=u.replace('''export const deletion = (
  ground: DeletionGround = { is: "unlawful_to_hold" },
  reason = "It showed something nobody may hold.",
): EntryBody => ({ kind: "deletion", shelf: "listed", ground, reason });
''','''export const deletion = (order: EntryRef, reason = "A judge ordered it."): EntryBody => ({
  kind: "deletion",
  shelf: "listed",
  ground: { is: "court_order", order },
  reason,
});
/** Has one edition of a case ordered deleted, whole, and deletes it; returns the entry that did. */
export async function deleteEdition(w: World, of: Id<"CASE">, edition = 1): Promise<EntryRef> {
  const ordered = await place(w, of, order("delete", [{ part: "edition" }]), { edition });
  return { case: of, entry: await place(w, of, deletion({ case: of, entry: ordered }), { edition }) };
}
export const documentDeletion = (
  material: Sha256Hex,
  ground: DeletionGround = { is: "unlawful_to_hold" },
  reason = "It showed something nobody may hold.",
): EntryBody => ({ kind: "document_deletion", shelf: "listed", material, ground, reason });
''')
u=u.replace('  type EntryFacts,\n','  type EntryFacts,\n  type EntryRef,\n',1)
open(T+'support.ts','w').write(u)

d=open(T+'deletion.cases.ts').read()
a=d.index("/** Every file the bucket holds for the world's team"); b=d.index('/** A case on a letter of its own'); d=d[:a]+d[b:]
a=d.index(M+'  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it\n  "words an order requires deleted are a ground'); b=d.index(M+'  // canon:17htym'); d=d[:a]+d[b:]
a=d.index(M+'  // canon:25dvvb'); 
open(T+'deletion.cases.ts','w').write(d)
sub(T+'deletion.cases.ts',[
('  clearingEntry,\n  contentLeg,\n  DREDGING_Q,\n  deletion,\n  document,\n','  clearingEntry,\n  contentLeg,\n  DREDGING_Q,\n  deleteEdition,\n  deletion,\n  document,\n  documentDeletion,\n'),
('  finding,\n  json,','  finding,\n  held,\n  json,'),
('''      const deletedBy: EntryRef = { case: of, entry: await place(w, of, deletion()) };
      const stamp = { at: now(w), is: "deleted", entry: deletedBy.entry, ground: "unlawful_to_hold", reason: REASON };
''','''      const deletedBy = await deleteEdition(w, of);
      const reason = "A judge ordered it.";
      const stamp = { at: now(w), is: "deleted", entry: deletedBy.entry, ground: "court_order", reason };
'''),
('        assert.equal(edition.standing.stamps.length, 1);\n','        assert.equal(edition.standing.stamps.length, 2, "the order\'s and the deletion\'s");\n'),
('assert.deepEqual(value(publishedEdition(w.publication, at(of))).standing.stamps, [stamp]);','assert.deepEqual(value(publishedEdition(w.publication, at(of))).standing.stamps.at(-1), stamp);'),
('        ["response", "deletion"],','        ["response", "court_order", "deletion"],'),
('''    const deletedBy = { case: one, entry: await place(w, one, deletion()) };
    await runCaseFiles(w);
    for (const digest of [MINUTES,''','''    const deletedBy = await deleteEdition(w, one);
    await runCaseFiles(w);
    for (const digest of [MINUTES,'''),
('''    await place(w, two, deletion());
    await runCaseFiles(w);
    refused(await readPub''','''    await deleteEdition(w, two);
    await runCaseFiles(w);
    refused(await readPub'''),
('''  "an edition destroyed while a hold stands, or can't be asked, is told''','''  "what is destroyed while a hold stands, or can't be asked, is told'''),
('      await place(w, one, deletion());\n      assert.deepEqual(told(), []','      await deleteEdition(w, one);\n      assert.deepEqual(told(), []'),
('''        ground: "unlawful_to_hold",
        by,''','''        ground: "court_order",
        by,'''),
('''      await place(w, two, deletion());
      await runCaseFiles(w);
      assert.equal(told''','''      await deleteEdition(w, two);
      await runCaseFiles(w);
      assert.equal(told'''),
('''      const ordered = { case: three, entry: await place(w, three, order("delete", [{ part: "edition" }])) };
      await place(w, three, deletion({ is: "court_order", order: ordered }, "A judge ordered it."));
''','''      await deleteEdition(w, three);
'''),
('''        [[{ was: "copy", docket: { case: two, entry: sent } }, PROJECT, "unknown"]],
      );
''','''        [[{ was: "copy", docket: { case: two, entry: sent } }, PROJECT, "unknown"]],
      );

      const four = newCase(w);
      await publish(w, onLetter(four));
      await place(w, four, documentDeletion(LETTER));
      await runCaseFiles(w);
      const last = told().at(-1);
      assert.deepEqual(
        [last?.what, last?.ground, last?.by, last?.hold],
        [{ was: "document", edition: at(four), material: LETTER }, "unlawful_to_hold", by, "unknown"],
      );
'''),
('''    const ordered = { case: of, entry: await place(w, of, order("delete", [{ part: "edition" }])) };
    await place(w, of, deletion({ is: "court_order", order: ordered }, "A judge ordered it."));
    await runCaseFiles(w);
    assert.ok(!(await held(w)).has(LETTER));
''','''    await deleteEdition(w, of);
    await runCaseFiles(w);
    assert.ok(!(await held(w)).has(LETTER));
'''),
('''    assert.deepEqual(find(page), places.slice(0, 2));
''','''    assert.deepEqual(find(page), places.slice(0, 2));
    await place(w, one, documentDeletion(page));
    assert.deepEqual(find(page), [], "nor is one it was deleted from");
'''),
(M+'  "an edition made ready before',K+'  "an edition made ready before'),
('const by = { case: one, entry: await place(w, one, deletion()) };','const by = { case: one, entry: await place(w, one, documentDeletion(MINUTES)) };'),
('      const entry = await place(w, of, deletion());\n      refused(await clearing(w, before), "edition_stale");','      const { entry } = await deleteEdition(w, of);\n      refused(await clearing(w, before), "edition_stale");'),
('''          deletedBy: { entry, on: now(w).slice(0, 10), ground: "unlawful_to_hold" },
        },
        withheld: [],
''','''          deletedBy: { entry, on: now(w).slice(0, 10), ground: "court_order" },
        },
        withheld: [{ part: { part: "edition" }, at: null, effect: "delete", by: { case: of, entry: entry - 1 } }],
'''),
('''            own("The first edition carried a picture nobody may hold, so it was deleted. This one does without it."),
''','''            own("A judge ordered the first edition deleted. This one does without what the order was about."),
'''),
('      value(letInAgain(w.docket, { case: of, entry }, ANA_M));\n',''),
('''  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
'''+M+'''  "a court order is a ground only while it stands, requires deletion and reaches the edition, on whichever docket it is":
''',M+K+'''  "a court order is a ground only while it stands, requires deletion and names what goes, an edition by itself alone":
'''),
('''        clearingEntry(w, entryOf(w, of, deletion({ is: "court_order", order: by }, "A judge ordered it.")));
      const minutes''','''        clearingEntry(w, entryOf(w, of, documentDeletion(MINUTES, { is: "court_order", order: by })));
      const whole = async (of: Id<"CASE">, by: EntryRef) => clearingEntry(w, entryOf(w, of, deletion(by)));
      const minutes'''),
('''      assert.ok((await on(two, ordered)).ok, "it reaches the other case too");
''','''      assert.ok((await on(two, ordered)).ok, "it names the document in the other case too");
      refused(await whole(one, ordered), "order_unmatched");
'''),
('''      refused(await on(two, again), "order_unmatched");
      const entry = await place(w, one, deletion({ is: "court_order", order: again }, "A judge ordered it."));
''','''      refused(await whole(two, again), "order_unmatched");
      refused(await on(one, again), "order_unmatched");
      const entry = await place(w, one, deletion(again));
'''),
(M+'  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it\n  "an order to delete an edition withholds',M+'  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it\n  "an order to delete an edition withholds'),
('''          entryOf(w, of, deletion({ is: "court_order", order: by }, "A judge ordered it."), { edition }),
''','''          entryOf(w, of, deletion(by), { edition }),
'''),
('''        refused(await on(2, by), "order_unmatched");
        assert.ok((await on(1, by)).ok);
      }
      // What an order names by itself is a ground wherever it is said, in what the next one says of this one too.
      const role = await placing([{ part: "field", edition: 1, at: "findings[0].role" }]);
      assert.ok((await on(2, role)).ok);
      const minutes = await placing([{ part: "material", material: MINUTES }]);
      assert.ok((await on(2, minutes)).ok);
''','''        refused(await on(2, by), "order_unmatched");
        assert.equal((await on(1, by)).ok, parts[0].part === "edition", "its text is not the edition");
      }
      // Nor is anything else it names a ground for the edition.
      const role = await placing([{ part: "field", edition: 1, at: "findings[0].role" }]);
      const minutes = await placing([{ part: "material", material: MINUTES }]);
      for (const by of [role, minutes])
        for (const edition of [1, 2]) refused(await on(edition, by), "order_unmatched");
'''),
('''    refused(await clearingEntry(w, entryOf(w, of, deletion(), { edition: 2 })), "edition_unknown");
    const entry = await place(w, of, deletion());
    refused(await clearingEntry(w, entryOf(w, of, deletion())), "already_deleted");
''','''    const ordered = { case: of, entry: await place(w, of, order("delete", [{ part: "edition" }])) };
    refused(await clearingEntry(w, entryOf(w, of, deletion(ordered), { edition: 2 })), "edition_unknown");
    const entry = await place(w, of, deletion(ordered));
    refused(await clearingEntry(w, entryOf(w, of, deletion(ordered))), "already_deleted");
'''),
('const deletedBy = { case: parent, entry: await place(w, parent, deletion()) };','const deletedBy = await deleteEdition(w, parent);'),
('''      await place(w, of, deletion());
      await runCaseFiles(w);
      assert.ok(aborted''','''      await deleteEdition(w, of);
      await runCaseFiles(w);
      assert.ok(aborted'''),
('''    await place(w, of, deletion());
    await runCaseFiles(w);
    const exporter''','''    await deleteEdition(w, of);
    await runCaseFiles(w);
    const exporter'''),
('''    assert.deepEqual(value(foreseen(deletion())), { ...nothing, stamps: [at(one)] });
    refused(foreseen(deletion({ is: "court_order", order: { case: one, entry: 1 } })), "order_unmatched");
''','''    assert.deepEqual(value(foreseen(documentDeletion(MINUTES))), { ...nothing, stamps: [at(one)] });
    refused(foreseen(deletion({ case: one, entry: 1 })), "order_unmatched");
'''),
])
sub(T+'documents.cases.ts',[
('  deletion,\n','  deleteEdition,\n  documentDeletion,\n'),
(M+'  "by whichever part',K+'  "by whichever part'),
('''          for (const of of [one, two]) await place(w, of, deletion(ground, "A judge ordered it."));
''','''          await place(w, one, documentDeletion(named.material, ground));
          await place(w, two, documentDeletion(other.material, ground));
'''),
('''      await place(w, one, deletion());
      await place(w, two, copyDeletion(sent.entry, null));
      assert.deepEqual(all(), [second, third, { ...fourth, file: null }]);
''','''      await place(w, one, documentDeletion(plain.material));
      await place(w, two, copyDeletion(sent.entry, null));
      assert.deepEqual(all(), [{ ...first, file: null }, second, third, { ...fourth, file: null }]);
      await deleteEdition(w, one);
      assert.deepEqual(all(), [second, third, { ...fourth, file: null }], "an edition deleted states nothing");
'''),
(M+'  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening\n  "each document of an edition deleted as unlawful to hold is refused in either form until an owner lets them in":',
'  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason\n  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening\n  "a document deleted as unlawful to hold is refused in either form until an owner lets it in":'),
('const by = { case: one, entry: await place(w, one, deletion()) };','const by = { case: one, entry: await place(w, one, documentDeletion(plain.material)) };'),
])
sub(T+'reads.cases.ts',[
('  deletion,\n','  deleteEdition,\n'),
('      await place(w, one, deletion());\n','      await deleteEdition(w, one);\n'),
])
sub(T+'rebuilt.cases.ts',[
('  deletion,\n','  deleteEdition,\n'),
('  document,\n','  document,\n  documentDeletion,\n'),
('        { case: gone, entry: await place(old, gone, deletion()) },\n','        await deleteEdition(old, gone),\n'),
('deletion({ is: "court_order", order: ordered }, "A judge ordered it.")','documentDeletion(paper, { is: "court_order", order: ordered })'),
])
