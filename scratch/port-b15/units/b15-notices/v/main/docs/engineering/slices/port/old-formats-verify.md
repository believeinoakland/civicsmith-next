# Word before 6 and Excel before 5: what the verifier found

22 December 2026, branch `claude/s-old-formats` at `e1b158d6`. 17 findings: 9 defects, 7 gaps, 1 of the standards. Probes were small files made with the package's own writers and read through the contract; the package's tests were not run. No file saved by a real Word or Excel of these versions was at hand.

Read beside the code: LibreOffice `ww8scan.cxx` (master), antiword 0.37, libwps 0.4.14, libmwaw 0.3.22. The description of Excel's format was not opened again.

## V1 (defect)

`packages/found/formats/src/doc/former-word.ts:334-340 (windows), src/doc/charset.ts:29-33, 64-65`

The number at byte 6 of a Word for Windows 1 file is read as a language, but in files from before Word 2 it is a country number (nLocale). So the code page is chosen from a wrong number and accented letters are garbled: 1 (United States) gives windows-1256 Arabic, 34 Spain and 47 Norway windows-1251 Cyrillic, 39 Italy windows-1257, 31 Netherlands windows-1254.

**Evidence:** Word 1 sample 'caf\xe9' with 34 at byte 6 reads 'cafй', with no unread statement; the head says assumed windows-1251. Every fixture writes the language 0x409 (test/support/older-doc.ts:311), so no test shows it.

**Breaks:** LibreOffice ww8scan.cxx, WW8Fib::GetFIBCharset, one of the sources former.ts names: 'In pre-WinWord 2.0 files this value was the nLocale. If value is < 999, then it is the nLocale, otherwise it is the lid.' Canon qna2sa, e7qaa1

## V2 (defect)

`packages/found/formats/src/ole/text.ts:26-31, src/doc/charset.ts:35-54`

A run in a font of the OEM character set (255) is now decoded as code page 437 and nothing says it was assumed. The comment on that very map still says that the page 'depends on the country and is in no file; what is read of it is ASCII', which was true until 437 became decodable. This also changes Word 6 and 95 files, which before stated such characters as undecoded.

**Evidence:** Word 2 sample with a font of charset 255 and bytes 82 9B gives 'é¢', unread [] and head encoding windows-1252; under page 850 those bytes are 'éø'. No test covers charset 255.

**Breaks:** Canon qna2sa (a choice is recorded as assumed), e7qaa1, 8ghvb1; contract Unread; the comment at charset.ts:35-37

## V3 (defect)

`packages/found/formats/src/xls/formula.ts:84-85, 245-254`

The names Excel 3 and 4 made are spelled anew at each mention, and may nest two deep, with no memory of what was spelled and no bound on the work, only on the length of the text. Cost is outer x middle x inner tokens, in one synchronous run.

**Evidence:** a 41 KB Excel 4 sheet with one formula (400 mentions of a made name, itself 400 mentions of one of 8,000 tokens) holds readWorkbook 19.2 s with the event loop blocked throughout; full 64 KB formulas allow several hundred times more, per formula cell.

**Breaks:** Canon kr2j97 (safe for Workers), 56px7a; the task's 'time without bound'

## V4 (defect)

`packages/found/formats/src/doc/former-pages.ts:64-79, 88-111`

In a Word for DOS or first Macintosh file the entries of one page of paragraph properties are not held to follow one another within the page, so many may each cover the whole text, and each becomes a header of the whole text. Time and output grow with the number of entries times the text.

**Evidence:** a 425 KB file of 200 such pages gives 5,604 units, takes 7.1 s and about 180 to 400 MB of resident memory, and states nothing as damaged. (With 4 MB the sums pass 32 bits and it is refused.)

**Breaks:** Canon kr2j97, 8ghvb1; the task's 'an offset beyond', 'time without bound'

## V5 (defect)

`packages/found/formats/src/doc/former-pages.ts:242, 256`

Where a DOS or first Macintosh file is cut before its first page of properties, nothing is stated: the loop never runs, and the check after it asks pages.length > 0. Headers, headings, notes and hidden words are then given as plain body text.

**Evidence:** the DOS sample of 640 bytes cut to 368: 'Head' (a header), 'Title' (a heading), the words with a hidden one and the note are four body paragraphs, unread []. Cut to 496, the hidden words are told but not that headers and headings are lost. A cut Windows or Macintosh 3-5 file does state part-malformed.

**Breaks:** Canon x48v7a, 8ghvb1, vkfdk1 (hidden text is said to be hidden); contract Unread part-malformed

## V6 (defect)

`packages/found/formats/src/doc/former-pages.ts:316-318`

Where the table of notes of such a file is past its end or cannot be read, notesIn answers that there are none and states nothing, so the notes' text is read as body paragraphs.

**Evidence:** the DOS and Macintosh 1 samples cut to 512 bytes give the note ' Note' as 'body ¶3' in place of 'footnote footnote 1', with nothing stated of it.

**Breaks:** Canon x48v7a (each result marked with its kind), 8ghvb1

## V7 (defect)

`packages/found/formats/src/doc/former-pages.ts:246-248`

A page of properties is asked for the end of its last entry before its count is checked, so a count of more than 21 reads past the page and throws a RangeError. One altered byte makes the whole document unreadable as 'reader-failed', a defect of the reader, where any other damage of a page is stated and the text read.

**Evidence:** byte 511 of a 768-byte DOS sample set to 32: reader-failed; stack at pagesFrom, line 247.

**Breaks:** Contract DocumentCode reader-failed (a defect of the reader's own); canon ksyp4z, 19f91f

## V8 (defect)

`packages/found/formats/src/doc/former-word.ts:344-347`

The places of Word 2's pages are read from 0x13e to 0x146 without asking whether the head is that long. A Word 2 file cut anywhere from 84 to 325 bytes is refused as 'reader-failed' (RangeError in windows/pages) and not as damaged; Word 1 and the Macintosh's answer part-malformed or read on.

**Evidence:** 242 of 242 such cuts.

**Breaks:** Contract DocumentCode reader-failed; canon 19f91f

## V9 (defect)

`packages/found/formats/src/doc/former-pages.ts:47, 193-201 (lookIn), 214`

Pictures of the first Word for the Macintosh are lost without a word. The contract says 'a Macintosh's pictures are stated and not listed', but this reader sets foreignPictures false and never marks a picture.

**Evidence:** a Macintosh 1 text with the picture's mark (1), in a plain or a special run, gives unread [], and structure images [] with imagesWhy null, that is, no pictures, established. libmwaw's MsWrd1Parser::sendText treats 1 as '(picture)'.

**Breaks:** contract.ts openDocument, `doc`; canon x48v7a, 8ghvb1, zxxqde

## V10 (gap)

`packages/found/formats/src/doc/former-pages.ts:38-46`

Every character of DOS from 0x10 to 0x1f, and 0x01 to 0x08 outside a special run, is dropped and nothing is stated. In code pages 437 and 850 these bytes show signs, among them § (0x15) and ¶ (0x14), which legal and municipal texts use. The comment covers only 'marks the program puts', which stand in special runs. Whether Word for DOS stored § so is not told by libwps (which calls such a byte unexpected) or antiword, so at least the loss should be stated.

**Evidence:** 'See \x15 12 and \x14 3' reads 'See  12 and  3', unread [].

**Breaks:** Canon x48v7a, 8ghvb1; the task's 'text lost without a word'

## V11 (gap)

`packages/found/formats/src/xls/book.ts:177`

A sheet of Excel 2, 3 or 4 that states no code page is read as windows-1252 and nothing says so: the head's encoding is null for a workbook and no unread code is given. A Macintosh's or a DOS file is then garbled in silence.

**Evidence:** a label 82 E1 'caf' 8E with no CODEPAGE record reads '‚á cafŽ' ('Ç· café' as a Macintosh's), unread []. The default was already there for Excel 5, but files from before 5 are where it matters. The report's table says code pages are 'never guessed'.

**Breaks:** Canon qna2sa, e7qaa1, mnhdeq

## V12 (gap)

`packages/found/formats/src/doc/former-pages.ts:75-78`

Headers that follow one another are joined where both are headers, whatever pages they are for. A header of odd pages followed by one of even pages, the usual order, becomes one text of one header.

**Evidence:** records 2 (odd) and 4 (even) give one unit 'header 1: Odd head\nEven head'. libwps reads the two apart by the same bits.

**Breaks:** contract.ts openDocument ('its headers and footers as header 1 and footer 1'); canon t4242x

## V13 (gap)

`packages/found/formats/src/doc/former-pages.ts:241-254, 317, 334-343`

Opening a DOS file reads its pages of properties 128 bytes at a time, each a request to a ranged source, and one more request of a single byte for every note; all are done again whenever the file is opened anew for a piece.

**Evidence:** 1.7 MB opens with 2,338 reads, 5.0 MB with 7,004, and 2,000 notes with 2,207; a Word 2 file of the first size opens with 7. Read whole with a reopening for each piece, the 5 MB file takes 211,995 reads. The notes' table is also read whole, up to the 8 MB a page number reaches, without the limit of a structural part.

**Breaks:** Canon kr2j97; the pattern of src/doc/streams.ts:131-140 (structural_part_bytes)

## V14 (gap)

`packages/found/formats/contract.ts:472-474 and 880-888`

Two statements do not match the code. (a) 'legacy-word' when opened is said to be only a DOS file saved in haste, but src/doc/index.ts:82 also gives it to a Word stream whose number is under 101 and none of the known ones: WordDocument with DC A5 and version 50 answers format-differs / legacy-word. (b) What is printed for a page's number, a date or a time and is in no file is told for the Macintosh alone; a DOS file loses the same: 'Page ' and mark 1 in a special run gives 'Page '.

**Breaks:** Canon xh1y8s (each contract item states its promise)

## V15 (gap)

`packages/found/formats/test/older-doc.test.ts:574-601`

The damage test passes over every refusal ('if (!doc.ok) continue') and never looks at the code of a piece or of the structure, though its name says that a reader fails only by a refusal or a stated gap. It would show V7 and V8 if it refused reader-failed, as the Excel test does (older-xls.test.ts:442). No test asserts what a cut DOS or Macintosh 1 file states (V5, V6), gives Word 1 a country number (V1), a font of set 255 (V2), a Macintosh 1 picture (V9) or a sheet with no code page (V11), and none bounds the work of a hostile file (V3, V4).

**Breaks:** Canon 2nzkzj, c5whws (a test's name says what it shows)

## V16 (gap)

`packages/found/formats/src/doc/former-word.ts:350-351`

For Word 1 the flag of encryption is passed over with no reason given. antiword's wordwin.c, a source named for this form, refuses Word 1 and 2 alike by that bit. If a Word 1 file has it, its text is given as if plain. former.ts promises that where two sources differ the place says which is followed; this place does not.

**Evidence:** a Word 1 sample with flag 0x100 is read, nothing stated.

**Breaks:** src/doc/former.ts:9-10; canon 8ghvb1

## V17 (standard)

`packages/found/formats/test/older-doc.test.ts:1-3, test/older-xls.test.ts:1-3, src/doc/charset.ts:35-37`

The tests' opening comments tell how the reader 'was also checked by hand' against files that are not in the repository, which is process and belongs in the report. The comment in charset.ts on the last character set is no longer true (see V2).

**Breaks:** Canon 253mer (a comment never carries process)

## Looked at, nothing found

- The six tables of DOS code pages match Python's codecs in all 128 places each.
- The lengths of Word 2's changes match LibreOffice's list.
- Every cut of one sample of each kind, and 4,000 alterations of each, gave no exception, and no `reader-failed` but V7's and V8's; none took over 0.3 s.
- A cut file of Word for Windows, or of the Macintosh 3 to 5, states what it lost.
- A 5 MB DOS file is read in a heap of 128 MB.
- No state is kept between requests; no clock or chance is used; no old id, `TODO` or foreign SQL was brought.
- `found/redaction` and the notices: the change was read; no fault seen, and nothing was probed there.
