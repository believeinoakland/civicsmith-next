# br-people-2a: left
Nothing is owed of 2a but the blind reading and the pull request (body.md). ids.txt is empty: it closes no notice.

## What part 2b must know
1. `personHeading(view)` gives a function; make it once per view. It answers `"fact" | "who" | "both" | null`. `both` is not in the paper (§4).
   - A table is such a list where any column is `fact` or `both`.
   - `who`: proposed. `fact`: can't be covered as a column. `both` ("Name/Race"): it must stay coverable; covering the column takes the race with it, against `6mfsp9`, so say so to the member and offer names as words first. The paper's "a key of a column of race or the like is `DetailUnknown`" must not take `both`.
2. Ask it of the lowest heading of a column, and where a group stands above ("Applicant" over "Race", "Zip"), of the two together. `CellBeside.column` gives headings from the top, a sheet's title and words among the data among them: asked of "Applicant" alone every column of the group would be `who`. A title such as "Applicants by race" answers `null`, "Applicants" `who`.
3. `null` is no all-clear. Show the member every other column with its first cells, as the paper has it. Silent on purpose: "R", "No.", "Location", "Zip", "Officer name", "Business name", "Comments", "Description" (whose words may hold names).
4. A false `fact` is likely in tables of elections ("Race" over contests, "Candidate" is `who`) and of counts by group ("White", "Male"). It only proposes.
5. `mayStand` takes indexes into `places`. Every place of a listed name goes in it, never an address or a telephone number (`home_address`, `phone_number`): redactFile can't tell. The copy then says nothing of where the words still stand, neither in `stillShown` nor in `unsought`: `elsewhere` is 2b's to work out.
6. If one place in `mayStand` and one outside it take out the same words, the strict one holds. With every cell a place of its own and one forgotten, "Black" refuses the copy; a range for the column avoids that.
7. `mayStand` lets words stand in shown text alone: a web page's menu (`still_hidden`) and a sheet's name still refuse.
8. redactFile over 10,000 rows takes about a second (delimited) and 3.5 (workbook). Give columns as ranges.
9. Other languages: only English has a shared list; a view in another gets `null` everywhere.
10. The paper (on claude/br-people-1) still says that `personHeading` answers "fact", "who" or null: whoever next edits it adds "both".
