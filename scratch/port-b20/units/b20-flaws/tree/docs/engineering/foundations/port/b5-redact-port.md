# `found/redaction`: redacted copies, each proved by reading it back

22 December 2026, branch `claude/s-b5-redact`. New package, contract first, then code. The folder existed only in the plan, so there was no `CLAUDE.md` or `contract.ts` to start from. Canon entry `n86pp6` (fold `cw07v1q5b`, `../../slices/folds/b5-redaction.json`), implementing `ebkgzt`.

**Done.** One item, `redactFile(source, places, options)`, for PDF, DOCX, XLSX, PPTX, ODT, ODS, ODP, delimited files, web pages, text, JSON, XML, JPEG and PNG. It removes the data, writes the file afresh, reads it back and answers it, or refuses with one of the four codes of `intake/capture`'s `RedactorCode`, a detail, the place's index and, for a passage still shown, where. It also answers what else the copy leaves out (`leftOut`), whose words were too few or in a picture and so not looked for (`unsought`), and where a passage still shows if the caller allowed it (`stillShown`).

**How it is proved.** Each copy is opened and read again: every element or page not marked must read as it did; every place must read empty; no removed passage may be found, whole, in a shown part, or four words together in a hidden one. For a PDF, the package's walk runs again over the copy and `found/formats-pdf` is asked what lies in each area.

**Tried by hand on real files.** The old repository's 15 readable PDFs (council agendas, an IRS form, scans in all four codings), one other PDF and one LibreOffice made: each gave a copy, and rendered by Poppler at 60 dpi the first 8 pages differ from the original only inside the area. Of eight real XLSX, four gave a copy, and in four my script had named an empty cell. Of up to 90 web pages, every one told as a web page gave a copy; most are fragments that read as plain text without a declared type, so they tried nothing. LibreOffice opened the five office copies I converted (DOCX, PPTX, XLSX, ODS, ODT), made by an earlier state of the code. Not opened in Microsoft Office or Acrobat.

**Tests.** Old tests kept 0, dropped 0: the old code redacts nothing but photos, and those tests are already in `found/images`. Added 67, all passing. Every refusal detail has a test but `copy_differs` and `failed`, which only a defect or an odd file brings about.

**Contract changes elsewhere:** none. **Notices taken:** none open on this package; those on its dependencies are their own packages'.

## What users need to change (for the coordinator)

`intake/capture`, contract only:

1. **`Redactor`'s answer has no room for `leftOut`, `unsought` and `stillShown`.** Attachments, macros, signatures and other parts go although nobody marked them. `ebkgzt` has the copy declare what was withheld, so capture must carry these and tell readers.
2. **`RemovalPlace` can't take less than a paragraph** of an office file or a text. This package takes `chars`, a range within the passage; capture needs the same, or a name can't go without its paragraph.
3. **Units.** Pages count from zero. An area of a PDF page is in points of the page as shown, since a page has no pixels.
4. **`still_shown`** should reach the member with its places, and `shownElsewhere` be theirs to choose (question 1).

`found/formats-pdf`: `objects()` gives no objects for a file laid out for the web whose last trailer has no `/Root` (the old `legistar-73450.pdf`), so `found/images`' `cleanDocument` probably refuses such files too (not run). This package finds the catalog itself (`objectsOf` in `src/pdf/graph.ts`).

## Decisions (technical)

| Decision | Tradeoff |
|---|---|
| Codes are capture's four, in its spelling, with a detail beside | A foundation follows a slice's words, so that the adapter is one line |
| Office places are found by a probe that `found/formats` reads, not by counting | A second reading of the file, against a count that could drift from the reader's |
| A fixed mark in text, black in a PDF | The gap in a PDF line still shows how wide the words were; stated in the contract |
| A passage matches by letters and digits alone, from 4 of them (2 in scripts without spaces) | Shorter ones are not looked for, and `unsought` says so |
| Fonts cut to a file's letters lose the letters removed; an older font is left out if its glyphs can't be cut | Such a page then shows in the reader's own font |
| Embedded objects, ActiveX, sound and video in office files, and pivot tables' data where cells go, refuse | The member brings their own copy |
| `.doc`, `.xls`, progressive JPEG and interlaced PNG are not copied | As above |
| A page whose content isn't decoded anywhere in a PDF (LZW) refuses it all | It could show or hide the passage |
| At most 16 MB (`limit.document.clean_bytes`, inline), as `cleanDocument` | A larger scan can't be redacted here. A 4.6 MB PDF peaked near 57 MB of buffers and heap in Node; 16 MB is not measured |

## Questions

1. **For Bob (`ebkgzt`): a removed passage still shows elsewhere in the document. Refuse, or warn?** *Recommend:* refuse and list the places; the member marks them too, or says they may stay. Built so, with refusing the default (`shownElsewhere`; `shownOr` in `src/words.ts`). Until capture offers the choice, a cell that says "Approved" can't be redacted while another says it too.
2. **Technical (`ebkgzt`): hidden parts nobody marked are left out and told, not refused.** *Recommend:* as built; a member can't mark what they can't see.
3. **Bob's open question 1 in `FOR-BOB-intake.md`** (what becomes of the original) touches nothing here: this package never keeps or changes it.

## Fixes

22 December 2026, on the blind verification (`b5-redact-verify.md`). 27 findings: 27 fixed, 0 rejected. Tests went from 67 to 90, all passing. The common cause is gone: the proof now searches every part, name, stream and picture's detail of a copy, and what it passes over is a short list named in the package's `CLAUDE.md`.

| Id | Outcome |
|---|---|
| V1 | Fixed. What a content holds and does not paint is searched and taken out in place (`src/pdf/scrub.ts`): stated text, remarks, unknown operators, stray operands, mark names. Text in a font the page does not name is now read too. |
| V2 | Fixed. Patterns, masks and drawn letters no page paints do not stay; a stream left by a program is emptied where it repeats a passage or can't be read. |
| V3 | Fixed. An annotation's words are read in arrays, nested dictionaries, streams and objects apart; the same walk serves the shown and the hidden check. |
| V4 | Fixed. `%` codes are undone wherever a passage is looked for (`src/words.ts`). |
| V5 | Fixed. Only the texts the reader told are passed over, not their whole paragraph. |
| V6 | Fixed. A paragraph, control, drawing or slide marked whole leaves no field code, control label, description or hidden text. |
| V7 | Fixed. OpenDocument deletions go with the paragraph they are marked in; a workbook's log goes whole when cells go. |
| V8 | Fixed. `xl/revisions/` never stays; only a worksheet's own `is` is a cell; phonetic text is searched. |
| V9 | Fixed. Pictures' details are searched in office files and PDFs, and stripped where they repeat a passage or can't be read (a PNG's compressed text); a picture's file named by a passage is renamed. |
| V10 | Fixed. Every form of a picture goes black: the SVG beside it, and the one kept for older programs. One that can't be made black refuses. The same rule for an OpenDocument frame's several pictures has no test. |
| V11 | Fixed. The reader's own names for placing, and HTML 5's lettered ones, with or without the semicolon, for searching (`src/entities.ts`). |
| V12 | Fixed. How often a passage stands in the whole is held against how often it stands in the places told. |
| V13 | (b) fixed: one unknown letter touching a known one refuses, `letters_unknown`. (a) told, not refused: the page is listed in the new `unread` (question 1 below). |
| V14 | Fixed. A passage of digits is not looked for among the format's own figures; it still is where a member's own value stands. |
| V15 | Fixed. A Type 3 font with no box is measured by the box each glyph states, else `letters_unplaced`; so is a width stated nowhere. |
| V16 | Fixed. Every carried font that loses letters is cut, whatever its name. An untagged older font (Type 1) is then left out, and told of. |
| V17 | Fixed. Told as `notes`, or `links`, when it reaches past the area. |
| V18 | Fixed. A maker's name that repeats a passage is renamed wherever it stands, so what it leads to still works. |
| V19 | Fixed. One pass over the page, and pauses between passes. 60,000 scripts in 1.2 MB take under a second. |
| V20 | Fixed. All of JSON's and a script's escapes are undone. |
| V21 | Fixed. The contract says it, and `unread` tells the caller where. |
| V22 | Fixed both ways. A shape is kept only where it runs through the area and is at least twice as long; the contract states that exception. |
| V23 | Fixed. Tests added for every promise listed, and for V1-V22 and V27 but as said at V10. |
| V24 | Fixed. The map is made per use. |
| V25 | Fixed. The three promises are awaited together. No test: a failing compressor can't be brought about through the contract. |
| V26 | Fixed. |
| V27 | Fixed. A passage of several words and eight letters or more is found run on to others; the contract says that a shorter one is not. |

**Contract changes.** No other package's contract uses these items (searched `packages/*/*/contract.ts`).

- `Redacted.unread`, new: where the copy may show words not read (V13, V21).
- `LeftOut` `"notes"`, new (V17).
- Doc comments: the exception for rules (V22); what is not looked for (V14, V21, V27); what five `LeftOut` values cover (V6-V9, V17).

**Tried again on real files**, before the last small change (a passage that is a word parts are named by, such as "document"). The 15 readable PDFs of the old repository, two areas each: every one gave a copy, or said the area was empty. Of eight workbooks seven gave a copy; the eighth names a sheet by the passage and was refused before too. Nine web pages gave copies.

**For the coordinator.** `intake/capture` must carry `unread` to the member, beside `leftOut`, `unsought` and `stillShown`.

1. **Technical (`n86pp6`): a page nobody marked shows letters its font does not tell, or a picture. Refuse, or tell?** *Recommend:* tell, as built (`unread`, set in `provePdf` in `src/pdf/redact.ts` and `unreadPictures` in `src/office.ts`). `n86pp6` refuses "any file it cannot prove clean", but refusing would leave no scan, and no file with a logo, that could be redacted. A person can see such words; invisible ones still refuse.
