exec(open('/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-publication/fix1.py').read().split("D='packages")[0])
C='packages/slice/public-docket/contract.ts'
sub('packages/slice/public-docket/src/crossing.ts',[
('(entry) => Crossing.at(entry, "cleared").act.file;','(entry, docket) =>\n  Crossing.at(entry, "cleared", docket === undefined ? undefined : Kernel.of(docket)).act.file;'),
('import type { Kernel } from "./kernel.ts";','import { Kernel } from "./kernel.ts";'),
])
sub(C,[
('''  Made only by the read of that list and by `readPosition`. */''','x') if False else
(''' *  it. Made only by the read of that list and by `readPosition`. */''',''' *  it. Made only by the read of that list and by the reader of its positions, for a docket `readDocketPosition`. */'''),
('''outside goes through `readPosition` first. */''','''outside goes through the list's own reader first, a docket's through `readDocketPosition`. */'''),
(''' *    none for any other path.
''',''' *    none for any other path.
 *  - `documentFiles`: every file by which an edition carries a document, by the fingerprint it states of it: its
 *    original, its copy, its text and each container it came in; none where it states no such document or carries
 *    nothing of it. An edition deleted since answers as it did.
'''),
('''  readonly reached: (part: OrderPartAsked) => EditionsReached;
''','''  readonly documentFiles: (at: EditionRef, material: Sha256Hex) => readonly Sha256Hex[];
  readonly reached: (part: OrderPartAsked) => EditionsReached;
'''),
(''' *    asked is read again each time: no answer is kept but what an order reaches, once, with the order.
''',''' *    asked is read again each time: no answer is kept but what an order reaches, once, with the order, and with an
 *    archive learned of later (`withholdArchives`), which asks `carrying` and tells `written` too.
'''),
(''' *  deleted so, whose entry doesn't say what in it was the cause, that is each document it stated. The detail names it as the act states it (`file`), and the entry that deleted it
 *  (`order`). A court''',''' *  deleted so, whose entry doesn't say what in it was the cause, that is each document it stated, with each file it
 *  carried of one. The detail names it as the act states it (`file`), and the entry that deleted it (`order`). A court'''),
(''' *  - `sure`: no copy was put back since the case's id was drawn, or an owner has said since the last was that
 *    nothing later than is held here was published. Editions''',''' *  - `sure`: no copy was put back since the case's id was drawn, or an owner has said since the last was that
 *    nothing later than is held here was published, and no entry before the last is missing here. Editions'''),
(''' *  - `later_lost`: an owner found later ones, and this gives the last of each. Entries''',''' *  - `later_lost`: an owner found later ones, or entries before the last held are missing here, since an earlier copy
 *    lost them; and this gives the last of each, held or lost. Entries'''),
(''' *  while it stands. An archive that the record knows the document was cut from is withheld and refused with it,
 *  though it is carried with another document. It''','x') if False else
('''An archive that the record knows the document was cut from is withheld and refused with it,
 *  though it is carried with another document. It goes on naming the document though the edition or the copy it was
 *  named by is deleted.''','''An archive that the record knows the document was cut from is withheld and refused with it,
 *  though it is carried with another document; one the record learns of later is refused from then on, and withheld
 *  where it is published already at the next firing (`withholdArchives`). An entry that carries a file withheld is
 *  withheld whole, since it has no part that could be left out. The part goes on naming the document though the edition
 *  or the copy it was named by is deleted.'''),
('''the editions it would stamp of its own case, each it
 *  concerns; and,''','''the editions it would stamp of its own case, each it
 *  concerns, and none for an order that ends an earlier one's hold; and,'''),
(''' *  as a document it names is that document here, asked for by whoever has not published it yet too. `barsOver`
 *  judges by the same.''',''' *  as a document it names is that document here, asked for by whoever has not published it yet too, and an archive
 *  that holds one is told of as it is. `barsOver` judges by the same.'''),
(''' *  of the same bytes, as unlawful to hold, where''',''' *  of the same bytes, or one that it is an archive of, as unlawful to hold, where'''),
('''fingerprints are one document. What an order withholds''','''fingerprints are one document. What an order withholds''') ,
('''/** Takes a cleared entry and returns the digest of the one file it carries, or `null`. */
export const fileOfEntry: (entry: ClearedEntry) => Sha256Hex | null = fileOfEntryImpl;''','''/** Takes a cleared entry, with the handle where whoever asks is to act on it, and returns the digest of the one file it
 *  carries, or `null`. An entry that the docket given did not clear is a defect and throws. */
export const fileOfEntry: (entry: ClearedEntry, docket?: PublicDocket) => Sha256Hex | null = fileOfEntryImpl;

/** Takes the handle, and withholds each archive that the record has learned, since an order was placed, to hold a
 *  document the order names (`ContainersReader`), for as long as the order stands: each entry that carries it is
 *  withheld, and each edition that does is stamped and moved, as the order's own entry would have done. It returns
 *  whether there was any. Called by the consumer `late-archives` of `slice/publication` at each firing: what is
 *  published says nothing of the archives by itself, and a public read asks the record nothing. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
export const withholdArchives: (docket: PublicDocket) => boolean = withholdArchivesImpl;'''),
('''  readyEntry as readyEntryImpl,
} from''','''  readyEntry as readyEntryImpl,
  withholdArchives as withholdArchivesImpl,
} from'''),
])
P='packages/slice/publication/contract.ts'
sub(P,[
('''// **What goes.** Every row is only added to, and what is published is changed by a signed entry alone.''','''// **What goes.** What is published is only added to, and is changed by a signed entry alone; how far its archives and
// the destruction of what was deleted have come is kept in place.'''),
('''// joins, and the name the team went by. They are the caller's word, and are shown as such. No draft''','''// joins, and the name the team went by. They are the caller's word, and are shown as such. Nor does one cover what an
// owner said of a finding's numbers in a copy put back (`settleFinding`), which is shown to no reader. No draft'''),
('''// `findingAt`, `editionsOfFinding`, `editionsNaming`, `restingDocuments`, `placesCarrying`, `publishedPlaces` and
// `whereStands`.''','''// `findingAt`, `signaturesOf`, `caseFileOf`, `editionsOfFinding`, `editionsNaming`, `restingDocuments`, `casesResting`,
// `placesCarrying`, `publishedPlaces`, `publishedRemovedUnderHold` and `whereStands`.'''),
(''' *  writes the archives of each edition's case file, and `deleted-editions`, which destroys what was deleted for
 *  cause; and returns''',''' *  writes the archives of each edition's case file, `deleted-editions`, which destroys what was deleted for cause,
 *  and `late-archives`; and returns'''),
(''' *  gone from the store, or it is deleted. Editions''',''' *  gone from the store, and then abandons the upload under way first, or it is deleted. Editions'''),
(''' *  likewise the copy an entry carried, once an entry deletes that. */''',''' *  likewise the copy an entry carried, once an entry deletes that.
 *
 *  `late-archives` runs at every firing and asks for no alarm of its own: it has the docket withhold each archive that
 *  the record has learned since an order was placed to hold what the order names (`withholdArchives` of
 *  `slice/public-docket`). Where no order that names a document stands it asks the record nothing. */'''),
(''' *  has the finding, and the caller records first who said it and when, where members read it. It may be said again
 *  when another comes to light. */''',''' *  has the finding, and the caller records first who said it and when, where members read it. It may be said again
 *  when another comes to light, and the later word governs where the two give one number to two texts, or one text two
 *  numbers. */'''),
(''' *  whatever an order withholds. An archive that holds it is no place, nor is an entry's own text, an edition that knows
 *  it''',''' *  whatever an order withholds. An archive that holds it is no place, nor is a manifest, an entry's own text, an
 *  edition that knows it'''),
])
Q='packages/slice/publication/src/'
sub(Q+'start.ts',[
('for (const consumer of [deletedEditions(kernel), caseFiles(kernel)]) {','for (const consumer of [lateArchives(kernel), deletedEditions(kernel), caseFiles(kernel)]) {'),
('import { editionsAsked } from "./slot.ts";','import { editionsAsked, lateArchives } from "./slot.ts";'),
])
sub(Q+'slot.ts',[
('import type { CaseHeld, EditionsAsked, EntryMove } from "@civicsmith/slice-public-docket";','import { type CaseHeld, type EditionsAsked, type EntryMove, withholdArchives } from "@civicsmith/slice-public-docket";'),
('// What the docket asks of the published editions, answered by the one slot it has (`EditionsAsked`).','// What the docket asks of the published editions, answered by the one slot it has (`EditionsAsked`); and the consumer by\n// which the docket learns what the record found out after an order.'),
('import { fileSize, sql } from "@civicsmith/kernel-store";','import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";\nimport { fileSize, sql } from "@civicsmith/kernel-store";'),
('import { accept, refuse } from "./outcome.ts";','import { accept, must, refuse } from "./outcome.ts";'),
('import { carrying, documentsStated, reached }','import { carrying, documentFiles, documentsStated, reached }'),
('  reached: (part) => reached(kernel, part),','  documentFiles: (at, material) => documentFiles(kernel, at, material),\n  reached: (part) => reached(kernel, part),'),
])
open(Q+'slot.ts','a').write('''
/** Before what is destroyed or written, since readers are shown an archive until it is withheld. */
const PHASE = 50;

/** Has the docket withhold the archives learned of since an order. It asks for no alarm: whatever teaches the record of
 *  an archive leaves work of its own, and so a firing. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const lateArchives = (kernel: Kernel): ConsumerSpec => ({
  name: "late-archives",
  phase: must(parsePhase(PHASE), "the consumer's phase"),
  wake: () => null,
  due: () => "every_firing",
  run: async () => ({ endedRows: withholdArchives(kernel.start.docket) }),
  holdsItself: false,
});
''')
sub(Q+'reach.ts',[
('''/** The files that hold a document whole, or its words. */
const IS_IT: ReadonlySet<CaseFileEntry["is"]> = new Set(["original", "copy", "extracted_text", "container"]);
''','''/** The files that hold a document whole, or its words. */
const IS_IT: ReadonlySet<CaseFileEntry["is"]> = new Set(["original", "copy", "extracted_text", "container"]);

/** Every file by which one edition carries a document it states, one deleted since too: the rows of its files stay. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
export function documentFiles(kernel: Kernel, { case: of, edition }: EditionRef, material: Sha256Hex): Sha256Hex[] {
  const folder = folderOf(material);
  return kernel
    .rows(
      sql`SELECT sha256, path FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND path >= ${folder} AND path < ${`${folder}~`} ORDER BY path`,
    )
    .flatMap((row) => {
      const is = readCaseFilePath(text(row, "path"))?.is;
      return is !== undefined && IS_IT.has(is) ? [text(row, "sha256") as Sha256Hex] : [];
    });
}
'''),
('''  const folder = caseFilePath({ is: "original", material }).replace(/[^/]*$/, "");
''','''  const folder = folderOf(material);
'''),
('''/** Every file that an edition keeps beside''','''/** The folder of a case file that holds what an edition keeps beside a fingerprint. */
const folderOf = (material: Sha256Hex): string => caseFilePath({ is: "original", material }).replace(/[^/]*$/, "");

/** Every file that an edition keeps beside'''),
])
# app/plane
sub('packages/app/plane/src/published.ts',[
('''/** The documents of some bytes. A register that can't be read whole might leave out the one whose archive an order
 *  reaches, so then nothing is published. */''','''/** The documents of some bytes, as far as the register can be read. A row that can't be is one the record knows nothing by:
 *  a court order waits for no such row, and an archive found once it is mended is withheld then. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently'''),
('''  if (homes.home === "unregistered") return [];
  if (homes.home === "undetermined" || homes.unresolved > 0)
    throw new Error("app/plane: which documents some bytes are of can't be read");
  return homes.documents;
''','''  return homes.home === "held" ? homes.documents : [];
'''),
])
# worlds
open('tools/world-published/src/bytes.ts','w').write('''// Of which bytes each document is that a test published or placed an entry of, as the record of a team would say it. A
// world that has no record of its own answers its public docket by it, and what one world published no other is told.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CaptureReader, PublicDocket } from "@civicsmith/slice-public-docket";

type Bytes = Map<Id<string>, Sha256Hex>;
const OF_A_DOCKET = new WeakMap<PublicDocket, Bytes>();

/** What a docket about to start is told by, and what says, once it has, that these bytes are its own. */
export function bytesPublished(): {
  readonly captures: CaptureReader;
  readonly areOf: (docket: PublicDocket) => void;
} {
  const bytes: Bytes = new Map();
  return {
    captures: (documents) => documents.map((document) => bytes.get(document) ?? null),
    areOf: (docket) => void OF_A_DOCKET.set(docket, bytes),
  };
}

/** Keeps of which bytes a document is, for the docket it is published by. */
export const documentIsOf = (docket: PublicDocket, document: Id<string>, bytes: Sha256Hex): void => {
  OF_A_DOCKET.get(docket)?.set(document, bytes);
};
''')
sub('tools/world-published/src/publishers.ts',[
('documentIsOf(one.document, one.sha256);','documentIsOf(w.docket, one.document, one.sha256);'),
('documentIsOf(facts.brings, captured.sha256);','documentIsOf(w.docket, facts.brings, captured.sha256);'),
])
sub('tools/world-published/src/start.ts',[
('''captures = bytesPublished, clock''','''clock'''),
('''  const { store, ops } = holds(DOCKET.of);''','''  const published = bytesPublished();
  const { captures = published.captures } = given;
  const { store, ops } = holds(DOCKET.of);'''),
('''projects, captures, containers });
''','''projects, captures, containers });
  published.areOf(docket);
'''),
])
# words
sub('packages/edge/words/src/words/refusals.ts',[
('''    "Leave the document out. If deleting it was a mistake, an owner can let it in again and say why.",''','''    "Leave the document out.",'''),
('''This copy of your team's Civicsmith was put back, and an owner hasn't said yet what was published after it was made. Nothing new can be numbered until then.",
    "Compare the case with what your team's old public address or a reader's copy shows, and say what the last of it was.",''','''This copy of your team's Civicsmith was put back, and something may have been published after it was made. Nothing new can be numbered in this case until that is known.",
    "Compare the case with what your team's old public address or a reader's copy shows, and publish nothing on it before.",'''),
])
# docket
sub('packages/slice/docket/src/prepare.ts',[
('''    reaches: foreseen.reaches,
''','''    reaches: foreseen.reaches,
    entries: foreseen.entries,
    otherForms: foreseen.otherForms,
'''),
])
sub('packages/slice/docket/contract.ts',[
('''/** What an owner is told of an entry before they sign it: the editions it stamps; for an order, every edition of
 *  whatever case it withholds something from, `null` where that could not be worked out; whether''','''/** What an owner is told of an entry before they sign it: the editions it stamps; for an order, every edition of
 *  whatever case it withholds something from, `null` where that could not be worked out, every docket entry it
 *  withholds, and the other fingerprints under which a document it names stands, which anyone can then see are of one
 *  document (`OtherForm`); whether'''),
('''  readonly reaches: readonly EditionRef[] | null;
  readonly final: boolean;''','''  readonly reaches: readonly EditionRef[] | null;
  readonly entries: readonly EntryRef[];
  readonly otherForms: readonly OtherForm[];
  readonly final: boolean;'''),
])
T='packages/slice/public-docket/test/workers/support.ts'
sub(T,[
('''  readonly reached: EditionsAsked["reached"] = (''','''  readonly documentFiles: EditionsAsked["documentFiles"] = (at, material) =>
    this.cases
      .get(at.case)
      ?.editions[at.edition - 1]?.documents.filter((one) => one.material === material)
      .flatMap((one) => one.files ?? [one.material]) ?? [];
  readonly reached: EditionsAsked["reached"] = ('''),
])
