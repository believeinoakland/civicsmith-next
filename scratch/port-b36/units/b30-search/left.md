# To run (the last reader, once, after the mends)
`pnpm check packages/fleet/agent packages/slice/find packages/slice/assistant packages/found/ai-jobs`, and packages/slice/standing and packages/edge/words (no new type of codes from this half; JobName from builder 1's).
Already passed by `pnpm once`: fleet/agent test/exchange.test.ts, slice/find test/uncounted.test.ts, slice/assistant test/searching.test.ts and test/searching-bounds.test.ts (both after the reader's mends).
Types: all that rests on fleet/agent and slice/find passed (231 tasks) before 2c; slice/assistant again after it. What rests on slice/assistant wasn't compiled again: its contract is unchanged.

# Still to do at the joint
- `canon merged --dry-run` and the page of who must act: "none" for this half's items (pr.md).
- The line at the job in found/ai-jobs on `exchangeTold`.
- slice/find's contract has 89 bytes left.
- slice/assistant's CLAUDE.md doesn't name searching.ts and question-words.ts yet (that file is unit 9's now).

# For the driver (second landing)
- A bound met in `search` or `readText` ends the step with what it has (mended by the reader). `unsearched` names what of the question no search was made for: to be shown under "Not read".
- The step takes up to 91 looks, and up to some 35 more where a small scope is read whole first and doesn't fit. A second round on the AI's other words needs looks of its own: the driver holds them back, or gives the second call what is left.
- `isMoreBeside` and `tally.membersOnly`: with either, never "everything was read".
- `pages` counts a passage of a paper without pages as a page: the words shown should say "pages" only of papers that have them.
- In whole mode `isWhole` says only that the text there is went in; what is lacking stands in `tally`, and is to be said from there.
- `tally` is `null` where a question has no word to search by: then say nothing of how much was searched.
- The type `Looks` is held against the real ops in test/searching-types.ts.
