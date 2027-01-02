# Account of item 1409, part 1. Branch claude/br-1409, on 98c39d4d69: bfe4b257dd, 4d76cb6e16

**Packages opened, and their contracts (P1 changes each contract once, so take these with it):**

| Package | Contract | Due by it |
|---|---|---|
| `found/jurisdictions` | new items `detailFinder`, `DetailPlace`; nothing old changed | who uses the new items |
| `slice/docket-signing` | `ContactTold.is` gains `email`; comments (2,200 bytes left) | yes |
| `slice/review-copies` | comments of `WordsCovered` and `contactsOutside` | yes, by their comment |
| `slice/renditions` | comment of `addressKept`; its words changed in `src` | yes, by its comment |
| `slice/case-drafts` | comment of `DraftWords` (`offices`) | yes, by its comment |
| `slice/case-judging` | comment of `home_detail_told` | yes, by its comment |
| `slice/case-checks` | none; `src`, `CLAUDE.md`, tests | no |
| `tool/case-checker` | none; the specification's words in `src` | no |
| `edge/words` | none; words, and `test/unmet-types.ts` | no |

All are among P1's packages, and `edge/words`. `slice/filings`, `slice/counsel-packets` and `ui/action` aren't opened.

**Not run:** no test. Type checks of nine packages are clean (the eight above whose code or words changed, less `case-drafts` and `case-judging`, where only a comment changed; with `ui/case` and `app/plane`). One sentence of `screens.ts` was reworded after its check. Biome is clean.

**New cases:** `found/jurisdictions/test/details.test.ts`, `slice/case-checks/test/email-told.test.ts`: pure functions, no op is called.
**Older cases turned:** `slice/case-checks` `address-kept`, `author-address` (the sentence that says why); `slice/docket-signing` `address-told` (the sentence; an email address in the entry's words; a document from a web address with one); `slice/review-copies` `covering` (one number is an email address now).
**Acts held against their ops:** `address-told` makes the acts that it made, with other words in `says` and one more document read in, which two others there are read in alike. `slice/docket` calls no finder, so the address in `says` refuses nothing there. I searched for the finder and not through all of that op's refusals. `covering`: the same `write` with another sentence.
**Searched:** every use of `contactFinder`, `contactCutter`, `contactsInName`, `contactsOutside`, `addressKept`, `cutByForm`; the sentence in all packages; and "@" in the tests of `slice/case-*`, docket, review copies and the screens above. Email addresses stand there only in documents' own bytes, which aren't looked through, in names' tests, and in an inbox contact.

**Wider than the map's words, each a like way out with the same finder:** drafts shown outside, a docket entry's web addresses and words, and `cutByForm`.

**Part 2 (1405):** designed in `design.md` under its own heading, no code written, so there is no branch claude/br-1405.
