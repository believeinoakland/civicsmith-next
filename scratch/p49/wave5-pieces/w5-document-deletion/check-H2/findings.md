# Check H2: slice/publication, slice/public-read, edge/words (document deletion)

H2-1 (defect) packages/slice/public-docket/src/documents.ts (documentGoing, `beside`) with packages/slice/publication/src/taken.ts (take).
An archive that is a document of its own in the edition, and is also the container that the deleted document came in, loses its file with no stamp, and keeps its text. `beside` leaves out every file that stands among the document's own files, its container included; `take` then writes the container's digest under the deleted document alone. Probe p1 (probe.cases.ts): edition states MINUTES (container Z) and Z itself (original and text). After `document_deletion` of MINUTES `CaseFile.deleted` lists materials/Z/original, `whereStands(Z)` has file null, but `deletionsOf`/the stamps name MINUTES alone, and Z's extracted text is still served. With Z not the container (carried beside), Z is stamped and its text goes. foreseeEntry's otherForms doesn't name Z, so the owner isn't told.
Breaks: Stamp ("or by the digest of a file that held it and went as another thing's"), OtherForm ("the digest of an archive that goes with it, though it came with another document, is given likewise"), DeletionPlaced, 693q64 (a note of what was done).

H2-2 (gap) packages/ui/published/src/case.ts:164-181, evidence.ts (travelsAs), against packages/slice/public-read/contract.ts (EditionShown) and packages/edge/words/src/words/acts.ts:1057.
The stamp drawn for `document_deleted` never says which document: `stamp.material` is not used, and the document's own row still offers "open file", which now answers file_deleted. The contract says the note stands in the document's place, by the fingerprint; the owner's dialog promises "a note in the document's place".
Breaks: EditionShown, 693q64, ruling-606 (What readers see).

H2-3 (gap) packages/slice/publication/src/reach.ts IS_IT/documentFiles, src/taken.ts take.
A table read from the document and given to a calculation (`calculation_input`), and a workbook given one (`givenFrom`, contents.ts), stay published and in the rewritten archives. An order withholds them (reached, "material"); on the ground unlawful_to_hold nothing does, so rows of what may not be held stay readable by anyone. The docket's contract states it ("so does a table given from it to a calculation, or an order withholds them"), while this contract says "every file of it goes"; the open question q9v5vr4zg is of the signed words alone, not of a file.
Breaks: 693q64, 25dvvb; contract head of slice/publication ("every file of it goes").

H2-4 (gap) packages/slice/publication/src/taken.ts take; packages/slice/public-docket/src/documents.ts unlawful().
What goes is told by digest in the whole edition, an extracted text among it. Two different documents with the same extracted text, such as two scans with no words, share one file: deleting one takes the other's text, said nowhere but in CaseFile.deleted, though the other document stays. As unlawful, it then bars every later act that carries that same text (probe p2: material_unlawful for the digest of an empty text, in another case, of another document). Whether a case can carry a text without words wasn't settled here; where it can't, this falls to texts truly alike.
Breaks: 693q64 ("it alone").

H2-5 (standard) packages/ui/published/src/review.ts:255
The package is changed by this unit and still cites 711200 by its old title ("A part that began as the assistant's draft says so"); the entry is now "A published case says, from the record, which of its parts the assistant drafted" (`canon stale ui/published`). The same line stands on main.
Breaks: 2807jn (the next change to a package rewrites its stale titles in the same commit).

# From the account and the unit's page

H2-A1 (gap) packages/slice/publication/src/slot.ts lateArchives; account, "An archive the record learns of only after the deletion isn't destroyed by it".
The record opens archives late, and `late-archives` has an order's hold reach such an archive. A deletion has no like: an archive in the same or another edition that the record learns afterward to hold a document destroyed as unlawful to hold stays served, with no order over it, no item in slice/docket's still.ts (keepCause runs once, as the deletion is placed) and nobody told. A new entry can still take it (documentGoing finds it), but nothing says one is needed. The contracts' "the record knows" is kept to the letter; the canon isn't. No flaw notice is named for it.
Breaks: 25dvvb, 693q64, 3d7khy.
