# Port report: units P and F (a web page's and a photo's places; a ranged PDF's text layer's maker)

Units P (`found/passages`) and F (`found/formats-pdf`) of `readers-contracts.md`; branch `claude/readers-places`.

## What was done

- **P**, `passages/src/bounds.ts`: a `doc-para` is a place in a `web-page`, bounded by the paragraph count and run as in any document; every other place there is still refused `extent_wrong_container`, a comment anchored at a paragraph included. A `pdf-page` is a place in an `image` document, page 0 only: any other page is `extent_outside` with the figure 1.
- **F**, `formats-pdf/src/reading.ts`: every `PdfRangeReading` carries `producer`, equal to the whole reading's `text.producer`, for ranges of no pages and encrypted files too. It is read once for an opened document, with its title and page boxes.

## Tests

- Old tests: the relevant ones (`content/grammar`, `content/converts-extent`; the producer cases of the PDF reader) came across with each package's first port. Newly kept 0, dropped 0. The old screens' tests cite a web page's paragraphs, which agrees with P.
- Added 3: a web page's paragraph; a standalone image's one page; the maker on every range. Two extended: the web page's refusals now cover every other place kind (its `doc-para` case turned, as the plan says), and the kinds each document holds gain two.
- Results: `found-passages` 51 of 51. `found-formats-pdf` 191 of 192 in the one full run; the failure was the new test's own fixture (an unreferenced encryption dictionary in the unencrypted files, which the reader's recovery scan finds). The fixture was corrected and only its file rerun, 4 of 4. Biome is clean, and every dependent of both packages type-checks.

## Contract changes

| Item | Change | Users |
|---|---|---|
| `PdfRangeReading.producer: Producer` | added (question 2) | `found/reading` (`PagesAnswer.range`); no code builds one elsewhere |
| `checkExtentBounds`, `ExtentWrongContainer`, `DocumentFacts`, `PdfPageExtent`, `ExtentKind` | doc comments only: a standalone image's page 0 is a place (question 4); no type changed | `DocumentFacts`: `found/formats`, `found/reading`. `checkExtentBounds` and `ExtentWrongContainer`: none yet. The extent's types: `found/formats`, `found/text-chain` and the substrate packages that hold passages; nothing to change there |

## For other units

- **M** (`found/reading`): `PagesAnswer.producer` repeats `range.producer`, and its "`null` where the caller cannot say" no longer arises for tier 1. Drop the field and read `range.producer`, or have `local.ts` fill it from there.
- **R**, **M**: `pageUnits` places a standalone photo's text at `pdf-page` 0 with no `rect`.

## Notices taken

None: `canon notices` lists none open for either package.

## Decisions (technical)

1. **An image document is one page whatever count is held.** *Tradeoff:* a scan of several frames (TIFF) has no place past its first until a reader produces one.
2. **A page past 0 of a photo is outside the document**, not the wrong kind, so the refusal carries its figure (`5fyehr`). *Tradeoff:* none seen.
3. **A region of a photo's page 0 is admitted as undetermined** (`page_box`), since no box is held (`g89895`). *Tradeoff:* a photo has no PDF user space, so such a rectangle cannot be drawn; readers should state none. Refusing it would need a code of its own.
4. **An `image` extent by page stays a PDF's.** A photo cited as its own bytes is the whole document.
5. **`producer` sits on the range, not in its `text`**, beside the other facts of the document. *Tradeoff:* the whole reading states it in `text`, so the two paths differ.

## Questions (technical, for the coordinator to fold; followed as recommended)

1. `1p1nf9` and `ctbwte` still say a web page yields no positions. Recommend the wording in `readers-contracts.md` ("a place in a web page is a paragraph of its visible text; any other is refused by name"). The code's citations of `1p1nf9` then need its new title.
2. No entry says where a standalone photo's text is placed. Recommend one beside `t6wzfm`: "The text of a standalone image is placed at its one page, page 0". `bounds.ts`, the contract and the new test would then cite it.
