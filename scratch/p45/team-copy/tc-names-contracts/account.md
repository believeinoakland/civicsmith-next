tc-names-contracts: done on paper, committed on claude/tc-names-contracts (not pushed, no pull request).

What was done
- One page: /home/user/tc-names-contracts/docs/engineering/slices/port/owed/tc-names-contracts.md. Nothing under packages/ changed, so no test was run. The new items were not type-checked; they use only types those contracts import or can import.
- Built on Bob's answer to `qs50tj6m6` ("As recommended.", 25 December 2026, 17:34 UTC: option 1). I found no ruling under its number in docs/harvest/rulings yet.
- `givers` (kernel/provenance), `note` (intake/capture), `account_words` (intake/review) and `genuine_words` (intake/sources) go from `never` to `leaves_locked`. The page has every changed and new item, before and after; what a document says until a part is opened; who sees a row; what the units owe.
- Every "before" quote was matched by script against the contracts: main's, and for intake/sources and intake/source-parts those of the branch claude/tc-source-key at 4225ccf1d. If that branch changes these sentences before it merges, compare again.

Contract changes, on paper
- New: `provenanceLocked`, `captureLocked`, `reviewLocked`; an optional field `seesAny` in `OwnerLocked` of kernel/store.
- Words only: kernel/store, kernel/provenance, intake/capture, intake/review, intake/sources, intake/source-parts, intake/withholding (`OpeningTells`).
- Sizes after, estimated: kernel/store 91,800; provenance 85,500; capture 92,600; review 68,700; sources 90,400; source-parts 25,000; withholding 63,700. No cut is needed.
- Must act: none.

Who does it
- claude/tc-names-beneath: kernel/store, kernel/provenance, intake/source-parts, app/plane. Then claude/tc-names-intake: intake/capture, review, sources, withholding, app/plane. Both after claude/tc-source-key and before claude/tc-program.
- claude/tc-program: `giver_words` leaves the complete list of `COPY_LACKS`, and all the sentences in edge/words (texts are on the page).

Decisions, each with its tradeoff on the page
1. Every reader of such words is asked for a passphrase, so nearly every member. More people must act.
2. A row is whole or absent, and is known by something never given twice, not by a number: numbers can collide where a copy is put back.
3. A row whose document isn't here any more is passed over and counted as read. Counted as unread it would keep the part closed for good.
4. Files cut from an archive before its giver came back get the giver with it. If the archive was expunged here in between, that file's giver stays unknown.
5. The new owners come after the three there are, provenance last.
6. Opening a limited document tells of a giver, custody or note that isn't here yet. After a reduced copy it tells so though they never come.
7. `seesAny`: each reading of a member's queue asks every owner what the member sees, copy or no copy, so reading all givers each time would slow everybody's queue. One field more in kernel/store.
8. Expungings are counted from tombstones (from the consumer's place in intake/sources): slower to read, no new table.
9. Parts can grow from 4 to 16 MiB for a large archive with long notes (estimated, not measured).

Beyond the task's own wording
- intake/withholding is a package the task didn't name. Without its change, whoever opens a document to the team isn't told that closed words may come back for everyone.
- `m99y27` is added to "For the canon" beside `j69h1r` and `5871np`, since it says who chooses a passphrase.

Notices taken: none closed, since this is paper. claude/tc-names-beneath closes `n317q9hgw` and `nzc2vycb5` of kernel/provenance.

Questions for Bob: none new. A consequence of his answer that the question didn't tell him: nearly every member of a team will be asked for a passphrase when a complete copy is taken, not only those who see sources. Whoever lands this may want to tell him in a line.

For whoever lands it: push, open the pull request, fold "For the canon" by the architecture role.
