**V1** (defect) slice-publication.ts:258
findingEdition still promises 'no number is given twice', but a finding's edition number runs across cases, and the numbers after a copy is put back are settled by case alone (NumbersStand, startNumbers, settleNumbers). Finding F was published as its edition 2 in case B after the copy was made. After the copy is put back the owner draws a new case C, which is `sure` by startNumbers, or settles another case A. findingEdition then gives another text of F the number 2 and clearEdition accepts it (FindingEditionDiffers compares with the same incomplete list). Even case B settled as later_lost says nothing of the findings' numbers. The fault that the new section mends for editions and entries stays open for findings, and no item says so.
Breaks: findingEdition's own promise; 6cn64k; krb8v7; NumbersStand

**V2** (defect) slice-publication.ts:538 (dropCarried), :529 (CarriedDropped), :487 (carryFile)
A file destroyed for cause can come back into the published store and stay for good. An edition or entry carrying document X is cleared; then a deletion entry removes X as unlawful to hold and the consumer destroys it (destroyedAt answers an instant). The first act, still in its run, calls carryFile for X: it judges only that the crossing names the digest, and has no refusal for a file going or deleted, so X is stored again. publishEdition refuses material_unlawful, the caller calls dropCarried as told, and that answers `named` and keeps the file, since the deleted edition names it ('deleted since or not, so it stays'). Nothing removes it afterwards and destroyedAt still says it is destroyed. With documents now destroyed alone under an edition that stands, this is the ordinary case and not a rare one. The words were taken over as they were; a file whose every naming was deleted must be destroyed again, or not be accepted by carryFile.
Breaks: 693q64; 25dvvb; destroyedAt's and startPublication's promises

**V3** (gap) slice-publication.ts:1212 (publishedRemovedUnderHold)
The feed was widened from editions to one document of an edition, but leaves out the third thing that is destroyed: the copy an entry carried (copy_deletion), which startPublication's deleted-editions destroys too. Its row has only `edition` and `material`, and its comment says 'an edition whole or one document of it' and yet 'each removal is recorded beside it here'. So a docket copy destroyed as unlawful, or under an order, while a litigation hold stands is recorded nowhere, and neither the hold's placer nor the administrators can be told.
Breaks: 5qbxm3

**V4** (gap) slice-public-docket.ts:22 (head), :1072 (Stamp)
The head says that no read for readers tells that two fingerprints are one document, and excepts only what an order withholds. A document's deletion tells it too, on ground unlawful_to_hold where there is no order. The public entry names one fingerprint (`material`), the deletion goes 'under whichever fingerprint', same bytes under another id included, and the stamp on each edition gives 'the fingerprint the edition states of it'. So an entry through edition 2 that names sealed S, with a stamp on edition 2 that names plain P, says that S and P are the same bytes, with two different document ids. CaseFile.deleted and FileDeleted's `order` tell the same. Neither head states it, and no foresight tells the owner: EntryForeseen.otherForms is empty for a deletion.
Breaks: the head's own promise; k8jkfx (a sealed fingerprint must not lead to the plain one)

**V5** (gap) slice-public-docket.ts:384 (NumbersStand), :791 (nextDocketEntry)
What entries can do about a lost edition isn't said, and as written they can do nothing. In later_lost with `edition` 4 while 3 is held, entries go on, but one that concerns edition 4 is refused edition_unknown, and nextDocketEntry gives 'the case's newest edition' without saying whether that is 3 or 4. If 3, a withdrawal or order 'through 3' is signed as reaching every edition through the newest, which DocketEntry says is what `through` means and lets a stranger tell, while the public holds edition 4. If 4, clearEntry has no edition 4 to judge or stamp. So an edition the team did publish can never be withdrawn or stamped with an order again; and the case can get no new edition either.
Breaks: 4b2epr; 0dzqr5; DocketEntry's `through` promise

**V6** (gap) slice-public-docket.ts:406 (settleNumbers), :394 (NumbersUnsure)
NumbersUnsure says settleNumbers refuses where 'what is said to be the last ... is another text of the same number', but only the last entry's digest is taken (`last.sha256`, 'the digest of that entry's text'). For an edition only a number is given. An owner who finds that the public's edition 2 is another text than the edition 2 held here can't say so, and settleNumbers({edition: 2, ...}) answers `sure`; the next edition then states as its `previous` a digest the public's edition 2 doesn't have. The refusal can't be kept for editions.
Breaks: NumbersUnsure's own promise; krb8v7

**V7** (gap) slice-public-docket.ts:384 (NumbersStand); slice-publication.ts:763 (publishedEdition), readPublishedFile
A copy put back that is older than its last entry shows again what a court had withheld and what was deleted as unlawful, and while it stands `to_compare` no entry at all is numbered, a court order or a deletion included. So from the moment it is put back until an owner has settled each case, every public read serves the withheld or unlawful document and nothing in either contract can stop it. NumbersStand says only that a lost entry's effect 'is placed again by an entry'; none of the public reads says it, and numbersOf leaves it to 'whoever shows a published case', who 'can say by it that something later may be missing'.
Breaks: 0dzqr5; t5w5rx; 693q64; xxcn1b

**V8** (gap) slice-public-docket.ts:1173 (ActBrings, barsOver), :328 (MaterialUnderOrder)
A document an order names, or one deleted as unlawful, that comes again inside a container isn't found, and the contract doesn't say so. `Travels` of a document carried whole states its container by digest, but ActBrings gives the docket only the documents stated and a flat list of file digests. Ordered document X was published by itself, with no container; a new edition carries sibling B with the archive it came in, which holds X's bytes. The archive's digest was never withheld, X isn't stated, so barsOver has nothing against it and X is public again. MaterialUnderOrder says 'the act brings a document ... or one of the same bytes'. OrderedPart lists its limits (another wording, a redacted copy, a file cut out) and not this one.
Breaks: 7g44pt; xxcn1b; t5w5rx

**V9** (gap) slice-public-docket.ts:342 (BytesUnknown)
BytesUnknown has no exception for a court order that goes without its copy, which MaterialUnderOrder ('waits for no other') and MaterialUnlawful ('is not refused so') both have. An order whose own captured document is stated by a sealed fingerprint, and has since been removed from the record, is refused bytes_unknown on every try, so the team can't list the order it must comply with, nor withhold anything under it.
Breaks: 0dzqr5; MaterialUnderOrder's and MaterialUnlawful's exception

**V10** (gap) slice-public-docket.ts:1072 (Stamp, document_deleted)
OrderedPart says that withholding an entry withholds 'its text, its captured copy, and the reason it put on a stamp'. The stamp of a deleted document whose entry a later order withholds loses more: `says` is replaced whole, the document's fingerprint with the reason. The edition then no longer says which document was destroyed, though 693q64 keeps a note of what was done; the `ordered` stamp keeps its parts in the same case and replaces only `why`; and CaseFile.deleted goes on giving each path with the same entry, so what the stamp hides is told beside it.
Breaks: 693q64 (a note of what was done and why); OrderedPart, `entry`

**V11** (standard) slice-publication.ts:972
casesResting tells the root to give its reader to `intake/capture`'s `registerRestingReader` and to name the package among `CaptureStart.resting`. By the capture family's paper the slot and the list are `intake/withholding`'s (`WithholdingStart.resting`), and main's intake/withholding already says to take the item from there. The new publishedPlaces beside it does name intake/withholding.
Breaks: packages/intake/withholding/contract.ts on main; the paper intake-withholding.ts:155,411; 253mer/xh1y8s

From the account:

**A1** (gap) slice-public-docket.ts:384-411. NumbersStand and settleNumbers are written as settled promises, though the account itself names them as a choice for Bob on krb8v7 with three options, and the question isn't in the viewer. The unit's page doesn't show it as open.

**A2** (gap) docs/engineering/slices/port/owed/w5-publication-contracts.md, "Owes", 2 to 4. Between the landing and the second pull request nothing published as unlawful to hold can be deleted from an edition: the old way goes with the landing, document_deletion comes after. The account says main is whole at each.

**A3** (standard) the same page, lines 20 and 48. It rests on `ruling-606.md`, which is not on this branch or main.
