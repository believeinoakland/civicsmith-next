# Unit W, the Word reader: port report

22 December 2026, branch `claude/readers-docx`. Package `found/formats`, files `src/docx/**` and `test/docx.test.ts`. A DOCX opens through `openDocument` with its units, its pieces and its structure. No contract change.

## What was done

- `story.ts`: one pass over any Word part (body, notes, comments, header, footer), giving paragraphs, boxes, changes, links, bookmarks, marks. `tables.ts`: grids and merged cells. `styles.ts`: headings from `styles.xml` (new; the old code had none). `parts.ts`: the parts beside the body, what is embedded, what is not opened. `links.ts`: the four partitions. `kept.ts`: text copied out of the piece it came from. `index.ts`: sections and structure.
- Kept from the old code: paragraph, run and table numbering, places' spelling, merged-cell rules, the order of envelope items. No imported address moves.

## One test fails until a file outside this unit changes

Package run: typecheck passes; 157 tests, 156 pass, 1 fails: `test/open.test.ts`, "a format whose reader is not there is refused by code". Its `ABSENT` list still names `docx`, which now has a reader. **Remove `"docx"` from `ABSENT`**; I did not edit it, as the file is not this unit's.

## Tests: 23 in `test/docx.test.ts`

| Old files (`office-readers`, tests that touch DOCX) | Kept, rewritten to the contract and merged | Dropped, and why |
|---|---|---|
| `text`, `docx-cells`, `mce`, `structure`, `parts-kinds` | about 25 | cells' copied values and `paras` (no such answer now), the renumbering map, answer shapes |
| `scan-bounds`, `chars-decode`, `large-text`, `active`, `builders-invariants`, `typed-cells`, `detect-parts` | about 13 | registry detection, builders called alone, byte counters, what the spine's tests prove, the refusal of a 21 MiB run (now read) |
| `r47-docx-memory` | 0 | needs child processes and their load (`56px7a`); measured once, below |

Added: headings, moves, changes and boxes inside notes and headers, links in notes and fields, tab stops, resuming by cursor, a source lost at every read, 200 damaged files, places judged by `checkExtentBounds`.

## Notices

`bqenb8` (`nydctk4qt`): met for Word and cited in `index.ts`; it stays open for the other readers. `2nan1z` and `xycnc7` are not this unit's.

## Where it differs from the old reading

1. Tab stops in a paragraph's properties are no longer read as tabs, and a non-breaking hyphen is a hyphen.
2. Text moved with changes tracked is a deletion where it was and an insertion where it went; the old code read it twice as body.
3. A box's words are in its innermost box only. Boxes, deletions and links inside notes, headers and comments are read; deletions there were lost before.
4. `HYPERLINK` fields are links. An address and its place written apart are joined with `#`.
5. A bookmark between paragraphs names the next one, not the one before.

## Decisions

1. **A paragraph in a cell is `table-cell` even when styled a heading**, since the contract ties `cell` to that kind. *Cost:* headings in layout tables are not marked.
2. **The Title style is a heading of level `null`;** a style the file does not define is judged by its id (`Heading1`).
3. **Limits are counted for each section, not for the document**, so reading in pieces and at once refuse alike. This differs from the "one `Gathered` a document" in the package's `CLAUDE.md`.
4. **Resuming past the body reads the body once more**, for where notes hang. *Cost:* one scan in each new process.
5. **Deletions and boxes of a side part follow it in its own section;** the body's come last.
6. **Counts of a body that breaks off are `null`**, and so is a paragraph count of zero (`2j973e`); no tables is zero. `facts.parts` is `null` when the images could not be read, or a true image would be refused.
7. **A table is at least as wide as its widest row**, whatever grid it declares.
8. **Unread pictures and parts are listed up to 4,096 each**, the rest as a count.
9. **Every address a relationship names is a link**, though `active` lists the ones a program follows too.

## Changes other units must make

- **Spine, `src/pager.ts`:** `unread.push(...read.unread)` throws for very long lists (engines limit the arguments of a call); decision 8 avoids it here. Use a loop.
- **Spine, `src/pager.ts`:** it holds a section's elements beside the units made of them. Measured under Node: 200,000 short paragraphs (25 MB of XML) read within 100 MB of heap; 80 MB of XML with about 60 million characters ran out at 128 MB and passed at 160 MB. That is inside the published limits and a Worker has 128 MB. Drop the elements once cut; if that is not enough, `office.decoded_chars` or the section size needs a decision.
- **Spine, `CLAUDE.md`:** decision 3. `sameName` is written in `office/active.ts` and again here; export one.

## Questions (recommendation followed meanwhile)

1. `8ghvb1`, technical: a symbol font's own characters (Wingdings check boxes) have no meaning as text and are left out **with nothing stated**, as no `UnreadCode` fits. *Recommend* a code `symbols-unread` with a count.
2. `vkfdk1`, technical unless the coordinator reads it as Bob's: text formatted as hidden is read as body, unmarked, as before. *Recommend* widening `Unit.hidden` to a paragraph wholly hidden.
3. `x48v7a`, technical: automatic list numbers ("3.", "(a)") are not in the file's text, so a cited clause lacks its number, and pictures' alternative text is not read; both as before, and neither is stated. *Recommend* a later unit for each.

## Fixes

22 December 2026, on the findings of `readers-docx-verify.md`. 20 fixed, 3 left to the spine (V10, V14, V17: real, in files or a contract that are not this unit's), none rejected as untrue. No contract change.

| Finding | Outcome | Why, or how |
|---|---|---|
| V1 | fixed | An address is judged once a relationship, and joined once for each place in it; joined text is counted against `limit.office.decoded_chars`. 200,000 links to one 60,000-character address: 0.7 s, 68 MB. A field's code is no longer joined a character at a time. |
| V2 | fixed | `structure()` counts what all stories hold together, besides each part's own count. Paragraphs are not in it, since they are let go. 14 parts of 249,000 links are refused in 0.8 s. |
| V3 | fixed | One map from a bookmark's name to its place, made once, with yields. 6,000 parts and 230,000 links: 1.9 s. |
| V4 | fixed | Names, ids, authors, dates, initials, styles, addresses and anchors are counted as characters, in the styles part too. |
| V5 | fixed | Text marked deleted outside a deletion is a deletion of its own, with no author. |
| V6 | fixed | A change that holds text is kept at its paragraph; between two paragraphs, at the next. |
| V7 | fixed | A part whose root never closes is stated `markup-unterminated`, and a body's counts are then not known. Side parts and styles too. |
| V8 | fixed | Images are looked for in the whole package. This includes a thumbnail, which the container holds. |
| V9 | fixed | A part the text shows and the package lacks is stated `part-unreadable`, `part-absent`, at its place; an embedded one is also a link, `target-absent`. One no text uses is not stated: producers leave such entries behind. |
| V10 | not fixed here | Real; `src/office/parts.ts` is the spine's (below). |
| V11 | fixed | A cell past the grid is told by its table alone, and a table wider than the grid has no count of columns. |
| V12 | fixed | A continuing cell is the one the next merges into, and one marked both ways falls to whichever merge is there. |
| V13 | fixed | A link that closes with no run in it is at its paragraph. |
| V14 | not fixed here | Real; `test/open.test.ts` is the spine's (below). |
| V15 | fixed | One function answers the paragraphs for the totals and the facts. |
| V16 | fixed | Drawn words are a `text-box` unit of the paragraph that holds them. |
| V17 | not fixed here | Real; needs a new `UnreadCode`, the spine's contract (question 1 above). |
| V18 | fixed | A picture is matched to its box, and stated at the box's place. |
| V19 | fixed | A comment marked in a side part hangs where that part's piece hangs in the body. Side parts are read again only where a comment is marked nowhere in the body. |
| V20 | fixed | `DDE`, `DDEAUTO`, `LINK`, `INCLUDE`, `INCLUDEPICTURE`, `INCLUDETEXT` and `IMPORT` are `external` in `active`, their type the field's name, as an OpenDocument link's is its element's; an address fetched is a link too. No new kind was needed. |
| V21 | fixed | Styles past a limit are stated and the text is read; the structure states what the units do. |
| V22 | fixed | Tests for characters by names and by joined addresses, for a side part's and the styles' limit, and for what the structure holds in all. |
| V23 | fixed | The part's name keeps its type from `WordParts`; no cast. |

Tests: 13 added, 36 in `test/docx.test.ts`. Package run: typecheck passes, 169 of 170 tests pass; the one failure is V14's. Decision 3 now holds for the units alone: the structure is counted for the whole document as well.

Changes the spine must make:

- **V14, before the merge:** remove `"docx"` from `ABSENT` in `test/open.test.ts`.
- **V10:** `spelledIn` in `src/office/parts.ts` calls `memberRows(file)` for each damaged part. Keep the listing for each opened file (on `OfficeFile`, or a `WeakMap` by it); `embeddedLinks` then shares it.
- **V17:** a code `symbols-unread` with a count in `UnreadCode`. `symbolOf` in `src/docx/story.ts` is where the reader would count.
- **V7, for the other office readers:** `Scanner.unterminated` tells only a cut inside a tag. If the scanner tracked its root's close, no reader would need its own check.

Seen and left: text in no paragraph at all (`w:t` straight in the body, which the format forbids) is in no unit, as before.
