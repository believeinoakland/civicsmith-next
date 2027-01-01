# The blind reading of "One line of a PDF's page"

Read against claude/br-line-of-page (efa250f86d) and the canon, before `apart/reasons.md`. No test run. Paths under `packages/`.

## The base holds

- **The grammar has the place.** `PdfPageExtent` takes `rect` with `space: "user"`; `canonicalExtent` leaves `ref` out and keeps the rectangle (found/passages `src/extent.ts:106`), so the address is over page and rectangle (`yvq76s`). `3sz03j` names "a region of a page", so no principle stands against it.
- **The same line, read again, keeps its rectangle** with one reader: it is reckoned from the file alone, to a thousandth. By the other reader it may differ by a hair, and then the address does too, but the chain (tier) differs there already. What a fact holds by its place alone still reads the line, by the tolerance.
- **Scans** have all of it already: `linesIn`, `linesAt`, `linesWithin` (intake/text).
- **Quoted is marked:** `Gatherer` joins the parts given by line ends; the case checker (`checkPassages`, `lookFor`) looks for them in the page's unit, which holds the rectangle, spacing aside; a line's ends are word ends there.
- **Passages that stand:** a whole page keeps its address; a piece keeps its words (`ymz66d`); the chain names no build.

## What is wrong or missing in the paper

1. **Turned text with the first reader (section 2, "Turned pages").** `baselineOf` (formats-pdf `src/text.ts`) is the height alone, so lines turned by 90 degrees that begin at one height are joined as ONE line already in the text. Its box is the whole block. Nothing false follows (one line, so nothing narrower is offered), but the paper's "turned text has the box around it" promises more than it gives. The words aren't to be changed here. Said in left.md.
2. **A page of several runs (trap 7) fails.** `contains` (found/passages `src/relation.ts:68`): a unit of run n holds no rectangle that names no run, so in a published case no unit would be found beside the line and the checker would say "not found". Lines only for a page whose text is one unit (under 128 Ki characters, `textRuns`): all but a freak.
3. **The edge of the page.** A place outside the media box by more than a thousandth is refused (`bounds.ts`, `within`): a footer whose quarter em reaches under the page's edge couldn't be cited. The rectangle has to be cut to the box. A line wholly outside it has no place: such a page is marked whole.
4. **The tolerance breaks three things unless the part is cut to the place asked.** A line that sticks out by a hair, given by its own rectangle, is not covered by the place cited: `isWider` (slice/content) and `wordsWider` (slice/citing) would say "some of its words may stand outside it", and `survivesIn` answers `words_wider`. So `linesAt` gives of a line within the place what of its rectangle lies there.
5. **The neighbor.** Lines set closer than their size (leading 0.9) overlap by a tenth; today any overlap makes the place `in_part` (`leavesLines`), and `slice/norm-answers` `textAt` then reads no words at all. So the same spare must hold both ways: a line that reaches into the place by less than that spare isn't there. One measure serves: a line's core, its rectangle less a quarter of its shorter side all round; within the place it is in it, else where it meets it, it crosses it.
6. **Lines that don't follow each other in the text.** The paper stops that on the screen alone. By an op (the assistant's `propose_citable`, a fact's passage, an older rectangle cited on a PDF's page) the words would be joined with a gap nobody tells, and the case checker and `sentencesRead` don't find them in the page, where today they get the page whole and find them. So `intake/text` gives lines of the page's own text only where they follow each other, and else the page, by its own place, as today (`wordsWider` tells it). Of a scan it stays as it is.
7. **The `inText` readers of app/plane (`src/in-text.ts`)** put a seam between two pieces. Each line would be a piece, and `isParted` takes a word at a line's end and one within 200 characters after it for "goes on past a page's foot": what is now told as not there (false) would be told as not known (null); `givesDay` joins the pieces without a space and may find a date there that isn't. So the lines at one rectangle are one piece there, joined by line ends, as the page's text is. Five lines of code, in a package that is due anyway. That a clause or day stands on the next line is told as `null` already (`foundAt` looks through the whole paper), never as false.
8. **Tier 1: no bound on the lines.** A hostile page of 8 MB may have a million lines of four numbers each. At most 2,000 a page; more, and the page has none.
9. **The end of a line.** The engine's item begins at the first letter and ends at the last, without the spaces around; tier 1's pen ends after them (and after the character spacing). A trailing space alone is a quarter em, the whole spare. Both from the first letter to the last, then.
10. **Blank lines.** Word processors write lines of a space. They have no letter and so no place; "joined they are exactly the text" would throw out every such page. A blank line has `null` in the readers' lists, is no line for the member, and parts none that follow each other.
11. **Fonts that write downward, and Type 3 fonts whose own measure isn't a thousandth,** have no em box that this reckoning gives: place unknown.
12. **More than 200 lines on a page:** `lines_of` gives 200 at once (`ACQUISITION_PAGE_MAX`). The screen has to ask for the next.
13. **A page cut by what a copy covers:** `asCovered` gives the whole unit's words where the place is the unit's; of a line whose words are covered it finds none and asks that it be cited again. That is so of any rectangle and true.

## Not affected, looked at

`found/passages` coverage, `substrate/judgments` `passage_not_in_text` (`extentCovers`), `slice/find` `passageStamp` (changes only as the page is read again), `slice/renditions` `readIn` (asks pages and pictures alone), `keptFrom` (by the places given, still inside the page).
