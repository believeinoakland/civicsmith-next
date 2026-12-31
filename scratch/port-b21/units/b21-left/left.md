# Left by the writer (31 December 2026)

## To run (once each, by `pnpm check`, after the reader's mends)
- packages/slice/following, packages/slice/filings (code changed).
- Contract comments alone changed, no type: nothing above them needs a run.

Passed by `pnpm once`: test/left-words.test.ts of each. Afterwards only comments of slice/following's contract were rewrapped, and CLAUDE.md of both.

## Seen in slice/filings and not changed (the unit is for this alone; Port's package). Read in the code, not run.
`filingsExpunged` (src/expunge.ts): when a document is expunged as confidential, `removeOne` is called for each text without `stays`, by the hold on that text's bundle alone. So why an AI pointed out a sentence that held a passage of the document goes at once, though a hold stands elsewhere in the team, where `5qbxm3` keeps an AI's own words while any hold stands. A mend: pass `ground.ground === "confidential"` as `stays` there; the taker of this unit then takes what is left. No notice was raised: the coordinator decides whether to raise it or tell Port.
