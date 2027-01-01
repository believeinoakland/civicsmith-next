# To run (the last reader, once, after the mends)
`pnpm check packages/fleet/agent packages/slice/find packages/slice/assistant packages/found/ai-jobs`, and packages/slice/standing and packages/edge/words (no new type of codes from this half; JobName from builder 1's).
Already passed by `pnpm once`: fleet/agent test/exchange.test.ts, slice/find test/uncounted.test.ts, slice/assistant test/searching.test.ts.
Types: all that rests on fleet/agent and slice/find passed (231 tasks) before 2c; slice/assistant again after it. What rests on slice/assistant wasn't compiled again: its contract is unchanged.

# Still to do at the joint
- `canon merged --dry-run` and the page of who must act: "none" for this half's items (pr.md).
- The line at the job in found/ai-jobs on `exchangeTold`.
- slice/find's contract has 89 bytes left.
- slice/assistant's CLAUDE.md doesn't name searching.ts and question-words.ts yet (that file is unit 9's now).

# For the driver (second landing)
- The bound in `readText` stops the reading, and the message goes with what it has. **In `search` it refuses the whole** (`{ ok: false, code }`), and each word of a question is a search: some 80 different words with their narrowings could spend 100 looks. Either hold some looks back for reading and answer later searches as not searched, or bound the words.
- In whole mode `isWhole` says only that the text there is went in; what is lacking stands in `tally`, and is to be said from there.
- `tally` is `null` where a question has no word to search by: then say nothing of how much was searched.
- The type `Looks` is held against the real ops in test/searching-types.ts.
