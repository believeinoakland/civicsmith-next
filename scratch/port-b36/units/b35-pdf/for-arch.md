# For Arch, from the paper on PDF pages not read and words struck out (paper.md beside this)

## Fold 1, with unit A: `jnzxdh`, full text
Title as it is: Text is produced in up to three tiers, each run on its own condition
> Text is produced in up to three tiers. Tier 1 runs in the main program, always. Tier 2, the PDF worker, runs when tier 1 left any character of a page undecoded that it may read, however much of the rest was decoded; it is asked for the range of pages that page is read with, and tiers merge page by page. Tier 3, the OCR worker, runs when a page has no text layer, or when a member asks for one picture that stands beside a document's text, and only where the file is not encrypted. Words that no tier reads, as those of a note or a filled-in field laid over a PDF page, call none: the page says that it was not read whole, and is never counted as blank.

Changed: the condition of tier 2 (was: "runs when tier 1 left more undetermined than it decoded"), and the last sentence.
Why: weighed over up to 100 pages, one page's holes never counted; 260 pages of 12 real papers were never sent on (`ndv66jegx`). An empty-looking page whose words stand in a note let "nothing was found" be said (`nvdt7bzcp`).
Owes: `found/reading` (condition, and the mark never sends a page on), `found/formats-pdf` (the mark). Nothing of `fleet/pdf-worker`, `fleet/ocr-worker`, `intake/acquisition`, `intake/text`, which cite it: [].

## Fold 2, with unit B or C: a new rule beside `bd73hs`, draft
Title: Words that a line is drawn through are told as struck out, and where it can't be told, that is said
> The words of a PDF page through which a line is drawn stay in its text and are told as struck out, wherever they are shown, quoted, found or given to an AI. A line that may be a table's rule or an underline is told as undetermined. A paper read before this was looked for, and a scan, say that it was not looked for, and never that nothing is struck out.

Owes: `found/formats-pdf`, `fleet/pdf-worker`, `found/reading`, `intake/acquisition`, `intake/text`, `slice/assistant`, `slice/find`, `ui/document`.

## Your conditions
- Unit A alone before S, P1 and 1426: yes. Due: found/formats-pdf, found/reading, and one file of found/redaction (test/find.test.ts). None lies in, or rests on, what br-p1-u7 or arch47-ai change.
- Lower half of nnpt4s11r: today's readers of `PageText` get the same answer, but app/plane, edge/words, intake/interpretation and ui/document come due anew. So it waits until both are on main.
- A mends the notices' `found/*` part; nnpt4s11r should name `intake/text`, not `intake/source-parts`, which holds no words of papers.

## Questions, each with my recommendation
1. **A page of drawn lines alone** (words turned to outlines, plans) still reads as blank after A. (a) leave it, with a notice; (b) mark every page with no text that paints anything: also blank pages with a ruled border, and the OCR worker reads pictures, not drawings. **Recommended: (a).** It is the one page left that A can't keep from counting as blank. A figure for a threshold would need a measurement, which is Bob's to allow.
2. **Reviewers' comments** (`/Contents`) are told though they aren't printed on the page. Otherwise a comment's words are in the file and nobody says so; a Word file's comments are listed. Costs marks on reviewed papers alone. **Recommended: told.**
3. **Should unit B merge as soon as P1 and 1426 are in, or with unit C?** Alone it makes 9 suites due and tells nobody anything. **Recommended: built when somebody is free, merged with C.**
4. **Older papers:** is a page that was never sent to the fuller reader offered to be read again, in C? **Recommended: yes, offered** (by `repairsOf`), never read by itself.
5. **A reviewer's strike-out told as the drafter's is?** Telling them apart needs a third word. **Recommended: alike**, until somebody misses it.

## Notices to raise once A lands (none raised by me)
1. fleet/pdf-worker: in an encrypted PDF nothing tells of words in notes and fields. Its pages already say their pictures can't be listed, so it is never "read whole". Weight 2.
2. found/formats-pdf: which box of a PDF form is ticked isn't told. Weight 2.
3. found/formats-pdf: question 1's page, if (a). Weight 3.

## Not settled
The PDF standard couldn't be opened here (opensource.adobe.com is blocked). The paper holds the format against pdf.js 6.1.200; two claims marked [not held] are left: `/Contents` of links and fields as a description, and Word's way of drawing a strike. The bands' figures are chosen and not measured. Only the first touches unit A.
