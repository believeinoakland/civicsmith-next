# A calculation went stale to each on their own day, and an office's calendar is found upward alone

The lower half of `nsb2171rz`, and `nxec5g4wx`.

## Rulings for Arch (item ____)

1. **A calculation is stale to each member from the day on which they came to read its figures otherwise, and each is told once.** A letter of one project corrects an amount on the 5th; an open one does on the 20th. Whoever is in the project is told the 5th, everybody else the 20th, and neither learns of the other's. Before, the second heard the 5th, or, where they had read the feed since, nothing.
2. **Whom a mark concerns is settled as it is made.** The hourly pass reads the figures once for each reading that limited documents make, as a duty's changes are told since item 1265, and marks each reading that reads them otherwise. Whether the mark stands is asked again at each pass, of whoever is in its projects and no other, so that no paper of another project keeps it standing; and where a paper was shared with more projects since, it is made anew. So what somebody was told by stays theirs after the correction is withdrawn, and their "Overdue" stays with it.
3. **A mark is not made for each paper, as the notice proposed.** The judgment weighs all that is held of a figure at once: two papers may do it only together, a third may undo it for some, and an act may have no paper.
4. **A mark goes with the papers by which that reading reads otherwise.** Once one of these is limited, whoever can't see it is no longer told by the mark. A paper that had no part in it takes nothing along.
5. **Only the projects that change an answer tell readings apart,** and four at most, as with duties. A letter of one project beside papers of three others makes one mark.
6. **An office's calendar is found upward alone.** An office beside another under one body was counted on that one's closed days, against the contract. *Such due dates move for everybody,* and a recorded state that hangs on one is recorded anew at the next pass.
7. **`governingLines` of `substrate/calendar` says by which lines a call finds the calendar.** Nobody asks it yet: `substrate/obligations` does in the next unit.

## What a member may meet

- **Marks from before** say for nobody whom they concern. The first pass makes them anew. Whoever's day was wrong keeps it for that run, and whoever was never told of it isn't told now, though the calculation reads as stale to them wherever it is shown. To tell everybody anew would break "told once" for all the others.
- A check of a calculation (`slice/case-checks`) is found void once more where a mark is made anew, since `standingMark` moves with each mark, whoever it is for. Its contract says so.
- Whoever is in more than four of the projects, and not in all, may be told late, and never a hidden thing.
- **A calculation over a frozen set that names something of which nothing tells whom it is limited to** (an identity claim, a person fact, a participant of an event, a fact about a norm, a row of a slice): where not everybody sees that thing, the pass tells nobody that the figures read otherwise. The feed and the label then go on saying nothing, for as long as it is so, though a case carries the calculation as stale to whoever reads it so. Such an id moves no figure itself, and where everybody sees it nothing changes. Better silent than told to somebody by what they may not see.
- That a calculation is stale to everybody who sees it is asked of who sees it at that moment, and not said where that can't be told, or where more than four projects make it doubtful; then each is told by their own marks alone.
- **A mark stands as the last pass found it, so up to an hour too long.** (a) It names the papers by which it was made, and goes at once for whoever can't see one of them. It doesn't name a paper that an event or a line alone is seen by, nor one by which the figures came to read otherwise only after the mark was made. Once such a paper is limited, the mark may still be told until the next pass, also to somebody who joins the project meanwhile: that the calculation is stale and since when, and nothing of the paper. To name the first kind, each calculation would have to keep which events its maker saw. (b) Where a letter that somebody sees has just undone the staleness for them, a duty that the calculation met can still come overdue to them within that hour. The pass after takes it back; that it was told stays in their list, as every such notice does.
- Until the pass, up to an hour, a case already carries the calculation as stale to whoever reads it so (`calculationForCase`), as before.

## How

- `substrate/analysis`: `src/read-apart.ts` (new), whom a mark concerns; `src/limits.ts` (new), the one list of what a calculation rests on, with whom each is limited to, where the types require a row for every kind of id of the packages beneath: its tables, sets, draws and calculations, its payments with every other state of them, whatever says how settled one is, the policy it is set against, and the obligations of a set as they stand now; the column `reading` of `staled`, `judgedOtherwise` answers the papers too. A line that a payment concerns may be limited: that is asked by `lineSeenBy`, which `AnalysisStart` already has.
- `substrate/datasets`: `papersOfTable`, the documents and the hidden projects by which readers of a table may be told apart.
- `substrate/obligation-forms`: `setsOf`, `projectsIn`, `readingAmong`, `APART_MAX`, moved from `substrate/obligations` as they were.
- `substrate/calendar`: `governingOffice` climbs level by level, `governingLines`.

New cases: `calendar/test/governing-lines.test.ts` (3), `analysis/test/stale-for.test.ts` (16, the last with a duty that comes overdue to each on their day).

## For the canon

- To `r2pxqg`: a calculation is marked stale for each reading of its figures, and each reader is told once, from the day that they came to read them so. A paper limited later takes from the others what they were told by it.
- To `qe1kkf`: an office with no calendar of its own is counted on that of the nearest office it is part of, never on that of an office beside it.

## Notices

`nxec5g4wx` closes. `nsb2171rz` stays open, for `substrate/obligations` and for its second part, raised from here: a line not known to hold counts as holding. Raised: `n3b5fymw3` on `LegCondition` of `slice/question-reading`, naming the feed of `slice/reevaluation`.
