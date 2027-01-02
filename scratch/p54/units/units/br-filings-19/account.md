# Account of notices unit 19

- Checked in the code: both notices hold. `isLetter` read `SENDING` alone; `piecesOf` took every piece laid.
- New file `src/own-letters.ts`: `isOwnLetter` (what the record names, same bytes, redacted, came out of a letter), `lettersAnswered` (what was sent before a reply, in its action), `isCopyOfLetter` (same words whole, at least half of the file). `sentLetters` answers the first; the old answer is `lettersAsSent`, given to intake/withholding in app/plane.
- `src/accusing.ts`: `notGiven` judges what of the accusing words nothing gives; a reply gives them only where no letter it answers has them. Also behind `wordsAccusing`, for texts given with their documents.
- `src/statement.ts`: `piecesOf` takes what stands; `piecesPlaced` reads a placed statement's pieces as they are now while its words are the same, since a version keeps those of its placing.
- The like: `accusing.ts` took passages that gave way as quotable: mended. `counsel-packets` the same in `passagesOf`, harmless (they are the document's own words).
- `contract.ts`: 97,351 bytes; some of its head shortened, less than was added.
- Tests: one case in accusing, one in stating. The first `pnpm check` failed in three cases, each on "Durable Object storage operation exceeded timeout", with the machine's load at 11 to 13 of 4; no assertion failed. A second was stopped by me when the addition for `wordsAccusing` came.
- The last `pnpm check packages/slice/filings packages/app/plane`, on main merged in, passed: 197 tasks, 0 failed.
