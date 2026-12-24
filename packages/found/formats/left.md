# found/formats and found/redaction: the older files, as built

**Done.** Word for Windows 1 and 2, for the Macintosh 1 and 3 to 5, and for DOS (`src/doc/older/`); Excel 2, 3 and 4 with Excel 4's workbooks (`src/xls/older.ts`); a bare file's opening (`src/ole/bare.ts`); 16 code pages of DOS (`src/ole/dos.ts`); 15 gaps of Excel 5 and 95 (links to own sheets refused a sound workbook; DDE links lost; letters by a cell's font; notes' lengths; words of boxes and controls; `encoding`); `readWorkbook`'s `numberAsText` for xlsx, xls and ods; a Word 6 table of notes that ends early no longer loses the rest unsaid. found/redaction reads the structure in pieces and finds an envelope's item by its place, never by its order.

**Contract, and who must act** (`docs/engineering/slices/port/owed/p10-older-files.md`): `UnreadCode` gains `hidden-words-untold`, stated with the units alone (judged against the whole contract and the canon by a worker of its own before it was coded); `ConstantCell` gains `numberAsText`; comments of `Unit`, `Unread`, `DocumentHead`, `TextEncodingRead`, `DocumentStructure`, `openDocument`, `PackageCode`. Brought into step here: edge/words, found/reading, intake/acquisition (`NO_TEXT_LOST`). To act: intake/acquisition, substrate/analysis. No notices were open.

**Independence.** The first redaction writer and the first Excel 2 to 4 writer had looked at `main`'s checkout (the redaction change itself; this package's CLAUDE.md), so both commits (0e1adb5, f3cd2c5) were reverted and fresh workers wrote both anew. The second Excel writer worked from the first's notes of the format's facts, with no code or design of its. The finder of Excel 5's gaps saw file names and contract lines of `main`, no code. The lead read ruling 368, which states choices of the earlier readers; the days of a DOS file were changed to agree with it.

**Decisions, with their tradeoffs**
- An old file is turned to the next form and read by the reader there is: one reader to keep; what that form has no place for is stated or dropped.
- A Word family gives tables and pages of properties when asked (`Older`), not a made file: no limit of page numbers, against a seam in `streams.ts` and `text.ts`.
- Signatures ask for more than the first bytes. A file whose version number is damaged may go undetected, and no later file or CSV is taken for one.
- An Excel 4 workbook is walked record by record and stated places are never followed: one more pass, and no list can loop. An Excel 4 sheet with no styles takes the workbook's; LibreOffice shows another format there.
- Excel 2's height or width 0 is hidden. Excel 5's font rule is for cells alone; character sets 0, 1, 2 and 255 keep the workbook's page.
- Word for DOS: a head that says the text runs past its paragraph pages is refused. Version byte 3 ("not written by Word") is refused as `legacy-word`. Neither of its two dates is told.
- Macintosh: a damaged piece table refuses the file. A code of a change not known ends its list and is stated.
- Word 1 for Windows is locked by a flag its own description calls unused; its fast save is read only where all of it fits.
- `FORM` of the cursors is 4: Excel 5 is cut into more units, so stored cursors are refused and asked for anew.

**What no description tells**
- No file written by the programs themselves was at hand. The samples are our own; LibreOffice reads the same words from most. An error in a fact could stand in writer and reader alike.
- Inferred for the Macintosh and said so in the code: the password and template bits (4, 5), headings as styles 254 to 246, how a run's hidden flag meets its style's, header bits. For Word 3 no password is known, nor for DOS: a locked file would be read as garbled text.
- A reference to another sheet or file inside a formula of Excel 2 to 4: `formula-unreadable`, its cached value given. Macro commands' names too.
- Tracked changes of the Macintosh, authors and dates of changes in Word 2, an East Asian Word before 6: not described, so not told.
- A fast save's change of permuted styles is passed over in every Word, as in Word 6's reader before: a paragraph may keep its old style, unsaid.

**Gaps in the contract, for the coordinator**
1. Word for DOS keeps its styles in another file, so words that a style hides are given as shown, and nothing says so. `hidden-words-untold` names the first Macintosh Word alone; the same statement seems due here.
2. In Word 1 for Windows and Word for DOS a deletion can't be told from words merely struck. They are given as text, unstated.
3. A hidden box inside a chart is given among the chart's words as shown, in Excel 97 too: one unit has one `hidden`.
4. Code pages of the Macintosh the platform lacks (Greek, Central European and others): ASCII alone is read, the rest U+FFFD.
5. `=!$A$1` loses its `!`, and a workbook whose first record says version 0000 is refused, as before.
6. found/redaction: `unread` pictures of a very large document may come in the order of the stretches read; no order is promised.

**Possible question for Bob:** none; 1 and 2 are for the coordinator first.
