# Unit 8a read blind, 29 December 2026: READY TO BUILD
Read: the ten entries with bze10j, nyrt0k, 957, 1058, 1160, 1212, 1213; the diffs; civil-time, organisations, time, norm-binding on main 01de2cd70. No test run. Only comments of the contracts changed: the code lines are those type-checked before (compared line by line). Both diffs apply to that main.

## Found and mended in norm-binding-unit-8a.diff
1. **Heavy: the table bound an office in the years between.** Line 1 ended in 2015, line 2 begins in 2018. "One shows it earlier, one later, none begins or ends *between*" was met by the end and the beginning themselves, so 2016 read "part of", in the row above the one that says it isn't. A breach could have been stated by it. Now: no end from the earlier day on and before the later; no beginning after the earlier and up to the later.
2. **Heavy: a document's day outside the line's own days showed the line.** "Part of the city until 2020", read in a paper of 2021: end 2020 and paper 2021 made late 2020 "part of". Same with an ordinance of 2019 that founds an office from 2020. Such a day shows nothing now.
3. **Heavy: `validAt` can't be used.** It wants a zone, and `date` has none; and it takes "from 2015" as from its first instant, so February 2015 was "part of". Now days as written (`dayBand`), and any day a rough one may be is taken against, as `adoptionStart` does.
4. **Middle: lines of a corrected office were lost.** `readAs` leads only forward: asked of today's office, nobody could find lines recorded from the one it replaced. `PartsReader` now gives those of all that are one body: `officesReadAlike` in compose.
5. **Middle: `lines` of a `yes`** could name lines that leave another way unknown, as though the office were part by them. Now those that show it alone; else every line of each step.
6. **Middle: `removed`** was said to be of these lines. `linesConcerning` tells of every line at the entity, any kind and direction. Said so.
7. **`binds` goes by none of it in 8a:** wasn't said. Said.
8. **time's new comment on `statedOrder` was untrue** of a document the call may not see (a member's date still counts for it) and lost what a date beside another member's does. Rewritten; `ownDaysOf` says what of a hidden document. 99,836 bytes.

## The table, by hand (d = day asked)
| Lines | d | Reads |
|---|---|---|
| 2010 to 2020 | 2015 / first or last day | yes |
| same | 2021 | not part |
| list of 2018, list of 2022, no days | 2020 | yes; on the day of either list, yes |
| list of 2018 | 2020 | not known; 2017 too |
| from 2015, no end, in a paper of 2022 | 2018 | yes (one line does both); 2023 not known; 2014 not part |
| to 2015; from 2018 | 2016 | not part |
| to 2015; from 2018; list 2020 | 2019 yes; 2016 not known | the list has no days, so not "each" |
| lists 2008 and 2016; one to 2010 | 2012 | not known; 2009 yes |
| list 2018; from 2019; list 2021 | June 2018 not known; 2020 yes | |
| to 31 Dec 2015; from 1 Jan 2016; list 2018 | 2017 | yes |
| one ends and another begins on one day, list later | later | not known (order can't be told) |
| from "2015" to "2020" | 2017 yes; mid-2015, mid-2020 not known; 2014, 2021 not part | |
| list 2014, from "2015", list 2016 | mid-2015 | not known |
| end is an event put off; lists 2018, 2022 | 2020 | not known |
| last day before the first | any | not known by it, and it shows nothing; its days still stand against others |
| 2010 to 2020; another to 2015 | 2017 | yes: a line's own days (`bze10j`) |

## The builder must know
- The rows can't both hold; order doesn't matter once 1 and 2 are kept.
- Showing days of a line: last day the first may be; first day the last may be; `shownOn` only where it surely lies in the line's days, an unstated bound being no bar, an event without a day being one. Nearest earlier and nearest later pair is enough only if the ends and beginnings on these very days are looked at too.
- Bounds come as text, `{event, edge, at}` or null. `dayBand` drops "about" and "?" (`2015-06-01~` is a plain day to it): look at `qualifiers`, and take such a bound as one without a day, in `ownDaysOf` too (null). Precision `instant` is UTC without a zone: allow the day before and after. An EDTF bound open at one side has null there: it may be any day on that side.
- Walk by `readAs` classes; a line from an office to one that is the same body is none. Never go back through the body asked. "On every way" is reachability (lines from what is reached, to what leads there), not a list of ways: these are exponential.
- `yes` closure first, by steps known; then the rest as `not_known`. Keep the steps inside the package: 8b's "every way through an outside office" needs them, and `BodyAbove.lines` alone can't tell it.
- compose: `officesReadAlike(organisations, body)`, each `linesConcerning(..., ["part_of"], "from", after, 1000)` till `more` is false (`removed` stands on the first page alone); document = `line.basis.passage.document` where the basis is a passage: `lineSeenBy` isn't needed. Rule, source row and testimony have none. Ask `ownDaysOf` once for all documents. All names exist on main in that form.
- `ownDaysOf`: rows as `statedOrderRun` reads them, `state.standing` kept. `MADE` has no "effective" or "period_covered": a list "as of 1 July" that doesn't say when it was issued has no day.
- A line the call can't see, or whose bounding event it can't, is as none; no hint, not in `removed` either (organisations judges it).
- Callers of `startNormBinding`: compose.ts and norm-binding's test/workers/support.ts alone.
- **act-named is not on main** (claude/br-act-named). It rewrites the same comment of `statedOrder` and stands at 99,985. When it lands: put this diff's comments of `datedFactOf`, `DocumentDated` and `statedOrder` in the place of its own, then `ownDaysOf`: 99,995 bytes, counted. In compose.ts it touches other lines.

## Beside it, on main, not ours
`slice/norm-answers` src/recorded.ts `partOfHeld` asks today's office alone, so it too loses lines recorded from an office since corrected (which list reads the norm), and reads the first 1,000 only. Port's package; no notice raised by me. 8b touches that file.
