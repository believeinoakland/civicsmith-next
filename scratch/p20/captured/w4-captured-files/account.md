# w4-captured-files: `intake/captured-files`, written anew from its paper

Worktree /home/user/w4-captured-files, branch claude/w4-captured-files, one commit on 699620134. Not pushed, no pull request. No old capture code, test or page was opened.

**Done.** packages/intake/captured-files: the contract is the paper word for word with its 16 values bound (26,725 bytes); the paper is moved out of docs/engineering/slices/splits/contracts. The code is in src/, and the package's CLAUDE.md says where what is. The tables of a file's states and of a file begun are in src/tables.ts, written first. 18 cases run in workerd over the real store, bucket and scheduler, in a world of its own (test/workers/world.ts). Nothing was added to tools/world or tools/workers-test.
- app/plane: only test/names.test.ts, with the constant `STARTED_WITH_THE_NEW_CAPTURE`.
- edge/words: the dependency, and where its types stand (test/read.ts, test/unmet-types.ts). Every code a member meets already had its words, so no word was written.
- docs/engineering/slices/port/owed/w4-captured-files.md; root tsconfig.json; the lockfile.

**Checks.** `pnpm check` of the three packages: 141 tasks, 0 failed. Biome is clean, and the three key lists are what the canon says. `canon merged --dry-run`: no contract notice.

**Contract changes:** none, and no slip of form to mend. **Must act:** none. **Notices taken:** none open on 9rk3s8.

**For whoever lands it**
- `canon notices --below intake/captured-files` names one: nth26ce81 (j69h1r) on kernel/store, the class of a source's tables, which the page of the contracts gives to wave 5. It asks nothing of the items used here. Item 440 stops a merge past it, item 533 allows one past a flaw during the port: the coordinator's call. The same command for edge/words and app/plane names many more, since those two rest on every package.
- Main has moved (536). This branch touches app/plane's one test and edge/words' lists, so it lands after claude/p14-subjects-3 and claude/w3-member-sign-ins: `git log origin/main` shows both merged. Then merge main and run `pnpm install`. Conflicts are likeliest in edge/words/test/read.ts, test/unmet-types.ts and the lockfile.

**Gaps in the contract, left as it stands** (technical; none is Bob's)
1. `KeptFiles.finish` names no code for a file that was dropped (eight days past, or by `drop`). It answers `digest_mismatch`, whose words are "the upload is dropped", so its caller stops asking. Recommendation: say so in the comment.
2. `KeptFiles.drop` answers nothing and can't be awaited, so it can't arm the alarm as 9pt351 asks; its parts go at the next firing or arming. Recommendation: the comment asks its caller for `armFiles`, or it returns a promise.
3. `KeptFiles.begin` lists `files_unavailable` and never answers it, since the bucket is first asked with the first part.
4. The bytes of a digest that is being cleared at that very moment are refused as `files_unavailable`. The words "nothing was kept, and the act may be made again" hold; "could not be reached" is a stretch.

**Technical decisions, each with its tradeoff**
- Each part is held as a file under its own digest, and the whole is put beside it in pieces of 5 MiB. It allows unequal parts, a digest not known at first, and making the whole again. Cost: a file in parts is stored twice until it is read back, and hashed up to four times (about 116 MB a second here).
- One bucket object serves a file and a part of the same bytes, so only src/bytes.ts removes any, under a claim on the digest of 15 minutes. After a stop in the middle of a removal, those same bytes can't be kept again for up to 15 minutes.
- `finish` makes at most 64 MiB a call where the digest wasn't known, and `capture-read-back` reads at most 128 MiB a run, going on from where it stood. Chosen, not measured.
- A file altered in the bucket: its parts are read whole first, and what is held is removed only if they make the digest. With no sound parts it stays as it is, given as not sound. Cost: one more reading, in that case alone.
- The same bytes come whole take the place of a file not yet read back, or altered, and it is held at once.
- The tables of files and parts are exempt from a purge, since by them the bytes a purge leaves are found. They hold digests, sizes, formats and times, no name and no document.
- A purge tells this package nothing. Every run of `capture-clear` looks for files that nothing names, and it is due for that once a day at any firing; it never wakes the alarm for it. Cost: that run reads every file's row.
- Size, kind, format and whether it was read back travel on each row that names a file, since the files' own table never leaves. A file that two documents name states them twice.
- A finished file is answered for eight days after its parts are gone, so an answer that was lost can be had again.
- A ZIP whose directory hasn't come, or that is damaged, counts as an archive (500 MB). An office document over 100 MB is therefore refused at `finish` and not at its first part. Word-processing files and decks are held to `other` (100 MB), as the words for `over_limit_text` say "text file".
- In a copy put back, a file not read back whose bytes are missing is given as not sound, since no parts travel. So whoever puts a copy back puts the files in before the rebuild.

**Questions for Bob:** none.
