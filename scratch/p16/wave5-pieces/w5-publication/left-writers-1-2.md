# w5-publication: after writers 1 (slice/public-docket) and 2 (slice/publication), for writer 3

**Built.** Commits 1 to 3 on claude/w5-publication, pushed: 401's changes merged; `packages/slice/public-docket` whole (85194 bytes bound, 29 cases pass; writer 2 changed one comment in it, `EditionsReached`); `packages/slice/publication` whole (81879 bytes bound), type-checks, every case file passes (publish, reads, orders, documents, numbers, case-files, deletion, export, rebuilt). Neither has been run by `pnpm check` yet. No other package compiles against them yet.
**Where, in publication:** `src/slot.ts` fills `EditionsAsked`; `reach.ts` (from `orders.ts`) answers what a part reaches and which documents are stated; `standing.ts` asks the docket how an edition stands; `dropping.ts` removes a file; `deletion.ts` the consumer; `findings.ts` a finding's numbers; `judge.ts` every refusal and `foreseeEdition`; `moves.ts` the feed's writing. Tables: `entries`, `stamps`, `holds`, `ends`, `reach`, `unlawful`, `let_in`, `destroyed`, `copies_destroyed`, `destroying`, `destroying_copies` are gone; new `deletions` (one row each: owed, under_way, destroyed) and `finding_numbers`; `removed_under_hold` is by the deleting entry.

**Waits for claude/w4-capture-family (not on main at writer 2's end):** `publishedPlaces` is built and tested, but its type is written out in `contract.ts`, since `PublishedReader` of `@civicsmith/intake-withholding` isn't there. Once it is: import the type, give it as the return type, add the dependency and the tsconfig reference. `casesResting` needs nothing more. app/plane's two readers and `registerPublishedReader` wait.

**For writer 3, what joins them:**
- `startPublicDocket` before `startPublication`, whose start now takes `docket` and `begun` (when a question was first written, `slice/inquiry`). A second start is refused by the docket's slot first (`kernel: "slice-public-docket"`, `editions_registered`). `publicDocketRebuild` in the rebuilds, `PUBLIC_DOCKET_READINGS` with the package's own rows (an entry's copy is named there now, no longer by publication's readings).
- After a copy is put back, any case and any finding must be settled before it is numbered (`settleNumbers`, `settleFinding`): tests of a put-back copy (slice/restore, tools) that then publish or place an entry must do so.
- `captures` of the tests' worlds must answer for every document stated by a sealed fingerprint, or `bytes_unknown`. An edition deleted as unlawful to hold has every document it stated refused, until `letInAgain`; tests that publish the same again let them in, or delete for an order over the edition.
- New codes for `edge/words`: `bytes_unknown`, `material_unlawful`, `numbers_unsure`, `editions_registered`, `sure`, `to_compare`, `later_lost`; and the copy's arm of `publishedRemovedUnderHold` (`was`).
- `slice/docket`: whether it records by itself that a copy was deleted under a hold: `publishedRemovedUnderHold` tells that now too, so once is enough.
- The unit's page docs/engineering/slices/port/owed/w5-publication.md isn't written. Both papers are reduced to what the next unit brings. The keys of both CLAUDE.md are generated.

**publication's contract: truly changed for users** (all else is the same item, or moved to `slice/public-docket` by its name): `PublicationStart` (`docket`, `begun`): app/plane, the worlds. `publishedRemovedUnderHold` (`what`): no user. `EditionRefusal` (`numbers_unsure`, `bytes_unknown`, `material_unlawful`): slice/case-signing, a contract alone. `Move` (`EntryMove` of the docket; same shape): none. `PublishedList`, `readPosition` (no `docketOf`; `readDocketPosition`): slice/public-read. `casesResting` takes the docket's `CaptureReader` by that name: app/plane, slice/docket. New: `foreseeEdition`, `settleFinding`, `publishedPlaces`. Its paper differs only by what is left out and by `publishedPlaces`' words (task (c)).

**Contract of public-docket, where it differs from the paper** (it isn't on main with these items, so nobody must act on the differences):
- Left out as the task says, and kept in the paper with their words (it now holds these alone): `document_deletion`, `document_deleted`, `documentFiles`, `MaterialUnknown`, `why` on an order's stamp, `response_withdrawn`/`WITHDRAWN_RESPONSE`, `deletionsOf().documents`, `part: null` of `OtherForm`. An edition's deletion has main's form, `DeletionGround` and stamp.
- `CaseHeld.newest` added: `settleNumbers` promises to refuse another text under the last edition's number, and nothing gave that digest.
- `documentsStated` takes `path: null`: until the next unit an edition may be deleted as unlawful to hold without its entry saying which document was the cause. So each document it stated is refused when brought again (`MaterialUnlawful` says so), until `letInAgain`. Tests that delete an edition as unlawful and publish the same documents again must let them in, or delete for an order.
- `NumbersUnsure`: also where an entry is given without an edition.
- The items that public-docket passed on from publication before: whoever takes them from it now gets them from their owner by the same name. Truly changed for users: `clearEntry`, `foreseeEntry` (`EntryFacts`), `EntryForeseen` (`entries`, `otherForms`), `EntryRefusal` (`material_unlawful`, `bytes_unknown`, `numbers_unsure`), `nextDocketEntry` (`numbers_unsure`), `PublicDocketStart` (no `publication`; `captures`, `containers`), `PublicDocket` (its own type), `readDocketPosition` for a docket's position: `slice/docket`, `slice/public-read`, `app/plane`, `tools/world-published`, `edge/words`.

**Not on main yet:** claude/w4-capture-family. Canon `x6f6q1` as folded names three facts no signature covers; the contract keeps a fourth, what an owner said of a case's numbers (the page's "For the canon"): the coordinator folds it.

**Notices taken** (close with the pull request's number): on x6f6q1 `n6xpdrayy`, `n8gypw6h2`, `ne2ryfg5h`, `ne6jft954`, and the folds' `n924j4j3c`, `n99131cye`, `nbthb9zfe`, `nfrw68r1t`, `nq36z96t9`, `nysb1r2bp` (an implements link moved, nothing asked); `n66wnxbqy` and `n8a83rg7f` are mended here; `nsge677kq` (`clearEdition` judges by `barsOver`, the commit keeps the bytes; documents.cases) and `nmywcqzx0` (publication's readings) are met too. The others of jc4gqp and `npjqhxfv2` are the next units'.

**Technical decisions, with their tradeoffs**
- PUT_BACK is a count, exported; a row of NUMBERS carries the count it was said under. Tradeoff: a rebuild begun again from its start counts twice, which only makes `since` later.
- No row says that a new case's numbers are sure while no copy was ever put back, since it would tell in the published scope that a case is being prepared.
- An order's documents, the same bytes and the archives are asked of the record at every judging, as in 401. Tradeoff: some queries for each standing part.
- After lost entries, `settleNumbers` answers `later_lost` as long as an entry is missing here, though the last is held. Tradeoff: such a case never says `sure` again.
- An order, or a withdrawal, on a lost edition stamps and moves nothing there; a second withdrawal of a lost edition isn't found to be one.
- `ground` is a column of ENTRIES, so that what is unlawful is found without reading every text.
- publication: `deletions` is a mutable table that is exported and rebuilt in part. Tradeoff: how far a destruction came isn't kept as history; only its end is.
- publication: an owner's last word on a finding since one putting back governs, and earlier ones still tell a lost version's number. Tradeoff: a wrong digest given before an earlier putting back stays, and does nothing.
- publication: `restingDocuments` asks the docket whether each newest edition is withdrawn. Tradeoff: a read of the docket for each such edition of a page.
- publication: an order over an edition already deleted is accepted (`matched`) and reaches what the next edition says of it. As before.
- publication: a captured copy is withheld by its own digest alone, though an order withholds the entry for its words. As before.

**Questions for Bob:** none new. `qpbfggyy6` and `q9v5vr4zg` were open on 25 December, after 11:00 UTC; built as the papers have it.
**401's "Left open":** the same bytes under a sealed form alone: mended (`BYTES`, `captures`). The reason of `letInAgain`, and asking `orderOver`/`unlawfulOver` while a case is prepared or listed: other packages' (contracts alone, or wave 10), no fault here.
A script that runs some of publication's case files alone: run.sh beside this file (`run.sh deletion numbers`).
