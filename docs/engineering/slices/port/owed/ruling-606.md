# ruling-606: what the contracts owe to Bob's answer on destroying a document in a published case

Item [606](../../../../harvest/rulings/606.md), folded in the canon (`c0mgmem2q`: `693q64`, `mtb4xp`, `t5w5rx`, `7jqj2r`, `4wkpe7`, `jc4gqp`; `399deg` is retired since, `c3t4vvz9y`). Pull request 686 built it in the published record and in today's `slice/docket`, and closed the notices `n7h0qgxn4` and `n6qvcnjc7`: [`w5-document-deletion.md`](w5-document-deletion.md) says what it met and what others still owe. The lines below are those of `main` at a6ab284d, before it.

**The rule in short.** Two grounds destroy one document of an edition: an order that requires it, and that it is unlawful to possess. The edition stays, says what was done and why, and keeps its number, its fingerprint, its fingerprint for that document, and its conclusions. A whole edition is deleted on one ground alone: an order that names the whole edition and requires its deletion. The captured copy of a docket entry goes as today.

**Taken back in part** ([727](../../../../harvest/rulings/727.md), [731](../../../../harvest/rulings/731.md), [734](../../../../harvest/rulings/734.md)): a court's order is no ground any more, no edition is deleted whole, and an edition's own signed words are never touched. What this page asks of an order, or of a whole edition, holds no longer; [`court-orders.md`](court-orders.md) says what comes out. A document that is unlawful to possess stays as it is built until Bob answers `qr37stc50`.

## Owed by others

**The published record (wave 5, with the division; contract first).** What an entry does goes to `slice/public-docket`, what an edition holds to `slice/publication`.

- `slice/public-docket`: `EntryBody` (`packages/slice/publication/contract.ts:990-1012`) has `deletion`, of an edition, and `copy_deletion`. It lacks an entry by which one document of an edition is destroyed, with its ground and reason. How many entries a document in several editions of one case takes is the contract's to say. No entry has been published, so the format gains it in place (item 511 (g)).
- `slice/public-docket`: `DeletionGround` (`:902-912`): for an edition, `unlawful_to_hold` goes, and an order is a ground only where it names the whole edition; both stay for a document and for an entry's copy. In the code: `requiresDeletion` (`src/judge.ts:267`) and `judgeEntry` (`src/judge.ts:340-345`).
- `slice/public-docket`: `OrderEffect` (`:882-887`) says that the owner "then deletes each edition it reaches, whole"; `OrderUnmatched` (`:1143-1149`) and `AlreadyDeleted` (`:1127-1129`) speak of an edition or a copy alone.
- `slice/publication`: the contract's head (`:4-8`) and the comment on what is exported (`:157-158`) know no edition with one file destroyed.
- `slice/publication`: `startPublication` (`:208-215`): `deleted-editions` destroys all that an edition carried. It must destroy one document in every form the edition carries it in, sealed and plain (`t5w5rx`), and its text; and write the archives of the case file anew without it, since each archive holds the document's bytes (`src/case-files.ts`, `src/deletion.ts`). The manifest is signed and stays, so it goes on listing the file.
- `slice/publication`: `Stamp` (`:1259-1278`) and `EditionStanding` (`:1285-1291`) say `deleted` of an edition alone. They need which document was destroyed, by which entry, on which ground, beside an edition that stands.
- `slice/publication`: `ShownDocument` (`:1309-1318`) stays as it is: the edition's text is shown, or in part where an order names its words.
- `slice/publication`: `FileDeleted` (`:1587-1590`), `FilePlace` (`:1605-1611`), `placesCarrying` (`:1613-1621`) and `destroyedAt` (`:1623-1627`) tell of a file by the edition that was deleted with it. They must tell of one destroyed in an edition that stands. `CaseFile` (`:1701-1707`) lists it as destroyed.
- `slice/publication`: `FileBeingDestroyed` (`:479-482`) holds for it too.
- `slice/publication`: `Move` (`:1773-1775`) has `deleted` for an edition. A document destroyed is a move of its own, so that nobody takes the edition for gone. Whether members whose work cites the edition are told is open with Bob (`qd8st048v`).
- `slice/publication`: `publishedRemovedUnderHold` (`:1800-1823`) gives one row for each deleted edition. It must tell of a document destroyed while a hold stood (`5qbxm3`).
- `slice/publication`: `clearEdition` and `clearEntry` must refuse a document so destroyed as unlawful when it is brought again (`xxcn1b`); `nsge677kq` and `n66wnxbqy` stand open on them.

**The case's docket (wave 10, written anew; `slice/docket-signing` has the deleting).**

- `slice/docket-signing`: `DeletedWhat` (`packages/slice/docket/contract.ts:1193-1201`) is an edition "whole or not at all", or a copy. It lacks one document of an edition.
- `slice/docket-signing`: `DeletionGround` (`:1202-1213`) and `OrderNotFitting` (`:1247-1253`) take an order that names "something it carries" as a ground for the edition, and unlawful material too. Each holds for a document or a copy alone.
- `slice/docket-signing`: `DeletionTold` (`:1463-1506`): `whole` is told only for an edition that an order names whole. For a document the owner is told what goes, that the edition can never again be checked whole, which findings rest on the document, though their conclusions aren't changed, and, as now, `stays`, `held`, `underHold`, `elsewhere` and `host`.
- `slice/docket-signing`: `deleteForCause` (`:1520-1538`) says that what rests on a deleted edition is raised as on a withdrawal. That holds for a whole edition alone.
- `slice/docket-signing`: the code goes with the package: `ofDeletion` (`src/prepare.ts:310`) and `src/deleting.ts`.
- `slice/docket-signing`: `contracts/docket.md`, points 11 and 32, say the opposite and hold no longer; 22 to 25 stand, 24 read by document.

**What readers see (with wave 5's change).**

- `slice/public-read`: `Deleted` (`packages/slice/public-read/contract.ts:797-800`), `EditionShown` (`:854-869`) and `CasePage` (`:871-900`) know an edition deleted, not one with a document destroyed. The page shows the edition as it was, with the note in the document's place. `FingerprintPage` (`:1041-1056`) tells whoever holds the file that it was published and has been destroyed. Its readers of the answers are in `src/pulled.ts`.
- `ui/published`: `stoodAs` and `deletedBy` (`packages/ui/published/src/parts.ts:82-97`) need the same.
- `edge/words`: words for the entry, the stamp and the note, and for the owner's dialog. `outside/refusals.ts:242` ("This file was published and has since been deleted.") still fits.

**Others that read a deletion.**

- `slice/import`: `PublisherMove` (`packages/slice/import/contract.ts:1552-1593`) and `PublisherStanding` (`:771-789`) read a deletion of an edition alone, and must read the new entry without marking the edition as deleted by its publisher. A team that would build on it is told (`9gnsh8`).
- `slice/inquiry`: nothing. `edition_deleted` (`packages/slice/inquiry/contract.ts:1147-1153`) holds for a whole edition; a leg on an edition with a document destroyed still counts.
- `slice/determinations`, `slice/understanding`: nothing, for the same reason.
- `slice/case-document`: `PreviousEdition` (`packages/slice/case-document/contract.ts:550-578`): the ground `unlawful_to_hold` no longer arises for an edition, nor its words (`src/words.ts:524-525`, "or something it carried"). The specification of the format says the same. No case has been published, so it changes in place (item 372 (6)).
- `tool/case-checker`: a case file without the destroyed file reports it as missing (`file_missing`), which is right; its words should send the reader to the docket. The comment on `CaseCheck` (`packages/tool/case-checker/contract.ts:651-655`) names an edition deleted alone.
- `kernel/store`: `deletePublishedFile` (`packages/kernel/store/contract.ts:1431-1443`), `FilesStand` (`:1413-1416`) and `expunge` (`:769-772`) say that a published file goes only with its edition. The comments change; the two grounds stay, so by reading no code does.
- `kernel/record`: `EditionsStand` (`packages/kernel/record/contract.ts:985-989`): the comment, likewise.
- Every package that cites `mtb4xp` or `7jqj2r`: the title of `mtb4xp` has changed, and what is said of one document or of a docket entry's copy is now `693q64`.

## Nothing owed by item 607

`kernel/members` does what [607](../../../../harvest/rulings/607.md) says (`src/members.ts:88`, called at `:439` and at `src/administrators.ts:81`). With its next change it cites `zypght` there.
