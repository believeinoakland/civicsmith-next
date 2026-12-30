# What the notices of group (b) come to, small first

30 December 2026, about 01:25 UTC, origin/main 28b9ee32b. Sizes are guesses of lines, tests among them.

## Free now

1. **`row-removed`: every id of a removed row is told** (`npp6kxhdv`, slice/registers). Some 40 lines.
   src/barring.ts:153 (`loseTexts`) and :192-194 (`endRemoval`) tell `removed` for each id that named the row: `ids` is at hand in the one, `REMOVED.into_row` in the other; and `RowMoved` says so (contract.ts:1033-1042). No reader's code changes.
   One case: a file's period is corrected, then the row is removed by itself: both ids are told, once each.
   **Weight:** by reading, a review copy composed before the correction isn't told that a row it quotes was removed for good (slice/case-checks src/moved.ts:221-223, `goneSince` :438-452). A held case is already void by then, by `period_corrected`. So it needn't wait for the assisted part of the registers, as the notice has it.
   Low in the slices: it lands with something else that runs slice/case-checks, 8b for one.

2. **`cell-cut`: a cell with an address keeps its town** (the second half of `nam833n7m`, found/redaction; Arch, item 1175). Some 200 lines, guessed.
   A cell goes whole (contract.ts:360) where only the house number and street, or the number, are to go (`vdyj3p`). A cell of words is cut; a number, a date, a formula or a value that another cell repeats goes whole as now, and the case says so. Every copy of such a table loses more than it should today; nothing is told that shouldn't be.
   Only after claude/br-after-x (Port's, the first half) is on main: both open found/redaction and slice/renditions. Ask Port whose it is. The package's suite isn't run here.

## After something of ours

3. **`overdue-hidden`** (`nsqbx2hye`, substrate/obligations). Some 150 lines, after pull request 1287, which widens it: whoever can't see a match is told as "Noticed" what the duty comes to without it, on the day that it comes to it; and a change is recorded too where such a member takes back an earlier match that they see (like-cases-duties.md:39). Drawn on paper first: what one member sees must not tell of the other's event. Low in the tiers: it lands with another change there.
4. **3c** (`ntky5p503`, `n43c6npn9`): in work on claude/sm-b15-aside-list. Its ids.txt is still to be written.
5. **9b** takes with it: `nd557aecj`, that no act counts of a day on which the part of the policy didn't stand, unless a determination names it (canon `g8fs3a`; unit-9b.md hasn't got it); and `nscbtw8kt`, two lines of comment in slice/use-counts (contract.ts:49-51, :226).
6. **5c** (`nm7053877`), with its gate, which `n82xza9xd` and `nnbgwg4fx` wait for too.
7. **5e, first half** (`nn913fa1k`): some 700 lines over substrate/money, norm-binding, obligations, organisations, time and app/plane; then the buttons ("Look for dates in this project" and the like). An act that asks in each package, as `askForAnalysis` of substrate/analysis-proposals; its row in `ASKED` of app/plane src/asked.ts, and :367 says what is true. substrate/money's contract has 99,971 bytes and substrate/time's 99,979: shorten first. The five land together, since they run nearly every suite.

## To add to 8b's ids.txt, once it is held against each

`n9jd60bfe`, `nbgp3tyvg`, `nrkfh862f`, `nxsaqpwv1` (substrate/policies), `nm7gpxe3x`, `ne9149c9h` (substrate/norm-binding), `n9f3syks1`, `n07cg2425` (ui/subjects). They waited for units 7 and 8; the branch cites every one of their entries. Not read against the branch here.

## For others
- **Arch, 30 December (#33):** `nk11dd1v5` waits for unit 5d after the walk: unbuilt, not a fault, provided that nothing on main says something untrue meanwhile (being checked with `nnk499dd7`).

- **Arch:** `ns5wn875m` and `ncnt17cz3` are its own flaws of 29 December, met by 1264 as closable.txt has them.
- **Port #34, 14a:** the sentence `screen.publish.owners-say` (`nebxk0z4n`, the last of its four).
