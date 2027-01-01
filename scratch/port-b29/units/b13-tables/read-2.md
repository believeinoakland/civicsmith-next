# Second read of claude/sm-b13-tables (unit 3, item 1221), 29 December 2026
SOUND after the mends below, in a62e5a27c and ed04f3937 (for the coordinator to read). origin/main at 72dfec6fd (1248, 1250) taken in before the runs.

## 7093e4e4d, the first reader's commit: right in all six points
Days in the date's own zone; the latest sector (`sectorsSeen` is latest first); a power read once; `sourceInForce`; places of what is unsure. One thing in it was wrong: an act at the edge of the days, outside the duty's limits and of a day without its source, became a row instead of being counted outside. Mended (`mayLieIn`).

## Mended, a62e5a27c
1. **A duty with over 500 acts was refused, and so was any table of uses of an office with over 500 acts of discretion in the days,** with "5,000" told: `eventsConcerning` answers 500 at most. Now read in parts to 5,000 (`readThrough`, with a unit case).
2. **A linked use late on the last day was counted as linked to nothing:** uses go by the act's own zone, `eventsConcerning` by the team's. Both by the act's own now, with a case.
3. **"none held" though a line was held, where the office had been corrected to another** (`correctOffice`): lines, deciders and unlinked acts now go by the office read, with a case.
4. Days the wrong way round (`from` after `to`) were refused as a table too large; now `date_malformed`.

## Mended, ed04f3937 (substrate/obligations and substrate/datasets)
5. **What a "no" of `covered` stood by.** Where the due date comes before the event (a notice before a hearing), the source is asked of the due day, but the table rested on the event's day alone, so it could tell somebody of a document kept from them (an override that ended between). `standsOn` answers that day too for an event that sets nothing running, and the amounts of such an act. A case in force.cases.ts.

## Looked at, and sound
Order of rows and of joined values; undated and canceled acts; withdrawal; reasons and decisions of two offices; class by a table or crosswalk; lines and localities by day; keys and `frozenStands`; costs of `standsOn` for each act (its own source alone); words.

## pr.md, the owed page, ids.txt
pr.md brought up to date (rulings 37 to 39, checks). Owed page: one line on `standsOn`; `merged --dry-run` raises nothing. ids.txt: all four are open on `substrate/datasets` and really met; what `n33c4cax9` asks besides (recipes, screens) stands in `nk11dd1v5`, which is open.

## Told
Refused still, and said so: over 500 acts with no known day, or a day with 500 that more follow. For uses that refusal reads "too large", since no code of its own is there.

## Runs
`pnpm check` of datasets once after the first commit; of obligations and datasets once after the second. All passed.
