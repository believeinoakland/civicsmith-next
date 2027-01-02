# Fourth reading of br-people-1 (PR 1208), at head 0d8cefab1: STOPPED HALFWAY, passes to Port #32
Read only. No code changed, no commit, no test run. **No leak found so far, but the reading is not whole, so it is no "found nothing".** account-text.md and findings 1 to 3 were NOT opened yet (they come last).

## Read
- canon 6mfsp9, k8jkfx, vdyj3p (as changed today); most of the paper case-people-answers.md (sections 5 to 8 in part only).
- slice/renditions/src: copy-text, covered-text, covering, letters, tables, carrying (from line 100); the contract's diff.
- slice/case-evidence/src: look, said, standing, material, files, LOOK in tables; declare from line 60; the contract's diff.
- found/redaction/src: redact.ts and pdf/redact.ts whole.

## Held, by reading
- `fitted`, `recut`, `markedAtGaps` give out only words of the copy's own file, and marks; never the original's.
- A page of a PDF that a machine read and on which a place asked for lies (page, area, or extent with a page) is in `cut`: nothing of it is told.
- A picture shared by a cut page and an uncut one: pdf/redact.ts (`cutPictures` with `painted`) refuses the copy, unless "allow" is given, which renditions doesn't give.
- Uncut pages are proved to read as the original's (`proveText`), before cleaning.
- One text per file digest: two looks that come to the same file share the first one's `cut` and `untold`. Where they differ, what is told is still what that very file shows (its own text, or a page on which the covering had no effect).
- Migration: the first step of `covered` is unchanged, the second drops `by_hand`. Keys now hold the reading, so old rows are never found by their places. A look from before counts as none (`lists_unsaid`).

## Suspected, NOT settled (take these first)
1. `withOtherReadings` (covered-text.ts) takes the ORIGINAL's words of every uncut page in `unread`, and `unread` holds every page that shows any picture, a logo too, not only unreadable ones. It filters passages by `extent.kind === "pdf-page"` alone, and not by `says === "document"` as `textOfCase` does for a whole document. If `passageParts` (intake/text) gives notes, annotations or other envelope text at a pdf-page place, it would go out. Also for a member's document: the copy is cleaned after its proof, so the original's reading may say what cleaning took out. Look at what `passageParts` returns and what `cleanDocument` removes from a PDF.
2. `extent` and `leftOut` carry the original's `ref`, `element` and `sheet`. Sheet names and doc-part names can be words. Where the copy renames or loses one, does `leftOut` tell it, and does anything print `leftOut` (none seen in a grep of case-checks, which was not exhaustive)?
3. An area marked over a scan whose hidden text layer lies elsewhere: the copy's text leaves the page out (`untold`), but the FILE seems to keep the hidden words, and only `unread` tells the member. Is that said plainly on the screen? Behaviour of found/redaction, not of this change.
4. An edition published or held before this change: `coveredText` now answers `copy_unknown` for its old copy, so `bytesOf` for its `copy_text` answers `file_absent`. Does publication keep its own bytes? No leak, but a file could go missing.
5. A covered slide or shape may shift the numbers of the shapes after it, so that a cite stands at other words. No leak; whether the quote check refuses it was not read.

## Not read
found/redaction beside those two files (office, text, web, cells, words, pdf/content, pdf/kept); slice/case-checks (covered, quoted, settling, calculations, copied, materials); slice/case-document, slice/publication, slice/review-copies, ui/published, ui/case, edge/words; tool/case-checker; intake/text `passageParts`; `cleanDocument`; renditions copies.ts but for a grep; the tests.

## For later parts
Nothing seen in part 1 that rules out items 1180 and 1185, as far as read: `ListsSaid` is an object that can gain fields. The code's citations of 6mfsp9 still have its old title ("and the race or the like stays"), as has the paper.
