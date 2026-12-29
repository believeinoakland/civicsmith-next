# br-people-2a: left
2a was read blind and mended (findings.md); the pull request is open. It closes no notice.

## What part 2b must know
1. `personHeading(view)` gives a function; make it once per view; it is `null` where the view's language has no such words: tell the member that the headings weren't read. It answers `"fact" | "who" | "both" | null`. `both` is not in the paper (§4).
   - A table is such a list where any column is `fact` or `both`.
   - `who`: proposed. `fact`: can't be covered as a column. `both` ("Name/Race"): it must stay coverable; covering the column takes the race with it, against `6mfsp9`, so say so to the member and offer names as words first. The paper's "a key of a column of race or the like is `DetailUnknown`" must not take `both`.
2. Ask it of the lowest heading of a column, and where a group stands above ("Applicant" over "Race", "Zip"), of the two together. `CellBeside.column` gives headings from the top, a sheet's title and words among the data among them: asked of "Applicant" alone every column of the group would be `who`. A title such as "Applicants by race" answers `null`, "Applicants" `who`.
3. `null` is no all-clear. Show the member every other column with its first cells, as the paper has it. Silent on purpose: "R", "No.", "Location", "Zip", "Officer name", "Business name", "Comments", "Description" (whose words may hold names).
4. A false `fact` is likely in tables of elections ("Race" over contests, "Candidate" is `who`) and of counts by group ("White", "Male"). It only proposes.
5. `mayStand` takes indexes into `places`. Every place of a listed name goes in it, never an address or a telephone number (`home_address`, `phone_number`): redactFile can't tell. The copy then says nothing of where the words still stand, but for comments, deletions, notes, hidden sheets, slides and paragraphs, and a PDF's annotations: there the copy refuses (`still_shown`), or with `shownElsewhere: "allow"` lists them in `stillShown`. So cover the names there as places too; with "allow", 2b must itself refuse what stillShown lists beyond those. Elsewhere in sight, `elsewhere` is 2b's to work out, hidden rows and columns among it.
6. If one place in `mayStand` and one outside it take out the same words, the strict one holds. With every cell a place of its own and one forgotten, "Black" refuses the copy; a range for the column avoids that.
7. `mayStand` lets words stand in shown text alone: a web page's menu (`still_hidden`) and a sheet's name still refuse.
8. redactFile over 10,000 rows takes about a second (delimited) and 3.5 (workbook). Give columns as ranges.
9. Other languages: only English has a shared list; a view in another gets no reader.
10. The paper (on claude/br-people-1) still says that `personHeading` answers "fact", "who" or null: whoever next edits it adds "both".
11. A roster of officers by race has a `fact` column and no `who`: "Officer name" is null. Show it to the member first among the other columns.
12. Names of under four letters ("Lee", "Ann") are looked for nowhere by redactFile (`unsought` tells it), nor "Lee", "Ann" of two columns as "Lee, Ann" in a hidden part: 2b looks for whole names itself in the units it is given.
