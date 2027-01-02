# First reading of claude/sm-b27-unpaid, 99b3cea9f1 (diff 0e45a8bb59...HEAD)
**SOUND.** By reading alone: nothing was run, no code changed, no commit. pr.md: two sentences added to the exception's tradeoff.

## What is said of the office, by state (to one who sees the payment; O = packages/substrate/obligations)
| State | Before | Now |
|---|---|---|
| before the due day | met | pending, with the match beside it |
| after it | met / met_late | undetermined, `paid_amount_not_found` |
| a calculation in time | met | met |
| a late calculation | met (by the match) | undetermined; 906 and 911 of occurrences.ts hold together |
| money still to come | overdue after the day | the same ("no" comes first) |
| event withdrawn, or only planned | event_withdrawn, match_unsure | the same (first) |
| payment without a day | match_undated, even before it was due | pending, then the amount's reason |
| due day unfound too | due_day_not_found | pending, then the amount's reason; `isDueUnfound` is still beside it |
| law ended before the due day | met | nothing owed, as for any duty not surely met |
| revised to cite no amount | met | met, by the day (finding 1) |
Whoever doesn't see the payment: unchanged throughout (`matchSeen` comes before `matchCame`).

## Places held against it
Live deadlines (pending and undetermined both stay live), overdueNow (passes over all but "no"), standsOn (names the same facts, and the calculation where that met it), recorded changes, plans' phases, case-checks/ended, filings (`met` null), question-reading, occurrence tables (state and reason as answered), ui/subjects, ui/matter. No runtime list of the reasons needs the new one; its words are there. Right, all.

## Findings
1. **Arch's exception (`statesAmount`): for Arch or the coordinator to keep or drop; doesn't stand against merging.** A duty whose amount stands in its text and is cited by nobody can read "met" by an unfound amount only if it was matched while it cited one and was revised since: matching.ts:84 refuses a payment to any other. It read "met" before this unit too, so nothing got worse. But after such a revision the duty goes from undetermined to met with no new evidence, and the change recorded says "A member matched it to what met it" (`causeOf`: unsure to sure is "matched", which ahead.cases.ts asserts for a day that comes). Arch's own case, a duty only to pay by a day, is met by an event, with no need of the exception. Dropping it takes out some 15 lines, one case and half a sentence of the contract, and closes that way round. I left it, as Arch's word governs. Told in pr.md.
2. **rests.ts:373, no case of its own: right by reading.** It concerns only a reader in more than four projects. A "met_late" by a calculation is then held back from one whose own match is unfound or withdrawn, as their page says undetermined; "met" in time by the same calculation still stands; "overdue" was held back already. What is missing tells of no hidden paper: the reader sees the match themselves, `isOver` works the cause out anew from what they see, and `limitsBy` answers "nobody" for every row that rests on evidence. `6t0dsw` allows a missing change there. No case asked.
3. **Two readers' difference: no leak.** `inText` is kept with the fact and read by the sight that sees the match; a figure read from another has that one's sight columns (money/src/judge.ts:316 to 324), so whoever sees one sees the chain. Nobody else's answer, count or cause moves.
4. **A row from before: right.** "Met" stays as it was told; the next pass adds "undetermined", or "pending" before the due day, both with `source_changed`. A figure with no `in_text` is null and still meets.
5. **Race or stop midway: none.** It is derived on read, the answer is fixed when the fact is recorded, and nothing new is written.
6. **More than was asked: no.** The third case in unpaid.cases.ts stands or falls with finding 1.

To run at the joint, as left.md says: substrate/obligations, substrate/obligation-forms, edge/words, ui/subjects.
