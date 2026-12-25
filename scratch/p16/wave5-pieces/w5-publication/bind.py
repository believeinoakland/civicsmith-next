import re
P='docs/engineering/slices/splits/contracts/slice-public-docket.ts'
s=open(P).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""fingerprints are one document. What an order withholds, and what a document's deletion takes, can show it all the
// same, since each edition says what went from it and by which entry, and an owner is told so before they sign
// (`OtherForm`). No""","""fingerprints are one document. What an order withholds can show it all the same, since each edition says what went
// from it and by which entry, and an owner is told so before they sign (`OtherForm`). No""")
r("""/** A published case, as the docket needs it: its project, and the instant each of its editions was published, from
 *  the first, so that an edition's number is its place counted from one. An edition since deleted is among them. */
export type CaseHeld = {
  readonly project: Id<string>;
""","""/** A published case, as the docket needs it: its project; the instant each of its editions was published, from the
 *  first, so that an edition's number is its place counted from one; and the digest of the newest one's signed text.
 *  An edition since deleted is among them. */
export type CaseHeld = {
  readonly project: Id<string>;
  readonly newest: Sha256Hex;
""")
r("""signed by, and what goes: an edition whole; a document, in each of some editions, by the fingerprint that edition
 *  states of it, or, where it carries it only inside an archive that came with another document, by that archive's
 *  digest; or the copy an entry carries. */
""","""signed by, and what goes: an edition whole, or the copy an entry carries. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
""")
r("""  | {
      readonly deletes: "document";
      readonly from: readonly { readonly at: EditionRef; readonly material: Sha256Hex }[];
    }
""","")
r("""reaches, of whatever case, that the edition was withdrawn or deleted, that a document was deleted from it, or
 *  that an order began or ended its hold on something of it. */""","""reaches, of whatever case, that the edition was withdrawn or deleted, or that an order began or ended its hold on
 *  something of it. */""")
r('"withdrawn" | "deleted" | "document_deleted"','"withdrawn" | "deleted"')
r("""first: those by one of some fingerprints; those of some documents; or those of an edition whose file at a path
 *    is a document's own original, its copy or its text, and none for any other path.""","""first: those by one of some fingerprints; those of some documents; or those of an edition, all of them where the
 *    path is `null`, and else those whose file at that path is a document's own original, its copy or its text, and
 *    none for any other path.""")
r("""every edition that stands and carries it, in its case
 *    file, as its manifest or as an archive, and from which it was not deleted.
 *  - `documentFiles`: every file by which an edition carries a document, by the fingerprint it states of it: its
 *    original, copy and text, and each container it came in; none where it states no such document, carries nothing
 *    of it, or is deleted. What was deleted since stays among them.
""","""every edition that stands and carries it, in its case
 *    file, as its manifest or as an archive.
""")
r("{ readonly at: EditionRef; readonly path: string },\n","{ readonly at: EditionRef; readonly path: string | null },\n")
r("  readonly documentFiles: (at: EditionRef, material: Sha256Hex) => readonly Sha256Hex[];\n","")
r("""/** The act brings a document, under whichever fingerprint, or one of the same bytes, an archive that holds one, or a
 *  file that went with it, that was deleted from an edition or an entry as unlawful to hold, and no owner has let it
 *  in again (`letInAgain`). The detail""","""/** The act brings a document, under whichever fingerprint, or one of the same bytes, an archive that holds one, or
 *  its copy, that an entry deleted as unlawful to hold, and no owner has let it in again (`letInAgain`). Of an edition
 *  deleted so, whose entry doesn't say what in it was the cause, that is each document it stated. The detail""")
r("""edition: it is""","edition: it is",0) if False else None
r("""the ground on which an owner then deletes what it names, by an entry of theirs (`DeletionGround`). */""","""the ground on which an owner then deletes each edition it reaches, whole, or an entry's copy, by an entry for each
 *  (`DeletionGround`). */""")
r("""// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type OrderEffect""","""// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export type OrderEffect""")
a=s.index("/** Why something published is deleted."); b=s.index("// canon:7jqj2r",a)
s=s[:a]+"""/** Why something published is deleted. There are two grounds and no other. A court order that stands requires it,
 *  named by the docket entry that names the order, with the effect `delete`. That is a ground for an edition where the
 *  order reaches something the edition carries; where the order names the edition before it, or the whole of its text,
 *  what this one says again of that one is withheld and is no such ground, and where it names a field, a document or a
 *  finding's text, whatever says it again is. It is one for an entry's copy where a part names that entry, the document
 *  it brings or those bytes. Or the edition, or the copy, is unlawful to possess, or carries what is, which is the
 *  owner's judgment and needs no order. */
"""+s[b:]
a=s.index("/** The format's own words for a response withdrawn"); b=s.index("/** What an entry says, by its kind."); s=s[:a]+s[b:]
a=s.index("  /** That a response came and was withdrawn"); b=s.index("  /** Something said elsewhere"); s=s[:a]+s[b:]
r("""  /** The edition the entry concerns is deleted from the team's own copy, whole, for the order named and this reason,
   *  for anyone to read. It says that the edition was published. It reaches no copy that anyone else holds: whoever
   *  has the case file can still check it, and the interface says so to the owner before they sign. */""","""  /** The edition the entry concerns is deleted from the team's own copy, whole, on this ground and for this reason,
   *  for anyone to read. It says that the edition was published, and never what in it was the cause. It reaches no
   *  copy that anyone else holds: whoever has the case file can still check it, and the interface says so to the owner
   *  before they sign. */""")
r("""      readonly ground: Extract<DeletionGround, { is: "court_order" }>;""","      readonly ground: DeletionGround;")
a=s.index("  /** One document, named by the fingerprint that one of the editions"); b=s.index("  /** The captured copy that an earlier entry"); s=s[:a]+s[b:]
r("""for a withdrawal,
 *  an order or a document's deletion alone, every edition""","""for a withdrawal
 *  or an order alone, every edition""")
r('"withdrawal" | "court_order" | "document_deletion"','"withdrawal" | "court_order"',2)
r("""/** The edition the entry would delete is deleted already, or the copy, or the document in every edition it concerns. */""","/** The edition the entry would delete is deleted already, or the copy. */")
r("""// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type OrderUnmatched""","export type OrderUnmatched")
a=s.index("/** No edition that a document's deletion concerns"); b=s.index("/** Why a verified entry may not be placed"); s=s[:a]+s[b:]
r("  | MaterialUnknown\n","")
r("""/** Where a document that an order or a document's deletion names stands under a fingerprint that the entry doesn't
 *  give: that fingerprint; the place among the order's parts of the first that names the document, `null` for a
 *  deletion; and the editions, but for those deleted, and the entries that state it so. What the part withholds of
 *  the document it withholds there too. A deletion takes it from the editions its entry concerns, which alone are
 *  given then, and from no entry. Once""","""/** Where a document that an order names stands under a fingerprint that the entry doesn't give: that fingerprint; the
 *  place among the order's parts of the first that names the document; and the editions, but for those deleted, and
 *  the entries that state it so. What the part withholds of the document it withholds there too. Once""")
r("  readonly part: number | null;\n","  readonly part: number;\n")
r("""each it
 *  concerns, or, for a document's deletion, each of these that carries it; and, for an order that withholds, every
 *  edition of whatever case it would withhold something from, every docket entry it would withhold, and the other
 *  forms of what it names, so that the owner is told of what goes beyond what they named. For a document's deletion
 *  the last alone is given too, and for any other entry all three are empty. */""","""each it
 *  concerns; and, for an order that withholds, every edition of whatever case it would withhold something from, every
 *  docket entry it would withhold, and the other forms of what it names, so that the owner is told of what goes beyond
 *  what they named. For any other entry the last three are empty. */""")
r("""may name an order over what a reader is not shown. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export declare const foreseeEntry""","""may name an order over what a reader is not shown. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export declare const foreseeEntry""")
r("""anything the edition said; that of a document stamps each edition it concerns that carries the document, and no
 *  read gives a file of it there; that of""","anything the edition said; that of")
r("""// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export declare const appendDocketEntry""","export declare const appendDocketEntry")
r("""/** Takes the handle, the entry that deleted a document or a copy as""","""/** Takes the handle, the entry that deleted an edition or a copy as""")
r("""Another deletion for the same
 *  document""","""Another deletion of the same
 *  document""")
r("""wholly or for some parts. It says what was done, by its effect and its parts, and `why`, in the words by which
 *  the order's own entry says it (`says`), or, in their place, the order that withholds that entry. A deletion's
 *  says that the edition was deleted, on what ground and why, or, in the reason's place, the order that withholds
 *  that entry. That of a document deleted from the edition says which, by the fingerprint the edition states of it,
 *  or by the digest of the archive where it was carried in another document's alone; on what ground; and why, or, in
 *  the reason's place, the order that withholds that entry. None changes what the edition concludes, even where what
 *  went supported it. A""","""wholly or for some parts. A deletion's says that the edition was deleted, on what ground and why, or, in the
 *  reason's place, the order that withholds that entry. None changes what the edition concludes, even where what an
 *  order withholds supported it. A""")
r("""// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type Stamp""","export type Stamp")
r("""      readonly ground: "court_order";
""","""      readonly ground: DeletionGround["is"];
""")
r("""  | {
      readonly is: "document_deleted";
      readonly entry: number;
      readonly ground: DeletionGround["is"];
      readonly material: Sha256Hex;
      readonly reason: string | { readonly withheld: OrderRef };
    }
""","")
r("""      readonly why: string | { readonly withheld: OrderRef };
""","")
r("""returns the entry that deleted it, with its day, or `null`; and each
 *  document deleted from it, by the fingerprint it states or the digest of the archive that held it, with the entry
 *  that did. Every""","""returns the entry that deleted it, with its day, or `null` where it stands. Every""")
r("whatever an order withholds of those entries. */","whatever an order withholds of that entry. */")
r("""// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export declare const deletionsOf""","export declare const deletionsOf")
r("""  readonly documents: readonly { readonly material: Sha256Hex; readonly by: EntryRef }[];
""","")
# heads of removed words elsewhere
open('/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-publication/landing.ts','w').write(s)
names=re.findall(r'export declare const (\w+)',s)
print(names)
for w in ("document's deletion","document_deletion","document_deleted","MaterialUnknown","withdrawn before","deletes a document","`why`"):
    for m in re.finditer(re.escape(w),s): print(w, s[:m.start()].count('\n')+1)
