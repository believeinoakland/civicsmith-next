# Left of 12b, parts 1, 2a and 2b (claude/br-12b, worktree /home/user/br-12b)
Parts 1, 2a and 2b are written; claude/br-joint-36 was taken in at their end. NO test was run, `once` neither. Whole typecheck, biome and package-keys pass.
Read by nobody but their writer: every commit since fd1c70967 (part 2b). 2b's writer read parts 1 and 2a as far as 2b rests on them. design.md §13 says what 2b built otherwise.

## For part 3, the pages, ready now
- **`timeline_events`** (`CaseNotice`, slice/case-check-forms): each event with its id, its line, `bears` and `stands` (`in`, `named`, `alike`, `out`). By it the draft's timeline shows an owner "Bears on a finding" and offers "Leave out" / "Put back", which write `timeline_out` (`{event}` for a new one, `{key}` for one that stands). It is there for every case with an event, before anything is left out, so the ceremony must NOT show it as a bare row each time: today ui/case src/ceremony-notices.ts prints its one sentence and nothing of its events (`default: return null`).
- `alike`: left out and it bears on a claim, but the case still tells another event in the very same words. Tell the owner so; no words exist yet.
- **`duty_ended`**: `finding`, `leg`, `lastDay`, `exact`, `of` (what to link to, or null), `thing` (what the case calls it), `stated` (`shown`, `named`, `others`), whose words are in edge/words ("case-checks"). The row draws none of it yet.
- `judge_by_reading` has a new place, `event_left_out`, with `item` in `leftOut.events`. It is drawn already.
- **R6:** nothing new in the data. The sentence of design.md §4 is wholly the pages': the contract now says that whoever shows `record_not_shown` tells the owner that it could point to a source and that they may leave the finding out.
- `CitedOccurrence.ended`, `leftOut.events` and `leftOut.ends` are now filled. A copy for review has `events` only beside a drawn `timeline`.
**3 (pages):** the words of slice/case-words to repeat letter for letter: `label.due_ended`, `label.due_ended_latest`, `label.ended_shown`, `left_out.event`, `left_out.end`. ui/published src/left-out.ts and src/findings.ts, ui/case src/left-out-stated.ts, src/review-file.ts and src/imported-reasons.ts draw none of it yet. In the signed page the ends stand before `others`, the events after it. `screen.case.bias-help` still says that the last words can't be used again: untrue now. The part `timeline_out` is in neither list of parts of ui/case (src/review-said.ts `PARTS`, src/ceremony.ts); its name stands in edge/words ("Events left out of the timeline").

## The ONE list of runs, at landing, lowest first, after all parts and the joint
1. `pnpm -w once`: slice/case-words test/words; slice/case-document test/duty-ended, test/rules; slice/case-judging test/left-out-events, test/rules, test/checks; tool/case-checker test/specification; slice/case-drafts test/confirming, test/timeline-out; slice/case-checks test/duty-ended, test/timeline-out, test/confirmed, test/told-left-out, then left-out, chosen; slice/success-records test/act-told; ui/published test/left-out.
2. `pnpm check`, once each: slice/case-words, case-facts, case-document, case-judging, tool/case-checker, case-drafts, review-copies, case-check-forms, case-checks, success-records, edge/words, ui/published; and what design.md §8 names for the other parts.

## Holds the landing
- slice/case-words has its canon entry (jy9404); its key list is written and `canon package-keys --check` passes.
- "Must act" and the unit's page in port/owed/ are for whoever lands (body.md has the items).
