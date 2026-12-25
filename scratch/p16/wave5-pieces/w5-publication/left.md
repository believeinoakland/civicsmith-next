# LANDED TO A PULL REQUEST: 676, head 76102ce9d; question q8nmbh9zk raised on t5w5rx. Left: the workflow merges once ci passes, then the notices listed in pr.md as closed are closed with 676.

# STATE (f699cf1cd, 25 December, after #667 and #652 merged): nothing is left to build

The five steps below are done, main (up to #667) is merged in and committed, not pushed. The checker reads `git show --remerge-diff f699cf1cd`; then the lander pushes, opens the pull request with pr.md (both places filled in) and closes the notices it lists. `canon merged --dry-run` raises the two notices as before. The checker's four findings (V1 to V4) are mended in the commit after it.
- The question to raise (canon ask t5w5rx, --kind question; built by the recommendation, so it ends "Do you agree, Bob?"): An archive O is published. Inside it lies a second archive M, and in M a file F. The team removes M from its record, before M or F was ever published. Later F is published for the first time, and a court orders F withheld. Nothing in the record then says that F was in O: a removal takes with it where M came from (2tmbhk). So O stays readable with F in it, unless the order's entry names O too. Options: (1) leave it so, and the owner names O; costs nothing, and an owner who doesn't know leaves F in public. (2) As a document is removed, keep for good the fingerprints of what was cut from it and of what it was cut from; that catches it, but keeps a trace of what was removed, against 2tmbhk, for a rare case. Recommended and built: (1); the contract says so at `ContainersReader`. Do you agree, Bob?

What follows is history, but for the decisions, notices and contract lists.

# w5-publication: after writer 3. Everything is built but what needs claude/w4-capture-family

**The lander's first look (df7b2c65, 25 December).** claude/w4-capture-family wasn't on main, so nothing was merged or changed; no pull request is open. The description is drafted in pr.md here: fill its two "AFTER THE MERGE" places and check its lines against what is then so.
- Held back by: claude/w4-capture-family; and pull request 652 (claude/w9-contradiction-users, auto-merge on), which changes app/plane/src/compose.ts, own.ts, slice/docket/test/workers/world.ts and pnpm-lock.yaml, as this branch does. 653 shares no file.
- Merging today's main alone conflicts in packages/slice/docket/test/workers/world.ts only; capture's branch alone in packages/slice/publication/contract.ts only (the comment of `casesResting`: keep our words, with its `heldDocuments` of `intake/review`, `registerRestingReader` of `intake/withholding` and `WithholdingStart.resting`).
- Step 3 below isn't optional: without `arrivalsUntold` the promise of `ContainersReader` fails, a known fault, so the unit can't land without it.
- `canon package-keys --check` names slice/action and slice/case-preparation, which aren't this branch's; ask again after the merge.
- The open notices on every package this branch changes, and nacsc5zn1, npm2gc6pc, njmxs004w, were read: none bears on it beyond those listed in pr.md. `--below` refuses the name tools/world-published (no package entry): leave it out. It names 145 in all; those of packages only used are to be looked at after the merge.
- For the architecture role too: `wp95fe` ("not built") has four things, of which this lands the first two.

Branch claude/w5-publication, pushed (origin/main merged into it up to PR 641). No pull request is open. Run by `pnpm check` and passed: slice/public-docket, slice/publication, slice/public-read, slice/docket, slice/restore, edge/words, app/plane, ui/published, ui/subjects. The whole was type-checked once. Contracts: 87449 and 82696 bytes. The findings of the four checkers are mended (after writer 3); ui/published passed too.

**When claude/w4-capture-family is on main** (merge origin/main in; conflicts to expect: `packages/app/plane/src/compose.ts`, `own.ts`, the worlds of docket and restore):
1. `packages/slice/publication/contract.ts`: `import type { PublishedReader } from "@civicsmith/intake-withholding"`; `publishedPlaces: (publication: Publication) => PublishedReader = publishedPlacesImpl`; the dependency in package.json, the reference in tsconfig.json, `pnpm install`.
2. `packages/app/plane/src/compose.ts`, beside `registerRestingReader`: `kept(registerPublishedReader(withholding, publishedPlaces(publication)));`.
3. `packages/app/plane/src/published.ts`, `archivesHolding`: add `arrivalsUntold(given.capturing, document)` of `@civicsmith/intake-capture` to the archives of each document. It names an archive limited to projects of which the team held a file openly already; without it an order over that file misses the archive. The rest runs over main's capture and reads the same by the family's contracts (`arrivalsOf`, `heldDocuments`, `registeredHomes`).
4. Say both in the page's "Met" (docs/engineering/slices/port/owed/w5-publication.md): the third is a promise of `ContainersReader`.
5. `pnpm check packages/slice/publication packages/app/plane packages/slice/docket packages/slice/restore`, biome, `pnpm typecheck`, `canon package-keys --check`, `canon merged --dry-run` (raises two notices today: EditionRefusal to slice/case-signing, PublishedEntry to slice/public-read), `canon notices --below`; then the pull request, and close the notices below with its number.

**For the coordinator:** the canon's `x6f6q1` and `jc4gqp` as folded lack the fact on the numbers of a copy put back (the page, "For the canon"). `qpbfggyy6` and `q9v5vr4zg` were still open with Bob on 25 December; built as the papers have it.

**Notices taken** (close with the pull request's number): on x6f6q1 `n6xpdrayy`, `n8gypw6h2`, `ne2ryfg5h`, `ne6jft954`, and the folds' `n924j4j3c`, `n99131cye`, `nbthb9zfe`, `nfrw68r1t`, `nq36z96t9`, `nysb1r2bp` (an implements link moved, nothing asked); `n66wnxbqy` and `n8a83rg7f` are mended here; `nsge677kq` (`clearEdition` judges by `barsOver`, the commit keeps the bytes; documents.cases) and `nmywcqzx0` (publication's readings) are met too. The others of jc4gqp and `npjqhxfv2` are the next units'.

**publication's contract: truly changed for users** (all else is the same item, or moved to `slice/public-docket` by its name): `PublicationStart` (`docket`, `begun`): app/plane, the worlds. `publishedRemovedUnderHold` (`what`): no user. `EditionRefusal` (`numbers_unsure`, `bytes_unknown`, `material_unlawful`): slice/case-signing, a contract alone. `Move` (`EntryMove` of the docket; same shape): none. `PublishedList`, `readPosition` (no `docketOf`; `readDocketPosition`): slice/public-read. `casesResting` takes the docket's `CaptureReader` by that name: app/plane, slice/docket. New: `foreseeEdition`, `settleFinding`, `publishedPlaces`. `signaturesOf`, `caseFileOf`, `casesResting` and `publishedRemovedUnderHold` are named in the head as withholding nothing. Its paper differs only by what is left out and by `publishedPlaces`' words (task (c)).

**Contract of public-docket, where it differs from the paper** (it isn't on main with these items, so nobody must act on the differences):
- Left out as the task says, and kept in the paper with their words (it now holds these alone): `document_deletion`, `document_deleted`, `documentFiles`, `MaterialUnknown`, `why` on an order's stamp, `response_withdrawn`/`WITHDRAWN_RESPONSE`, `deletionsOf().documents`, `part: null` of `OtherForm`. An edition's deletion has main's form, `DeletionGround` and stamp.
- `CaseHeld.newest` added: `settleNumbers` promises to refuse another text under the last edition's number, and nothing gave that digest.
- `documentsStated` takes `path: null`: until the next unit an edition may be deleted as unlawful to hold without its entry saying which document was the cause. So each document it stated is refused when brought again (`MaterialUnlawful` says so), until `letInAgain`. Tests that delete an edition as unlawful and publish the same documents again must let them in, or delete for an order.
- `NumbersUnsure`: also where an entry is given without an edition.
- The items that public-docket passed on from publication before: whoever takes them from it now gets them from their owner by the same name. Truly changed for users: `clearEntry`, `foreseeEntry` (`EntryFacts`), `EntryForeseen` (`entries`, `otherForms`), `EntryRefusal` (`material_unlawful`, `bytes_unknown`, `numbers_unsure`), `nextDocketEntry` (`numbers_unsure`), `PublicDocketStart` (no `publication`; `captures`, `containers`), `PublicDocket` (its own type), `readDocketPosition` for a docket's position: `slice/docket`, `slice/public-read`, `app/plane`, `tools/world-published`, `edge/words`.

**Technical decisions, with their tradeoffs**
- PUT_BACK is a count, exported; a row of NUMBERS carries the count it was said under. Tradeoff: a rebuild begun again from its start counts twice, which only makes `since` later.
- No row says that a new case's numbers are sure while no copy was ever put back, since it would tell in the published scope that a case is being prepared.
- An order's documents, the same bytes and the archives are asked of the record at every judging, as in 401. Tradeoff: some queries for each standing part.
- After lost entries, `settleNumbers` answers `later_lost` as long as an entry is missing here, though the last is held, as `NumbersStand` now defines the two words.
- An order, or a withdrawal, on a lost edition stamps and moves nothing there.
- `ground` is a column of ENTRIES, so that what is unlawful is found without reading every text.
- publication: `deletions` is a mutable table that is exported and rebuilt in part. Tradeoff: how far a destruction came isn't kept as history; only its end is.
- publication: an owner's last word on a finding since one putting back governs, and earlier ones still tell a lost version's number, but where a later word says otherwise of the number or the text.
- publication: `restingDocuments` asks the docket whether each newest edition is withdrawn. Tradeoff: a read of the docket for each such edition of a page.
- publication: an order over an edition already deleted is accepted (`matched`) and reaches what the next edition says of it. As before.
- publication: a captured copy is withheld by its own digest alone, though an order withholds the entry for its words. As before. (An entry whose copy is withheld is itself withheld now.)

- app/plane: `begun` is read from the question's history in the record, since slice/inquiry has no such read yet (`questionBegun`, wave 8). Tradeoff: its whole history is paged, only in a copy put back.
- app/plane: of a register of captures that can't be read whole, what can be read is used; an archive found once it is mended is withheld at the next firing (`withholdArchives`, the consumer `late-archives`). Tradeoff: until then an act may carry it.
- edge/words: the words moved to the vocabulary `public-docket`, so their keys changed (`publication.withdrawn` is `public-docket.withdrawn`).
- slice/public-read: in a copy put back a page of a case walks its docket to count the entries held. Tradeoff: a longer read, there alone.
- tools/world-published: a sealed document's bytes are known only where a world gives `captures`; else the act is refused `bytes_unknown`.

**Scripts here:** run.sh and run2.sh run some case files alone; tc.sh type-checks the whole and prints each error once.
