tc-names-copy: done, committed as 1c499c3ac on claude/tc-names-copy (worktree /home/user/tc-names-copy). Not pushed, no pull request.

Starts from claude/tc-names-words at 2ab8289bd, whose pull request 761 was not merged when I looked: the landing waits for it. No main was merged in; origin/main was at acb275a7d then.

Done, by docs/engineering/slices/port/owed/tc-names-contracts.md:
- slice/export: `giver_words` is out of the complete list of `COPY_LACKS` (src/lacks.ts); the code and the reduced list stay. The contract's words: the head, `LacksCode`, `TeamCopyKind`, `beginExport`, `completeExport`, `ExportBegunCode`.
- slice/restore: the contract's head and `NotCarried`; the comment on `NEVER_LEFT` in test/workers/whole.cases.ts, whose assertions are as they were.
- edge/words: `ask_for_complete_copy`, `begin_export`, `sources_unlocked`, `choose_passphrase`, `stayed_out_of_copy`, `lock_my_part`, `open_my_part`, `screen.source.genuine-words-stayed`, `screen.document.account-stayed-behind`.
- The unit's page: docs/engineering/slices/port/owed/tc-names-copy.md.

Beyond the page:
- edge/words, the item `complete_begun`: "Something of a source, or of the words that may name who gave something, may stay out of it, and files still waiting in the inbox do." The page changes what the contract says of this item and doesn't list its sentence, which would then have said less than the contract.
- slice/export: ten citations of `vkn739` had an old title and take the new one (2807jn). `canon stale` lists them until the merge, since it reads main's index.

Left as they are, though they name only the words that show a document genuine: `lacks.reduced` of the program and `screen.team.copy-lacks`. What they say is true. tc-contracts.md has claude/tc-program replace the first by a sentence for each code. For the second I found nothing that says who changes it: claude/tc-screens should look at it.

Contract changes and their users: only comments and the value of `COPY_LACKS`; no type or signature changed. `canon merged --dry-run`: "The merge would raise no contract notice." Must act: none, for both packages.

Notices, to be closed by the pull request's number (`canon notices-done <id>,... --by <number>`), none closed yet: n0pt3bqa0, n2be8pv96, nk66nvtqq (slice/export); n4geg7zeb, nq0kfnq5y, nbvwbmnzw (slice/restore). The last changes they carry (item 769 (b) and (d), item 774 (a)) ask nothing more of these two packages, as I read items 729 and 769 and the page's point 14; I ran no check for it.

Bob's answers: `q8mcrynqk` (774 (a)), `qk9pwfqd5`, `qrydrr2dx`, `qtwdp4caf` (769) are all answered as recommended, by docs/harvest/rulings; nothing here has to change.

Tests: none added, and no line of a test had to change, since they read `COPY_LACKS` itself. `pnpm check packages/slice/export packages/slice/restore packages/edge/words`: 160 tasks passed, 0 failed. After that run I took doubled spaces out of the one comment on `NotCarried` in slice/restore's contract; biome passes on it, and I did not run the tests again for it, so `ci` will run slice/restore and what depends on it anew.

Technical decisions: none but the two under "Beyond the page". Questions for Bob: none.
