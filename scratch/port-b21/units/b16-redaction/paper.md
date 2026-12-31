# n29t204p9: a covered address is told by its width. Paper, no code written

Read whole: contract, `src/pdf/{widths,content,redact,kept,scrub,find,pictures}.ts`, the PDF tests on widths; the callers `slice/renditions`
(`covering.ts`, `copy-text.ts`, `tables.ts`), `app/plane/src/outside.ts`, `ui/case/src/case-home.ts`. Skimmed or searched only: the font files,
`sight.ts`, `graph.ts`. Line numbers are of today's main (a632f5adb). "Measured" = `m.ts` beside this paper: one made-up page with "4 Elm St"
and with "4 Magnolia St", laid out as a program would lay out each; the two copies compared. Told = they differ. No suite was run.

## 1. What is told today

How it works: the letters in the place go, **all others keep their place** (`content.ts:840-887`, a `Tm` where they stood). The black runs from
the neighbour before to the neighbour after, or the page's edge (`widths.ts:63-73`). `followed` lists what begins less than 1.5 capital heights
behind the words (`NEAR`, `widths.ts:11, 109-114`), or stands on a slanted line (`:91-99`).

| # | What tells | From the code | Measured |
|---|---|---|---|
| 1 | Words close behind on the line (", Oakland") keep their place; the gap is the address | `content.ts:880-888` | told, **listed** |
| 2 | Justified line, words before: `Tw`, `Tc`, or word by word moves are the leftover of the line's sum | `tell()` `content.ts:778-789` writes them for the letters that stay; `widths.ts` never asks | told, **silent** |
| 3 | Line set right or centered, words before: where they begin | as 1 | told, **silent** |
| 4 | Next column fitted to the longest cell, 20 pt off | further than `NEAR` | told, **silent** |
| 5 | Upright rule 5 pt behind the words (fitted table with lines) | `isLow` lets no drawing over 3 heights count, `widths.ts:125-128`; it stays by `plainAcross`, `content.ts:1195` | told, **silent** |
| 6 | Box about two lines, as wide as the longest | `isFittedTo` refuses over 3 heights, `content.ts:1185` | told, **silent** |
| 7 | A drawn group (Form XObject) whose `/BBox` fits the words | only `Resources` is replaced, `content.ts:979-980`; `kept.ts:214` keeps `BBox` | told, **silent** |
| 8 | `/BBox` in a mark of the content (`/Artifact <<... /BBox>> BDC`) | `withoutWords` drops `ActualText`, `Alt`, `E`, `Lang` alone, `content.ts:643-649`; the mark outlives its words, `:600-605` | told, **silent** |
| 9 | Structure tree: `/A <</O /Layout /Width n>>` of a cell or figure | `kept.ts:868` drops `BBox` only | told, **silent** |
| 10 | Named place or bookmark at the word behind: `/XYZ left` | `AIM`, `TO_PAGE`, `kept.ts:350-361`, keep all figures | told, **silent** |
| 11 | Scan with a text layer: the black ends at the next word of the unseen layer, and the picture goes on there | `widths.ts:54, 65-70`, `pictures.ts:27` | from the code; listed only if close |
| 12 | Slanted line: the area's height grows with the words | `isSlanted` | from the code; **listed** |
| 13 | Area drawn by a member: black exactly as drawn, letters behind stay | `widths.ts:47`, `redact.ts:308-310` | from the code; **silent** |
| 14 | An article's bead `/R` | `kept.ts:467` | from the code; a column's box as a rule, so weak |

**Not told today** (checked in the code): a line on which nothing stays (measured: same bytes); `ActualText`/`Alt`/`E` on a changed page
(`content.ts:634-649`, `kept.ts:855-867`); a clip, underline or low box fitted to the words (`isFittedTo`, `widened`); comments, links and fields that
reach into the place go whole (`redact.ts:528-588`); which letters went, by fonts and their widths (`font-cut.ts:276`, and its tests).

**The extracted text** tells no width: a gap is one blank whatever its size (`content.ts:385`; the reader of `found/formats-pdf` puts in one
blank likewise), and a case's text has a mark there (`markedAtGaps`, `copy-text.ts`). It tells the place in the sentence, no more.

**Is anybody warned?** No. `followed` is kept and carried by `slice/renditions` (`covering.ts:334`), and `ui/case` shows it nowhere yet
(no use of it in `src/case-home.ts`; `nv8y23w3r` open). So the listed cases too are silent to members today. `app/plane/src/outside.ts:93` drops it.

## 2. How well an outsider can pick

`pick.py`: 80,000 made-up houses on 2,000 made-up streets, Helvetica 11 pt (no kerning counted, which would tell more). All figures are equally
wide, so a width tells the street and how many figures the number has, never the number itself.

| How exactly the width shows | Houses left, median | Streets left |
|---|---|---|
| as the file writes it, a hundredth of a point (1-10) | 323 of 80,000 (1 in 248) | 15 |
| a scan at 300 dpi, 0.15 pt (11) | 1,166 (1 in 69) | 57 |
| a black drawn by hand, 3 pt | 10,320 (1 in 8) | 495 |
| the line's break alone, a range of 30 pt | 51,279 (1 in 2) | 1,461 |

The real danger is the short list. With 20 candidates (the owners of that surname, the houses of one complaint) the exact width names the right
one **93 times in 100**. The tax roll with names and addresses is public in many places, so such a list is easily had.

## 3. The rule recommended: a line that lost words is closed up

> **What a copy shows of a line is worked out from what stays on it alone.** Its words are set again one after another, each covered place is one
> black mark of one length, and nothing on the line keeps a place, a spacing or a size that was reckoned with the covered words.

Hence a test that needs no list of layouts: *two originals that differ only in the address give the same copy, byte for byte.* The package has
that test for lines on which nothing stays (`pdf.test.ts:75`, `:1337`); the rule extends it to all lines.

How, in the walk there is (the first pass in `withBlack` already gathers every letter with its box and pen):

1. **The line.** The letters that stay on the line of a covered place, along its own pen, slanted, upright or upside down alike. It ends at a
   **column's edge**: an upright rule, or a place where stretches begin on two or more lines that lost nothing. It isn't told by the distance from
   the covered words, since that distance is itself the secret.
2. **The setting.** Words go one after another in their own font, size and color, a letter as wide as its font says, one blank between words,
   no `Tw`, `Tc`, `Tz` or slides of `TJ`. The line begins where the page's other lines begin (the least start among lines in that column that lost
   nothing), else at the column's edge. A covered place is a black mark **three capitals long**, whatever stood there. (A gap between two
   words that stay that is wider than 1.5 heights stays one wide blank.)
3. **How it is written.** `show()` already writes a `Tm` and a new `TJ` after a letter that went. A letter of such a line gets its place from the
   setting in place of its own pen. So the words stay in the content's order, which matters: the reader keeps that order (measured, `o.ts`), and
   `markedAtGaps` gives a page's text up where the words come in another. This is why the line isn't written anew at the page's end.
4. **What was fitted to the line** goes with the old places: underlines, grounds, low boxes, links and comments that touch the line go whole
   (told as `drawings`, `links`, `notes`, codes that exist). A rule or ground that runs through the whole column stays. A clip or a group's `BBox`
   that touches the line is widened to hold the column (`widened()` does so for fitted clips today).
5. **What is said of places** on a changed page: `BBox`, `Width`, `Height` and indents of layout attributes go, `BBox` in a content's marks
   too, a bead's `R` becomes the page's box, and `/XYZ` to it keeps its page and top, not its left.

**Fitted columns and boxes (4, 5, 6).** Closing up one row doesn't hide them: the header and the other rows still show where the next column
begins. So where a column's edge, or a tall box's side, lies within 1.5 heights and a cell's margin (say 2.5 heights) behind the *widest*
covered place of a column, **the table's rows are closed up together**: each column becomes as wide as the widest of what stays in it, or the
mark; the rules between columns and the grounds of cells go, the rows' order, cells and level rules stay. Blank cells stay blank, since a column
keeps its own start. Told as `drawings`.

**Scans.** A picture can't be closed up. Where a picture lies beneath the line, the black covers the line from column's edge to column's edge, and
the unseen letters there go too. The town on that line is lost.

**A member's own area** (`bySight`): where it takes letters that show, the same rule. `redact.ts:308` counts such a place as fitted, one line. On a
picture it stays as drawn, since the line can't be told there, and is listed in `followed`. An `area` not in `bySight` stays as it is
(`intake/withholding`, whose member sees the page as they mark it).

**What the rule can't handle covers more, never refuses:**

| Case | What happens |
|---|---|
| Closed-up words don't fit their column | the line's words after the last that fits go, black to the edge |
| Line direction or a letter's width not told | refused already, `letters_unplaced` (`content.ts:835`): unchanged |
| Letters on the line that show nothing (`3 Tr`) with no picture | go with the line |
| Table whose rows can't be told apart (lines overlap, columns cross) | all of the line, both sides, black; its column's other covered rows too |
| Slant so steep that the line's box takes more than two lines beside it | mark drawn along the slant; nothing beside it is taken |

So `followed` keeps one use: a member's area on a picture. The table that can't be told apart leaves its column's width in sight in a table that the
rule can't read; **there the place is listed in `followed` too**. That is the one residue that is told of and not closed.

## 4. What the reader sees and loses

Before: `Jane Doe of ██████████████████ , Oakland, said`. After: `Jane Doe of ███, Oakland, said`, in the same type, the line a little shorter.

- Kept: every word that stays, the town and ZIP code (`vdyj3p` asks for that), the typeface, the lines' order, the reading order, the quotable text.
- Lost: justification and centering of that one line; underlines and links on it; in a fitted table the cells' grounds and upright rules, and the
  columns' own widths; on a scan the rest of the line.
- The page no longer looks point for point like the original on that line. The contract says so, and the case already says that something is
  covered. The team keeps the original.

## 5. What still tells something afterward (for the contract's "Not proved")

- **Where the line broke.** An outsider who sees the next line's first word knows the address fitted and that word didn't: a range as wide as that
  word (1 in 2 above). Only setting the whole paragraph anew would hide it. Not proposed.
- Over how many lines the address ran, and that it was no wider than a column that isn't fitted.
- The size of the letters, where a program shrank a cell's words to fit; TeX's stretched fonts, in steps of a few parts in a hundred.
- Letterspacing over 0.15 em may turn into blanks (as the reader has it today): one bit of the line's stretch at most.

## 6. Contract

- `Place`, `extent`: "it goes along their line to the letter... that stays at either side" becomes: the line is closed up, the mark is of one length.
- `Place`, `area`: "as they drew it" holds but for one in `bySight` that takes letters that show.
- `Redacted.followed`: same type; now only a member's area on a picture, and a table whose rows can't be told apart. "Not proved" as in section 5.
- `LeftOut`: no new code; the comments of `drawings`, `links`, `notes` say that a closed-up line's go too. So nothing new in `edge/words`.
- In passing `najfz6f92`: the sentence under `program_data` on cells of other workbooks says "of an XLSX".
- `slice/renditions` `CoveredCopy.followed`: its comment only. `ui/case` still owes `nv8y23w3r`, now for a rare case; without it a member's area on a
  scan stays unwarned, so **the notice closes with that built, or with the line said beside it**.
- Item 1224 is changed in its "to overturn" 1 and 2; Arch numbers the ruling. The canon text (`vdyj3p`, `vkn739`) needs no change.

## 7. The proof

The proof now walks the copy with the old areas and wants them empty (`redact.ts:776-784, 951-976`). With a closed-up line other words may
stand there. In its place, per line: (a) the letters read on it in the copy, in order, are exactly those the plan kept, at the planned places;
(b) each mark's own box is empty, by walk and by the reader's probe as today; (c) no `Tw`, `Tc`, `Tz` on it. Anything else refuses as now
(`still_shown`). (a) is stricter than today's check: one letter too many refuses. All other searches of the copy stay.

## 8. Size and files

| File | Lines |
|---|---|
| `src/pdf/widths.ts`, renamed `lines.ts`: lines, columns, setting, tables; drops `isFollowed`, `isSlanted`, the `told` loop | 134 to about 270 |
| `content.ts`: a letter with a planned place; clip and `BBox` widened; marks' `BBox`; `Letter` keeps its words | +60 |
| `redact.ts`: `fitted`, black marks, annotations by the line, the proof | +40 |
| `kept.ts`: attributes, `/XYZ`, beads | +10 |
| contract comments | about 0 |
| `slice/renditions`: a step in `tables.ts`, comment | +5 |

About 250 lines of source more, 190 of new test. An estimate from reading, not from a draft. Without the tables' part: about 60 less.

## 9. Tests

New file `packages/found/redaction/test/pdf-lines.test.ts`, run first and alone. One helper, `same(layout)`: makes the page with a short and
a long address (and one with another count of figures) and asserts equal bytes, nothing in `followed`, and the words that stay in their order.

1. Town behind; a phone number between; two addresses on one line.  2. Justified by `Tw`, by `Tc`, by `TJ`, by moves, by `Tz`; words before,
behind, both.  3. Set right; centered.  4. Slanted; upright; upside down; a script from the right.  5. Column fitted at 5, 20 pt; with
upright rules; a box about two lines; one row alone; a blank cell keeps its column; a column that isn't fitted leaves its neighbors where they were.
6. Two newspaper columns: the right one's words don't move.  7. Group with `BBox`; mark's `BBox`; `/Width`; `/XYZ`; clip per word.
8. Scan with a text layer: black from edge to edge, same bytes.  9. `bySight` over letters: same; over a picture: as drawn, listed.
10. Words that don't fit; a table that can't be told apart: more is covered, and never a refusal.

To change: in `pdf.test.ts` the cases at 1337, 1372, 1387 and 1405 (what they expect of the black's ends and of `followed`), and any that
expect a letter behind an `extent` place unmoved; in `slice/renditions` `covering.cases.ts:459` (`followed` becomes empty). To run: `found/redaction`,
`slice/renditions`, and by package those that use them, in ci.

## 10. Files already made

`slice/renditions` keeps each covered copy (`COVERED`, `tables.ts:104-120`). As 1288 did: one step more, `DELETE ... WHERE format = 'pdf'`. All of
them, not only those with `followed`, since rows 2 to 10 were silent, as 11 and 13 are but in part. The copy is made again at the next asking, and a prepared case that stated
one lapses and is prepared again. A case **already published** carries its copy as it is; nothing here reaches it. Copies that
`intake/withholding` made stay.

## 11. Alternatives

| Way | Cost |
|---|---|
| A. Only list more (justified, right, centered, any column) | some 40 lines; the leak stays, nearly every address is listed, members stop reading it, and `ui/case` must be built first |
| B. Black over the whole line, both sides | fewer lines than now; loses town, name and sentence, against `vdyj3p`; fitted columns still tell |
| C. Close up only the words behind (row 1) | about 90 lines; justified, right and centered lines and columns still tell |
| D. **The line closed up, in its own type (recommended)** | as above |
| E. The line written anew in one plain type at the page's end | no smaller; breaks the reading order and so the case's text; no letters outside Latin |
| F. The whole page set anew as plain words | about 100 lines; every page with an address loses its look, pictures and tables |
| G. Round the gap up, or shift by chance | still tells a part, and by chance the same file gives another copy each time |
| H. The whole page black where a line can't be closed up | no code; loses the evidence for one table row |

If it must land in two: first all but the tables (rows 1-3, 7-13), with every covered place in a fitted column listed in `followed`; then the
tables. The notice closes with the second.

## 12. For the blind reader to press on

- Rule 1's column edge: a word behind the address that by chance begins where a column does elsewhere would stay in place, and tell. Proposed: two
  lines or more, to 0.5 pt, first of their stretch after a wide gap; and where such an edge lies within a blank of the covered words, take the
  table's way. Is that enough?
- The "2.5 heights" for a fitted column depends on the covered width: that a table was closed up tells that its widest address came near the edge.
  Closing up every table with a covered cell would tell nothing, at a loss of look in more files. I lean to that if the tables' part proves sound.
- Rows whose cells are set right (amounts): their column's start must come from its end. Counted in the size, not worked out.

## 13. Bob

No question is truly his: `vdyj3p` already ranks the covering above the look and keeps the town in sight. The change in how a page looks can go into
the ruling as "for Bob to overturn".
