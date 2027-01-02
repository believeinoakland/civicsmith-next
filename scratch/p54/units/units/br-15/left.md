# Left of unit 15 (claude/br-15, worktree /home/user/br-15), 31 December 2026
Built whole: design.md (its corrections of the paper and the table of states). NO test was run. The type check of everything passed (226 tasks, tc.log); the last small edit of ui/published was checked by itself after it. biome and the key lists are clean; `canon merged --dry-run` against 300f5d8401 raises no contract notice. Main wasn't taken in (38 commits ahead on 31 December, 19:00 UTC). Nobody but the writer has read 5559e575f7, 894fbb1b77, b367da2a7c.

## The runs, lowest first (joined with br-6c/left.md: each package once)
1. slice/case-facts: no new file (contract alone: `StampedContainer`)
2. slice/case-words: no new file
3. slice/case-document: test/over-container.test.ts
4. slice/case-judging: no new file (contract comment alone)
5. tool/case-checker: test/over-container.test.ts
6. slice/case-evidence: test/archive-stamps.test.ts, then test/over-archive.test.ts (workers)
7. slice/case-checks: test/confirming.test.ts, then test/over-archive.test.ts (workers)
8. edge/words: no new file (`container` is a new code of slice/case-facts, with its word)
9. ui/published: test/over-archive.test.ts

## Doubtful
- The worker cases put a timestamp into the table of intake/attestations by its own declaration (`ATTESTATIONS_PACKAGE.tables`, `transact`, a number below zero), since the shared world's authorities answer nothing. That way was read, not run. If the store refuses it, the cases fail at once and nothing else does.
- slice/case-evidence, second worker case: that the same bytes in two archives are one document, and that an archive with a picture stays behind while the other travels, was read from `containerOf` of slice/renditions.
- slice/case-checks, worker case: that a norm of unknown access held in the other file keeps the archive back was read from the like case in documents.cases.ts.
- One tie: where the file's own and the archive's timestamp were asked for in the same millisecond, the file's own alone is shown.
- `MadeReady` leaves the timestamp out of `lacking` where the archive would travel. If slice/case-checks keeps that archive back for a sold text, the check says that a timestamp is lacking and the answer of "ask again" didn't. The document's own was asked for all the same, so the owner can acknowledge it.
- If another document of the same archive is destroyed after publishing, the archive's file goes with that one. The signed page keeps the timestamp and the link, and the server answers that the file is gone.

## Elsewhere
- packages/slice/standing-acts/src/expunge.ts (`for (const of of ...)`) is still refused by parse.mjs, as br-6c/left.md tells.
- The comment on `RuleEvidence` that 6c left over is written.
