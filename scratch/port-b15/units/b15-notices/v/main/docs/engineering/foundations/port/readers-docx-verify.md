# `found/formats`: blind verification of the Word reader

22 December 2026. Verifies `8ea8c9d` on `claude/readers-docx` (`src/docx/**`, `test/docx.test.ts`) against the canon entries the package implements and cites, the four standards groups (`8d8r8x`, `t0er24`, `sb2bzx`, `emxdxn`), `contract.ts`, the contracts of its dependencies, and the task. Old code read: `bio-plane/src/docx.mjs`, `office-xml.mjs`.

The package's tests were not run. Probes were run with plain Node through `openDocument`; times are processor time. The port report was opened after the probes were written and run; no finding rests on it.

Sound: pieces together equal the whole read, for long paragraphs, notes, deletions and boxes, at budgets of one unit, one byte, zero and below, the file opened again for each; no two units share a place, for ids that are empty, repeated or in the form of a run's name; paragraph numbers and part spellings follow the old code; every citation's title matches the canon; formatting and lint pass; no old ids, TODOs, SQL, module state, clock or randomness; no lost promise found.

## Findings

### V1 (defect)
- Where: `packages/found/formats/src/docx/links.ts:17-18, :54, :62`
- What: Memory and work grow with the length of one address times the number of links to it. Each link that has a place of its own joins a fresh copy of the whole address, and `outsideLink` passes over it again; neither the characters nor the copies are counted against any limit.
- Evidence: Probe: one relationship whose target is 60,000 characters and n `<w:hyperlink r:id="h" w:anchor="i"/>`. 20,000 links in a 50 KB file: 1.36 GB of memory. 5,000 links in a 14 KB file: out of memory at a 128 MB heap, and 100,000 out of memory at 6 GB. The process dies; no code is answered. The limit on objects allows 250,000 links.
- Breaks: The task (hostile input bounded everywhere, no exception in place of a code); contract `OpenedDocument` (no method throws); rvqh7x.

### V2 (defect)
- Where: `packages/found/formats/src/docx/index.ts:83, :100, :205-222`
- What: `structure()` holds every part's links, changes, boxes and bookmarks at once, but each part is counted by its own `Gathered`, so `limit.office.retained_objects` and `decoded_chars` never bound what is held. Units are read one section at a time, where a count a section is enough; the structure is not.
- Evidence: Probe: header parts of 249,000 links each. 5 parts (an 83 KB file) answer 1,245,000 links, five times the limit, and run out of memory at a 128 MB heap; 14 parts answer 3,486,000 links in 911 MB.
- Breaks: `packages/found/formats/CLAUDE.md` ("What a reader keeps is counted in one `Gathered` a document"); limit.office.retained_objects; rvqh7x; the task (bounded everywhere).

### V3 (defect)
- Where: `packages/found/formats/src/docx/links.ts:35-41`
- What: Every link to a bookmark asks every part of the document in turn, so the work is links times parts, with no yield between.
- Evidence: Probe: links to an absent bookmark, with empty header parts beside. 2,000 parts and 200,000 links: 2.5 s. 6,000 parts and 240,000 links, in a 974 KB file: 35 s of processor time. One map from name to place, made once, removes it.
- Breaks: The task (no quadratic work on hostile markup); 56px7a.

### V4 (defect)
- Where: `packages/found/formats/src/docx/story.ts:282, :291, :404, :431, :469, :529-530, :547`
- What: Names, ids, authors, dates, initials, styles, addresses and anchors are kept and never counted as characters; `Gathered.text` is called for text and field codes only. A document can keep far more than the limit on characters.
- Evidence: Probe: 1,500 bookmarks with names of 60,000 characters keep 90,000,000 characters, over `limit.office.decoded_chars` (67,108,864), and `structure()` answers `ok`. The file compresses to almost nothing.
- Breaks: limit.office.decoded_chars; `Gathered`'s promise ("the characters it keeps"); the task (bounded everywhere).

### V5 (defect)
- Where: `packages/found/formats/src/docx/story.ts:383-385, :303, :308-324`
- What: Text marked deleted (`w:delText`) that stands outside a `w:del` is given as the body's own words. `reading` is set to `deleted` and nothing asks it. The old code took such text only inside a deletion.
- Evidence: Probe: `<w:r><w:delText>gone</w:delText></w:r>` in a paragraph gives the body unit `kept gone`, with nothing unread.
- Breaks: pzyr5w; bqenb8; contract `UnitKind` (`tracked-deletion`: no longer what the document says).

### V6 (defect)
- Where: `packages/found/formats/src/docx/story.ts:537-539`
- What: A deletion or insertion with no run open in it is dropped with its text, and nothing says so. For a deletion the words are then in no unit and in no envelope item.
- Evidence: Probe: `<w:del><w:delText>lost</w:delText></w:del>`: units hold the rest of the paragraph only; `unread` is empty. A change that holds text needs a place (its paragraph) or a statement.
- Breaks: x48v7a; 8ghvb1; contract `Unit` (text is never left out).

### V7 (defect)
- Where: `packages/found/formats/src/docx/index.ts:231-242 (with src/office/scan.ts:198)`
- What: A body that ends between two tags, its elements never closed, is taken as whole: nothing is unread, and its paragraphs and tables seen so far are given as the document's counts. Only a body cut inside a tag is told. A citation past the cut is then refused as outside the document. The test at `test/docx.test.ts:283` cuts inside a tag, so it does not show this.
- Evidence: Probe: `<w:document><w:body><w:p>..</w:p><w:tbl><w:tr><w:tc><w:p>..</w:p>` and nothing after: `unread: []`, `facts.paragraphs: 2`, `facts.tables: 1`, while the table's own `rows` is null because it never closed.
- Breaks: 8ghvb1; 2j973e; contract `UnreadCode` `markup-unterminated` and `DocumentStructure` (a fact not established is null). The scanner is the spine's; the reader can see its own root never close.

### V8 (defect)
- Where: `packages/found/formats/src/docx/index.ts:227`
- What: Images are looked for only in `media/` beside the body, by exact case. A picture the package holds elsewhere, or in `word/Media/`, is missing, and the answer is an empty list with no reason, which says there are none. The body's own relationships name them.
- Evidence: Probe: a `blip` whose relationship targets `../pics/a.png`, held by the package: `images: []`, `imagesWhy: null`, and the image's hash is in no fact, so an image extent of it is refused. The same for `word/Media/a.png`.
- Breaks: Contract `DocumentStructure.images` ("every image the container holds, by its hash, or `null` with why"); 0pfc1w; 1vxe1w; 8ghvb1.

### V9 (defect)
- Where: `packages/found/formats/src/docx/links.ts:69-76; parts.ts:106-115`
- What: An embedded object, chart or picture whose relationship names a part the package does not hold is left out of links, unread and active alike. `parts.ts` keeps only parts that are held. A side part named and absent is stated; these are not.
- Evidence: Probe: `o:OLEObject r:id` to `embeddings/gone.bin`, `c:chart` to `charts/chart1.xml` and a blip to `media/gone.png`, none held: `links: []`, `unread: []`, `images: []`, `active: []`.
- Breaks: Contract `LinkUnresolved` `target-absent`; 2c79mb; 8ghvb1.

### V10 (defect)
- Where: `packages/found/formats/src/office/parts.ts:119-121, :188-189 (spine; reached by index.ts:102)`
- What: Each side part with undecodable bytes lists the whole archive again (`spelledIn`, `memberRows`), so a file of n damaged headers costs n times n.
- Evidence: Probe: 250 headers with one bad byte each 0.6 s, 1,000 5.4 s, 2,000 (a 348 KB file) 20.1 s. An archive may hold 10,000 members. Listing once for each opened file removes it. The file is the spine's.
- Breaks: The task (no quadratic work on hostile files).

### V11 (defect)
- Where: `packages/found/formats/src/docx/tables.ts:47-50, :107-109, :142`
- What: A cell's column is not held to the grid, so a table of wide spans gives a unit whose `cell` is not in the places' grammar.
- Evidence: Probe: a row of two cells with `gridSpan` 16384 and a third: the third's `cell` is `AVLI1`, which `readExtent` refuses (`extent_field_invalid`, `not_a1`); the table's `columns` is 32,769.
- Breaks: vf3zdg; contract `Unit.cell` (`DocTableExtent`).

### V12 (defect)
- Where: `packages/found/formats/src/docx/tables.ts:138-153`
- What: A cell merged both down and across by the older `w:hMerge` is named wrongly. A cell that continues a merge down never becomes the one the next merges into, and a cell marked both ways falls to neither.
- Evidence: Probe, columns B and C merged over three rows, A free: C2 (`vMerge` and `hMerge` both continuing) is named C2, not B1; in row 3, C3 (`hMerge` alone) is named A3, a cell of another column that it was never merged with.
- Breaks: Contract `Unit.cell` (the cell the paragraph stands in); 0pfc1w.

### V13 (defect)
- Where: `packages/found/formats/src/docx/story.ts:544-549, :373-378`
- What: A link that holds no run is placed at the run after it.
- Evidence: Probe: `<w:hyperlink w:anchor="zz"/>` then a run: the link's `from` is `para 0, run 0`, which is that other run's text. The old code gave no run. The existing test (`docx.test.ts:524`) has no run after it.
- Breaks: Contract `DocumentLink` ("the place it is made from").

### V14 (gap)
- Where: `packages/found/formats/test/open.test.ts:99-100 (spine)`
- What: `ABSENT` still lists `docx`, which now has a reader, so the test that such a format is refused must fail. The entry must be removed before the merge.
- Evidence: By reading: `openDocument` on a DOCX opens it (every probe), and the test expects `reader-absent`.
- Breaks: gjgwft.

### V15 (gap)
- Where: `packages/found/formats/src/docx/index.ts:167, :92`
- What: `totals.paragraphs` of a body that breaks off is the count up to the break, though the structure says it is not known; for a body with no paragraph it is 0 where the structure says null.
- Evidence: Probe: a body cut inside a tag: `totals.paragraphs: 1` beside `facts.paragraphs: null`. An empty body: 0 beside null.
- Breaks: 2j973e; contract `DocumentTotals`.

### V16 (gap)
- Where: `packages/found/formats/src/docx/story.ts:409-415`
- What: The words of a watermark or other drawn text (`v:textpath string="DRAFT"`) are neither read nor stated. Whether a document was a draft is what a member would quote.
- Evidence: Probe: a header whose only content is such a watermark gives no unit and no unread.
- Breaks: x48v7a; 8ghvb1. The old code did not read it either.

### V17 (gap)
- Where: `packages/found/formats/src/docx/story.ts:109-114, :400-402`
- What: A character of a symbol font (a ticked box in Wingdings) is dropped with nothing stated, so a ticked box and an empty one read alike. No `UnreadCode` fits: the contract is the spine's.
- Evidence: `symbolOf` answers an empty text for E000 to F8FF; `docx.test.ts:110-117` shows F0FE vanish with `unread: []`.
- Breaks: 8ghvb1; contract `Unread` ("stated and never left out silently").

### V18 (gap)
- Where: `packages/found/formats/src/docx/index.ts:113-117`
- What: In a header, footer, note or comment that has words, a text box holding only a picture is not stated unread, because pictures are matched to the piece and never to the box, which has a place of its own. In the body the same box is stated.
- Evidence: Probe: a header with the words `City` and a box holding a logo: `unread: []`.
- Breaks: Contract `UnreadCode` `picture-unread` ("a place whose only content is a picture"); 8ghvb1.

### V19 (gap)
- Where: `packages/found/formats/src/docx/index.ts:302-305`
- What: A comment made on a footnote or a header has no anchor: marks are looked for in the body alone, though the side part's reading holds them. It reads as a comment tied to nothing.
- Evidence: Probe: a footnote holding `commentReference 5`: `comment 5` has `anchor: null`, as a loose comment has.
- Breaks: Contract `Unit.anchor` (null only "where the file ties it to no one place"); vkfdk1.

### V20 (gap)
- Where: `packages/found/formats/src/docx/story.ts:139-158, :552-569`
- What: A field that acts when the document is opened (`DDEAUTO`, `DDE`) or fetches from outside (`INCLUDEPICTURE` with an address) is read as a field that is no link, and is in neither `active` nor `links`. The active list then reads as empty for a document that can act. A kind for it would be a contract change, the spine's.
- Evidence: Probe: a `DDEAUTO` field that starts `cmd.exe` and an `INCLUDEPICTURE "http://x.org/t.png"`: `active: []`, `links: []`, `unread: []`.
- Breaks: pkj8qz; contract `ActivePart`. The old code did not find it either.

### V21 (gap)
- Where: `packages/found/formats/src/docx/styles.ts:116; index.ts:149-151, :208`
- What: The styles are a part the document stands without, yet one with too many styles refuses the whole text, while `structure()` answers. A styles part that cannot be read is stated by `units()` and not by `structure()`.
- Evidence: Probe: 250,001 styles: `units` answers `over-limit`, `structure` `ok`. A damaged `styles.xml`: `units` states `part-malformed`, `structure` has `unread: []`.
- Breaks: `readStyles`' own promise ("One that cannot be read is stated"); x48v7a; contract `DocumentStructure.unread`.

### V22 (gap)
- Where: `packages/found/formats/test/docx.test.ts:769-791`
- What: The refusals tested are of the body's objects and its declared size. Untested: `limit.office.decoded_chars`; a limit passed in a side part or in the styles; what `structure` holds in all; an address or name of great length. V1, V2 and V4 stand in what is not tested.
- Evidence: By reading.
- Breaks: 2nzkzj; 63h1kb.

### V23 (standard)
- Where: `packages/found/formats/src/docx/styles.ts:76`
- What: `part as never` puts a plain string past the type that keeps part names apart. `hasPart` and `bytesInFile` in `src/office/parts.ts` take a string and put it in its normal form; the declared size wants the same.
- Evidence: By reading.
- Breaks: z4kz1j (one kind cannot be passed for another).
