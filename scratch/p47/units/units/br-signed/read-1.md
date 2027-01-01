# br-signed, reading 1
Read: 89d36d2726, 264fd180e3, a19fb33460, line by line against 7016dce087. Head now 5b730d0d6b. 1 January 2027.

## Mended (5b730d0d6b, read by nobody but me)
| Weight | What | Where |
|---|---|---|
| 3 | A file that couldn't be found as it was weighed had the kind "not told", so the entry could be signed as if its bytes didn't tell. Now that is "not read" too. | slice/docket-documents going.ts, kind.ts |
| 3 | `kind_not_read` could be said beside "weigh again" or "unlawful", which the contract doesn't promise. Now it is said alone, last. | going.ts, `mayGo` |
| 3 | "Nothing in this file says what kind of file it is." is untrue of an older entry without the field, of an Office file of before 2007 and of a damaged ZIP. Now: "This entry doesn't say what kind of file it carries." | edge/words entry-screens.ts |
| 4 | The bar had no case. New: test/kind-unread.test.ts (the storage refuses, then gives again). | slice/docket-documents |
| 4 | The checker's specification left open whether words read by a machine alone give the day of an act undone. They don't, and it says so. | tool/case-checker |
| 4 | "a row by its sheet's number" read as the sheet's number. | slice/case-facts contract (99,999 bytes: no room is left) |

Run, once each, passed the first time: kind-unread.test.ts, kind.test.ts (its code changed). Types of the four packages with changed code, biome, parse.mjs: clean. ui/published docket-kind.test.ts changed in its title only and wasn't run.

## 1. The day
- I asked both readers of 57 ways a day is written (runs/read1-days.txt). A month alone, a blank ("this ___ day of December, 2026"), 31 November, "1430 hours" after a day, and a year left open give no day in the rule's reader.
- **One wrong day, older than this branch:** "Resolution 14 of December 2026" is read as 14 December by both readers. Notice n7a00qeka on found/recognisers `matchersOf`.
- Unread, and so undetermined, never wrong: "fourteenth day", "A.D. 2026", "in the year 2026", "the day of the month of December", "__14__ day", "14 th". An act undone by such a paper can't be stated with its day.
- The same verdict in program and checker: `caseEvidence` serves both, and the day added is held by `checkStated` (`daysUnshown`, and the loop over acts undone) in the same case. A false `on` lets the sentence pass and has the case refused.
- **The writer is right about the notice's cause.** `shownBy` of such an outcome names the document, and `readOf` gives both lines as its words, so "14 December 2026" was held wherever the line has it so. In the walk's sentence "Harbour Office" stands nowhere in the case: the page has no title, and the member's reason for vouching isn't stated there. The walk never tried the day alone.
- **The refusal doesn't tell the member that plainly.** "A quotation, date, figure or name in a sentence is in nothing it cites." says neither that it is of the outcome nor which word. The first is on n8kzxc041 (ui/case, open). The second stands on no notice for this check (n58qrh78v is of a rule's words): to be added where n8kzxc041 is mended. Weight 3.

## 2. The kind
- Never by name or claim: `detectFormat` is given no type. Empty and unknown bytes: nothing said, and they go. A PDF called .docx is a PDF.
- Can an entry be blocked for good? Not by what its bytes are: every range is cut to the file's size, and a damaged ZIP or Office file is "not told". Only while the storage doesn't give the file, and then it couldn't be published either. A file lost for good keeps saying "try again in a while"; a receipt isn't held back by it.
- The name: case, entry's number, ending; still only downloaded, as unnamed bytes. Neither the sender's name for the file nor their type is in it.
- "The team filed this as contesting this edition." only from `contests` of the filing, which the member must answer (screen.docket.contests-needed). Signed, and drawn from the signed text.

## 3. A figure that a member entered
True where said: `inText` is `false` only where the words were read whole, by no machine. In the signed text and the data file alike; the page sends its reader to the signed text for the figures.
- **Left, weight 4:** a fact whose source is another money fact has no `inText` (substrate/money), so nothing is said of it even where that other's amount was entered. Of the figures past the first hundred nothing is said either. Silence claims nothing by the contract.

## 4. Older texts
Every new field may be left out; an item with nothing beneath is written as before, so an older text is read, written and verified byte for byte alike. An older checker refuses a text that has the new fields, which is right only while nobody has signed: the numbers may stay until then, and not after. An older entry without `filedAs` whose filing contests now fits it as "stated otherwise": only in copies put back, and none is signed.

## 5. Who learns what
| Place | The public | Another owner | A member without sight | The sender |
|---|---|---|---|---|
| `captured.kind` | what the file beside it says; after its deletion it stays in the signed text, and the page is silent | the same, as they sign | nothing before it is public | their own file's kind |
| The name of the download | nothing of the sender | the same | the same | the same |
| `filedAs` | that the team filed it so, by no name | the same | the same | the same |
| `kind_not_read` | nothing | that the file can't be read now | nothing: the document isn't theirs to name | nothing |
| `amountEntered`, `periodEntered` | that a member entered it, not who, nor the words | the same | the draft as the project's own sight has it | - |
| The day of an act undone | nothing new: `on` was signed already | the same | the same | - |
Nothing tells of an unnamed sender more than their file, which goes whole.

## 6. Comments and older cases
Old held against new, comment by comment: no promise lost. Whole entries and answers in slice/docket, slice/docket-signing, slice/public-docket, slice/public-read, slice/import-arrivals, ui/published and tools/world-*: none but the one the writer mended needs the new fields. No digest of the words, a case or the specification is fixed in the tests of slice/seal-format, slice/case-words, slice/case-document, tool/case-checker, app/plane or e2e.

**Another reading:** not of the whole. Whoever lands it reads 5b730d0d6b (some 15 lines of code).
