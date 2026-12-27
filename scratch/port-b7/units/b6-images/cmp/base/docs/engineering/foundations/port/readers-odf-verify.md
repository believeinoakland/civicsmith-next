# `found/formats`: blind verification of the OpenDocument readers

22 December 2026. Verifies `93c39ef` on `claude/readers-odf` against the canon entries the package implements and cites, the four standards groups (`8d8r8x`, `t0er24`, `sb2bzx`, `emxdxn`), `contract.ts`, the contracts it uses, and the task. Old code read: `bio-plane/src/odf.mjs`, `office-xml.mjs` (`addressParts`). The builder's port report was not read.

The package's tests were not run. Probes: `p1.ts` to `p5.ts` in the session scratchpad (`readers-odf/`), run with plain Node. LibreOffice's habits are stated from knowledge of its files, not from a file read here.

Sound: over 400 random valid texts and decks, every word is in exactly one unit, no place is given twice, and pieces under random budgets equal the whole read, its unread and its totals; paragraph and shape numbers follow the old reader; every citation's title matches the canon; no old ids, TODOs, SQL, words, module state, clock, randomness or lost promises. A flat file (one XML, no package) is refused as `format-differs`, detail `xml`, as the contract names no flat form.

## Findings

### V1 (defect)
- Where: `packages/found/formats/src/odf/master.ts:37-79`
- What: Words deleted with changes tracked in a header or footer are given as the header's own words. The master walk has no notion of text:tracked-changes, which OpenDocument lets stand inside style:header and LibreOffice writes there. The change is also missing from the envelope and has no tracked-deletion unit.
- Evidence: Probe p1, a style:header with a tracked deletion of 'DELETED WORDS' then 'Kept header': one header unit 'DELETED WORDS\nKept header'; envelope [].
- Breaks: pzyr5w; bqenb8; contract UnitKind 'tracked-deletion' ('no longer what the document says') and openDocument ('then each part outside it: ... tracked deletions')

### V2 (defect)
- Where: `packages/found/formats/src/odf/master.ts:37-79 (and walk.ts:165-207)`
- What: A comment in a header, footer or deck master is merged into that unit: its words become a line, and where it stands in a paragraph its author and date run into the paragraph's text, because the piece has no `signed` and the character data falls to the open paragraph. No comment unit and no envelope item.
- Evidence: Probe p1: 'Head<annotation creator Ann, date 2026-01-01, 'secret remark'> er' gives header 'HeadAnn2026-01-01 er\nsecret remark...'. A deck master: master-text 'M\nremark'.
- Breaks: pzyr5w; bqenb8; contract UnitKind 'comment'

### V3 (defect)
- Where: `packages/found/formats/src/odp/deck.ts:332 (place)`
- What: Quadratic work on hostile markup. `place()` searches `holders` from the end for a numbered shape for every link, and comments nested in a shape put any number of pieces above it. The host is not let run meanwhile, and no limit stops it.
- Evidence: Probes p2, p5: one shape holding nested office:annotation, each with an empty text:a. 20,000 levels 2.3 s; 50,000 levels (a file of 7,554 bytes) 12.7 s; 80,000 levels 28.5 s, and the reading is answered ok.
- Breaks: contract header ('every size and count ... is bounded by a limit'); pkj8qz ('the reading is bounded'); kr2j97; the task's bound on hostile input

### V4 (defect)
- Where: `packages/found/formats/src/odf/walk.ts:223-228 (lineOf); body.ts:138; deck.ts:129; master.ts:73`
- What: The lines of a piece and of a slide's shape are kept and never counted in `Gathered`, so empty paragraphs grow memory with no limit. Every other thing kept is counted.
- Evidence: Probe p2: 10,000,000 <text:p/> in a text box, a file of 176 KB: 4.1 s, answered ok, heap peak 242 MB and 130 MB held; on a slide, peak 357 MB. An isolate has 128 MB.
- Breaks: CLAUDE.md of the package ('What a reader keeps is counted in one Gathered a document'); contract header; limit.office.retained_objects

### V5 (defect)
- Where: `packages/found/formats/src/odf/tree.ts:78-80 (end), package.ts:36-46`
- What: A part that ends with elements still open is read as whole, with nothing stated. A content.xml cut short inside a sound ZIP member gives fewer paragraphs and no sign of it. `Tree.end` knows that elements stand open and says nothing; `Scanner.unterminated` covers only an unfinished tag or comment. test/odt.test.ts:430-434 fixes the silence as expected (codes []).
- Evidence: Probe p1: content.xml cut before its third paragraph, and one cut inside a word ('th' of 'three'): units given, unread [] and structure.unread [].
- Breaks: contract UnreadCode 'markup-unterminated' ('Markup that never closes; what stands before it was read') and Unread ('stated and never left out silently'); 8ghvb1; x48v7a

### V6 (defect)
- Where: `packages/found/formats/src/odf/master.ts:29-55; odt/body.ts:289-306; odp/deck.ts:189-196`
- What: Content that is only a picture, or an object kept in the markup, is dropped unsaid outside the body. (a) A header, footer, footnote, endnote or comment whose only content is a picture gives no `picture-unread`: `pictured` is asked only of shapes, and the master walk looks at no picture. A letterhead kept as an image in a header is the ordinary case. (b) A draw:object with no href gives `part-not-opened` in a body, and nothing in a header, a master or a slide's notes.
- Evidence: Probes p1, p4: header with one draw:image; footnote with one draw:image; header with an inline draw:object; notes with an inline draw:object: unread [] in all four.
- Breaks: contract UnreadCode 'picture-unread' ('A place whose only content is a picture') and 'part-not-opened'; 66ax1y; 8ghvb1

### V7 (defect)
- Where: `packages/found/formats/src/odf/document.ts:211-218,233; odf/package.ts:49-60`
- What: A styles.xml that holds nothing of the format is taken as read: the main part and meta.xml have a `found` check, the master walk none. One that the manifest lists as encrypted is scanned as text although `manifest` says so. Headers, footers and master text are then missing with no `part-unreadable` or `part-malformed`, and `active` has no `unread` item, so it claims the part was looked into.
- Evidence: Probe p1: styles.xml 'not markup': unread [], active []. styles.xml encrypted (manifest encryption-data): only 'part-partly-decoded' count 150, active [].
- Breaks: ksyp4z; 8ghvb1; contract ActivePart ('unread is a part not looked into, so the list may lack items')

### V8 (defect)
- Where: `packages/found/formats/src/odp/deck.ts:313-315,273-278`
- What: One frame that holds a picture in two forms is stated twice at the same shape. LibreOffice writes an SVG picture as two draw:image in one frame, the SVG and its PNG copy. The text reader gives one, as its frame record does.
- Evidence: Probe p1: a frame with a.svg and a.png on a slide: two identical picture-unread items at slide 1, shape 0; the same frame in an ODT: one.
- Breaks: contract UnreadCode 'picture-unread' (one place, one statement); openDocument ('Where a file writes one content twice for older programs, one branch is read')

### V9 (defect)
- Where: `packages/found/formats/src/odf/walk.ts:152-153,215`
- What: `text:s` with a count of over 308 digits is refused with size Infinity, which is no measured size and becomes null in JSON. `repeated` in body.ts:53-56 bounds its digits; this does not.
- Evidence: Probe p1: text:c of 400 nines: {code:'over-limit', key:'limit.office.decoded_chars', size: Infinity}.
- Breaks: contract OverLimit ('its figure and the size measured ... null where the container met the limit before it measured a size'); rvqh7x

### V10 (defect)
- Where: `packages/found/formats/src/odt/index.ts:33 with odt/body.ts:35-50`
- What: Addresses of imported content move. Words in a shape (draw:custom-shape, draw:rect and others) are now pieces of their own named by their paragraph, so they take the plain name and a comment, note or box after them at that paragraph takes ' #2'. In the old reader a shape was no unit and the comment was '¶1'. A citation imported as '¶1' in content.xml now names the shape's words. The same holds for a box or comment nested in a box.
- Evidence: Probe p1: <p>x<custom-shape>label</custom-shape><annotation>remark: text-box '¶1', comment '¶1 #2'. Old odf.mjs:1385-1408 (units are annotation, note and text-box, outermost only) and office-xml.mjs addressParts: comment '¶1'.
- Breaks: CLAUDE.md of the package ('A place's element ... is part of imported content addresses, so its spelling does not change'); readers-contracts.md ('Kept exactly': doc-part element strings)

### V11 (defect)
- Where: `packages/found/formats/src/odf/document.ts:195-198,157`
- What: An object drawn twice under two spellings of its name ('./Object 1', 'Object 1') is placed where it is drawn last: `body.objects` keeps the first by href, and `placesOf` lets the later spelling overwrite it. The file's link and its unread statement name the later paragraph.
- Evidence: Probe p1: drawn in ¶1 as './Object 1' and in ¶2 as 'Object 1': unread and link from are ¶2; with one spelling they are ¶1.
- Breaks: contract DocumentLink.from ('the place it is made from'); TextBody.objects' own rule of the first

### V12 (gap)
- Where: `packages/found/formats/src/odf/document.ts:246-256; odt/index.ts:81-91; odp/index.ts:85-88`
- What: A link to something the document does hold is stated as `place-absent`: a slide's shape by its draw:name (what LibreOffice's 'go to object' writes) and a bookmark that stands in a header. The document holds the name; what is missing is a place for it, which `to: null` says and which the text reader answers for frames and outlines.
- Evidence: Probe p1: '#Chart 1' with a frame named 'Chart 1' on the slide; '#h' with a bookmark h in the header: both undetermined / place-absent.
- Breaks: contract LinkUnresolved 'place-absent' ('the document does not hold') and DocumentLink anchor ('as an extent where the reader can give one'); 8ghvb1

### V13 (gap)
- Where: `packages/found/formats/src/odf/document.ts:246-249`
- What: A link to a file inside the package is given as a web address: `outsideLink` takes any address with no scheme as deferred. In a package an address that does not begin '../' names a member, as `leadsOut` and `memberOf` already say.
- Evidence: Probe p4: member attach.pdf, <text:a href='./attach.pdf'>: {deferred, url './attach.pdf', from ¶1}, beside an intra link for the same file with from null.
- Breaks: 2c79mb; contract DocumentLink ('intra an embedded file by its hash; deferred a web address')

### V14 (gap)
- Where: `packages/found/formats/src/odp/deck.ts:322-335 (place)`
- What: A link in the words of a comment that stands within a shape is made from the shape, not from the comment: only the outermost holder is asked whether it is a piece. In a comment on the page it is the comment's.
- Evidence: Probe p1: comment in a draw:rect holding a link: comment unit 'slide 1 (comment)', link from slide 1 shape 0.
- Breaks: contract DocumentLink ('the place it is made from'); pzyr5w (the envelope's link shown as the slide's own)

### V15 (gap)
- Where: `packages/found/formats/src/odf/walk.ts:289-315; odf/package.ts:178-190,281-296`
- What: Things that act or are held and are in no list. (a) draw:applet with its class named by draw:code and no href; (b) meta:auto-reload in meta.xml, whose address a program opens by itself; meta.xml is read, but not for acts; (c) a Dialogs/ member, left out of the embedded files as the document's own and not listed as active, though a Basic dialog binds events to macros.
- Evidence: Probes p1, p4: each gives active []; Dialogs/Standard/D.xml is in no link and no active item.
- Breaks: contract ActivePart ('A place an office file can act from when opened'); pkj8qz; 66ax1y

### V16 (gap)
- Where: `packages/found/formats/src/odf/walk.ts:83-93`
- What: A drawing's title and description (its alternative text) are dropped, and nothing says so. They are words the author wrote, often the only words for a map or a chart, and the old reader's text held them (odf.mjs:526, visibleText). The contract has no kind for them, so either they are given or the loss is stated; this needs a decision by the coordinator, the same for DOCX and PPTX.
- Evidence: Probe p4: svg:desc 'Zoning map of Ward 3': in no unit, unread [].
- Breaks: x48v7a ('every part of it searchable and citable'); contract Unread ('never left out silently')

### V17 (gap)
- Where: `packages/found/formats/src/odf/document.ts:109; odf/package.ts:70-97`
- What: The manifest is held to no office limit before it is inflated: `textOver` leaves it out and it is not measured against limit.office.structural_part_bytes, as meta.xml is (package.ts:138). Only the archive's own limits stop it.
- Evidence: Probe p2: a manifest of 91 MB in a file of 178 KB: openDocument takes 2.6 s and answers ok.
- Breaks: contract openDocument ('each held to the office limits before it is inflated'); 63h1kb

### V18 (gap)
- Where: `packages/found/formats/src/odf/master.ts:31-41; odp/deck.ts:159,265-266; odt/body.ts:216-218,278,322`
- What: Names kept from the file (master pages, slides, declarations, bookmarks, tables, objects' addresses) are not counted as characters kept, though links' addresses are. A master page's name is copied into every place it gives.
- Evidence: Probe p2: 1,000 master pages with names of 60,000 characters, a file of 106 KB: 6.6 s, heap peak 224 MB, 182 MB held, answered ok.
- Breaks: limit.office.decoded_chars; CLAUDE.md of the package (what a reader keeps is counted)

### V19 (gap)
- Where: `packages/found/formats/src/odf/master.ts:32,39 and (another unit's) src/units.ts:169-187 PartPlaces`
- What: Two units can share a citation address: a citation's address trims a name, `PartPlaces` compares it untrimmed. Master pages 'S' and ' S' both cite as 'S (header)'. The fix belongs in PartPlaces (the spine), which should compare trimmed names.
- Evidence: Probes p1, p3: header places 'S (header)' and ' S (header)'; canonicalExtent of the two is equal.
- Breaks: contract Unit ('No two units share a place'); t4242x

### V20 (gap)
- Where: `packages/found/formats/src/odt/body.ts:411-417; odt/index.ts:48`
- What: An insertion whose words all stand in a text box or a note is given with an empty text, as if it inserted nothing: the box's words are left out of it with no sign. The old reader left out only comments (odf.mjs:1503).
- Evidence: Probe p4: change-start, frame with a box 'boxed new', change-end: tracked-change text ''.
- Breaks: contract EnvelopeRead ('a tracked change with its text'); vkfdk1

### V21 (gap)
- Where: `packages/found/formats/test/odp.test.ts; packages/found/formats/test/odf-package.test.ts; packages/found/formats/test/odt.test.ts:430`
- What: Contract promises for these readers that no test shows: a deck read in pieces (only an ODT is, with units: 1, and the budget's bytes never); a deck over limit.office.retained_objects or decoded_chars; a manifest or meta.xml over a limit that refuses the opening; styles.xml over its limits; part-partly-decoded of an OpenDocument part; an encrypted part other than the main one; tracked changes, comments and pictures in headers. V1, V2, V4, V6 and V7 passed for this reason. Probe p3 (400 random valid documents) found the pieces right, so a deck's pieces need one case only.
- Evidence: Read of the three test files; p3: every word in exactly one unit, no place twice, pieces under random budgets equal to the whole read, 0 failures.
- Breaks: 2nzkzj (a test proves a promise the contract makes); gjgwft

### V22 (standard)
- Where: `packages/found/formats/src/odf/package.ts:69,127,273 and packages/found/formats/test/odf-package.test.ts:50,190`
- What: The code cites 66ax1y for reading meta.xml and the manifest, but the entry says that the reader does not open those parts ('Both absences are stated'). Code and entry contradict each other. The later contract (DocumentProperties, intra links) governs, so the entry should be folded: what is not opened is now an embedded object's text and a Basic or script part. For the coordinator, not the fixer.
- Evidence: canon show 66ax1y (last change 2026-12-19) against package.ts:128-174 and :70-103.
- Breaks: jjnbmj; rgtx4a
