# Left by the writer (31 December 2026)

## To run (once each, by `pnpm check`, after the reader's mends)
- packages/slice/following, packages/slice/filings (code changed).
- Contract comments alone changed, no type: nothing above them needs a run.

Passed by `pnpm once`: test/left-words.test.ts of each. Afterwards only comments of slice/following's contract were rewrapped, and CLAUDE.md of both.

The reader changed slice/filings' src/expunge.ts and its left-words cases (792b0ffb9b), and ran that file once: 3 cases passed. Main was taken in (documents alone).

## Seen in slice/filings by the writer: mended by the reader
`filingsExpunged` now asks the whole team's hold too, as `removeAll` does.

## Elsewhere
slice/sweeps `forgetterOf` (src/forget.ts): the same fault as a watched document is expunged. A flaw notice stands on `startSweeps` (text in notice-sweeps.md).
