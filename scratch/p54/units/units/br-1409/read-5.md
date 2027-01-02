# Fifth reading of item 1409's e-mail half, and the notice ng976mh7s on `contactFinder`. Mended in 5993e86a93, which nobody but its writer has read

## Runs
- `found/jurisdictions` test/details.test.ts by `once`, one time, on 5993e86a93: 7 of 7 passed (once-details-5.log). Needed: src/details.ts and that file changed. Main (not merged in) has changed documents alone since the branch left it.
- Type checks clean: found/jurisdictions, slice/renditions. Biome and package-keys clean. Nothing else ran.
- NOT run: slice/renditions test/unseen-signs.test.ts (new); slice/case-checks own-words and email-told; slice/review-copies claim-covered.

## 78e9d095e6, read fresh: right, nothing to mend
The dash's three places (name, first part, `asGiven`), `BREAK` (one way to read a row of line ends), ".zip", `namesCut` (moved unchanged; the two sides of its case follow from `itsWords`, `put` and the merging at the end of `nameFinder`).

## The notice: NOT done as it was worded, and why
It wanted `contactFinder` itself to find more. Every user of it on the way IN drops or refuses what it finds:

| User | With a find |
|---|---|
| found/register-files `rowCutter` (slice/registers) | cut from the cell, FOR GOOD: the file isn't held |
| substrate/datasets, substrate/analysis (cells, sheets, formulas), analysis-proposals | cut before the fingerprint, or refused |
| intake/interpretation | left out of each thing named; what is proposed is refused |
| found/recognisers staff-directory, found/readers-civic roster | left out of the entry's line |
| substrate/people, organisations, entities, money, datasets `said`; slice/answer-check (and slice/assistant) | the statement is refused or withheld |
| slice/register-list | the column is refused as one of contacts |
| found/jurisdictions `telephoneHeadings` | asks of headings only |

So more finds there would destroy more (registers) and keep out what items 1402 and 1411 say is kept. `contactFinder` is unchanged, and `LEAVES` too. The weakness that stays a fault is on the way OUT:

| User | With a find | Now |
|---|---|---|
| slice/renditions (and by it case-evidence, docket-documents, docket) | shown to a member, covered in the copy | goes by the new `outgoingContactFinder`: a document with such an address went out uncovered and unsaid |
| slice/case-drafts `nameOf` | a person's name with one is refused | left: the case's own words are looked through by `detailFinder` before signing |
| slice/filings outside.ts | a document's name isn't told in a letter | left: item 1405, in P2 |
| case-checks, review-copies, docket-signing | by `detailFinder` | nothing to do |

## Done in 5993e86a93 (some 120 lines with tests)
1. `outgoingContactFinder(view)` in src/details.ts, a new contract item: `contactFinder`'s look over the same plain form and the same map as `detailFinder`. It doesn't join a number over a line's end with blanks, since a document's columns would read as numbers.
2. slice/renditions: `finderOf` uses it. `WAY` of src/unseen.ts is "unseen-2", so what was kept of a copy is read again. A member may be shown a detail in a document that they had already looked at.
3. Weight 3, mended: U+200B as the only thing between an address and the capital after it, or between a telephone number and an address; "412%C2%BD Elm Street" whole; "100%412 Elm Street" (the text is read as written too).

## Left
- **Weight 2, known already as landing 2 of contact-details.md:** nothing looks through a register row's cells when they go into a case. One written with such signs was kept before and is now, so it goes out with the row, where a plain one was cut.
- Weight 3: U+200B between an address and a word in small letters; "mail.example.Then"; two addresses joined by a point or a hyphen; those of read-3.md.

## Due when it lands
Main in first. By `once`: renditions unseen-signs, case-checks own-words and email-told, review-copies claim-covered. Then the packages' one check, slice/renditions now among them; its contract item `PrintedDetail` changed in a comment, so slice/case-evidence and slice/docket-documents may be due.
