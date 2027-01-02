Closes flaw notices `nh1ktdvhv` (both of its flaws, with their like in `found/formats` and `found/redaction`) and `n2tx4f6wq` (`cleanDocument` of `found/images`). No type or code of a contract changes; `found/redaction` says in two sentences more of what a copy leaves out.

## What stands in one another costs its size

A file may put text boxes, insertions, paragraphs and lists in one another as deep as it likes, and several walks went over all that were open for each one. What is found of one is now kept with it.

| File | Size | Before | After |
| --- | --- | --- | --- |
| Word: text boxes in one another | 20,000 | 24 s | 0.4 s |
| | 40,000 | over 60 s | 1.1 s |
| Word: the same, each in a table's cell | 40,000 | 42 s | 0.6 s |
| Word: insertions in one another (refused as over the limit) | 40,000 | 40 s | 0.5 s |
| OpenDocument text: paragraphs in one another | 20,000 | 15 s | 0.1 s |
| OpenDocument text: a box whose paragraphs each have a style | 40,000 | 59 s | 0.2 s |
| `redactFile`: every one of these boxes taken out | 4,000 | 67 s | 1.0 s |
| `redactFile`: one picture shown in each of these boxes | 8,000 | 5.6 s | 0.9 s |

- **Word** (`docx/`): whether a cover hides is kept by the `Cover`. An insertion that is kept gives its words to the one around it as it ends.
- **OpenDocument** (`odf/`, `odt/`): what hides a piece, the styles that a holder's words rest on, the lists that began again, and the words of changes that run at once. Whether a piece is hidden is found without a function calling itself, which could overflow the stack.
- **A stretch keeps its room** (`office/parts.ts`, `stretch.ts`): what is held only while its element is open was counted in a stretch's own room. Past some 80,000 in one another each stretch held one thing, so the part was read once for each. It is now counted beside the stretch, and where it is over by itself the file is refused at once. A workbook's drawing had the same fault (120,000 groups: over 60 s before, 3.2 s now).
- **`redactFile`**: each paragraph was set against every place asked for. It now asks `extentsBeside`, which `found/passages` offers for this. The other forms of a picture are found once for all the places that show it.

The PPTX, XLSX and ODS readers were measured at up to 120,000 and had no such walk but the one in a workbook's drawing. There is no RTF reader.

## A stray quote in a tag hides no words

A quote begins a value only as the first character of one, as a browser has it. Anywhere else it belongs to a name, or to a value with no quotes. This holds in a tag longer than a window too.

The rule is a browser's own, state by state. It stands once in `found/formats` (`src/tag.ts`), for pages and office parts, and once each in `found/redaction` and `found/images`, since no contract offers it to them; each names the others.

- **Web pages** (`html/scan.ts`): the page tried in the notice now gives all of its words.
- **Office parts** (`office/scan.ts`): a damaged part with a quote too many lost the words after it in the same way.
- **`found/redaction`** (`xml.ts`): it judged a tag's end by a looser rule, and would have refused a page that the reader now reads. Its reading of a tag's attributes takes the same white space as a browser too.
- **`found/images`** (`clean/html.ts`): `cleanDocument` took what follows such a tag for the tag's own, and left a page's author, a comment or a link to its author in the copy. They now go.

## A marked picture stays in no other form

`found/redaction` listed the ways an office file may name another form of a picture (inside its blip, beside it in a frame, another branch), and what was on no list stayed. The rule is turned round (`src/office-drawings.ts`):

- What is listed is what holds things that are all shown, one beside another: a text, a table, a slide, a sheet, by the formats' own names. The outermost thing in one of these is one drawing, whatever it is.
- All pictures that a drawing names go black with a marked one: by any attribute that holds a relationship's number or a part's path, in any letters, and through any part it leads to (a chart, a diagram and its rendering, a control, an OpenDocument object), or by an OpenDocument style that fills it. So do the older drawings of a slide or sheet, equal bytes elsewhere, and the forms of those forms.
- A picture that nothing shown names is left out. So is a thumbnail or bound data known only by its relationship's type, one in an object's own folder, and the package an older drawing keeps in `gfxdata`.
- The copy is refused where another form is no picture (a chart or formula beside its own preview), is written in the markup, or can't be made black; and where nothing is found to name the marked picture while the file has a relationship that leads to no part it holds.
- Words removed from a drawing take along the picture that stands for them in another branch or in the same frame.

What follows from it:

- **A group is one drawing.** Marking one of two photos grouped on a slide, or in one text box, blackens both. The copy says so (`drawings`). Pictures in drawings of their own stay.
- **All shapes of one VML part are one drawing.** Such a part is a slide's or sheet's older drawing: Excel's header logos, the pictures that fill its comments, the older picture of an object or control. They go black together, and with them what else that slide or sheet itself names: every picture of a slide that has such a part with a picture in it. Pull request 1094 sets these shapes apart by their numbers; until it lands, a control marked by its picture in such a part is copied with the control still in it.
- An OpenDocument chart whose preview picture is marked refuses the copy, since the chart would be drawn again.
- A file with a picture written into its markup as base 64 is refused, whatever is marked: it has no place and nobody was told of it.
- A drawing that carries a program's own data in letters for bytes (the tags of a slide's add-in) refuses too when its picture is marked, since what that holds can't be judged.
- `unread` now also tells of pictures outside the folder that the reader lists, such as a theme's.

Read again blind, the rule held for what it lists and failed at its edges; mended: printer settings and a chart's workbook counted as pictures, so a marked logo in a header blackened every header's and footer's pictures, and a picture in or beside a chart refused; a line of underscores counted as a picture in base 64; Excel's `IMAGE()` pictures were left out; a default name space used for two things made a whole document one drawing; a style's fill and a relationship number given twice left a form.

800 random DOCX, PPTX, XLSX, ODT, ODP and ODS files, with one to four other forms of the marked picture nested and named in random ways, left no form in any copy and lost no separate picture, and so did 800 more after that reading, with fills by a style added. Of 200 of them, `main` left a form in 168 of its 186 copies. Nine ordinary files with five pictures keep the other four, or three where two are grouped.

## What was decided

- A page read otherwise than before gets a new cursor form (7 to 8), so a cursor from before is refused. The state of a reading in progress in `found/reading` holds one, so its form changes too (8 to 9), and `intake/acquisition` begins such a reading again. Without that, the refused cursor would have ended the reading for good.
- A page that says `<i a=b="c>d words">x</i>` shows `d words">x` in a browser. The test of a page's copy expected those words to be dropped, against its own name; it now expects them kept.
- What stands open at once may take half of what may be held where a part is read in stretches. This refuses with the office limit's own code and figure. It meets only a file that is over what one reading may hold (500,000 paragraphs or 33.5 million characters) and has more than 250,000 paragraphs, or 33.5 million characters, open at once: such as one paragraph of 33.5 million characters, which was read before up to twice that.

## How it was checked

- 10,000 random Word, OpenDocument and web documents, with all of these in one another, gave the same reading and structure as `main`.
- 300,000 random tags end where the HTML standard has them end, by each of the three.
- `pnpm check` of `found/formats`, `found/redaction`, `found/images` and `found/reading` passes, and so do the tests of `run-web`'s pages, `intake/interpretation`, `intake/file-safety`, `intake/acquisition`'s reading and `slice/renditions`.
- A test of a picture's other forms has a new case: one shown in a drawing and again in the drawing around it is made black in both. A new test holds the rule above: a form named by an unknown attribute, through a chart, in `gfxdata`, in a frame's text box; the refusals; words with a picture in their place; and separate pictures that stay.
- Three more tests are new. One reads 40,000 boxes in one another beside the same number side by side (1.1 s; it fails on `main`). Another reads stray quotes, one of them across windows. The third cleans pages with stray quotes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
