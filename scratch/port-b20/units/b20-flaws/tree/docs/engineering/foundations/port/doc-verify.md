# Word before 2007 (`.doc`): blind verification

Read against the canon, `contract.ts` and the format as published. The package's tests were not run. Probes were small files made with `test/support/doc.ts`; some were opened in LibreOffice too. No file by Microsoft Word was at hand, so points that rest on knowledge of the format say so.

## V1 (defect)

- **Where:** `packages/found/formats/src/doc/text.ts:479 (HOPS, :433)`
- **What:** A 15 KB file hangs the reader. A long list of property changes may itself hold thousands of changes that each lead to a long list; only the depth (4) is bounded, not the number, so the work is n^4. Nothing yields between them.
- **Evidence:** Probe: one paragraph whose list points at a list in Data made of n sprmPHugePapx pointing to itself. n=20: 152 ms; n=30: 648 ms; a run on to n=40 and 80 did not end in 90 s. A list holds up to 10,922.
- **Breaks:** 8ghvb1/ksyp4z (a damaged file gets an answer); contract header: bytes are untrusted and every count read from them is bounded; openDocument

## V2 (defect)

- **Where:** `packages/found/formats/src/doc/index.ts:288 (inPictures), :470 (inText)`
- **What:** Words drawn by pictures in the text are held with no limit. Many picture marks can point, each at its own 8-byte head, at one drawing; its words are read and kept once for each. Neither the count nor limit.office.decoded_chars applies, and `breathe` is not awaited.
- **Evidence:** Probe: a 266 KB file, 2,000 marks over one drawing of 100,000 characters, gave 2,001 units and 200,000,001 characters (limit 67,108,864), with no refusal. With 500,000 characters and a 128 MB heap the process died out of memory.
- **Breaks:** contract openDocument (limit.office.decoded_chars; held to the office limits); rvqh7x

## V3 (defect)

- **Where:** `packages/found/formats/src/doc/story.ts:248 (put)`
- **What:** Reading time is the number of open fields times the number of text runs: `findLast` walks every field that has begun its result and not ended. Up to 500,000 fields may be open.
- **Evidence:** Probe: 200,000 tabs after n unended begin/result pairs, file about 0.8 MB: n=100, 376 ms; n=1,000, 2.7 s; n=4,000, 12.5 s; a run of n=1,000, 10,000 and 100,000 together did not end in 100 s.
- **Breaks:** contract header (counts are bounded); 63h1kb (a file within its limit is read)

## V4 (defect)

- **Where:** `packages/found/formats/src/doc/story.ts:248-262, 363-371 (put, restore)`
- **What:** After a field that nothing ends, tracked-deleted words are given back as the body's own text, and no deletion is reported; hidden words are given back with `hidden` false. put() keeps the words without their run's state.
- **Evidence:** Probe: unended field, then a deleted run, a hidden paragraph and a deleted paragraph. Units: `¶1 Before code DELETEDHIDDENWORDS`, `¶2 hidden para` (hidden false), `¶3 deleted para`; structure().envelope is [].
- **Breaks:** pzyr5w; vkfdk1; contract Unit.hidden; openDocument (tracked deletions are units of their own)

## V5 (defect)

- **Where:** `packages/found/formats/src/doc/story.ts:304-308 (endParagraph)`
- **What:** Words in a paragraph whose properties say it ends a table's row are dropped, and nothing is stated. A damaged page of properties, or a piece's own change, is enough to lose a paragraph of text.
- **Evidence:** Probe: paragraph `LOST WORDS` with sprmPFInTable and sprmPFTtp between `a` and `b`: units are `a`, `b`; unread is []; paragraphs 2.
- **Breaks:** x48v7a; 8ghvb1; contract Unread (never left out silently)

## V6 (defect)

- **Where:** `packages/found/formats/src/doc/fib.ts:149-165; src/doc/text.ts:202,503`
- **What:** Word 95's East Asian files keep two bytes a character and say so by the head's fExtChar flag (0x1000). The flag is not read, so every such file is read as one byte a character: mojibake and half the text, nothing stated.
- **Evidence:** Probe: version 104, flag 0x1000, two-byte text of three characters: the unit is `Kj` and a control character, one byte per place. LibreOffice does not read that file as one byte a character. Whether the units are Unicode or the code page's own double bytes must be settled from the published form before fixing; at the least it must be stated or refused.
- **Breaks:** xycnc7; qna2sa; x48v7a

## V7 (defect)

- **Where:** `packages/found/formats/src/doc/fib.ts:163; src/doc/text.ts:202`
- **What:** The code page of a Word 6/95 file is guessed from the language stamp alone. The head's own character-set field (chse at 0x14, 256 for Macintosh) and the character set of each run's font (sprmCFtc with the font table, sprmCChse) are ignored. A Macintosh file, or Cyrillic or Greek set in its own font in an English document, is misread with nothing stated.
- **Evidence:** Probes: chse 256, bytes of `café` in Mac Roman, gives `cafŽ`; windows-1251 bytes in a run with its own font in an English file gives `Ìîñò` for `Мост`; unread is [] both times. (LibreOffice also gave `cafŽ` for the first, a file made with no font table, so the Macintosh case needs a check against the published form.)
- **Breaks:** qna2sa; xycnc7; 8ghvb1

## V8 (defect)

- **Where:** `packages/found/formats/src/open.ts:209; src/doc/fib.ts:163`
- **What:** The code page chosen for a Word 6/95 text is an assumption and is recorded nowhere: head.encoding is null and the totals carry none. The contract gives null for a container `whose parts each state their own`, which these do not.
- **Evidence:** src/open.ts:209 sets `encoding: null` for every compound file; the reader has no way to pass one.
- **Breaks:** qna2sa (recorded on the reading as assumed)

## V9 (defect)

- **Where:** `packages/found/formats/src/ole/text.ts:31 (codePageDecoder); src/ole/properties.ts`
- **What:** Text in a code page the platform does not know is read as windows-1252 and given as fact. A title or an author in code page 437, 850, 10006 or 10029 comes out wrong, and properties-unread is not stated.
- **Evidence:** Probe: SummaryInformation with creator bytes 4A 8E in code pages 437, 10029 and 10006: each gives `JŽ`, the windows-1252 reading; unread [].
- **Breaks:** 8ghvb1; qna2sa; e7qaa1 (never repaired by guess); contract DocumentProperties (as the file writes it)

## V10 (defect)

- **Where:** `packages/found/formats/src/doc/index.ts:557 (macros)`
- **What:** A macro stream is read whole whatever its size, where every other small part is held to limit.office.structural_part_bytes (8 MB). A file of up to 100 MB can have it all asked for and held at once.
- **Evidence:** Probe through a range source: a 60 MB Macros/VBA/dir gave one read of 60,000,000 bytes.
- **Breaks:** pkj8qz (the reading is bounded like every other parser's); contract header

## V11 (defect)

- **Where:** `packages/found/formats/src/doc/index.ts:222; src/doc/text.ts:446 (SPRM.list)`
- **What:** List number 0xF801, which the format defines as `in no list`, is taken as a list that is not defined: every such paragraph is counted in list-numbers-unread. Values 0xF802 to 0xFFFF, which name a list by its negative, are not resolved, so a number that could be told is stated as unread.
- **Evidence:** Probe: sprmPIlfo 0xF801, 0xF802 and 0xFFFF each give list-numbers-unread 1 and an empty lead; 1 gives `1.`. LibreOffice shows 0xF801 as in no list (and 0xFFFF too). The meaning of the negatives is from MS-DOC's sprmPIlfo as I know it; check it there.
- **Breaks:** contract Unit.lead and list-numbers-unread; 8ghvb1

## V12 (defect)

- **Where:** `packages/found/formats/src/doc/index.ts:489 (inText), 424`
- **What:** A picture in the text of a kind other than 8, 0x64 or 0x66 (Word 6's bitmaps and pictures linked by name) is taken as no picture, and `images` is given as complete without it. A citation of that image is then refused as absent.
- **Evidence:** Probe: a PICF of kind 99 with bytes: structure() gives images [], imagesWhy null, unread [].
- **Breaks:** contract DocumentStructure (every image the container holds, or null with why); vf3zdg

## V13 (defect)

- **Where:** `packages/found/formats/src/doc/index.ts:537 (active)`
- **What:** Word 6 macros are stated in `unread` alone; `active` is given as an empty list, which says nothing in the file can act. The contract has what is needed: a `macros` item whose `unread` holds a code (macro-not-read, whose wording speaks of OpenDocument only), or an `unread` item.
- **Evidence:** active() asks only the `Macros` storage; the test at test/doc.test.ts:981 checks the unread code and not `active`.
- **Breaks:** pkj8qz; contract ActivePart (`unread` is a part not looked into) and Macros

## V14 (gap)

- **Where:** `packages/found/formats/src/doc/fib.ts:14 (macros story); src/doc/index.ts:192 (sections)`
- **What:** The `macros` story (ccpMcr) is measured and then neither read nor stated. Its text is lost silently.
- **Evidence:** Probe: a file with `MACRO STORY` in that story: units only `a`, unread [].
- **Breaks:** x48v7a; contract Unread

## V15 (gap)

- **Where:** `packages/found/formats/src/doc/sides.ts:113,135,140`
- **What:** The first six header texts (note separators and the `continued` notices) are skipped without a look. Where an author has written words there, they are lost and not stated. (The DOCX reader drops them too.)
- **Evidence:** Probe: notices `CONTINUED ON NEXT PAGE` and `ENDNOTE NOTICE` are in no unit and in no unread.
- **Breaks:** x48v7a; bqenb8; contract Unread

## V16 (gap)

- **Where:** `packages/found/formats/src/doc/sides.ts:243; src/doc/index.ts:158`
- **What:** A header, footer or note whose only content is a floating picture is not stated as picture-unread: pictureAt knows only the drawings of the body, though those of the headers are read beside them (inHeaders). The same in the body is stated.
- **Evidence:** Probe: the same drawing in the body gives picture-unread at ¶1; in a header, unread [] in units() and in structure().
- **Breaks:** contract picture-unread; 8ghvb1

## V17 (gap)

- **Where:** `packages/found/formats/src/doc/styles.ts:96-103; src/doc/text.ts:452 (SPRM.numbered)`
- **What:** A Word 6/95 paragraph numbered by its style (as numbered headings are) is not counted in list-numbers-unread; only one numbered by itself is. Its missing number is unstated.
- **Evidence:** Probe: a style with sprm 13 = 1 and a paragraph with sprm 13 = 10: list-numbers-unread counts 1, not 2.
- **Breaks:** contract list-numbers-unread; 8ghvb1

## V18 (gap)

- **Where:** `packages/found/formats/src/doc/sprm.ts:34 (longParagraph 0x6646)`
- **What:** Code 0x6645, by which the first published Word 97 form names a paragraph's long list of changes (other open readers, such as POI, take both), is not read and not stated. The row's end is then taken for a paragraph: every later paragraph's number moves, and the table is wrong.
- **Evidence:** Probe: the same row end through 0x6646 gives `after` as ¶2; through 0x6645, ¶3, with unread []. That files use it is from my knowledge of the format, not from a file seen.
- **Breaks:** t6wzfm; vf3zdg; xycnc7

## V19 (gap)

- **Where:** `packages/found/formats/src/doc/story.ts:200-205 (mark, run.data)`
- **What:** What a form's drop-down shows (its chosen entry) is kept only in the Data stream. It is passed over, unstated, though a reader of the page sees a word there. (The DOCX reader has nothing for these either.)
- **Evidence:** Probe: `Choice: ` and a FORMDROPDOWN field gives `Choice: ` and unread [].
- **Breaks:** x48v7a; contract Unread

## V20 (gap)

- **Where:** `packages/found/formats/test/doc.test.ts:1101, 423, 266, 1327`
- **What:** Behaviour above is untested because the tests stop short: code pages only by language; lists never by 0xF801 and after; an unended field never with deleted or hidden words after it; damage only by random bytes, never by structures that point at themselves or at one another (long lists, shared drawings, open fields).
- **Evidence:** Each is a probe in V1-V4, V7 and V11 that no test covers.
- **Breaks:** 2nzkzj (a contract promise is proved)

## V21 (standard)

- **Where:** `packages/found/formats/test/doc.test.ts:171, 201, 233, 266, 352, 385, 571, 594, 644, 675, 816, 981, 1101, 1189, 1198, 1214, 1250, 1298, 1327; test/ole.test.ts:60, 100, 128, 141, 150, 166`
- **What:** Tests that prove a canon requirement carry no citation above them: for one, 1101 (code pages, qna2sa), 352 (hidden words, vkfdk1), 1189 (limits, rvqh7x), 1198 (unestablished count, 2j973e), 1250 (properties, k0f1cb), 1327 (codes, never an exception, 19f91f). Those that prove only a contract promise need none.
- **Evidence:** Listed by looking for a citation on the line above each test().
- **Breaks:** c5whws; jjnbmj

## Looked at, and found sound

- Encrypted files are refused as encrypted, before any table is read.
- Chains of sectors that loop, cross or leave the file are bounded and refused, by reading the code.
- A deletion inside a complete field is kept out of the body.
- No module-level state is changed between requests, and no clock or randomness is read.
- No old ids, old comments or TODOs; `canon stale` lists none.
- **Not probed:** long, fragmented compound files. Each read walks a stream's runs from the first (`src/ole/index.ts`, `readRuns`), so many small reads of a badly fragmented stream may be slow.
