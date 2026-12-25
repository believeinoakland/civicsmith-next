import sys; sys.path.insert(0,sys.path[0])
from sub import sub
C='/home/user/w5-document-deletion/packages/slice/public-docket/contract.ts'
K='// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why\n'
sub(C,[
(""" *  wholly or for some parts. It says what was done, by its effect and its parts, and `why`, in the words by which
 *  the order's own entry says it (`says`), or, in their place, the order that withholds that entry. A deletion's
 *  says that the edition was deleted, on what ground and why, or, in the reason's place, the order that withholds
 *  that entry. That of a document deleted from the edition says which, by the fingerprint the edition states of it,
 *  or by the digest of the archive where it was carried in another document's alone; on what ground; and why, or, in
 *  the reason's place, the order that withholds that entry. None changes what the edition concludes, even where what
 *  went supported it. A stamp stands beside the edition, and none is ever removed, a deletion included. */
""",""" *  wholly or for some parts. A deletion's says that the edition was deleted, on what ground and why, or, in the
 *  reason's place, the order that withholds that entry. That of a document deleted from the edition says which, by
 *  the fingerprint the edition states of it, or by the digest of a file that held it and went as another thing's, an
 *  archive that came with another document above all; on what ground; and why, or, in the reason's place, the order
 *  that withholds that entry. None changes what the edition concludes, even where what went or is withheld supported
 *  it. A stamp stands beside the edition, and none is ever removed, a deletion included. */
"""),
("""      readonly why: string | { readonly withheld: OrderRef };
      readonly endedBy""","""      readonly endedBy"""),
(""" *  signed by, and what goes: an edition whole; a document, in each of some editions, by the fingerprint that edition
 *  states of it, or, where it carries it only inside an archive that came with another document, by that archive's
 *  digest; or the copy an entry carries. */
"""," *  signed by, and what goes: an edition whole; a document, in each of some editions, by each fingerprint that edition\n *  states of it, and by the digest of each file that holds it there beside, an archive that came with another document\n *  above all; or the copy an entry carries. */\n// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why\n"),
(""" *  concerns, or, for a document's deletion, each of these that carries it; and, for an order that withholds, every
 *  edition of whatever case it would withhold something from, every docket entry it would withhold, and the other
 *  forms of what it names, so that the owner is told of what goes beyond what they named. For a document's deletion
 *  the last alone is given too, and for any other entry all three are empty. */
""",""" *  concerns, or, for a document's deletion, each of these that carries it, and none for an order that ends an earlier
 *  one's hold; and, for an order that withholds, every edition of whatever case it would withhold something from,
 *  every docket entry it would withhold, and the other forms of what it names, so that the owner is told of what goes
 *  beyond what they named. For a document's deletion the last alone is given too, and for any other entry all three
 *  are empty. */
"""),
(""" *  the document it withholds there too. A deletion takes it from the editions its entry concerns, which alone are
 *  given then, and from no entry. Once the entry is placed, anyone can see by the stamps that the fingerprints are
 *  of one document. */
""",""" *  the document it withholds there too. A deletion takes it from the editions its entry concerns, which alone are
 *  given then, and from no entry; and the digest of an archive that goes with it, though it came with another
 *  document, is given likewise. Once the entry is placed, anyone can see by the stamps that the fingerprints are of
 *  one document. */
"""),
("""/** No edition that a document's deletion concerns, and that stands, states a document by that fingerprint, or none
 *  carries anything of it: one stated by its fingerprint alone has nothing to delete. */
""","""/** No edition that a document's deletion concerns, and that stands, states a document by that fingerprint or carries
 *  an archive of that digest that came with one, or none carries anything of it: one stated by its fingerprint alone
 *  has nothing to delete. */
"""),
("""  | AlreadyDeleted
  | FileBeingDestroyed
""","""  | AlreadyDeleted
  | MaterialUnknown
  | FileBeingDestroyed
"""),
("""  /** The edition the entry concerns is deleted from the team's own copy, whole, on this ground and for this reason,
   *  for anyone to read. It says that the edition was published, and never what in it was the cause. It reaches no
   *  copy that anyone else holds: whoever has the case file can still check it, and the interface says so to the owner
   *  before they sign. */
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  | {
      readonly kind: "deletion";
      readonly shelf: "listed";
      readonly ground: DeletionGround;
      readonly reason: string;
    }
""","""  /** The edition the entry concerns is deleted from the team's own copy, whole, for the order named and this reason,
   *  for anyone to read. It says that the edition was published. It reaches no copy that anyone else holds: whoever
   *  has the case file can still check it, and the interface says so to the owner before they sign. */
  // canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
  | {
      readonly kind: "deletion";
      readonly shelf: "listed";
      readonly ground: Extract<DeletionGround, { is: "court_order" }>;
      readonly reason: string;
    }
  /** One document, named by the fingerprint that one of the editions the entry concerns states of it, is deleted
   *  from each of these that carries it, under whichever fingerprint, on this ground and for this reason, for anyone
   *  to read. The editions stay, with a stamp that says so. The document goes, and it alone: its original, its copy,
   *  its text, each container it came in, and each archive the record knows to hold it, which an edition may carry
   *  with another document. Where no edition it concerns states the document, and one carries such an archive, the
   *  archive's digest names it, and the archive goes. What the edition's own signed text says of it stays, and so
   *  does a table given from it to a calculation, or an order withholds them. It reaches no copy that anyone else
   *  holds. */
  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  | {
      readonly kind: "document_deletion";
      readonly shelf: "listed";
      readonly material: Sha256Hex;
      readonly ground: DeletionGround;
      readonly reason: string;
    }
"""),
(""" *    first: those by one of some fingerprints; those of some documents; or those of an edition, all of them where the
 *    path is `null`, and else those whose file at that path is a document's own original, its copy or its text, and
 *    none for any other path.
""",""" *    first: those by one of some fingerprints; those of some documents; or those of an edition whose file at a path is
 *    a document's own original, its copy or its text, and none for any other path.
"""),
("""      | { readonly at: EditionRef; readonly path: string | null },
""","""      | { readonly at: EditionRef; readonly path: string },
"""),
(""" *    original, its copy, its text and each container it came in; none where it states no such document or carries
 *    nothing of it. An edition deleted since answers as it did.
""",""" *    original, its copy, its text and each container it came in; none where it states no such document or carried
 *    nothing of it. An edition deleted since, or one the document was deleted from, answers as it did.
"""),
(""" *  - `carrying`: for each of some files, in the order given, every edition that stands and carries it, in its case
 *    file, as its manifest or as an archive.
""",""" *  - `carrying`: for each of some files, in the order given, every edition that stands and carries it, in its case
 *    file, as its manifest or as an archive, and from which it was not deleted.
"""),
])
