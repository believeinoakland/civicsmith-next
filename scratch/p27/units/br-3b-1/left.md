# br-3b-1 after the blind check (Port #27's worker, 27 December; replaces the fourth builder's)
Pull request 1060 open, ready; not merged. **It goes after 1052**: claude/br-4b is merged in (slice/case-facts and case-document of 1048 don't compile with `Laid.sums` without it).

## Faults found in the blind reading, mended, each with a test unless it says so
1. `part_of` lines were never read: `validAt` refuses a bare day, the refusal passed for "doesn't hold". No office that is part of the city had a list (false silence). moved.cases, sixth.
2. A paper laid that gave no reading (words not marked, not known) could be expunged and leave the outcome that the rest gives: noted now as untold (`Part.untold`). The act's days alike while none is known.
3. A paper left out as saying nothing, as of another kind or of another act was passed over for good, though read anew, or its event merged with this one. `isOverruled` (unread.ts).
4. `OutcomeHad` told whoever may not see it that a hidden paper moved the act's day or the rule. `turnedBy` (noted.ts).
5. A piece kept its old words after its document was read anew: a count of votes, a mark, a day of its own (laid.ts, `pieceRead`).
6. A scan that a member checked never counted (always `text_unchecked`): `checkedIn` (found.ts). A page counts once a piece checked holds it whole.
7. A list of a record's days in which no day can be read was dropped in silence: `held_unread`.
8. A smaller look laid after a larger one undid it, the other way round not: now `laid_already`.
9. A better paper of which not every page was read ended a hold. No test.
10. A stale day was excused by a fact of the same paper made before it. No test.
11. "10 and 24 February", "10 March" for 10 February, a day without its year over two units: `mayBeDay` of found/rule-questions, asked by case-judging too.
Item 1023: `normStatement` compares what is stated (less `restsOn`, `bothWays`), and the list. Contract, paper (5, 24, 34 to 37) and body.md follow.
The storage time limit: a case never paused, so nothing was written until its end. `rested()` in support.ts pauses before each act.

## Judged and left
- An unread paper before a question that doesn't matter to the outcome still silences a statement outside (contract; coordinator's word on 1023).
- `reads as noted` lets a second paper of the same reading go (contract): of two that say no beside one that says yes, one expunged and the other left out on a member's word gives the yes. The member's word is told in the case.
- That a paper is of the day it is held for is told by its naming that day, so minutes that name the next sitting pass for it. The checker says so too ("not mended, the team's word").
- A document laid under another rule for an event merged since, and left out here as of another act before that, stays left out unless it attests the event.
- OCR gives one unit a page: a passage of a scan is its whole page, so most scans still read `figure_unsettled`. intake/text's to better.

## Unread or untested
(4) of the task: the consumer stopped between two writes, a purge of a project, the bounds 200, 1000, 30: read quickly, found right, no test. app/plane, edge/words and the substrate/calendar change: read as a diff only.
Read by nobody but me: every commit of claude/br-3b after 093da357a but the merges.

## For others
- br-4a, br-4b: `stillPartOf` on `Shows` and `NormStatement`; `SumBeside.said` is `null` in a statement where its words were removed.
- 3b-3: `NORM_ANSWERS_TEAM_TEXTS` is gone; the hold given to `removeAnswers` is asked of the project. `LaidShown.brought` is always `null`.
- tools/world takes `ocr` now (`Given.ocr`).
