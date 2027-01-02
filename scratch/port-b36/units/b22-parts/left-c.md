# What writer C leaves to the reader
Head: 2f14ea07a8 on claude/sm-b22-parts-c, from A's f1dadb6203, pushed. Types pass in `packages/found/ai-jobs`. Paths are in that folder. origin/main not taken in again: only docs differ since A's.

## Shared lines changed, for the joining
- `contract.ts`: two comments of `TwoEditions` ("gone", "new": "where every part came back"). No type.
- Nothing in `parts.ts`, `laid.ts`, `sentences.ts`, `found.ts`, `edge/words`, `test/driven.ts`, `CLAUDE.md`.
- All else is C's own: `two-editions.ts`, `editions-apart.ts` (new), `compare.ts`, three test files.

## For the reader to write
- `CLAUDE.md`, "Where what stands", in place of the line on `src/compare.ts`: "For `src/two-editions.ts` alone: `src/compare.ts`, which finds the sentences that two editions share and the words that differ between two; and `src/editions-apart.ts`, which cuts two editions into parts and makes the second list."
- `CLAUDE.md`, "What to know": "**Of two editions in parts, the marks and what the program knows are those of the whole texts,** and a message offers and cites only what it shows. The checks between answers run in each message, and once more over the answers of several, for what lies between two of them alone."
- `laidOut`'s third parameter (`atOf`) has no user in `src` any more; `test/laid.test.ts` may use it. Drop it once B is in, if nobody does.

## To weigh
1. Rulings 1 to 3 of pr-c.md: what a failed part is, and that a failed second list isn't one.
2. Paper-read's formula for "the same share of the stretch" gives a place in the second for one of the first. Built the way it is used: a place in the first for one of the second (`spotsOf`).
3. "Gone" of a sentence that another message's answer names has `not_compared` beside `contradicts_itself`, by the letter of §1.5.
4. A sentence that an answer names counts as unanswered itself where its own answer is missing (§1.5, "a usable answer"). Strict: it takes "gone" from others though its place is known.
5. Ruling 10: the check for a sentence that the program placed uses today's words, so no second new line is told.
6. `risingOf` was rewritten to n log n with the same result by reasoning; the old case for it (`which sentences were moved`) hasn't run on it.

## To run (once, by the last reader, after all mends)
`pnpm check packages/found/ai-jobs packages/edge/words`. Of C's, `test/two-editions.test.ts` is changed and hasn't run. `editions-apart` and `long-sentences` ran once each and passed. Needless runs: none.
