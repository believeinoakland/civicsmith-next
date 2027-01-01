# br-walk-words: fourth reading (31 December 2026), on claude/br-walk-joint
Read: 1306dac0ed, a21ec10411, f8c3674142, 8cacafc1de, f970303f2d, whole functions, callers, like cases. No test run. Types of time, calendar, obligations, patterns, case-checks, edge/words pass; biome and parse.mjs too.

## What weighed (mended)
1. **substrate/calendar still told overdue and late by such a day** (7649ba45e7). A stage of a progression ("minutes within 10 days") timed from a meeting whose day its paper was found not to give read `overdue`, in an instance, among the items put before members, and in the scan's feed; and `lateStage` (slice/bias' measure of how often a body's minutes were late) counted it as late, as it did a publication day that the document was found not to give. Now: undetermined (`anchor_undated`), no raise (and one raised before isn't answered), "can't be told" in the measure. `TeamEvent.isDayUnfound` (time), `TeamDocument.published` leaves such a day out. Words of `anchor_undated`: "because the date of what it is counted from isn't known". New: substrate/calendar test/day-unfound.test.ts.
2. **A hidden paper told of by the new answer** (d131fd2330). Where the day of an event is found only in a second paper, a duty is overdue only to whoever sees that. `standsOn` named the governing attestation's papers alone, so a frozen table would show "overdue" to somebody who reads "can't be told". It names the papers that give the day now.
3. **A published case told a day by a paper outside the case** (c7f8584df1): same situation, `eventSaid` and `due` of a cited duty. Now only a paper that the case carries, at a place that travels, counts (`isDayUnshown`), as slice/success-records does.

## Small (mended)
- A payment of several parts whose last day is found and late stays `met_late`, though an earlier part's day wasn't found (d131fd2330). No case of its own, nor have 2 and 3.

## Read and found to hold
transitions (readings by project: `isDayUnfound` is in `dueKey`), rests, overdue-now, came, occurrence-at, neighbours, filings (blanks need every paper of the event open to all), determinations, act-told, plans, question-reading, in-text. The test files field by field against the parsers; `examiner_reply` counts 28 days, so 17 April in the first case.

## Older cases
None contradicts: no older case has a day reader that says `false` in calendar, case-checks or datasets, and none quotes the word changed.

## Left (doesn't weigh)
- `unnumbered` (in-text.ts) strips note figures from the text alone, so words quoted with a figure glued to a word ("Sec.5") beside a note's figure elsewhere may read "not found".
- Another paper that gives the same day with an hour, or in another zone, isn't taken for one that gives it (`isDayUnfound`).
- `expectedMeetings`, slice/watches and the date column of frozen acts tables still go by such a day; nobody is called late there.
- left.md 12 (action-dates, escalation: Port B) and 14 stand.
- To run by `once` too: substrate/calendar test/day-unfound.test.ts. Due now besides: substrate/calendar, and what `ci` finds above it.
