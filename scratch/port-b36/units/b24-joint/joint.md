# What was resolved and mended
## Conflicts: one
- slice/plans/contract.ts, comment of `OptionDate` (anew with gone, against leads). Took the text of ../b24-leads/paper-read.md, which is leads' own and has gone's "or is gone". Both halves are true of the joined code: `counted` withholds the day of a gone paper from who couldn't see it, `dateShown` marks it for who could. 99,814 bytes.
- `OPS` of ui/find made none: the picture's branch holds the told one, resolved there. `screen.due-date.day-not-found` came once from twice and leads, the same text.
## Mended, in commits of my own
- docs/engineering/slices/port/owed/b24-leads.md is new: leads changed the contracts of slice/plans and ui/ai and had no page, so the merge would have raised "who must act is not stated" twice.
- owed/b24-late.md said that ui/subjects must act on `Arising`; twice does it here, so the page says none, and no notice is raised.
- origin/claude/br-case-holds had gone on by two commits (slice/case-evidence, slice/case-checks); taken in, no conflict.
## Changed in the description against the units' own
- late's ruling 5 (the proceeding's page doesn't say these yet) is left out: untrue here.
- gone's ruling 4 (a day found missing can read "overdue" again) is now ruling 20, in the joint's words: anew's column holds it; only the gap of ruling 27 is left. gone's ruling 3 is narrowed to a day that a passage gave, as anew's left.md asks.
- gone's "No migration, no new contract item" and its "the sentence of s9p9w3 stays true" are left out: anew has both the column and another sentence. The two folds of s9p9w3 stand side by side.
- unit 2 is told by pr-unit2.md, which holds ../b24-told too.
## Looked for, and found right
- A day not found: an action's date, a plan's dates and its line of time say gone's three sentences (`screen.action.day-not-found`), by `whoseDay` and `whoseSaid`. A duty's time says the one short sentence (`screen.due-date.day-not-found`) in ui/subjects and ui/matter alike, and rightly not the three: ruling 18 leaves a duty as it was once its paper goes.
- leads' `isDueUnfound` is asked through `isByUnfound`, which anew gave the kept `dayMissing`: so a plan's date is marked where that alone tells it. The cases of leads, gone and anew in slice/plans were walked against each other: none is made untrue.
- ui/subjects draws `Arising` by `doubtOnDue` and `doubtOnForce`, by late's very fields.
- No name imported twice, no word, act, refusal or op added twice, no contract over 100,000.

# The second round: told2, the meeting point and small mends
- Merged: claude/sm-b24-told2 (no conflict); origin/claude/br-case-holds, one commit more (slice/litigation-holds).
## Where three units meet (rulings 17 to 32 against slice/action-dates and slice/plans), by reading
| The cited paper | The action | The plan's option | Head (`next`) | Reminder, and the item that a day passed | The file |
|---|---|---|---|---|---|
| held, gives the day | the day; overdue once passed | the day, no mark | as the action | reminder comes; passed is told | "Due by ..." |
| held, lacks it | the day, marked; Undetermined once passed | the day, marked; "before" can't be told | as the action, marked | reminder comes, in a plan with no due day; no item | marked, nobody's day |
| held, can't be told, found missing as stated | as the row above | as the row above, by its own `dayMissing` | the same | the same | the same |
| held, can't be told, nothing kept | goes by the day, overdue once passed (ruling 29) | the day, no mark | the same | passed is told | "Due by ..." |
| gone, to who could see it | the day, marked; Undetermined | the day, marked, basis withheld (ruling 22) | the same | no item; what was told stays in the history | marked |
| hidden, gives the day, or can't be told with nothing kept | the day, without its passage | the same | the same | as for everybody | "Due by ...", no passage |
| hidden, lacks it or is gone; or purged | no day, Undetermined, withheld | no day, withheld | was "No date is on it"; now that date, withheld (ruling 79) | no day, no item | not in it; counted in `undated` |
Late by a day not in its paper is said only through the gap of ruling 27 and where nothing was kept (ruling 29), and by an adopted duty once its paper is gone (ruling 18). Nothing else was found.
Mended there: the head of the last row; a project's list showed a day that isn't in its paper without the mark.

# The third round: copy and joined
- No conflict. Merged by 1fa2d2440c (joined) and the one before it (copy); then origin/claude/br-case-holds (c6c02e882b), which took main in: six pages under docs, no code.
- Obligations: `Arising` and the joined matches meet in `deriveAll` alone, which both it and `occurrencesOf` ask; `reason`, `isDueUnfound`, `matchRemoved` come after the filter by reading, and its `key` is that of the event that stands. Nothing of late's stands in a file that joined changed but the contract. 99,323 bytes.
- edge/words: joined has no word; copy's are three places of its own, no key twice.
- Mended: owed/b24-joined.md is new (the merge would have raised "who must act is not stated" three times); the file names the law that was to state a day itself; the list of a project has one sentence of a day that isn't in its paper.

# The fourth round: time
- No conflict; the one file both sides changed is edge/words screens.ts (its list of word files). `"passage" in by` is asked of links alone in ui/subjects; no other package reads a link's attestation. The joint's own rows of who took part take the new grade and its doubt.
- Mended: owed/b24-time.md is new (the merge would have raised "who must act is not stated").

# The fifth round: figures
- One conflict, edge/words screens.ts: time's and figures' word files in the same three lists; both stand. No key stands twice over all word files. figures had the joint up to `joined` in it already, so only time was new to it.
- With unit 1: a figure's day that wasn't found goes the way of an event's (`factDate`, `due_day_not_found`); F21's "Counted from the day given for ..." stands beside a day's own mark and contradicts neither ruling 69 nor 81. An event's unfound day has no letter and a figure keeps its own: on purpose, told in ruling 106.
- With unit 3: Money trail's "If you aren't sure of this figure" stands beside figures' "Look at the passage ..."; figure-next's cases hold.
- With unit 4: a payment dated by an event goes by `eventOf`, which reads the event that stands once joined; its own period is asked only where no event dates it. `matchCame` with an unfound year still to come counts as come, and then reads `due_day_not_found`, neither met nor late.
- With time: money reads events by `eventOf`, `eventKinds`, `eventsRemoved`, `eventsOutside` and `statedOrder`, none of whose shapes changed, and no link's attestation; a figure's grade rests on no grade of time's.
- Description: 1 to 105 unchanged; figures' 1 to 20 are 106 to 125. Two migrations, not one. figures' fold of s9p9w3 took out the words "for figures" alone; the joint builds the other two as well, so all of "(Not built yet ...)" goes (fold 16). nsexq9g6s and ngzzwgsts left "met in part".
- Mended: owed/b24-figures.md. Its line on edge/words named no item ("who must act is not stated"); three packages that act here already, and two that only give `FigureRead` on, were named as having to act (six notices for nothing). All say none now.

# The sixth round: rows
- One conflict, edge/words CLAUDE.md, the line on screens.ts: figures' file and rows' stand in it both. screens.ts itself came together clean: `RECIPE_GROUP_SCREEN_WORDS` stands once in each of its four places, and its three keys nowhere else.
- The joint had changed nothing in found/ai-exchange and found/ai-jobs since the two parted, so both are as 4dc60cc5d has them. `TableRecipe` is read outside ai-jobs by edge/words alone, which says `grouping`.
- No old case of either side is made untrue by the other, by reading: rows' changed cases hold its own version and `grouping`, and nothing in the joint makes a recipe.
- Description: 1 to 125 unchanged; rows' 1 to 16 are 126 to 141; its fold is 18; its table of parts has a heading of its own.
- Mended: owed/b24-rows.md is new (the merge would have raised "who must act is not stated" twice).
- `"not": false` in a condition, left open by rows' third reader, is settled by Arch #41: dropped, and the condition taken (ruling 129).

# The seventh round: find
- No conflict. The joint had changed nothing in the five packages since the two parted, and none of its lines since then uses `textStatesOf`, `kindReadersNewer`, `soundSince` or `unitsHeld`; so nothing could join silently wrong.
- Description: 1 to 141 unchanged; find's 1 to 6 are 142 to 147. Its page, owed/b25-find.md, came with it: `canon merged --dry-run` raises no contract notice.
- `canon merged --dry-run` lists far fewer items than in the sixth round: origin/main has gone on, so Port's are no change of this branch any more.
