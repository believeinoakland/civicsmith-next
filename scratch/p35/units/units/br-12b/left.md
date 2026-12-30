# Left of 12b, parts 1 and 2a (claude/br-12b, worktree /home/user/br-12b)
On claude/br-joint-36 53c6e2629. NO test was run, `once` neither. 2e9fd3ebd (the split) and b488fe7e8 (the form) were read by the writer of 2a, as far as 2a rests on them. Read by nobody but their writer: 7fd958ed9 (keys of slice/case-words), fd1c70967 (part 2a), and design.md §11 and §12.

## Ready for the others
**2a is written** (fd1c70967; design.md §12). 2b wasn't begun.

**2b (slice/case-checks, case-check-forms, success-records):**
- `CitedOccurrence.ended`, `LeftOutOfCase.events` and `.ends` stand in the form; src/left-out.ts gives both lists empty, cited.ts gives no `ended`. `isAny` there must count the two; `NOTHING_OUT` (checks.ts) has them, so `othersDiffer` compares them already.
- For each duty with `ended`: `shownIn` where a document of the case shows the end; else one entry in `ends` with the leg's place; else, where it can't be named, no `ended` at all and `others`.
- Two events that the timeline tells in the same words, day and document: name one only if no other so told stays in the timeline, else `left_out_inconsistent` finds it; and never one twice.
- `left_out_inconsistent` goes by materials and timeline too (judge.ts, `GOES_BY`: done). `duty_ended`, `timeline_events`, the pins (form 7), the draft's part and `acts[].event` aren't begun.
- An event's `what` counts as the case's own words (`isMembersText`), so names, homes and accusing words in it are found as in the timeline; an end's title is a document's.
- From 2a: `parts.timeline_out.words` is a list of `{key, event}`, `event` the id of substrate/time's event (that of `citeKey({to: "timeline"})`). `composedAgain` (compose.ts) puts the draft's parts of today in: put the pinned `eventsOut` in for `timeline_out`, as `rules` there. "What we did" can't be chosen: `sees` asks `eventListed`, which knows none.
- **The review copy** (copied.ts, `coveredByForm`), found in reading part 1: it withholds the whole timeline where one of its sources is a document nobody looked through, or a private list. An event of `leftOut.events` with such a source must go there too, and `legCut` for an occurrence drops `ended`: its entry in `leftOut.ends` must then go as well. Of either the copy may say only `others` for an end, and nothing for an event. Nothing is wrong while both lists are empty.
- compose.ts `withoutMaterial` takes `leftOut` away whole already. CopyEvidence's comment in slice/review-copies says with which part `rules` goes; say there the same of `events` (timeline) and `ends` (chain).
- `acts[].event`: the reader is `slice/success-records` src/for-cases.ts and act-told.ts; claude/br-every-day changes src/rests.ts beside them.
- A case for `statement_unconfirmed` (part written before the last edition; the same words written again).

**3 (pages):** the words of slice/case-words to repeat letter for letter: `label.due_ended`, `label.due_ended_latest`, `label.ended_shown`, `left_out.event`, `left_out.end`. ui/published src/left-out.ts and src/findings.ts, ui/case src/left-out-stated.ts, src/review-file.ts and src/imported-reasons.ts draw none of it yet. In the signed page the ends stand before `others`, the events after it. `screen.case.bias-help` still says that the last words can't be used again: untrue now. The part `timeline_out` is in neither list of parts of ui/case (src/review-said.ts `PARTS`, src/ceremony.ts); its name stands in edge/words ("Events left out of the timeline").

## The ONE list of runs, at landing, lowest first, after all parts and the joint
1. `pnpm -w once`: slice/case-words test/words; slice/case-document test/duty-ended, test/rules; slice/case-judging test/left-out-events, test/rules, test/checks; tool/case-checker test/specification; slice/case-drafts test/confirming, test/timeline-out; slice/case-checks left-out, chosen; ui/published test/left-out.
2. `pnpm check`, once each: slice/case-words, case-facts, case-document, case-judging, tool/case-checker, case-drafts, review-copies, case-check-forms, case-checks, success-records, edge/words, ui/published; and what design.md §8 names for the other parts.

## Holds the landing
- slice/case-words has its canon entry (jy9404); its key list is written and `canon package-keys --check` passes.
- "Must act" and the unit's page in port/owed/ are for whoever lands (body.md has the items).
