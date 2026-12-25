# w5-publication: after writer 1 (slice/public-docket whole), for writers 2 and 3

**Built.** Commit 1: pull request 401's changes in slice/publication, merged (branch's judging by document, main's form of an entry, one migration each). Commit 2: `packages/slice/public-docket` whole, 85,111 bytes bound; type-checks; its tests pass (entry-format, docket, documents, numbers: 29). `git mv`d there: `docket.ts` (now `placing.ts`), `entry-format.ts`, `documents.ts`, `shape.ts`, `test/entry-format.test.ts`, `test/workers/docket.cases.ts`.
**slice/publication does not compile now.** Cut from it: the docket's half of `judge.ts` with `barred`, `verifyDocketEntry`, `ENTRY`/`wordsOfEntry`, `clearEntry`, `readyEntry`. `src/where-stands.ts` is what `documents.ts` left for the editions, unchanged: rewrite it over `entriesStating`. Still in it and to go or be divided: `orders.ts` (editions' half of `reachOf` is yours; what stands now is asked of the docket), `reads.ts`, `files.ts`, `deletion.ts`, `rebuild.ts`, `tables.ts`, `readings.ts`, `crossing.ts`. `test/workers/documents.cases.ts` stays with publication (it reads files and shown editions): drop `facts.unlawful`, `cause_unknown`, `cause`, and its last case (an entry placed before its document was kept). `test/publication.test.ts` still names "docket": remove. Plumbing is copied in both.

**For writer 2, the slot (`EditionsAsked`), what the docket counts on:**
- `caseHeld().newest`: the digest of the newest edition's signed text (`EDITIONS.document`), a deleted one's too.
- `documentsStated({ at, path: null })`: every document of that edition, a deleted one's too (SIGNATURES rows). With a path: only an original, copy or extracted text.
- `reached`: a `file` or `field` part may name an edition not held here (a lost one): answer `matched: false`, still with the files of `documents`. `concerned` holds only editions held here. `materials` are the given fingerprint and those the entries state; find the documents' other fingerprints in the editions yourself from `documents`. `entry` parts: only the documents' files; `matched` is ignored. `words` as written, not digested.
- `carrying` standing editions alone, archives and manifests included. I add the documents' bytes and archives to the files withheld.
- `isGoing(file, null)` at clearing and foreseeing, `isGoing(file, stored)` in the commit; read `removals` before asking the store in `askFile`.
- `written` comes last in the commit with the docket's `tx`: `joinTransaction(tx, own store)`. Moves come in order: entry_placed, then withdrawn/deleted, or ordered. They have no project: add it from the case.
- In `clearEdition` take `barsOver(docket, ...)[0]`; the files come first, then documents, then words (`at` is the path you give). In the publishing commit call `keepBytes(docket, tx, materials)` with your own `tx`; in `drawCaseId`, `startNumbers`.
- In `later_lost`, an edition is numbered only if `stand.edition` is the last held; `to_compare` refuses. A row on a case's numbers is written by `startNumbers` only once a copy was put back.
- An entry's words digest is `wordsDigest` of `words.ts`; keep yours the same.

**Contract of public-docket, where it differs from the paper** (it isn't on main with these items, so nobody must act on the differences):
- Left out as the task says, and kept in the paper with their words (it now holds these alone): `document_deletion`, `document_deleted`, `documentFiles`, `MaterialUnknown`, `why` on an order's stamp, `response_withdrawn`/`WITHDRAWN_RESPONSE`, `deletionsOf().documents`, `part: null` of `OtherForm`. An edition's deletion has main's form, `DeletionGround` and stamp.
- `CaseHeld.newest` added: `settleNumbers` promises to refuse another text under the last edition's number, and nothing gave that digest.
- `documentsStated` takes `path: null`: until the next unit an edition may be deleted as unlawful to hold without its entry saying which document was the cause. So each document it stated is refused when brought again (`MaterialUnlawful` says so), until `letInAgain`. Tests that delete an edition as unlawful and publish the same documents again must let them in, or delete for an order.
- `NumbersUnsure`: also where an entry is given without an edition.
- The items that public-docket passed on from publication before: whoever takes them from it now gets them from their owner by the same name. Truly changed for users: `clearEntry`, `foreseeEntry` (`EntryFacts`), `EntryForeseen` (`entries`, `otherForms`), `EntryRefusal` (`material_unlawful`, `bytes_unknown`, `numbers_unsure`), `nextDocketEntry` (`numbers_unsure`), `PublicDocketStart` (no `publication`; `captures`, `containers`), `PublicDocket` (its own type), `readDocketPosition` for a docket's position: `slice/docket`, `slice/public-read`, `app/plane`, `tools/world-published`, `edge/words`.

**For writer 3.** `startPublicDocket` before `startPublication`; `publicDocketRebuild` in the rebuilds. New codes: `bytes_unknown`, `material_unlawful`, `numbers_unsure`, `editions_registered`, `sure`, `to_compare`, `later_lost`. In `tools/world-published`, `captures` must answer for every document stated by a sealed fingerprint, or `bytes_unknown`. Reduce `slice-publication.ts` likewise. Canon `x6f6q1` as folded names three facts no signature covers; the contract keeps a fourth, what an owner said of a case's numbers (the page's "For the canon" has the words): the coordinator folds it.

**Not on main yet:** claude/w4-capture-family. public-docket needs nothing of it (its two readers are given at the start). `publishedPlaces`, `casesResting` and app/plane's two readers do.

**Notices taken** (close with the pull request's number): on x6f6q1 `n6xpdrayy`, `n8gypw6h2`, `ne2ryfg5h`, `ne6jft954`, and the folds' `n924j4j3c`, `n99131cye`, `nbthb9zfe`, `nfrw68r1t`, `nq36z96t9`, `nysb1r2bp` (an implements link moved, nothing asked); `n66wnxbqy` and `n8a83rg7f` are mended here; `nsge677kq` once `clearEdition` calls `barsOver` and `keepBytes`; `nmywcqzx0` once publication's readings are in. The others of jc4gqp and `npjqhxfv2` are the next units'.

**Technical decisions, with their tradeoffs**
- PUT_BACK is a count, exported; a row of NUMBERS carries the count it was said under. Tradeoff: a rebuild begun again from its start counts twice, which only makes `since` later.
- No row says that a new case's numbers are sure while no copy was ever put back, since it would tell in the published scope that a case is being prepared.
- An order's documents, the same bytes and the archives are asked of the record at every judging, as in 401. Tradeoff: some queries for each standing part.
- After lost entries, `settleNumbers` answers `later_lost` as long as an entry is missing here, though the last is held. Tradeoff: such a case never says `sure` again.
- An order, or a withdrawal, on a lost edition stamps and moves nothing there; a second withdrawal of a lost edition isn't found to be one.
- `ground` is a column of ENTRIES, so that what is unlawful is found without reading every text.

**Questions for Bob:** none new. `qpbfggyy6` and `q9v5vr4zg` were open on 25 December, about 11:00 UTC; built as the papers have it.
**401's "Left open":** the same bytes under a sealed form alone: mended (`BYTES`, `captures`; documents.cases 1). The reason of `letInAgain`, and asking `orderOver`/`unlawfulOver` while a case is prepared or listed: other packages' (contracts alone, or wave 10), no fault here.
