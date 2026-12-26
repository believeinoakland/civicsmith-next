# w6-file-safety: account

State: done and committed on claude/w6-file-safety (worktree /home/user/w6-file-safety), not pushed, no pull request. `pnpm check packages/intake/file-safety` passes (42 tasks); biome is clean; the key list is what the canon says. Origin/main has moved since the branch began (up to #588), not in this package; it isn't merged in.

**Contract size:** 97,141 bytes before, 99,277 after, of the 100,000. The paper's page foresaw 98,984.

## Done
- `BytesJudged`, `judgeBytes`, `soundSince` stand after `useChangesAfter`, and the sentence in the comment on `startFileSafety`, word for word. The paper is deleted; the two links to it in `owed/w6-acquisition-contracts.md` now name the contract. The unit's page is `owed/w6-file-safety.md`.
- One place: the new table `bytes` (`altered_at`, `sound_at`). `src/altered.ts` alone writes it, and its head has the table of states. `file.altered_at` is read and written no more; the migration takes over what stood in it.
- `src/bytes.ts` reads a stored file whole, 8 MiB at a time, under a claim that expires after 20 minutes, keeping how far it came in the new table `reading` (never exported). A call that dies is gone on with from its last piece.
- `file-scan` gives readings the first quarter of a run (5 s), then scans. A file held as altered is read each day and not scanned meanwhile; found whole, it is scanned in the same run. Its addresses are looked up each day too, as the sentence says "both".
- No act, no new code a member meets: edge/words is unchanged.

## Contract changes beyond the paper
- The comment on `FILE_SAFETY_PACKAGE` says one thing more: since when a file's bytes were altered or sound again is exported. Reason: `soundSince` must hold in a copy put back, and the comment lists what is exported. The rest of that paragraph and of `file-scan`'s is only re-wrapped.
- Users: `canon merged --dry-run` says "The merge would raise no contract notice". Must act: none.

## Notices
- None taken. `negpjgnty` is claude/sf-tests'. `n58cx2a6h` (`j69h1r`) asks nothing of the code: whoever lands this closes it with `canon notices-done n58cx2a6h --by <number>`.

## Decisions, each with its tradeoff
1. What bounds a caller that asks again and again: the same instant is answered from the last whole reading, and a new instant costs one reading in 15 minutes of a file (`READ_REST_MS`), whoever asks. Until then the answer is `under_way`, for a small file too, and `file-scan` ends it. Cost: a second doubt soon after a first waits up to 15 minutes. The contract's comment names only the two other causes of `under_way`; the words are the paper's, so I left them.
2. A file over 8 MiB is never read within the call. Cost: its asker always waits for a firing, which is due at once.
3. An instant still to come counts as now, since no reading could begin at it.
4. A reading under way is not begun anew for a later instant; it ends, and another is owed. So steady asking can't keep a large file from ever being judged.
5. The daily look is this package's own reading, not the scanner's, so it works with no scanner and for files too large for one. Cost: if a scanner wrongly says "other bytes" each time, the file comes back into use after each day's reading and goes out again at the scan that follows.
6. A file that capture gave as not sound is still not read daily: `file_altered` says it waits "until they come again", and an existing test holds that.
7. A file given again as sound after it was altered is back in use only once it was read whole, in the same firing. Before, `useOf` said so as soon as it arrived, while `useReader` did not yet.
8. `file.altered_at` stays as an unused column: dropping it would run before the new table could copy it.

## Flaws mended on the way
- The structure of a file looked at while its bytes were others was never looked at again; now it is, at the scan after it is found whole.
- A scan under way as a file was found altered could put its next look off for a week; the daily look has its own schedule now.

## Tests
- New `test/workers/bytes.cases.ts`: one case for each answer of `judgeBytes`, one walk of the table's new rows, one for `soundSince`. The walk leaves out expunging, and capture's giving a file as not sound and again as sound, which `use.cases.ts` already has.
- `rebuilt.cases.ts` has one more file, altered as the copy was taken, for `soundSince` in a copy put back: an addition to a case, not a new one. `declared.test.ts` names the exported table.
- The migration's copying of old rows has no test against the older shape (`h6t7f0` asks for one; the task said no more tests). It runs over an empty table as each case's storage is made, so its statements are known to run and their effect on old rows is not shown.
- The new cases serve the large file's bytes from memory: the cases' clock doesn't count the reading of a bucket's body, so a real 8 MiB read lost to the 8-second wait (the flaw of `negpjgnty`; claude/sf-tests may want to know).

## Questions for Bob
None.
