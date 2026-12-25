import sys; sys.path.insert(0,sys.path[0])
from sub import sub
B='/home/user/w5-document-deletion/packages/slice/docket/'
D='// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why\n'
M='// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why\n'
sub(B+'contract.ts',[
('// newer edition changed, late disclosures, outcomes, standing given to others, withdrawals, court orders, and the\n// deletion for cause of an edition, or of the copy an entry carries. No act here changes a signed edition, and nothing\n// on a docket is evidence.\n',
 '// newer edition changed, late disclosures, outcomes, standing given to others, withdrawals, court orders, and the\n// deletion for cause of a document in an edition, of the copy an entry carries, or of an edition that a court order\n// names whole. No act here changes a signed edition, and nothing on a docket is evidence.\n'),
('''/** What is deleted: one edition of the case, whole or not at all, so that what may stay in public comes back only in a
 *  later edition, each edition by an entry of its own; or the captured copy that an entry of its docket carries, by that
 *  entry's number. An entry itself is never deleted: its text, its number, its place, the stamps it put and the hold of
 *  an order it names all stand, and it says that its copy was deleted and why. */
'''+M,'''/** What is deleted, each by an entry of its own:
 *  - a document in an edition, named by the fingerprint that edition states of it, from that edition or from every one
 *    through the newest: it alone goes, in whichever form each carries it, with every file made of it and each archive
 *    known to hold it. The edition stays, with its number, its fingerprints and its conclusions, and a note of what was
 *    done and why;
 *  - the captured copy that an entry of the case's docket carries, by that entry's number. An entry itself is never
 *    deleted: its text, its number, its place, the stamps it put and the hold of an order it names all stand, and it
 *    says that its copy was deleted and why;
 *  - an edition, whole, which a court order alone can require, and which has to name it whole. Another edition is
 *    deleted by another entry. */
'''+D+M),
('''export type DeletedWhat = { readonly edition: number } | { readonly copyOf: number };
/** Why. There is no other ground than these two:
 *  - a court order requires that what is named, or something it carries, be deleted: the docket entry that names the
 *    order, of this case or of another whose order reaches it, with `delete` as what it requires. One that only seals,
 *    redacts, or removes from view is no ground. The signed entry names it;
 *  - what is named carries material unlawful to possess: which files, by their digests. Only members are told which;
 *    the signed entry says that there was such material and never what. */
'''+M+'''// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export type DeletionGround =
  | { readonly courtOrder: { readonly case: string; readonly entry: number } }
  | { readonly unlawful: readonly [string, ...string[]] };
/** A deletion for cause: what, on what ground, and the reason published, which never repeats what is deleted. */
'''+M+'''export type DeletionAsked = {
  readonly place: "deletion";
  readonly case: string;
  readonly what: DeletedWhat;
  readonly ground: DeletionGround;
  readonly reason: string;
};
''','''export type DeletedWhat =
  | { readonly material: string; readonly from: EditionsNamed }
  | { readonly copyOf: number }
  | { readonly edition: number };
/** A deletion for cause: what, on what ground, and the reason published, which never repeats what is deleted. There are
 *  two grounds and no other (`DeletionGround` of `slice/public-docket`): a court order that stands and requires it,
 *  named by the docket entry that names the order, of this case or of another whose order reaches the document
 *  (`OrderNotFitting`); or, for a document or a copy alone, that it is unlawful to possess. The signed entry names what
 *  goes by its fingerprint or its entry, and never says what was in it. */
'''+D+M+'''// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export type DeletionAsked = { readonly place: "deletion"; readonly case: string; readonly reason: string } & (
  | {
      readonly what: Exclude<DeletedWhat, { readonly edition: number }>;
      readonly ground: AsData<DeletionGround>;
    }
  | {
      readonly what: Extract<DeletedWhat, { readonly edition: number }>;
      readonly ground: AsData<Extract<DeletionGround, { readonly is: "court_order" }>>;
    }
);
'''),
('''/** The entry named as the ground of a deletion is no court order that stands and requires deletion of the edition named
 *  or of something that edition carries, or, for a copy, of the entry whose copy it is or the material that copy is. An
 *  order that only seals, redacts, or removes from view is none; nor is one to delete an earlier edition, for a later one
 *  that only repeats what it said, which is withheld and not deleted. */
'''+M+'''// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
''','''/** The entry named as the ground of a deletion is no court order that stands and requires the deletion of what is
 *  named. An edition goes only for one, on its own case's docket, that names that edition whole: one that names a
 *  document in it is none. A document goes for one that names it by whichever part, and a copy for one that names its
 *  entry, the document that brings, or those bytes, on whichever docket either stands. An order that only seals,
 *  redacts, or removes from view is none for anything. */
'''+M+'''// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
'''+D),
('/** The entry carries no copy to delete, or a digest given as unlawful is of no file of what is to be deleted. */\n','/** The entry carries no copy to delete. */\n'),
('''/** What an owner is told before a deletion:
 *  - `order`: for one a court ordered, what the entry named says of the order and what it requires; `null` on the other
 *    ground;
 *  - `whole`: the edition that goes, all of it, even where one document in it is the cause; and what a later edition
 *    could restore: `materials`, by their digests, those that neither the order requires deleted nor the owner gives as
 *    unlawful; and `findings`, where `touched` marks one that rests on what may not come back, or whose own words the
 *    order requires deleted, so that it returns only changed. Both are empty where the order requires the whole edition
 *    deleted: what may be published again is then for the owner to read in the order. It is `null` for a copy;
''','''/** What an owner is told before a deletion:
 *  - `order`: for one a court ordered, what the entry named says of the order and what it requires; `null` on the other
 *    ground;
 *  - `document`: for a document, each edition it goes from, by number, with what it goes by there: each fingerprint the
 *    edition states of it, and the digest of an archive that held it and came with another document; and the findings
 *    there that rest on it, whose conclusions are not changed. Then each other fingerprint it stands under
 *    (`OtherForm`); and `neverWhole`, always `true`: none of these editions can ever again be checked whole. It is
 *    `null` for anything else;
 *  - `whole`: for an edition, that all of it goes; and what a later edition could bring again: `materials`, by their
 *    digests, those it carries that the order names by no part of their own; and `findings`, where `touched` marks one
 *    that rests on what the order does name so, or whose own words it does, so that it returns only changed. Whether
 *    the order allows any of it is for the owner to read in it. It is `null` for anything else;
'''),
(''' *    project's owner. `cause` marks one given as unlawful, or that the order requires deleted by itself, whose owners
 *    are then told;
''',''' *    project's owner. `cause` marks a file of the document or the copy that is the cause, or of what an order for the
 *    whole edition names by itself, whose owners are then told;
'''),
('''export type DeletionTold = {
  readonly order: { readonly requires: AsData<CourtOrder>; readonly says: string } | null;
''','''export type DeletionTold = {
  readonly order: { readonly requires: AsData<CourtOrder>; readonly says: string } | null;
  readonly document: {
    readonly from: readonly {
      readonly edition: number;
      readonly material: Sha256Hex;
      readonly findings: readonly Id<"INQ">[];
    }[];
    readonly otherForms: readonly OtherForm[];
    readonly neverWhole: true;
  } | null;
'''),
(''' *  what it names, and its files are then destroyed, again until they are gone. The number, the fingerprint and the
 *  stamps stay, with one that says it was deleted and why; an entry whose copy goes stays whole but for that copy. A
 *  later edition may be published without the material, and say why. Whoever may act on what else still holds the
 *  material is told (`DOCKET_ITEMS`). What rests on a deleted edition keeps naming it, and is raised for re-evaluation
 *  as on a withdrawal, by whoever holds it. As `placeEntry` in all else. Rung: irreversible. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
''',''' *  what it names, and its files are then destroyed, again until they are gone. A document goes alone: its edition stays
 *  readable and says what was done and why, its conclusions stand, and what rests on the edition counts as before. An
 *  entry whose copy goes stays whole but for that copy. Of an edition the number, the fingerprint and the stamps stay,
 *  with one that says it was deleted and why; a later one may be published without what the order names, and say why;
 *  what rests on it keeps naming it, and is raised for re-evaluation as on a withdrawal, by whoever holds it. Whoever
 *  may act on what else still holds the material is told (`DOCKET_ITEMS`). As `placeEntry` in all else. Rung:
 *  irreversible. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
'''+D),
(''' *  is published; it leaves by `deleteForCause` or by the general "resolve", since the edition may rightly stay. On the
''',''' *  is published; it leaves by `deleteForCause`, once what was removed no longer stands there, or by the general
 *  "resolve", since it may rightly stay. On the
'''),
])
s=open(B+'contract.ts').read()
for n in ['DeletionSeen','DeletionTold']:
    i=s.index('export type '+n+' ='); j=s.rindex('*/\n',0,i)+3
    s=s[:j]+D+s[j:]
i=s.index('export const beforeDeletion: Op<'); s=s[:i]+D+s[i:]
s=s.replace('  type CourtOrder,\n','  type CourtOrder,\n  type DeletionGround,\n',1) if '  type CourtOrder,\n' in s else s
open(B+'contract.ts','w').write(s)
sub(B+'src/shapes.ts',[
('''const deletionFields = {
  place: word("deletion"),
  case: text,
  what: either(record({ edition: ordinal }), record({ copyOf: ordinal })),
  ground: either(record({ courtOrder: record({ case: text, entry: ordinal }) }), record({ unlawful: list(digest, 1) })),
  reason,
};
export const deletion = record(deletionFields);
''','''const byOrder = record({ is: word("court_order"), order: record({ case: text, entry: ordinal }) });
const deletionFields = { place: word("deletion"), case: text, reason };
export const deletion = either(
  record({
    ...deletionFields,
    what: either(record({ material: digest, from: editions }), record({ copyOf: ordinal })),
    ground: either(byOrder, record({ is: word("unlawful_to_hold") })),
  }),
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  record({ ...deletionFields, what: record({ edition: ordinal }), ground: byOrder }),
);
'''),
])
sub(B+'src/tables.ts',[
(''' *  the record. `cause` is the document the record gave up, or the file deleted here, which no item tells; `item`, what an item about it is known
 *  by. */
''',''' *  the record. `cause` is the document the record gave up, or the placing that deleted it here, which no item tells;
 *  `files`, those by which an edition carries it, as JSON, none where only its words are there; and `item`, what an item
 *  about it is known by. */
'''),
('cause TEXT NOT NULL, ground TEXT NOT NULL, at TEXT NOT NULL)`,\n]);\n/** The questions each','cause TEXT NOT NULL, files TEXT NOT NULL, ground TEXT NOT NULL, at TEXT NOT NULL)`,\n]);\n/** The questions each'),
])
sub(B+'src/still.ts',[
('''/** Keeps that something still holds what one removal took elsewhere, once for the two. */
''','''/** Keeps that something still holds what one removal took elsewhere, once for the two, with the files by which an edition
 *  does. */
'''),
('function keepStill(tx: Transaction, target: Target, removal: string, ground: Ground, at: Instant): void {','''function keepStill(
  tx: Transaction,
  target: Target,
  removal: string,
  ground: Ground,
  at: Instant,
  files: readonly Sha256Hex[] = [],
): void {'''),
('document, cause, ground, at) VALUES (${key}, ${item}, ${of}, ${edition}, ${entry}, ${document}, ${removal}, ${ground}','document, cause, files, ground, at) VALUES (${key}, ${item}, ${of}, ${edition}, ${entry}, ${document}, ${removal}, ${JSON.stringify(files)}, ${ground}'),
('''  for (const { at: places } of placesCarrying(state.given.publication, cause.files))
    for (const place of places) keepStill(tx, targetOf(place), placing, ground, at);
''','''  const still = new Map<string, { readonly target: Target; readonly files: Set<Sha256Hex> }>();
  for (const { file, at: places } of placesCarrying(state.given.publication, cause.files))
    for (const target of places.map(targetOf)) {
      const its = still.get(keyOf(target)) ?? { target, files: new Set() };
      still.set(keyOf(target), { ...its, files: its.files.add(file) });
    }
  for (const { target, files } of still.values()) keepStill(tx, target, placing, ground, at, [...files]);
'''),
('''/** Whether an edition carries a document: whole, as a copy, or by its words, and not by its fingerprint alone. */
function carriesDocument(state: DocketState, ref: EditionRef, document: string): boolean {
  const material = signedFacts(state, ref)?.materials.find((one) => one.document === document);
  return material !== undefined && material.travels.as !== "fingerprint";
}
''','''/** The files by which an edition carries a document, none where only its words are there; `null` where it carries nothing
 *  of it, but at most its fingerprint, or it was deleted from there. */
function documentIn(state: DocketState, ref: EditionRef, document: string): readonly Sha256Hex[] | null {
  const material = signedFacts(state, ref)?.materials.find((one) => one.document === document);
  const file = caseFileOf(state.given.publication, ref);
  if (material === undefined || material.travels.as === "fingerprint" || !file.ok) return null;
  const { files, left } = filesOf(file.value, [material.sha256]);
  return files.length > 0 && left.length === 0 ? null : left.map((one) => one.sha256);
}
'''),
('''    const targets: Target[] = [];
''','''    const targets: { readonly target: Target; readonly files?: readonly Sha256Hex[] }[] = [];
'''),
('''      for (const { at: ref } of page.items) if (carriesDocument(state, ref, document)) targets.push(ref);
''','''      for (const { at: ref } of page.items) {
        const files = documentIn(state, ref, document);
        if (files !== null) targets.push({ target: ref, files });
      }
'''),
('targets.push({ case: of, entry });','targets.push({ target: { case: of, entry } });'),
('    return targets.map((target) => ({ target, document, ground, at }));','    return targets.map((one) => ({ ...one, document, ground, at }));'),
('    for (const { target, document, ground, at } of found) keepStill(tx, target, document, ground, at);','    for (const { target, files, document, ground, at } of found) keepStill(tx, target, document, ground, at, files);'),
('  readonly document: string | null;\n  readonly ground: Ground;\n','  readonly document: string | null;\n  readonly files: readonly Sha256Hex[];\n  readonly ground: Ground;\n'),
('    document: textOrNull(row.document),\n    ground:','    document: textOrNull(row.document),\n    files: JSON.parse(String(row.files)) as Sha256Hex[],\n    ground:'),
('import type { Id, Instant } from "@civicsmith/kernel-grammar";','import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";'),
('import {\n  editionsNaming,','import {\n  caseFileOf,\n  editionsNaming,'),
('import { type Cause, copyCarried, documentsHolding } from','import { type Cause, copyCarried, documentsHolding, filesOf } from'),
('import { textOrNull } from','import { keyOf, textOrNull } from'),
])
sub(B+'src/items.ts',[
('  const { item, case: of, edition, entry, ground, at } = still;\n','  const { item, case: of, edition, entry, files, ground, at } = still;\n'),
('''      : editionOf(state, of, edition)?.standing.deletedBy === null;
''','''      : editionOf(state, of, edition)?.standing.deletedBy === null &&
        (files.length === 0 ||
          placesCarrying(state.given.publication, files).some(({ at: places }) =>
            places.some((place) => "at" in place && place.at.case === of && place.at.edition === edition),
          ));
'''),
])
sub(B+'src/prepare.ts',[
('import { copyCarried, filesGoing } from','import { copyCarried } from'),
('''type DeletionRefused = C.TextMalformed | C.NothingCarried | C.AlreadyDeleted | "edition_unknown" | "entry_unknown";
'''+M,'''type DeletionRefused =
  C.TextMalformed | C.NothingCarried | C.AlreadyDeleted | "edition_unknown" | "entry_unknown" | "entry_stale";
'''+D+M),
('''  const { what, ground: given } = asked;
  let edition: number;
  if ("copyOf" in what) {''','''  const { what } = asked;
  const ground = asked.ground as DeletionGround;
  const reason = state.words(asked.reason, "reason");
  const same = ["deletion", one.id, what];
  if ("material" in what) {
    // What the edition states and carries is the public docket's to judge, as the entry is foreseen.
    const { material, from: edition } = what;
    const refused = editionsRefused(state, one, edition);
    if (refused !== null) return refuse(refused);
    if (reason === null) return refuse("text_malformed");
    const body: EntryBody = {
      kind: "document_deletion",
      ...listed,
      material: material as string as Sha256Hex,
      ground,
      reason,
    };
    return accept({ ...DRAFT, edition, body, words: [reason], same });
  }
  let edition: number;
  if ("copyOf" in what) {'''),
('''  if ("unlawful" in given) {
    const going = new Set<string>((filesGoing(state, one, what) ?? []).map((file) => file.sha256));
    if (!given.unlawful.every((digest) => going.has(digest))) return refuse("nothing_carried");
  }
  const reason = state.words(asked.reason, "reason");
  if (reason === null) return refuse("text_malformed");
  const ground =
    "unlawful" in given
      ? ({ is: "unlawful_to_hold" } as const)
      : ({ is: "court_order", order: { ...given.courtOrder, case: given.courtOrder.case as Id<"CASE"> } } as const);
  const body: EntryBody =
    "copyOf" in what
      ? { kind: "copy_deletion", ...listed, entry: what.copyOf, ground, reason }
      : { kind: "deletion", ...listed, ground, reason };
  return accept({ ...DRAFT, edition, body, words: [reason], same: ["deletion", one.id, what] });
''','''  if (reason === null) return refuse("text_malformed");
  const body: EntryBody =
    "copyOf" in what
      ? { kind: "copy_deletion", ...listed, entry: what.copyOf, ground, reason }
      : { kind: "deletion", ...listed, ground: ground as Extract<DeletionGround, { is: "court_order" }>, reason };
  return accept({ ...DRAFT, edition, body, words: [reason], same });
'''),
('''/** What an owner asks, as the entry's own part, or why it cannot be. */
''','''/** Why an act may not name editions as it does, or `null`. */
function editionsRefused(
  state: DocketState,
  one: Case,
  editions: C.EditionsNamed,
): "edition_unknown" | "entry_stale" | null {
  const last = lastEdition(state, one);
  if (isNamed(last, editions)) return null;
  return typeof editions === "number" || editions.through > last ? "edition_unknown" : "entry_stale";
}

/** What an owner asks, as the entry's own part, or why it cannot be. */
'''),
('''      const last = lastEdition(state, one);
      if (!isNamed(last, editions))
        return refuse(typeof editions === "number" || editions.through > last ? "edition_unknown" : "entry_stale");
''','''      const refused = editionsRefused(state, one, editions);
      if (refused !== null) return refuse(refused);
'''),
('  type CapturedAsSent,\n','  type CapturedAsSent,\n  type DeletionGround,\n'),
])
sub(B+'src/placing.ts',[
('''/** The digest by which the same asked again is known. Which files a deletion is for is told to members alone and changes
 *  nothing of its text, so it is left out. */
const askedKey = (asked: C.EntryAsked): Sha256Hex =>
  sha256(keyOf(asked.place === "deletion" && "unlawful" in asked.ground ? { ...asked, ground: "unlawful" } : asked));
''','''/** The digest by which the same asked again is known. */
const askedKey = (asked: C.EntryAsked): Sha256Hex => sha256(keyOf(asked));
'''),
('''  const { one, document } = prepared.value;
  if (asked.place === "deletion" && (await toldOf(state, ctx, one, asked)).seen !== seen)
''','''  const { one, document, foreseen } = prepared.value;
  if (asked.place === "deletion" && (await toldOf(state, ctx, one, asked, foreseen)).seen !== seen)
'''),
('causeOf(state, one, asked) : null;','causeOf(state, one, asked, foreseen) : null;'),
('''  return prepared.ok ? accept(await toldOf(state, ctx, prepared.value.one, asked)) : prepared;
''','''  if (!prepared.ok) return prepared;
  const { one, foreseen } = prepared.value;
  return accept(await toldOf(state, ctx, one, asked, foreseen));
'''),
])
sub(B+'src/deleting.ts',[
('''// What a deletion for cause takes with it: which files go, which of them are the cause, what a later edition could bring
// back, and where else the same files stand.''','''// What a deletion for cause takes with it: which files go and from where, which of them are the cause, what rests on them,
// what a later edition could bring back, and where else the same files stand.'''),
('''/** One file of what is deleted: its digest, and what it is in the case file, `null` for an entry's copy. */
type FileGoing = { readonly sha256: Sha256Hex; readonly is: CaseFileEntry | null };
''','''/** One file of what is deleted: its digest; the edition it goes from, `null` for an entry's copy; and what it is in the
 *  case file, `null` for that copy, a manifest and an archive. */
type FileGoing = {
  readonly sha256: Sha256Hex;
  readonly edition: number | null;
  readonly is: CaseFileEntry | null;
};
'''),
('''/** Every file of what is to be deleted; `null` where there is none to delete. */
export function filesGoing(state: DocketState, one: Case, what: C.DeletedWhat): readonly FileGoing[] | null {
  if ("copyOf" in what) {
    const copy = copyCarried(state, one.id, what.copyOf);
    return copy === null ? null : [{ sha256: copy, is: null }];
  }
  const file = caseFileOf(state.given.publication, { case: one.id, edition: what.edition });
  if (!file.ok) return null;
  const { manifest, archives } = file.value;
  const listed = manifest.files.map(({ path, sha256: digest }) => ({ sha256: digest, is: readCaseFilePath(path) }));
  const parts = archives.state === "written" ? archives.parts : [];
  return [...listed, ...[file.value, ...parts].map((each) => ({ sha256: each.sha256, is: null }))];
}
''','''const IS_IT: ReadonlySet<string> = new Set(["original", "copy", "extracted_text", "container"]);

/** The files of a case file that hold a document, by what it goes by there, wherever it lists them: `files`, whatever was
 *  deleted since, and `left`, those that weren't, each with the part it is in. */
export function filesOf({ manifest, deleted }: CaseFile, materials: readonly string[]) {
  const gone = new Set(deleted.map(({ path }) => path));
  const all = manifest.files.map((file) => ({ ...file, is: readCaseFilePath(file.path) }));
  const own = new Set(
    all
      .filter(
        ({ sha256: digest, is }) =>
          materials.includes(digest) ||
          (is !== null && "material" in is && IS_IT.has(is.is) && materials.includes(is.material)),
      )
      .map((file) => file.sha256),
  );
  const files = all.filter((file) => own.has(file.sha256));
  return { files, left: files.filter(({ path }) => !gone.has(path)) };
}

/** What a document goes by in an edition: what the owner names it by, and each other form foreseen there. */
const materialsAt = (
  { material }: { readonly material: string },
  { otherForms }: EntryForeseen,
  edition: number,
): readonly string[] => [
  material,
  ...otherForms.filter((form) => form.editions.some((at) => at.edition === edition)).map((form) => form.material),
];

/** Every file of what is to be deleted, with where it goes from. Of a document the archives that hold it are among them,
 *  though each is then written again without it. */
function filesGoing(
  state: DocketState,
  one: Case,
  what: C.DeletedWhat,
  foreseen: EntryForeseen,
): readonly FileGoing[] {
  if ("copyOf" in what) {
    const copy = copyCarried(state, one.id, what.copyOf);
    return copy === null ? [] : [{ sha256: copy, edition: null, is: null }];
  }
  return foreseen.stamps.flatMap(({ edition }) => {
    const file = caseFileOf(state.given.publication, { case: one.id, edition });
    if (!file.ok) return [];
    const { manifest, deleted, archives } = file.value;
    const gone = new Set(deleted.map(({ path }) => path));
    const going =
      "material" in what
        ? filesOf(file.value, materialsAt(what, foreseen, edition)).left
        : manifest.files
            .filter(({ path }) => !gone.has(path))
            .map((each) => ({ ...each, is: readCaseFilePath(each.path) }));
    const parts = new Set(going.map(({ part }) => part));
    const written = archives.state === "written" ? archives.parts.filter((_, i) => parts.has(i + 1)) : [];
    const whole = "material" in what ? [] : [file.value.sha256];
    return [
      ...going.map(({ sha256: digest, is }) => ({ sha256: digest, edition, is })),
      ...[...whole, ...written.map((each) => each.sha256)].map((digest) => ({ sha256: digest, edition, is: null })),
    ];
  });
}
'''),
('''/** What is the cause of a deletion: the files; the documents of the record they are of, or were made from; the captures
 *  they came from; the paths an order withholds; and whether the order has the whole edition deleted. */
''','''/** What is the cause of a deletion: the files; the documents of the record they are of, or were made from; the captures
 *  they came from; and the paths an order withholds. */
'''),
('''  readonly paths: readonly string[];
  readonly whole: boolean;
};

const isWhole''','''  readonly paths: readonly string[];
};

const isWhole'''),
('/** What an order that requires deletion names of an edition by itself. */','/** What an order that requires an edition deleted whole names of it by a part of its own besides. */'),
('''    paths,
    whole: withheld.some(({ part }) => isWhole(part)),
  };''','''    paths,
  };'''),
('''export function causeOf(state: DocketState, one: Case, { what, ground }: C.DeletionAsked): Cause {
  const none: Cause = { files: [], documents: [], materials: [], paths: [], whole: false };
  const going = filesGoing(state, one, what) ?? [];
''','''export function causeOf(
  state: DocketState,
  one: Case,
  { what, ground }: C.DeletionAsked,
  foreseen: EntryForeseen,
): Cause {
  const none: Cause = { files: [], documents: [], materials: [], paths: [] };
  const unique = <T>(all: readonly T[]): readonly T[] => [...new Set(all)];
  const going = filesGoing(state, one, what, foreseen);
'''),
('''  const document = signedFacts(state, { case: one.id, edition: what.edition });
  if (document === null) return none;
  let cause: Omit<Cause, "documents">;
  if ("unlawful" in ground) {
    const files = going.filter(({ sha256: digest }) => ground.unlawful.includes(digest));
    const materials = files.map(materialOf).filter((material) => material !== null);
    cause = { ...none, files: files.map((file) => file.sha256), materials };
  } else {
    const withheld = editionOf(state, one.id, what.edition)?.standing.withheld ?? [];
    const { case: of, entry } = ground.courtOrder;
    const order = { case: of as Id<"CASE">, entry };
    cause = namedByOrder(
      withheld.filter((each) => each.effect === "delete" && isBy(order, each)),
      document,
      going,
    );
  }
  const documents = document.materials
    .filter((each) => cause.materials.includes(each.sha256))
    .map((each) => each.document);
  const unique = <T>(all: readonly T[]): readonly T[] => [...new Set(all)];
  return { ...cause, files: unique(cause.files), materials: unique(cause.materials), documents: unique(documents) };
''','''  if ("material" in what) {
    const stated = foreseen.stamps.flatMap(({ edition }) => {
      const materials = materialsAt(what, foreseen, edition);
      return (signedFacts(state, { case: one.id, edition })?.materials ?? []).filter((each) =>
        materials.includes(each.sha256),
      );
    });
    return {
      ...none,
      // An archive of the case file held it with all else, and is no cause.
      files: unique(going.filter(({ is }) => is !== null).map((file) => file.sha256)),
      materials: unique(stated.map((each) => each.sha256)),
      documents: unique(stated.map((each) => each.document)),
    };
  }
  const document = signedFacts(state, { case: one.id, edition: what.edition });
  if (document === null || ground.is !== "court_order") return none;
  const withheld = editionOf(state, one.id, what.edition)?.standing.withheld ?? [];
  const order = ground.order as OrderRef;
  const cause = namedByOrder(
    withheld.filter((each) => each.effect === "delete" && isBy(order, each)),
    document,
    going,
  );
  const documents = document.materials
    .filter((each) => cause.materials.includes(each.sha256))
    .map((each) => each.document);
  return { ...cause, documents: unique(documents) };
'''),
('function isTouched(document: CaseDocument, finding: ChainFinding, { files, materials, paths }: Cause): boolean {','''function isTouched(
  document: CaseDocument,
  finding: ChainFinding,
  { files, materials, paths }: Omit<Cause, "documents">,
): boolean {'''),
('''const isHere = (one: Case, what: C.DeletedWhat, place: FilePlace): boolean => {
  if ("docket" in place) return "copyOf" in what && place.docket.case === one.id && place.docket.entry === what.copyOf;
  return "edition" in what && place.at.case === one.id && place.at.edition === what.edition;
};
''','''/** Whether a place where a file stands is one it goes from. */
const isHere = (one: Case, what: C.DeletedWhat, from: ReadonlySet<string>, file: string, place: FilePlace): boolean => {
  if ("docket" in place) return "copyOf" in what && place.docket.case === one.id && place.docket.entry === what.copyOf;
  return place.at.case === one.id && from.has(`${place.at.edition} ${file}`);
};

/** What the owner is told of a document's deletion: where it goes from, and what rests on it there. */
'''+D+'''function documentTold(
  state: DocketState,
  one: Case,
  what: { readonly material: string },
  foreseen: EntryForeseen,
  going: readonly FileGoing[],
): C.DeletionTold["document"] {
  const from = foreseen.stamps.flatMap(({ edition }) => {
    const facts = signedFacts(state, { case: one.id, edition });
    if (facts === null) return [];
    const isThere = (material: string): boolean =>
      facts.materials.some((each) => each.sha256 === material) ||
      going.some((file) => file.edition === edition && file.sha256 === material);
    return materialsAt(what, foreseen, edition)
      .filter(isThere)
      .map((each) => {
        const material = each as Sha256Hex;
        const rests = { files: [], materials: [material], paths: [] };
        const findings = findingsOf(facts).filter((finding) => isTouched(facts, finding, rests));
        return { edition, material, findings: findings.map(({ inquiry }) => inquiry) };
      });
  });
  return { from, otherForms: foreseen.otherForms, neverWhole: true };
}
'''),
(M+'''// canon:5qbxm3''',D+M+'''// canon:5qbxm3'''),
('''  asked: C.DeletionAsked,
): Promise<C.DeletionTold> {
  const { what, ground } = asked;
  const cause = causeOf(state, one, asked);
  const going = [...new Set((filesGoing(state, one, what) ?? []).map((file) => file.sha256))];
  const carried = placesCarrying(state.given.publication, going).map(({ file, at }) => ({
    file,
    at: at.filter((place) => !isHere(one, what, place)),
  }));
''','''  asked: C.DeletionAsked,
  foreseen: EntryForeseen,
): Promise<C.DeletionTold> {
  const { what, ground } = asked;
  const cause = causeOf(state, one, asked, foreseen);
  const files = filesGoing(state, one, what, foreseen);
  const going = [...new Set(files.map((file) => file.sha256))];
  const from = new Set(files.map((file) => `${file.edition} ${file.sha256}`));
  const carried = placesCarrying(state.given.publication, going).map(({ file, at }) => ({
    file,
    at: at.filter((place) => !isHere(one, what, from, file, place)),
  }));
'''),
('''  const order = "courtOrder" in ground ? entryAt(state, ground.courtOrder.case, ground.courtOrder.entry) : null;
''','''  const order = ground.is === "court_order" ? entryAt(state, ground.order.case, ground.order.entry) : null;
'''),
('''    whole:
      !("edition" in what) || document === null
        ? null
        : {
            edition: what.edition,
            materials: cause.whole
              ? []
              : document.materials.map((each) => each.sha256).filter((digest) => !cause.materials.includes(digest)),
            findings: cause.whole
              ? []
              : findingsOf(document).map((finding) => ({
                  inquiry: finding.inquiry,
                  touched: isTouched(document, finding, cause),
                })),
          },
''','''    document: "material" in what ? documentTold(state, one, what, foreseen, files) : null,
    whole:
      !("edition" in what) || document === null
        ? null
        : {
            edition: what.edition,
            materials: document.materials
              .map((each) => each.sha256)
              .filter((digest) => !cause.materials.includes(digest)),
            findings: findingsOf(document).map((finding) => ({
              inquiry: finding.inquiry,
              touched: isTouched(document, finding, cause),
            })),
          },
'''),
('import type { CourtOrder, OrderedPart, OrderRef, Withholding } from "@civicsmith/slice-public-docket";\nimport { caseFileOf, type FilePlace,','import type {\n  CourtOrder,\n  EntryForeseen,\n  OrderedPart,\n  OrderRef,\n  Withholding,\n} from "@civicsmith/slice-public-docket";\nimport { type CaseFile, caseFileOf, type FilePlace,'),
])
