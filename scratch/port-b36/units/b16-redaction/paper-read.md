# n29t204p9: the paper read blind (main a632f5adb; nothing run, no code written)

**Verdict: build, by the rule in section 3, which is the paper's with the tables taken out, other ways of writing and four leaks added.**

## 1. What stands
- The table of leaks (rows 1-14), against the code. The 1-in-20 danger is real: listing alone leaves an address "covered" that a short list gives away.
- The line closed up, the mark of one length, the test "two originals that differ only in the address give the same bytes". No plainer way holds:
  black from the address to the edge takes the town that `vdyj3p` keeps in sight, and still tells by the words BEFORE (justified, right, centered).
  The page drawn anew loses tables, pictures and look, and shows words that lay hidden under pictures.
- No reach into cases already published. The step in `tables.ts` for stored copies. No new code in `LeftOut`. No question for Bob.

## 2. What must change
1. **No table is closed up.** Setting every column anew moves amounts under other headings (set right, spanning headers, wrapped cells, tables of 100% width,
   where every column depends on every cell), and a published paper could then say what it didn't. The notice allows the other way in its own words: hidden,
   **or in `followed`**. So columns and boxes are listed, always, with no "2.5 heights": a list is seen by the member alone, so it may depend on the width.
   This answers both open questions: an edge by chance costs a needless look, and no amount outside the address's own stretch moves.
2. **Letters are not moved where they stand; they go, and are written again.** The paper gives a letter a new `Tm`, but `q 1 0 0 1 x y cm BT` for each word (Quartz,
   Chrome) leaves the old place in the bytes: x in the `cm`, and its difference in the `Tm`. A clip about a word behind likewise. So the kept words of the line are taken
   out by the machinery there is (waiting `cm`, clips, `Tc`, `Tw`, `Tz` fall away by themselves), and the line is written once, at the place of its first kept letter.
3. **`gs` and marks inside a text flush what waits** (`graphics` ends in `keep`; `markBy` calls `settle`), so `q cm /G3 gs BT (word)` still writes the word's place. Both must wait.
4. **Leader dots and underscores** ("4 Elm St ........ 5"): their number is the column less the address. Forgotten. A run of four or more alike becomes three.
5. **Blanks**: one alone at the start of a centered line keeps its place (`show`, `blanks`). On a closed line all blanks go, up to the line's bounds.
6. **Horizontal stretch written into `Tm`** instead of `Tz` (Ghostscript, Quartz): letters are written as wide as their font says for their height.
7. **The least start as the line's new start is untrue** for a letterhead's right block: "███, Oakland" would land under the left block's name. See 3.4.
8. **Member's own areas stay as they are.** 1224 and the contract say "black exactly as drawn"; the hand is the way out where the rule only lists. Paper's `bySight` part: dropped.
9. **A telephone number** is dropped from `followed` in `slice/renditions` (`covering.ts:334`); the notice names it. The filter goes.
10. "The line's words after the last that fits go": one plain fallback instead of five (3.6).
11. `nv8y23w3r`: **it need not be built for this notice to close.** The notice asks for hidden or listed, and names the screen as another's. But until it is built nobody
    reads the list, so columns are unwarned in fact: it should land before the next case is published. HANDOFF.md:68 calls it "ours", the working list calls it Port's: settle that.
    Its words must change too: "a larger area over the words after it" doesn't hide a fitted column; the whole table or page does.

## 3. The rule, whole
"Size" is the height of the letters by their matrix, one em. Coordinates run along the address's own pen (four directions); across it nothing moves.

1. **The strip** of a covered `extent` place of a PDF page (`isFitted`): from 0.15 to 0.45 em above its letters' baseline, so that lines set close don't meet it. What meets it is on the line.
2. **The stretch.** From the covered letters outward on both sides, neighbor by neighbor. It ends (a **stop**) before: a side of a drawing or a form field (Widget) that stays on
   the strip; an area drawn by hand; or a letter after a gap over 0.4 em that begins a column: the run of letters it begins (to the next gap over 1 em) has a start or an
   end that two or more runs on other rows share, to 0.5 pt. A drawing nine tenths as wide as the sheet is its ground and no stop. Covered places in one stretch are one line.
   Where a hand's area holds the whole place, or it takes no letter of the page's content (a field, a comment), all stays as today.
3. **If nothing else is left in the stretch**, all stays as today: black from stop to stop. Else the line is **closed up**: every letter, blank and link of the stretch goes, and low drawings
   that `isFittedTo` the stretch (told as `drawings`, `links`, `notes`); a clip or a low group's `/BBox` fitted to it is widened to the stops. Its words are then set in the order they stood:
   - each word's letters one after another by their font's own widths, no `Tc`, `Tw`, `Tz`, no slides, no stretch along the line; a letter that overlaps the one before it by more than half
     (an accent, a bold made by printing twice) keeps its offset from it;
   - a gap over 0.15 em is a blank of 0.33 em (the reader breaks words at 0.25); one over 1 em is 1 em, so that two figures of a form's line don't run into one number;
   - a covered place is a mark 2 em long, black, as high as the place, a blank either side; covered places with nothing left between them are one mark;
   - four or more like signs of `. _ - … ·` become three; letters in mode 3 or 7 are not written.
4. **Where it begins.** Of the stretch's old start, end and middle, the one that most runs on other rows between the stops share (0.5 pt; a tie goes to the start) stays, at THEIR value.
   If none is shared: the least start of the page's runs between the stops, or a tenth of the sheet where there are none.
5. **`followed`** lists a covered place where any of these holds: a stop on either side; the place kept by 3.4 is shared by one run alone; the start kept isn't the page's leftmost (a block set
   right may be as wide as its longest line); a slanted line; a low drawing or comment close behind, as today (`isFollowed` without its letters). For lines of 3.3's first kind too.
6. **Fallback, the only one: the whole stretch goes and is black from stop to stop**, town and all, and nothing is written. Where: a picture lies beneath the stretch; a letter from a right-to-left
   script; the closed line doesn't fit between the stops; the page is cleared by sight; a letter without its record (3.7) or a matrix that can't be inverted. A slanted line stays as today, listed.
   Never a refusal that wasn't one before.
7. **Written in place, for the reading order** (`markedAtGaps` gives up a page's text otherwise): on meeting the stretch's first kept letter in the content, before what waits:
   `[ET] q BT <ink> /Font size Tf a b c d x y Tm <raw> Tj ... ET Q [BT]`, `ET`/`BT` only where the copy stands within a text. One `Tm` and `Tj` for each letter, so that nothing tells how the
   program had cut the line. `Tm` = the place on the page times the inverse of the ctm the copy was last TOLD, which is the ctm as it was when the first waiting thing began to wait.
   After it `isMoved` is true. The mark is drawn at the page's end as now.

## 4. What stays told, for "Not proved"
Where the line broke, and over how many lines the address ran; a column or box (listed); a block all of whose lines are centered or set right about its own longest line, with no lines drawn (listed only by
3.5's third case); a size shrunk to fit; whether a gap passed 1 em or a letter spacing 0.15 em; by chance (one start equal to two others, 0.5 pt) a place that isn't the line's own.

## 5. Build this
| File | What | Lines |
|---|---|---|
| `src/pdf/widths.ts` | runs of the page; stretch, stops, setting, start, `followed`; fallback. Answers areas with `line`: as now, plus `closed` = strip, stops, letters with new places, marks | +190 |
| `content.ts` | `Letter` gets its origin; for letters on a strip alone the record: raw bytes, code, font value, size, matrix, ink (bytes of the last fill colour; `0 g` if set in another content or by none), mode. `show()`: a letter of a closed stretch that no `rect` holds goes WITHOUT `said` (else kept words are sought as removed, and the copy is refused); the line written once (flag on the walk); `use.isCut`, `use.after` for each code written; the font under a fresh name in this content's own `Resources`. `gs` without `/Font` and marks wait. `BBox` of a mark dropped in `withoutWords` | +80 |
| `redact.ts` | annotations that meet a closed stretch go, without their words being sought unless `rect` holds them (fields are stops, so none is lost); the proof | +45 |
| `kept.ts` | on a changed page `/Width`, `/Height`, indents of layout attributes; `/XYZ` keeps page and top, left becomes null; a bead's `/R` the page's box | +10 |
| contract | `Place` extent; `followed`; `LeftOut` comments; "Not proved" as in 4; `najfz6f92`: "of an XLSX" | about 0 |
| `slice/renditions` | `tables.ts`: one step more, `DELETE ... format = 'pdf'`; the filter at `covering.ts:334`; `CoveredCopy.followed`'s comment, with "the whole table or page by hand" | +4 |

About **330 lines of source**, not 190: the paper didn't count the `cm`, the fonts, or the record of a letter. Estimates from reading.

**Order for the builder.** (a) `gs`, marks, `kept.ts`. (b) runs, stretch, stops in `widths.ts`, pure over letters and rectangles. (c) the setting, pure too. (d) writing in `content.ts`. (e) proof, contract, renditions.
Keep the pictures' cut as it is: a fallback has `rect` = the stretch and `black` = stop to stop, but its kept letters too go without `said`. `isCleared` is known only after `sight.settle`, which runs after `withBlack`: settle first, with the areas as asked.
`markBy` settles so that a mark doesn't stand before its own `BT`; when it waits, `ET` may drop the `BT` between a `BDC` and its `EMC`: check that both then stand outside a text.

**The proof**, for each closed line, in place of "nothing in `rect`": (a) the copy's letters that meet the strip between the stops, read by `Shown("marks")`, are exactly those set, letter by letter, each within
0.1 pt; (b) each mark's box is empty, by the walk and by the reader's probe (its link lies on the mark, not on `rect`); (c) no annotation but a field meets the strip between the stops. Else `still_shown`.
The areas not closed are proved as today. Letters are compared by what they say, since codes may be numbered anew after the writing.

**Tests.** New `packages/found/redaction/test/pdf-lines.test.ts`, first and alone, by `pnpm once`. `same(layout, listed)`: a short and a long address give equal bytes; `followed` as said; the words that stay, in order.
1. Town behind; two covered on a line, with and without words between; leader dots.
2. Justified by `Tw`, `Tc`, `TJ`, `Tz`, stretched `Tm`, moves; words before and behind.
3. Set right, centered (each with two other such lines); a lone blank at the start.
4. Each word in `q cm gs BT /Span BDC`, clipped to itself; within a drawn group with a fitted `/BBox`; mark's `/BBox`; `/Width`; `/XYZ`.
5. Upright, and upside down.
6. A table of three rows, one covered, next column fitted at 5 and at 20 pt; an upright rule; a tall box: **listed**, and the other columns' letters at their old places (bytes differ here, and that is what is listed).
7. Two newspaper columns: the other one's words unmoved. A right block keeps its start, listed.
8. Picture beneath; words that don't fit; an Arabic word on the line: black from stop to stop, same bytes, no refusal.
9. An accent set over its letter, and two figures a wide gap apart, read as before.
About 160 lines. Dropped from the paper: tables closed up, blank cells, slant (kept test), `bySight`. No runs of many samples. In `pdf.test.ts` only the cases at 1337, 1372, 1387, 1405 change, and `covering.cases.ts:459` (the
address there has only its town behind: `followed` becomes empty unless something else stops the line). `m.ts` needs no second run: its layouts are the cases above.

**Run**: the new file once; then `pnpm check` for `packages/found/redaction` and `packages/slice/renditions`. The rest is ci's.

**In the pull request**, for the ruling that follows 1224: a line that lost an address isn't point for point as it was; columns are told of, not hidden (for Bob to overturn); hand-drawn areas unchanged.
Left and said there: `app/plane/src/outside.ts:93` drops `followed`, so whoever redacts a paper for release isn't told of a listed place.
