Mends the flaw notice `njx2k57rv` (`found/redaction` `redactFile`). #1045, which it stood on, is on `main` and merged in here.

## What a member is now told

A Word, Excel, PowerPoint or OpenDocument file of a few kilobytes that unpacks to many megabytes no longer ends the process that redacts it. It is copied, or refused as `file_unreadable`, `too_large`. A file that was copied before is copied as before, byte for byte, but where a removed passage stayed in it unseen, and but for one thing in OpenDocument: see "What the readings of this pull request found".

Twenty files were made for this, each of 23 KB to 1.1 MB, and redacted with a heap of 110 MB. All twenty ran out of memory before. None does now:

| The part that was filled | Now |
|---|---|
| 200,000 cells in rows, 1.1 MB | a copy, 9 s |
| 7 MB of empty paragraphs; 6 MB of paragraphs or of runs of one letter | a copy, 7 to 10 s |
| one paragraph of 14 MB; 15 MB of settings that each repeat the name removed | a copy, 4 to 6 s |
| 20 MB of merged cells; 7 MB of content types; 5 MB of table rows; three heavy parts together | a copy, 4 to 18 s |
| 20 to 30 MB of attributes, relationships, cells, shared strings, table rows, paragraphs or one text; 8 MB of the shortest tags | refused as too large, 1 to 9 s |

## Rulings

- **A part is unpacked and scanned when it is come to, and let go of when the room is wanted.** Only what was changed is held for good, packed as it will be written. This is the notice's second way, as #1031 did for a PDF.
- **What one copy holds of a file at once may come to 64 MiB**, half of a Worker's memory: the part in hand unpacked, its text and its markup, the words' places, the replacements, and what the proof compares. The other half is for the file, its copy, the reader and the program. Past it the file is refused as `too_large`. Nothing that isn't held is counted, so many parts don't add up.
- **A markup is held as numbers, not as objects.** An element takes 32 bytes and an attribute or a text 12, where each took a hundred or more. By this an ordinary large sheet fits, which a bound on the old form would have refused.
- **Heap and arrays together stay under a Worker's 128 MB.** What is live at once was measured on 42 of the files made for this, the arrays counted: 114 MB at most, of which 19 are the program and 12 the file. The numbers a markup is held as were counted in the 64 MiB already.
- **What can't fit is one part**: about 30 MB of plain text, or some 1.5 million tags. A part that has a letter past Latin-1 weighs twice its length as text, and the mark that stands for removed words is such a letter; so a part of more than some 20 MB in which words are removed is refused too.
- **The parts together may still unpack to 64 MB**, as before. That bound is no longer for memory but for time: each part is gone through several times, and 20 MB of tags take 14 s.
- **What a reader is shown is compared by a digest.** The original's text isn't held until the proof: a text of up to 64 letters is kept as it is, and a longer one as its SHA-256 and length. An element that something is taken out of is held as text.
- **A web page, and a text, have the same kind of bound** (rule 10). Both held all their tags or paragraphs with none, and pages of 10 to 14 MB and a text of 12 MB ended the process in `findPlaces` and `redactFile`. They are refused as too large. A page of 3 MB that ran out of memory before is copied.
- **Elements that stand in one another by the thousand are told in one pass.** Each was asked by itself what it stands in, so 200,000 of them would have been gone through without end; now 3 s.
- **The tradeoff is time on a small file**: a part that was changed is read again when it is next asked for. The fixture `report.docx` takes 0.33 s where it took 0.2 s.

## What the readings of this pull request found

All of these but the third were in the code before. Each is mended, with tests.

- **A removed cell's words stayed where a workbook keeps cells no reader is shown**: a sheet the workbook doesn't name and the shared strings it used, the cells a link to another file (DDE) keeps, and the text of an OpenDocument cell that is shown by its value. They are now emptied. Whatever else a cell states and doesn't show refuses the copy (`still_hidden`): the proof now looks through every cell's text itself, and no longer rests on the reader's having shown it.
- **A package's lists of its parts and relationships were searched by five attributes alone.** Their comments, texts and other attributes are searched too. So are an instruction that calls itself a declaration, a character written by a number with zeros before it, a workbook's `_x000a_` and an OpenDocument name's `_20_`, and a namespace that isn't written as one.
- **Parts whose elements stand in one another by the hundred thousand** took time by the square of their depth, or memory that wasn't counted. They are copied, or refused as too large.
- **The names of elements and attributes were not searched.** They are now. A name in a namespace of the formats' and written as they write theirs is the format's own, as the names of parts are; so are a few that say nothing (`name`, `type`, `date`). Any other is anybody's, and one that repeats a removed passage refuses the copy (`still_hidden`). A namespace that is no format's is searched too, and replaced.
- **A passage allowed where it is shown was no longer looked for in what cells state beside what they show.** It is, and refuses.
- **A figure that another cell shows rounded refused the copy**, by the mend of the first point. It doesn't: a number stated in a cell is shown by it, however it is written.
- **The text of an OpenDocument cell that says its shown value again was emptied**, by the same mend, where the value was allowed to stay. It stays, a date's too.
- **A workbook's header or footer, and the text of a slide's layout or master, could not be taken out whole**: the copy was refused, on `main` too. They go now.
- The author and date of a deletion tracked in an OpenDocument text stay when its words go, as they do in Word; before, a mark was written in their place, which is no date.
- Text boxes in one another by the ten thousand still take minutes, all of it in `openDocument` of `found/formats`: a flaw notice stands on that.

## How it was shown that nothing removed survives

The old code and the new were given the same files and places, and their answers compared whole, bytes included: the files of the package's own office, text and general tests, and files made at random from the six fixtures, with names written over runs, in boxes, notes, comments, headers, controls, deleted text, cells, properties, links and drawings' names. Of the random ones some 1,600 were compared while the work went on. With the final code 570 were, over again: every file copied before is copied the same, byte for byte, and 59 that were refused before (a header or footer of a workbook, a slide's layout or master) are copied now or refused with where the passage still shows. So were 532 redactions of 20 common files: workbooks with formulas and their kept values, number formats, hidden sheets, tables, charts and notes, real ones and by openpyxl, XlsxWriter and LibreOffice; Word files with content controls, bound data, comments and tracked changes. None that was copied before is refused; beside headers, what differs is the author of a deletion, as said, and OpenDocument cells shown by a text value, whose copy was refused before. That comparison is not in the repository.

For the reading, some fifty files that hide a removed name were made by hand and their copies searched for it. Two tests are added to `test/heavy.test.ts`, with a heap of 110 MB: a file with three heavy parts whose name, over several runs, goes from the page, a variable and a comment; and one whose part is too heavy. Both fail on the old code.

The packages beside it were looked at for the same: `readWorkbook`, `readSheets` and `openDocument` of `found/formats` and `walkRels` of `found/formats-container` answer for the same files within the same heap; `cleanDocument` of `found/images` holds one part at a time.


🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
