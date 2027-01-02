# w5-document-deletion, the account

**State.** Written, checked and pushed on claude/w5-document-deletion; no pull request. Only the landing waits, for claude/w5-publication (then left.md, beside this file, in four steps). The unit's page is docs/engineering/slices/port/owed/w5-document-deletion.md.

**First for the lander of claude/w5-publication:** that branch as pushed fails two tests of slice/public-read (domain and face): they list every consumer of a firing, and its last commit added `late-archives`, which runs at each. Mended here by `ranOf` in slice/public-read/test/workers/support.ts.

**Done.**
- slice/public-docket: `document_deletion` on either ground, for one edition or every one through the newest; `material_unknown`; an edition deleted for an order alone whose part `edition` names it; stamp and move `document_deleted`; `deletionsOf().documents`; what was unlawful is known by the entry's own stamps, so `documentsStated` takes no `null` path.
- slice/publication: table `taken` (each file and archive a document's deletion took from an edition), asked by every read and check; one row per entry in `deletions` for an edition, a document or a copy; archives that held the document destroyed and written again, the others kept; `CaseFile.deleted`; the hold feed; places; `whereStands`.
- slice/docket: `DeletedWhat`, `DeletionGround`, `DeletionAsked`, `DeletionTold.document` and `whole`, in the words of the paper of slice/docket-signing; "still published" items leave once the document is destroyed there (`still.files`).
- slice/public-read, edge/words, ui/published (one case a type demanded). slice/import: one test, which deleted an edition as unlawful to hold.
- The two papers in splits/contracts hold only what w5-removed-shown needs: `why`, `response_withdrawn`, `removedFrom`.

**Tests.** `pnpm check` passed for slice/public-docket, publication, docket, public-read, import, restore, edge/words and ui/published; the whole was type-checked. New: each ground through the whole way, and the states owed, under way and destroyed after a stop (publication, document-deletion.cases.ts); each form, the ground and the refusals (public-docket); the page and the fingerprint (public-read). Rewritten: every test that deleted an edition as unlawful. Dropped: that words an order names are a ground to delete an edition, which no longer holds.

**Contract changes beyond the papers** (none is on main yet; users: slice/publication, docket, public-read, in step):
- `DeletionPlaced`, `Stamp`, `OtherForm`: a document is given by each fingerprint an edition states, and by the digest of any other file that holds it there, an archive that came with another document above all. The paper gave the archive only where nothing else was carried, so one beside a stated copy would have stayed.
- `document_deletion.material` may be such an archive's digest where no edition concerned states the document; else no act could remove it from there.
- `whereIs` tells of a file deleted wherever it stood though an order withholds it; before, an order for deletion hid that it was destroyed.
- slice/docket states the ground's shape itself: `AsData` of intake/file-safety turns a branded text into an object that no text fits. The paper of slice/docket-signing has that trouble in `DeletionAsked`; `ownWords` of that paper isn't built here.

**Must act** (in the page): slice/import, slice/case-document, tool/case-checker. slice/import refuses a `document_deletion` as unreadable until its own job.

**Notices taken**, to close with the pull request's number: n7h0qgxn4, njm2e91yz, n4v0831jb, npwfm597n, n6qvcnjc7, nk6kedcxf, ngn8kckds, ntsgh90b4, nc11kfe82, nacj7yq2f, naqx7sfjv. Left to w5-removed-shown: n2vk7fsz0, n3vg8j359, npjqhxfv2.

**Technical decisions, with their tradeoffs.**
- What goes is told by digest within an edition: another document there with the same extracted text loses that file too. Tradeoff: one file more than the document's own; else the words stay readable under the same digest.
- `taken` is append-only and exported. Tradeoff: rows that the entry and the archives known then would give; the second is kept nowhere else.
- While a document of an edition is being destroyed, no archive of that edition is written; an upload under way is abandoned and begun again. Tradeoff: the archives wait as long as the store fails.
- One entry's deletion takes the claims of all its editions at once, or waits. Tradeoff: one busy edition delays the others.
- The page of a case doesn't list deleted paths: its stamps say which document went.
- An archive the record learns of only after the deletion isn't destroyed by it (the contract says "knows"); it is refused in anything new.
- slice/public-docket's contract is 91,278 bytes, over the 90,000 its paper kept to and under 100 KB; the next unit adds some 1,300.

**Questions for Bob.** None new. q9v5vr4zg and qd8st048v are still open: built so that words in the edition's own text are withheld by an order and nothing more, and nobody new is told.

**For the canon:** `399deg` is built and can go.
