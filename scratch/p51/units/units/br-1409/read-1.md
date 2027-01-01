# First reading of item 1409, part 1 (bfe4b257dd, 4d76cb6e16). Mended in 9fcb206731, which only its writer, this reader, has read

No test ran. Type checks clean: found/jurisdictions, slice/review-copies, slice/case-judging, slice/docket-signing, tool/case-checker. Biome clean. Pushed. Item 1409 has no file under docs/harvest/rulings on main; I went by 1402, 1411 and the map's step 0.

## Mended (9fcb206731)
| Weight | What | Where |
|---|---|---|
| 1 | Missed, and so published: an encoded web address whose name ends in another letter ("ren%C3%A9%40mail.example") or whose domain holds one ("jane%40b%C3%BCcher.example"); an address broken over a line at its sign or beside the first point of its domain; one with a soft hyphen or a sign that shows nothing in it | `src/details.ts` |
| 2 | Held back and none: an account's name at a site ("@jane@social.example"); a file ("tool@18.min.js", "scan@300dpi.pdf") | the same |
| 2 | A known office's address right before a file's ending in running text, or before a hyphen, was held back | the same |
| 2 | The specification's line on `origin` still said street address or telephone number alone | tool/case-checker |
| 3 | Comments that still named two kinds of detail; that the jurisdiction too says whose an address is | three contracts |

## Contracts: meaning or comment
- `found/jurisdictions`: `detailFinder` is new on this branch; what it finds changed, and its comment says so. Nothing old changed.
- `slice/docket-signing`: meaning, by 4d76cb6e16 (`ContactTold.is` gains `email`); mine is a comment (`DocketSigningStart`).
- `slice/review-copies`, `slice/case-judging`: comments by mine; what they describe changed with 4d76cb6e16.
- `slice/case-drafts`, `slice/renditions`: comments, by 4d76cb6e16 alone.

## Looked at, and sound
- **Whose domains are known:** the active profile's alone. Every host in the Oakland profile was looked at: none is a provider of private mailboxes. An address that a profile gives counts by itself, its domain doesn't. Subdomains count; "notport-ellery.example" and "port-ellery.example.net" don't. *Left to whoever writes a profile:* a web page at a provider that also gives mailboxes under that very host would make those its own.
- **Hidden papers:** the answer goes by the text and the profile, the same for everybody. What a member can't see is told as it was for telephone numbers.
- **Refusals:** each says what was found and gives both ways on: write it anew, or list it under offices, where "no address at all" may be listed too.
- **Time:** each sign reads 64 characters back and one domain forward; no pattern goes over the whole text twice. Read, not measured.
- **The acts of `address-told`:** `fileToDocket` read through: `says` is judged by length, by showing something and by control characters alone; a disclosure is asked no day, sender or copy; the document came by a fetch, so it isn't `document_missing`. The second case's new document: `inbox?from=…` is no private link (`KEYED`), no archive copy gives `null`. `covering`: only a sentence differs. The two new files call no op. All expected values agree with the code after my change.

## A case prepared before
Every read asks its words and its members' accounts again (`moved.ts`). One that holds somebody's address becomes void, and its owners are told that this check fails. One without stays held. Its file names and web addresses aren't compared again: a case prepared before with an address in one keeps it until it is prepared anew. A docket entry being placed while this lands, in which a web address was cut, is refused as `entry_differs` and signed again, since the sentence changed. No team has either.

## My own list against design.md
The same, but for these:
1. **Words of the team in a review copy's evidence** (a finding's claim and question, what would show it wrong, grounds): shown outside uncovered, telephone numbers and streets too. Older than this item. Raised as a flaw notice on `slice/review-copies` `CopyEvidence` (text in flaw-claims.md).
2. **A member's credit** and the named author or source of a document may be an email address: nobody looks there, as for telephone numbers. Chosen or consented to, so not raised.
3. A rule's words read in a document that nobody looked through are now left untold where an email address stands in them (`settling.ts`, by `cutByForm`), as for a number. The account doesn't name it.
4. An address that was itself public, and holds an email address, holds a case back where it stands in the case's own words (a search, a related work). Listing it under offices lets it through.
5. Documents' own text, register rows, tables, a picture's and a document's own data: later landings, as the design says.

## Tradeoff that stays
"jane at mail.example" and "jane [at] mail.example" aren't found: the bare form would hold back "published at city.example". The contract says so.
