# What writer B leaves to the reader
On claude/sm-b22-parts-b, from A's f1dadb6203, with origin/main of 31 December taken in again. Paths are in `packages/found/ai-jobs/`. Types pass.

## Lines shared with C that I changed
- `contract.ts`: one comment, on `AnotherAccount.looked`.
- `src/parts.ts`: imports (`inLine` as a value, `laid.ts`, `sentences.ts`), and one block between `inParts` and `haveEnded`: `fitsOne`, `Piece`, `endOf`, `piecesOf`, `longestOf`, `fitTogether`, `onceEach`. No line of A's below the imports changed. If C uses `OF_A_PART` or `inParts`, nothing moves for it.
- `laid.ts`, `sentences.ts`, `found.ts`, `edge/words`, `test/driven.ts`, `CLAUDE.md`: unchanged.
- B's alone: `for-and-against.ts`, `another-account.ts`, `together.ts` (new), `sums.ts` (`Sum` also has `from` and `to`), their two old test files, `test/parts.test.ts`.

## Lines for `CLAUDE.md` (the reader adds them)
- Under "Where what stands": `src/together.ts` puts papers that share a rare number or name into one part, for `another-account.ts` alone. `src/parts.ts` also cuts a paper in pieces.
- Under "What to know": a piece is a `Read` with some of the paper's sentences; what is told of its paper (sums, numbers, names) is made over the whole paper first. Two pieces of one paper never stand in one part. An AI isn't told that it sees a piece.

## To be weighed
- Rulings 2, 4 and 5 of pr-b.md go beyond the paper's letter.
- `isHeading` calls every named section ("Section 4. Fees are due ...") a heading, and every short line without a stop. So of two headings in a row ("ARTICLE III", "Section 1") a piece may end between them. The paper has it so, and I left it.
- `laidOut` isn't used by B's two jobs any more: they go by `fitsOne` with the same limits in the same order. Both old pins are untouched, but the old files haven't run since.

## To run (by the last reader, once, after all mends)
`pnpm check packages/found/ai-jobs packages/edge/words`, as A lists. Of B's changes these old files haven't run: another-account, for-and-against, and by what they rest on every-fault, laid, rule-beside-record, table-figures, table-recipe, two-editions, and once more rule-in-parts and told (the package changed under them). `parts` passed by `pnpm once`; it runs again only if the package changes.

Runs of mine: one, `parts.test.ts`. None needless.
