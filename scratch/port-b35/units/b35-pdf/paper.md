# PDF pages that weren't read, and words struck out (nvdt7bzcp, ndv66jegx, nnpt4s11r)
Drawn by reading main 59dbb3d0aa. Nothing was built or run, nothing measured; figures of papers are the notices'. Line numbers are main's.
**What the format's facts are held against.** The PDF standard couldn't be fetched (opensource.adobe.com isn't among the hosts this session may reach). They are held against pdf.js 6.1.200, as `unpdf` 1.8.0 (our pin) ships it, its code and its types (marked [J]), and against what our code already cites of ISO 32000-1. What neither shows is marked [not held]: the builder holds it to the standard before building unit B.

## The cut
- **Unit A, pages never read: alone, now.** `found/formats-pdf`, `found/reading`. No contract type changes, comments alone. Notices nvdt7bzcp (but for encrypted papers, ruling 9) and ndv66jegx.
- **Unit B, struck words, lower half: waits.** `found/formats-pdf`, `fleet/pdf-worker`, one field more. Whoever reads `PageText` today gets the same answer as before (see "Present users"), so Arch's first condition holds. The second doesn't: it makes suites of P1 and 1426 due anew. So it merges once both are on main. I'd hold it until the upper half is ready: alone it tells nobody anything, and its 9 suites would be due for that.
- **Unit C, upper half: after S, P1 and 1426.** `found/reading`, `intake/acquisition`, `intake/text`, `slice/assistant`, `slice/find`, `ui/document`, `edge/words`. NOT `intake/source-parts`, which the notice and the outline name: that package is the locked part of a copy (who gave the team something) and holds no words of a paper.

# Unit A
## Rulings
1. **The fuller reader is asked for a range wherever one page of it has a character that it may read and tier 1 didn't.** Marks are no longer weighed against letters. Tradeoff: the whole range of up to 100 pages is sent, not the one page; sending single pages would need another step and another way of cutting a range. By the notice 189 ranges become 202, and with ruling 4, 141. Each page's winner is chosen as today (`0aqrrp`), so a page tier 1 read whole can't change.
2. **That goes for damaged pages too** (`page-unreadable`, `text-extraction-error`, `page-over-bound`, a stream that didn't decode). Today one such page among good ones is never sent on, though src/pdf.ts:77 of acquisition says it is marked "so that the PDF worker is asked for it".
3. **With no PDF worker installed, every such page is owed** (`no-pdf-worker`), where today one page's hole among much text is settled. More papers say "may be read later"; that is true of them (`cacyfj`).
4. **A simple font's code is one byte, whatever its map writes.** [J: `charsToGlyphs` reads by a code map where the font has one, and else one byte a sign; only composite fonts are given one.] Never without 1. Tradeoff: none found; a code the map lacks stays marked.
5. **Words laid over a page are told and not read.** One mark a page: `form-text-unread`, count 0 ("how many isn't known"), with `rect`, the box around all such places. The same reason without `rect` stays the nested form it is today. By `rect` it is known that no reader of ours reads it. Tradeoff: a reason of its own would be plainer, but `MarkerReason` is used by 17 packages, among them `edge/words`, `slice/renditions`, `ui/case` (P1) and `intake/interpretation` (1426), and A would then wait. Its words, "because a part of the page could not be read", are true.
6. **Which of them are told:**
   a. A form's field of text or choice (`/FT` Tx, Ch, its own or its parent's) whose `/V` has a letter. Not by its look: an unfilled one may state an empty look. In the one real form at hand (test/fixtures/f1040es.pdf) 110 text fields stand, none filled: none is marked.
   b. Any annotation but Link, Popup and such a field whose normal look (`/AP /N`, by `/AS` where it has states [J: `setAppearance`]) shows text or can't be read through: a stamp, a typed note, a signature, a watermark.
   c. A note of a reviewer whose `/Contents` has a letter: Text, FreeText, Line, Square, Circle, Polygon, PolyLine, Highlight, Underline, Squiggly, StrikeOut, Stamp, Caret, Ink, Redact (the list of found/redaction src/pdf/kept.ts:423 without Popup). Of a link or a field `/Contents` describes it for people who can't see it [not held], so it isn't asked there.
   d. An annotation that can't be reached, or one not come to because the bound on the work was spent: told, for it can't be said that it has none.
7. **Not told:** links; highlights and lines without a comment; empty fields; buttons and check boxes (`/FT` Btn); what is hidden (flag 2), or is neither seen nor printed (32 without 4) [J: flag values]. Tradeoff: which box is ticked is then still not told of a form. That is no word one searches for, but a loss: for-arch, notice 2.
8. **Such a mark never sends a page anywhere, never makes tier 2 win or lose one, never keeps a scan from the OCR worker, and outlives tier 2's text.** Without this last, a page sent on for one bad letter would come back "whole" with its note forgotten.
9. **Encrypted papers:** only the PDF worker reads them, and it isn't asked for annotations (`annotationMode: 0`). Nothing tells of notes there. But each of their pages with text already says that its pictures can't be listed, so no such paper is ever "read whole". Left so; a notice.
10. **A page of drawn lines alone** (words turned to outlines, a plan) has no text, no mark and no picture, and reads as blank. Nothing here tells it from a page with a ruled border, and a threshold would be a guess. Told plainly: after A this page is still counted as blank. for-arch, question 1.

## Every place that says nothing found, no text, blank or a count
| Place | Today | After |
|---|---|---|
| `unreadOf` (reading pages.ts:104): null = read, or nothing on it | null for a page with its words in a note | `undecoded`, settled |
| `pageRecord`, `countersOf`, `wordsOf` (total) | counted read, total told | skipped; total `null` |
| `completenessOf` | "whole" though a page has holes beside its text (test :226) | the same. Nobody outside the package reads it (searched): `intake/text` works out its own. Left, named here |
| `pagesScope`, what a recognizer is told | "all of it" over an empty-looking page | not over such a page; a page read in part still counts, since a scope names pages |
| `missingOfPage` -> `completeOf`, `isMissing`, `noChain`, `readAt`, `pagesStand` (intake/text, no change) | nothing missing; `no_text` | "page unread" or "page in part"; `not_transcribed`. All of Find, looks, the page list and the assistant take it from here, so `no_text` and "nothing was found in all of it" go |
| `isLookedFor` (links, pictures) | unchanged | unchanged: links were looked for |
| `picturePages` | a scan | still a scan under a note (ruling 8) |
| ui/document | nothing | "Page 4, in part: some letters could not be made out". Not apt for a typed note; better words are unit C's |

## Lines to change
`found/formats-pdf`:
- **src/fonts.ts:261-262** `width: isType0 ? (width ?? 2) : 1, spaces: isType0 ? spaces : null`; the comment at :225.
- **src/laid.ts, new, ~75 lines.** `laidWords(doc, pageIdx): Promise<Marker | null>`. `/Annots` absent or empty: null; not an array though something is there (`isLost`): mark. For each: `spendStep`, `dictOf`; null: told. Subtype Link or Popup: on. Flags by ruling 7. Widget: `FT`, `V` up the `Parent`s (`REF_HOPS_MAX`): Tx, Ch by `V` (string, or array of them, by `textIn`), Btn on, the rest by look. The look: `showsText(doc, { Contents: N, Resources: N.dict.Resources })` of src/pages.ts:195, which goes into nested forms and answers null where it couldn't; told unless `false`. No second walker. `WORK_SPENT` is caught: mark. Box: `inheritedBox(doc, map, "Rect")`; where none is readable the page's visible box, else `[0,0,0,0]`.
- **src/reading.ts:340** after `extractPageText`: the mark goes last into `res.undetermined`, by `linked`, whose cache `linkCount` has just filled, so nothing is parsed twice. **src/text.ts:845** (the whole reading): by a part of its own, `doc.within()`, so that what it spends takes no later page's text. Both after the test for `no-text-layer` (:779), which asks for no marks. Neither notes anything: a note would make `found/redaction` refuse (`isCutShort`).
- **src/images.ts:** nothing. Count 0 leaves `markImages`' figure of glyphs (:623) as it was.
- **src/page-source.ts:606** a page cut out alone keeps `/Annots [null]` only where one that isn't a Link or Popup is among the first 200, or can't be read. Otherwise every page of a large paper with links would be marked. That `null` is then told by 6d: of such a page it can't be told what lies on it.
- **contract.ts** comments: `form-text-unread` (:402), `Marker` (:431), `PicturePlaced` (:791 "only where it had no annotation but links").

`found/reading`:
- **rules/tiers.ts:** `isLaidOn(mark)`: `form-text-unread` with a `rect`. `isUndecoded(mark)` moves here from account.ts:104: no picture's, no word gap. `isForPdfWorker(mark)`: undecoded and not laid on. `needsPdfWorker` (:65): `pages.some(p => p.undetermined.some(isForPdfWorker))`. `isBarePicture` (:32) lets `isLaidOn` by. `admittedBy` (:100) leaves it out. `mergePdfWorker` (:144) keeps it beside the pictures' marks.
- **machine/pages.ts:** `isForPdfWorker` for `isUndecoded` at :100 (`lacksText`), :208, :461, :535. Not at :114 (why unread), nor pictures.ts:163 and begin.ts:78 (gap): there the words are missing.
- **machine/account.ts:104** is taken from tiers.ts.
- **contract.ts** comments: `needsPdfWorker`: "Whether tier 2 is asked for these pages: where any of them has a character undecoded that it may read, however much of the rest was decoded. A picture is none, nor is what is laid over a page (`form-text-unread` with a `rect`), which tier 2 doesn't read either." Also `"undecoded"` (:136) and `noPdfWorker`. Both CLAUDE.md.

## Cases
New, in two small files (`formats-pdf/test/laid.test.ts`, `reading/test/rules-laid.test.ts`):
1. A page whose only words stand in a Stamp's look: one mark, count 0, its rect. 2. The same one form deeper. 3. FreeText with `/Contents` and no look. 4. A field with `/V` at its parent: told; empty `/V` with a look of `() Tj`, a Btn with a caption, flag 2: none. 5. Link with `/Contents`, Highlight without: none; with: told. 6. A scan with a note: `no-text-layer` and the mark. 7. `/Annots` naming nothing: told. 8. Range and whole reading give the same marks. 9. A cut page: Link alone, no mark; a Stamp, mark. 10. TrueType with a two-byte map: read by single bytes, its widths kept.
11. One mark among 100 good pages: asked; a laid mark alone: not. 12. Tier 2 wins a page with both marks: the laid one stays. 13. Laid alone, and tier 2 offers more glyphs: tier 1 stays. 14. A scan with a laid mark is a picture page. 15. Worker failed: the page with a laid mark alone is settled, the other owed. 16. No worker: the same.

Old ones made untrue or needing an answer:
- reading rules-tiers.test.ts:8-14 (7 marks against 7 glyphs is now true), :21, :27 (now true); their titles.
- reading machine-pages.test.ts:155 (comment alone); :219-221 (`few`: page 5 is now owed `no-pdf-worker`); :226-229 (no "pdf-worker" reader is given: give one that answers `undetermined: 1`, text of no more glyphs; total stays null).
- formats-pdf picture-places.test.ts:80-97: page 1's only annotation is a Link, so the cut page now tells its picture (`told` 1, not undefined).
- Read before the first run: work.test.ts:30-72 (360 large links: nothing may be parsed once more), range-yield.test.ts:98-125.

## Older papers, and who loses
No paper is read again by itself. Of papers read before, 260 pages in 12 of the notice's 223 have marks and were never sent on, 16 in 2 look empty. A member who asks for all of the paper again (`again: "whole"`) gets both; nobody is offered it, since these pages are settled. Unit C: a kept record with such marks and no `pdf-worker` in `triedBy` is owed, which `repairsOf` then offers by itself (~6 lines in intake/text missing.ts). Of an old page with no mark nothing can be told but the build that read it.
Nobody loses words: tier 2 takes a page only with fewer failures and more glyphs. A page read anew may be worded otherwise by tier 2; what was cited from it is then marked stale, as today. **Nothing turns firmer** but where words were truly read: "whole" becomes "in part" (A5), never the other way without the fuller reader having decoded the page.

## Suites due, unit A
By the record of passes (tools/build-cache README: comments of a contract don't count): **found/formats-pdf, found/reading.** By worker.md's rule: **found/redaction, test/find.test.ts alone** (:342 has a TrueType font with a two-byte map; its expected answer stays by my reading). No case of intake/acquisition, intake/interpretation, intake/file-safety, intake/text, slice/renditions, fleet/* has a laid note, a two-byte simple font or a page decoded in part (searched), so none is due.
Neither branch changes any of the three, and none of them rests on a package that br-p1-u7 or arch47-ai changes (worked out with the canon's `usesOf`). So A may merge before P1 and 1426.
**Size:** ~135 lines, ~180 of cases; 2 packages.

# Unit B (drawn to be built; waits)
## Contract text
`found/formats-pdf`, beside `LinesPlaced`, in `PdfRangeReading.text` and not in `PageText` (so redaction and renditions, P1's, aren't due):
```ts
/** Words of a page that a line is drawn through: where each such stretch begins and ends in the page's text (UTF-16
 *  units, never past a line feed), in order, none over another. `struck`: a thin level line crosses the middle of its
 *  letters and ends with them, or a strike-out laid over the page by a reviewer covers them. `untold`: a line crosses
 *  them and whether it strikes them can't be told. The text holds the words all the same. An empty list says that the
 *  page was looked through and has none; `null` that it can't be told of this page: its letters' places aren't known, its
 *  words are an unseen layer over a picture, or what is laid on it couldn't be read. An underline, a table's rule and a
 *  bar that covers words are no such line. */
export type StruckPlaced = readonly { readonly from: number; readonly to: number; readonly is: "struck" | "untold" }[] | null;
//   PdfRangeReading.text:  readonly struck?: readonly StruckPlaced[];   // in the order of `pages`; left out by an earlier build
```
`fleet/pdf-worker`, `PageText`:
```ts
 *  `struck` says which words of the text a line is drawn through, as `StruckPlaced` of `found/formats-pdf` does. A
 *  worker of an earlier build leaves it out, which says that nobody looked, never that none are struck. Empty for a page
 *  without text.
  readonly struck?: readonly { readonly from: number; readonly to: number; readonly is: "struck" | "untold" }[] | null;
```
## By what rule
An em is the letters' size on the page, heights are from the baseline along the letter's own up. Anchors: pdf.js draws a StrikeOut at half the height of its box, an Underline 1.3 points over its foot [J]; our own line box goes from -0.25 to +0.75 em. The bands are chosen, not measured.
| A painted path | Is |
|---|---|
| stroked straight segment, or filled rectangle, level with the letters (leans under 0.05 em over them), at most 0.12 em thick, middle at 0.2 to 0.5 em, over at least 70% of a letter's advance, and ending within 1 em of the struck letters' ends on that baseline | `struck` |
| the same, but reaching further past the words (a table's or a chart's rule, a form's line that the words slipped onto); or 0.12 to 0.3 em thick; or its middle at 0.1 to 0.2 or 0.5 to 0.65 em; or on a layer (`/OC`) that may be off | `untold` |
| middle under 0.1 em | underline: none |
| middle over 0.65 em | a rule or border over the line: none |
| thicker than 0.3 em | a bar or a highlight: none. That words stand readable under a black bar is another matter (`found/redaction`'s) |
| not level; curves; white | none |
Several pieces end to end on one height count as one line (Word draws one for each run [not held]). A line painted under a clip that cuts it away is still counted: an error toward telling. Text rendering mode 3 (unseen letters over a scan): the page is `null`. So a scan never says "none struck"; `fleet/ocr-worker` gives no field at all.
Strike-outs laid on by reviewers: subtype StrikeOut, not hidden, letters whose middle lies in a `/QuadPoints` box (`rect` where it has none). A reviewer's strike is a proposal, a drafter's the act; both are told alike, as words with a line through them.
## Where
- **found/formats-pdf src/struck.ts, new, ~130 lines;** text.ts: path operators `m l re h S s f F f* B B* b b* n w`, colours for white alone, `Tr`, and `q/Q` keeping width and colour; each letter's start, end, em and place in `pieces` in typed arrays, let go at once on a page with no thin level line; over 250,000 letters `null`. Places move with the two `replace`s at the end (:773-774).
- **fleet/pdf-worker src/struck.ts (the same rule) and engine.ts, ~190 lines.** Settled from the engine's code, which the outline left open: `constructPath` has `[operator, [Float32Array], minMax]`; in the array 0 is move (2 numbers), 1 line (2), 2 curve (6), 3 quadratic (4), 4 close; `re` comes as such a path. Coordinates are in the space of the moment, but where the engine folded a `save transform path restore` into one, they are already moved: so the matrix is followed through `save`, `restore`, `transform`, `paintFormXObjectBegin/End` and nothing else need be known. Colours come as `#rrggbb`. `getTextContent` gives stretches and no letters, and joins runs, so a stretch's share can't be told from it: letters are placed from `showText` by a text matrix of our own and matched to the items in order, white space left out; where they don't match, `null`. Undecoded letters taken out and `normalizeUnicode` move places: normalized item by item, and where that differs from the whole, `null`. StrikeOut by `getAnnotations()`: `annotationType` 12, `quadPoints`. A page cut out alone: `null` where `/Annots` holds `null`.
- client.ts `pageOf`: takes the field, and holds it to the text, as `isPlaces` does.
- CLAUDE.md of both: a change to the rule is made in both.
## Present users, until unit C
| Who | What becomes of it |
|---|---|
| found/reading `mergePdfWorker`, `takePages` | pick `page`, `text`, `lines` by name: dropped. Same record, units, digest |
| intake/acquisition src/pdf.ts `rangeOf`, `readCut`; workers.ts:62 | builds by name: dropped; the worker's pages are handed on whole and dropped one step later |
| intake/interpretation links.ts; fleet/pdf-worker read.ts | read links; page counts |
| app/plane, edge/words, ui/document | hold the type through others', read nothing of it |
The text is letter for letter as before, so no digest, citation or search changes, and nothing is firmer or softer. An old worker beside a new program: field absent. A new worker beside an old program: its client leaves the unknown field out.
## Cases
Each row of the rule once in both readers; a word struck in the middle of a run; a line painted before its words; in a form with a matrix; a turned page; a table whose rule touches nothing: `[]`; letters without widths: `null`; mode 3: `null`; StrikeOut with two boxes; line feeds collapsed before the stretch; client: absent, `[]`, out of the text, over a line feed. Old: worker.cases.ts wherever a page is compared whole gains `struck: []`.
## Suites due, unit B
fleet/pdf-worker, found/formats-pdf, found/reading, intake/acquisition (rests on interpretation: 1426), intake/text, **intake/interpretation (changed by 1426)**, **app/plane, edge/words (changed by both)**, **ui/document (rests on both)**. On `PageText` of formats-pdf itself found/redaction and slice/renditions (P1) would come on top. So B waits for P1 and 1426.
**Size:** ~360 lines, ~220 of cases (the notice guessed 200 and 150: the worker's letters weren't reckoned).

# Unit C, in outline
`LadderPage.struck`, going with the text of the tier that wins; kept on `PageRecord` (absent: nobody looked, as of every paper read before; `null`: can't be told); acquisition's `rangeOf` hands it on for cut pages; intake/text gives it with a unit, a passage and a quote, moved into the run's text; the assistant gets struck words marked in place and a line where it can't be told; Find marks a hit that stands in them; of a scan it says that lines through words aren't seen. Until a paper is read again, absent is told as "not looked for", never as none. ~300 lines. It also takes ruling 5's better words and the older papers of unit A.
