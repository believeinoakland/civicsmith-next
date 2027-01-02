# claude/tc-names-beneath: built, committed, not pushed

Branch claude/tc-names-beneath in /home/user/tc-names-beneath, one commit on main at a60be5ca4. It merges with today's origin/main (737 and 740 in) without conflict; main isn't merged in. `pnpm check` of the five packages passed whole (164 tasks, 0 failed), and biome too. After that run only a comment in src/tables.ts of kernel/provenance and the unit's page changed.

Done, by docs/engineering/slices/port/owed/tc-names-contracts.md:
- kernel/store: the words; `seesAny` of `OwnerLocked`; `purgesSoFar` (src/purge.ts).
- kernel/provenance: `givers` is `leaves_locked`; `provenanceLocked` (src/locked.ts, new); `giver_receipt` of `receipts` with its index (step 6); the words; "Export classes" of CLAUDE.md.
- intake/source-parts: the words; `seesSomething` asks `seesAny` where an owner has it.
- app/plane: `provenanceLocked(provenance)` after `peopleLocked(people)`. The next two units put theirs between.
- edge/words: `only_locked`, `kept_closed`, `table_only_locked`, and the program's three sentences.
- Tests: the two cases of kernel/provenance changed as named, one new (test/workers/readings.cases.ts); in kernel/store the case with a bundle purged says that the count grows by one.
- Unit's page: docs/engineering/slices/port/owed/tc-names-beneath.md.

Otherwise than the page, each for a promise of the contract:
1. A row's `receipt` is `giver_receipt ?? seq` of its receipt, not always its own number. With its own, a file cut here from a file whose outermost archive was removed before the parts were made would never get its giver. Document and instant still name the receipt. Tradeoff: the column means "whose giver", which its comment says.
2. A giver that is shorter than the address its receipt states is not made longer again.
3. Own rows are put back before those of containers, so a file's giver that was cut by itself is its own.
4. Mended on the way: a file cut from a record made in person whose words aren't here got a row in `givers` with the bare kind of evidence, which would have kept the words out for good (`withholding`, src/rows.ts). It gets none now.

Contract changes and users: `OwnerLocked` (one optional field), `purgesSoFar` and `provenanceLocked` new, all else comments. Must act: intake/withholding (`keptTells`: a giver or custody notes that aren't here may come back), which claude/tc-names-notes brings into step; nobody else. `canon merged --dry-run` agrees.

Technical decisions:
- `seen` reads 500 receipts at a time and `seesAny` 10, stopping at the first. Tradeoff: a member who may see none of many limited receipts has all of them looked through.
- `expungings` reads all tombstones of the corpus, as the page has it.
- A row is refused as unreadable if it has a column more or less, no words at all, or an attestation that isn't one: it is counted, and the part stays closed until an update.

Not proved by a test, since the page names no case: that `expungings` of provenance grows with an expunging, a cut or a purge.

To close by the pull request's number once it has one: n317q9hgw, nzc2vycb5 (kernel/provenance); nf9cbt57t, nt62w7ha6, n49dbpe5f (kernel/store); na26f9yts, nwyrwq1dw, npgf1jsjk (intake/source-parts). nh2p6gh4x of app/plane is no longer listed as open there (looked up today); its entry m99y27 is met at the registration.
Key lists of the five packages are what the canon says.
Bob's open questions q8mcrynqk, qtwdp4caf, qrydrr2dx, qk9pwfqd5: not answered as of today's look.

Questions for Bob: none.
Left: push, pull request, landing. WAITS for nothing.
