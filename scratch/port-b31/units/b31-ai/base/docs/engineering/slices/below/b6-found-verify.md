# The readers, the reading ladder and the profiles: verified

22 December 2026, branch `claude/s-b6-found` at `36d2350`, read against the canon, the contracts, harvest map §6 items 322 to 329 and the four standards. The packages' tests were not run. Each finding marked "probe" was seen in a made file, read through the packages' contracts.

## Findings

### V1 (defect): Parts that disagree on the encoding are not found in a text under 1 MB, nor where they are up to a fifth of a larger part's accents

- Where: `packages/found/formats/src/text/view.ts:213`, `disagrees` and `TextView.disagreeing` (parts of `WINDOW`, 1 MB, judged by `encodingOf`); `packages/found/formats/contract.ts`, `TextEncodingRead`.
- What: a text of one part is judged against itself, so `disagree` is always empty where the encoding was assumed. A larger part is judged by the same tolerance as the file (one stray byte to four good characters), so a stretch of another encoding inside it is passed over. `found/formats-container`'s `decodeText` already tells the same evidence (`disagree`), by parts of 64 KB, each strictly. The two answers differ for one file.
- Evidence (probe): 396 KB of UTF-8 then 80 KB of windows-1252: `replaced: 10000, disagree: []`; `decodeText` gives `[393216, 458752]`. Half and half, 626 KB: read as windows-1252, so the first half is misread with `replaced: 0, disagree: []`, and nothing at all shows it; `decodeText` gives `[0, 65536, 131072, 196608]`. 2.9 MB with 2,000 stray bytes together in one place: `[]` against `[1376256, 1441792]`.
- Breaks: `qna2sa` ("the parts whose own reading disagrees, so whoever relies on it can see it"); item 329 (a).

### V2 (defect): A picture in text deleted from an OpenDocument text is not stated, and the document reads as whole

- Where: `packages/found/formats/src/odt/body.ts:217` and `:265`, `enter` and `leave`, which return while `changes.declaring` before `draws` and `frames`; the same in `packages/found/formats/src/odf/master.ts:92` for headers (read, not probed).
- Evidence (probe): a `text:deletion` whose paragraph holds a `draw:frame` with a `draw:image` gives `unread: []`. The same in a DOCX (`w:del`) gives `picture-unread` at `¶1`.
- Breaks: `x48v7a`; the contract of `picture-unread` ("whether or not the file hides it"). Not in the port report's list of pictures not stated.

### V3 (defect): One page whose pictures cannot be listed still takes the pictures' places from every other page of its range

- Where: `packages/found/reading/src/machine/pages.ts:347`, `regionsOf` (`range.images === null` gives `null` for all); `packages/found/formats-pdf/src/reading.ts`, `statedImages`, which drops the list it has.
- Evidence (probe): two pages, the second painting an XObject that is not there. Page 0's record has the mark `image-unread` and `unreadPictures: 1`, and `pictures: null`. With a good second page it is `[[0,0,300,400]]`. So one record says both that its pictures are listed and that they could not be. Up to 100 pages are touched.
- Breaks: the contract of `PageRecord` ("`null` where they could not be listed"). Untested.

### V4 (defect): Pages are said to be unlistable for good only because of the pages read with them

- Where: `packages/found/formats-pdf/src/images.ts:321`, `imagesOfPages` (one `placementBudget` for the whole run); `packages/found/reading/src/machine/account.ts:150`, `countersOf`; `packages/found/reading/contract.ts:506`, `Counters` ("which no later reading would list either").
- Evidence (probe): 100 pages of 701 placements each. Pages 93 to 99 are marked `images-undetermined` (`images-over-bound`) and counted as skipped for good. `pageImages` lists page 99 alone (701), and the range `99+1` marks it `image-unread`. The marks of a page therefore depend on how the ranges are cut.
- Breaks: the contract of `Counters`; that of `openPdfRange` ("the union of its ranges is the whole reading's pages"); `x48v7a` ("says where").

### V5 (gap): Pictures shown as a background or a fill are not stated in some formats, and are in others

- Where: `packages/found/formats/src/xls/records.ts:22` (no record 0x00E9, `BkHim`, a sheet's background); `packages/found/formats/src/odp/deck.ts:315`, `styled` (a page's or shape's `draw:fill="bitmap"`); `packages/found/formats/src/docx/story.ts:786`, `case "imagedata"` (a VML `fill` that is a picture, as in `w:background`).
- Evidence (probe): each gives `unread: []`, so the document reads as whole. A PPTX shape filled with a picture, and an XLSX sheet's background, are stated.
- Breaks: `x48v7a`; the contract of `picture-unread` ("for one behind the cells ... the part alone"), which an XLS breaks. The report owns up only to ODS backgrounds and pictures inside Excel cells.

### V6 (gap): A picture written inside a web page is not stated

- Where: `packages/found/formats/src/html/index.ts`; `packages/found/formats/contract.ts`, `picture-unread` ("A web page's pictures are documents of their own").
- What: true of an image served beside the page. An image whose bytes are in the page (`src="data:image/png;base64,..."`) is served by nobody and is no document of its own, so nobody says that it is unread.
- Evidence (probe): `<p>words</p><img src="data:image/png;base64,AAAA">` gives `unread: []`.
- Breaks: `x48v7a`; `1vxe1w` covers only "an image served beside a web page".

### V7 (gap): The likeness of another program's object is a picture in some formats and none in others, and the contract does not say

- Where: `packages/found/formats/src/docx/story.ts:786`, `case "imagedata"`; `packages/found/formats/src/pptx/slide.ts:330`, `readDrawn`; `packages/found/formats/src/rows/ods.ts:528`, `readHeaders` (counts every `draw:image`, with no `Frames`).
- Evidence (probe): in a DOCX and a PPTX one embedded object gives both `part-not-opened` and `picture-unread` at the same place. In an ODS cell the likeness is none; in an ODS header it is counted as a picture. The package's `CLAUDE.md` says that an OpenDocument likeness is none; the contract names neither this exception nor a list's picture marks.
- Breaks: `xh1y8s` (the contract states its promise in full); the package's own rule, for ODS headers.

### V8 (gap): Where a picture of an Excel 5 or 95 sheet stands is in the file and is not given

- Where: `packages/found/formats/src/xls/beside.ts:231`, `case ID.obj` (`biff8 ? anchor : null`) and the comment on `Beside.pictures` ("the older form tells no cell of one").
- What: the older `OBJ` record holds its own anchor after its flags: the left column at byte 10 of its data and the top row at byte 14. This is from knowledge of the published format; no page was opened to confirm it.
- Evidence (probe): a record made with column 3 and row 5 there gives `at: null`.
- Breaks: `x48v7a` ("says where"); the contract ("the place is the cell the picture's corner stands in").

### V9 (gap): Two profiles that differ on whether a kind follows a procedure are not said to differ

- Where: `packages/found/jurisdictions/src/combine.ts:857`, the `action_kinds` block that sets `guide`; `procedure` is not among the fields compared above it.
- Evidence (probe): one profile holds `records_request` and says nothing, the other says `procedure: "none"`: the view says `none`, with no conflict, though the contract says that a kind of which nothing is said follows one. One profile holds a guide for `bylaw_complaint`, the other says it follows none: `held`, with no conflict.
- Breaks: the contract of `guideStates` ("a guide nobody wrote is never taken for one nobody needs"); `vh1bas`. Untested.

### V10 (gap): A workbook's header picture is counted once more for each custom view

- Where: `packages/found/formats/src/rows/xlsx.ts:213`, `walkSheet` (`headerPictured`). A `customSheetView` has a `headerFooter` of its own. The XLS reader leaves a view's out on purpose.
- Evidence (probe): one picture in the header, and one custom view: `count: 2`. The header's words were doubled before this change; the count is new.
- Breaks: the contract of `picture-unread` ("`count` how many").

### V11 (gap): Work the canon calls for on `found/formats` and `found/formats-pdf` is still owed, and notices are missing from the report

- Where: `docs/engineering/slices/below/b6-found-port.md`, "Notices met" and "Left open" 1.
- What: `8gthb9` says that a file within its limit is read whole however many changes, links, boxes, tables or shared strings it holds. The limits stand, as the report says. Notices on it are open for both packages (`n6b10r2em`, `njb25z609`), where the report says none was open on `found/formats`; they may have come after it was written. `n9vx1bmdn`, `ndbgtgf15` and `nna52q4d4` (contract changes of `found/formats`) are open on `found/reading` and are not listed.
- Breaks: `8gthb9`, `63h1kb`; the task ("meet the open canon notices on the packages you change, and close-ready list them").

## Read and found right

- `fleet/file-scanner`: unchanged on this branch. `joe-region`, `joe-files`, `joe-results` and `vmray-files` say what `file-scanner-port.md` records of the makers.
- An encrypted PDF is never whole; a page the OCR worker reads loses the mark; the mark calls no worker and reaches no recognizer as a missing character.
- `disagree` with a character cut at a part's edge.
- No state between requests, clock or randomness was added. No old id, `TODO` or SQL. The citations' titles are current (`canon stale --local`).

## Not checked

- No file made by Word, Excel, PowerPoint or LibreOffice was read; every probe is a made file.
- The cost of reading a long text's windows twice was not measured.
