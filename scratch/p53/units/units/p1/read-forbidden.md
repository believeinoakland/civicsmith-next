# The last reading of P1: what an office may not do, 1418's head (claude/br-p1-u7, 2 January 2027)
Read: 70751a9e43, f5a9933615, cb7423c347. Mine: **4b0caa997c** (the mend), **d23c7b4f24** (P1's page on slice/case-facts). **No test was run.** Type checks clean: slice/case-facts, case-words, case-document, case-judging, case-checks, edge/words, tool/case-checker, ui/published, ui/case, and the readers slice/import, publication, public-read. biome, parse.mjs, package-keys --since origin/main clean. Nothing of weight 1 or 2.

## 1. The table: state -> words
S signed text and what a leg bears out; P public page; U ui/case, another team's case; R file of a review copy (it tells an end alone); K the copy itself; T specification. slice/export prints no cited occurrence of a case.

| State | Duty | Prohibition |
|---|---|---|
| A day is told | S "Owed by .. to ..", "Due: .."; P, U "Owed by", "Due" | "Forbidden to ..: .." everywhere, no day due; **now** "What sets it off: .." |
| No day: unfound, between days, undated, event canceled or put off | S `due_none`; **P, U said nothing: now the same words** | It read flatly "Forbidden to ..", **also where its event was canceled: untrue, mended**: ".., canceled, and so it isn't known to have been set off" |
| Law ended first, exact or latest | S, P, U, R the same sentence | the same with "so it was forbidden no more"; R names the office before it |
| That end isn't shown by the case | and the line among what is left out, "an obligation whose .." | the same |
| Excused by a held exception | "Owed", "Due", no word of it | "Forbidden", no word of it. **Raised, not mended** (weight 4) |
| Withdrawn | "(since withdrawn from the team's record)" in the act | the same |
| Told otherwise by a hidden paper | the project's own papers, and a conflict with a record not shown | the same; **now of the event's being canceled too**, which `endOwn` doesn't see |
| K, its law's document not looked through | nothing given, due_none in the text | "Forbidden to [not shown ..]", and what sets it off as not shown |
A power has no occurrence, so none can be cited. T says `forbidden: {setOff}`.
"An obligation" in place of "a duty" is right wherever it stands: members see the word for a duty and a prohibition (`7x50zn`), and a power has no such leg.

## 2. Found
1. **Weight 4, mended:** a prohibition whose event was canceled or put off was told as in force. The field was `true` and had no place for more.
2. **n631f75tw** stands on slice/case-facts `CitedOccurrence`, and on none of the other five. Its text asks for what set the prohibition off: not built by 70751a9e43, built now. It is met whole.
3. **Weight 3, mended:** of a duty with no day the page was silent where the signed text speaks.
4. Weight 3, mended: the mark over a cited prohibition covers whom its event concerns, since the case names them.
5. P1's page lacked slice/case-facts, so its merge would have raised "who must act is not stated".
6. Raised: the exception, `nkvjrn8kb` (slice/case-facts `LegRests`). I had raised it on `CitedOccurrence` first, where it was added to `n631f75tw` as a second report; that one may close all the same.
No other reader of `CitedOccurrence` was missed: case-judging, publication, case-checker and case-document facts.ts read `heldIn` and `ended` alone; import hands the leg on whole.

## 3. 1418's merge and cb7423c347
Clean. Nothing meets a prohibition, so MATCHED_BESIDE was unreachable. ui/matter offers duties alone; not-known.test.ts says so. Still missing: who must act on substrate/organisations, which is 1418's own 8b87c42c13, and comes with main.

## 4. slice/case-checks forbidden, act by act
**Case 1**
| Act | Why it passes |
|---|---|
| createEntity, office and body | as in legs.cases.ts |
| normOf, normIn with both bounds | ended-duty.ts has the same bounds; paragraph 0 is in CODE |
| dutyOf, `prohibition` | asWritten: of MODALITIES; obligee by idOrNull; all 17 keys there, since `given` only replaces |
| occurrenceOf | isOwed is true of a prohibition; the second law was in force on 1 November, so it gives one |
| finding, drafted, composed with `as` and worded | as legs.cases.ts |
`setOff` is the trigger's own day, "2026-11-01": a day, so daySaid gives it as held. The counts are 2, 2, 2, 1. With a `due` the shape refuses at `due`, the field named first.
**Case 2** (new): holdEventFound has the arguments of `inspectedOn`, which passes; the trigger has the three keys that its parser asks, and `onlyWhere` is left out, not null; the norm states no bounds, so it isn't known out of force and the occurrence is given; its key is of the event's id, and stays when it is canceled; setStatus as in legs.cases.ts. The visit's paper is brought in by the passage that gives the event's day (slice/case-evidence reach.ts). Least sure: that the occurrence of a canceled event is read by its key; `dueOf` gives `nothingOwed` and no refusal.

## 5. Older cases
slice/case-checks legs, duty-ended, end-not-shown, end-before, event-not-shown, duty-not-shown: duties alone, none has the field, their marks are as they were. slice/case-document duty-ended and document: hold; left_out.end is changed there. ui/case duty-ended: hold, its facts have `ended`. ui/published duty-ended: its third reading has no day and no end, and gets `due-none`, which its check (no key with "ended") allows. No case names an old sentence by its words.

## 6. Left
The reading of 4b0caa997c by another, the first runs (never-run.md, its first table), and the exception. This changes the signed form once more, and no package comes in by it that wasn't due.
