# Account: claude/tc-restore

State: built and committed on claude/tc-restore in /home/user/tc-restore, NOT pushed, no pull request. It starts from origin/main with 713 (tc-export) and 697 (tc-told) in it; no other branch is merged in. `pnpm check packages/slice/restore packages/edge/words packages/tool/team-copy` passed whole; Biome is clean; the key lists are what the canon says and no citation is stale; app/plane type-checks.

Done
- The paper is packages/slice/restore/contract.ts, and docs/engineering/slices/splits/contracts/slice-restore.ts is gone. Only the two `declare`d ops were bound, and one comment's broken lines reflowed.
- src/source-pages.ts (new): how the parts' pages are listed, `checkSourcePage` (keeps none), `writeSourcePage` (`keepPartPage`, then the count in RUN). The interim `kind_unread` and `sources_misstated` of tc-export are out of begin.ts.
- `copy_incomplete` while a page of the parts wants, in checking and in writing, so `copyPutBack` never throws. `judgeCopy` asks `isSignedFor`: false gives `signature_fault`, null `signature_unjudged`. The verdict also says `signer_unknown` (no fingerprint known) and always `parts_sealed`.
- `CopyRead.lacks`, `signed`, `kept_closed`; `restorationProgress.sources`.
- edge/words: `kept_closed` twice (the package's word and the program's), acts `check_source_page` and `write_source_page`, refusal `source_page_altered`; what to do after `copy_incomplete` now names pages too. tool/team-copy: one line in its tests' list of words.
- Mended in passing: the judging also compares the fingerprint after its awaits, so a copy begun again meanwhile can't get the verdict of the one before.
- Tests: test/workers/sources.cases.ts, three cases: put back whole, one part opened and one closed; a page altered or lacking, or another text signed for, refused and nothing left; stopped amid the parts and the completing. The two ops joined the existing lists in refusals.cases.ts. support.ts takes a complete copy through the real slice/export, with stand-ins for `keyStanding`, the away credential and one locked owner. New devDependency found/signatures (lockfile changed).
- While building, some thirty mangled complete copies were given to `verifyExport` and to restore in a scratch case, now removed: wherever both judged the same things the findings were the same, but for the count of those missing where a manifest states some 10^16 pages, past what a number holds exactly. Where restore refuses at the manifest's last part it finds no fault of the pages themselves, as its contract says.

Contract changes and their users: the paper's, no more. `canon merged --dry-run` would raise one notice: `checkSourcePage`, `writeSourcePage` -> `app/plane`.

For whoever lands or goes on
- app/plane, packages/app/plane/src/door.ts: `PUTTING_BACK` lists the only calls answered while a copy is written. Until it names both new ops, `write_source_page` gets `being_put_back` over HTTP and a complete copy can't be put back. I left it, since the task names three packages. The page has it under "Must act"; claude/tc-program, whose list in tc-contracts.md lacks app/plane, should bring the line.
- Until claude/tc-program the program ends a complete copy's putting back by `copy_incomplete`, before a row is written.

Notices: to be closed by the pull request's number: n049b2t3n, neqnpx95g, nrm72yf4t, n6c5b8h02 (each holds here), and nym8gakj0 (pg8wrt, reworded; asks nothing of this package). On tool/team-copy, n5qwgj44g and nbjhtb5sp stay with claude/tc-program, and neff4twx5 (pg8wrt, the same rewording) is open there too. `canon notices --below slice/restore,edge/words,tool/team-copy` listed 106 open ones when I began, most on other packages.

Decisions, each with its tradeoff
1. The size and fingerprint of each page listed stand in a working table (`source_page`): the manifest's parts are never kept, so the paper's "stands in the manifest's part" can't be read back later. Of what was given, only two counts are noted. Costs one more table, cleared with the others.
2. Of pages missing, the first are listed and the rest counted in one row (`found.times`), since a manifest may state any number of them. Costs a column.
3. `kept_closed` goes by what the copy states; a table locked here that a complete copy states as never leaving is `withheld`. That says "left out" and not why, which nothing here can tell.
4. No new facts in refusals: neither op names anything the caller didn't give, and `restorationProgress` tells the next page. A caller out of turn asks once more.
5. The test takes the copy with its manifest made and not sealed, as the reduced ones here are: sealing may by chance have the parts made again, and is slice/export's to prove.

Questions for Bob: none. The seven questions this run names (qs50tj6m6, qtwdp4caf, qrydrr2dx, qk9pwfqd5, qmxtm1q7x, qkrdzdmzv, q945n7yqb) are all still open in the viewer, so what was decided stands. origin/main has since taken 715, which touches none of these packages.
