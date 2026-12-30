# Left of 12b, part 1 (claude/br-12b, worktree /home/user/br-12b)
On claude/br-joint-36 53c6e2629. NO test was run, `once` neither. Read by nobody but its writer: 2e9fd3ebd (the split), b488fe7e8 (the form), and design.md §11.

## Ready for the others
**2a (slice/case-drafts, review-copies):** the check waits for the renewal: `statement_unconfirmed` goes by `at` of the parts `left_out` and `acknowledgment`. Until a write of the same words renews writer, time and stamp, such a draft can be freed only by changing a word.

**2b (slice/case-checks, case-check-forms, success-records):**
- `CitedOccurrence.ended`, `LeftOutOfCase.events` and `.ends` stand in the form; src/left-out.ts gives both lists empty, cited.ts gives no `ended`. `isAny` there must count the two; `NOTHING_OUT` (checks.ts) has them, so `othersDiffer` compares them already.
- For each duty with `ended`: `shownIn` where a document of the case shows the end; else one entry in `ends` with the leg's place; else, where it can't be named, no `ended` at all and `others`.
- Two events that the timeline tells in the same words, day and document: name one only if no other so told stays in the timeline, else `left_out_inconsistent` finds it; and never one twice.
- `left_out_inconsistent` goes by materials and timeline too (judge.ts, `GOES_BY`: done). `duty_ended`, `timeline_events`, the pins (form 7), the draft's part and `acts[].event` aren't begun.
- An event's `what` counts as the case's own words (`isMembersText`), so names, homes and accusing words in it are found as in the timeline; an end's title is a document's.
- A case for `statement_unconfirmed` (part written before the last edition; the same words written again).

**3 (pages):** the words of slice/case-words to repeat letter for letter: `label.due_ended`, `label.due_ended_latest`, `label.ended_shown`, `left_out.event`, `left_out.end`. ui/published src/left-out.ts and src/findings.ts, ui/case src/left-out-stated.ts, src/review-file.ts and src/imported-reasons.ts draw none of it yet. In the signed page the ends stand before `others`, the events after it. `screen.case.bias-help` still says that the last words can't be used again: untrue now.

## The ONE list of runs, at landing, lowest first, after all parts and the joint
1. `pnpm -w once`: slice/case-words test/words; slice/case-document test/duty-ended, test/rules; slice/case-judging test/left-out-events, test/rules, test/checks; tool/case-checker test/specification; slice/case-checks left-out, chosen; ui/published test/left-out.
2. `pnpm check`, once each: slice/case-words, case-facts, case-document, case-judging, tool/case-checker, case-check-forms, case-checks, success-records, edge/words, ui/published; and what design.md §8 names for the other parts.

## Holds the landing
- **The canon has no entry for `slice/case-words`** (Arch; words in body.md). Until then `canon package-keys --check --since origin/main` stops at it, and so would ci. Then: `canon package-keys packages/slice/case-words packages/slice/case-document`.
- "Must act" and the unit's page in port/owed/ are for whoever lands (body.md has the items).
