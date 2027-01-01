# Withdrawing an event (nb4fhdsha), claude/sm-b25-withdraw: where it stands (head 9bf9be138c, pushed)
This replaces every older left.md. Governing: paper-read.md; who may learn of what: build.md (commits 1 to 4); pr.md is whole, the screens' part in it; ids.txt.

**Heads merged in:** origin/claude/sm-b24-joint at afc5387621 (it has moved since, to f24e2a78ea or later: NOT merged), claude/sm-b25-withdraw-ui 3290783bb6; before these origin/main 64c7d6bd95 and origin/claude/br-case-words 96602a07fe.
**Port's lines are commit 115dfc291c** (determinations, success-records, case-checks, and the new case of project-journal): Port #45 reads that one. `setOffBy` of slice/project-stances src/flag-events.ts, which takes the new cause too, is in the merge 3997c669f2.

## The six points
1. **Done.** Both merged, installed. `eventMovesOn` needs no row in time: it answers `by`, `among` and `basis` of whatever cause. The row it lacked was `setOffBy` (above). time's contract: 99,930 bytes.
2. **Done.** Read: norms, norm-binding, organisations, analysis, datasets, calendar, money, and obligations' change. Two ways to be called late were found and mended, in 9bf9be138c:
   - point 6 (calendar src/observed.ts): the scan told "overdue" to whoever read the stage undetermined, where a paper that they can't see still gives the first meeting, and where the withdrawn one came after an anchor that they can't see. Now `Observed.withdrawn` keeps by what each was withdrawn and by what it stands, judged for each reader. Needs `eventWithdrawn(..., beside)`, new in time's contract.
   - analysis: two payments told apart by a withdrawn event alone make a calculation stale by its figures, so it was left out and the duty read overdue. Now such a staling is a doubt (`countsByWithdrawn`, src/withdrawn.ts; `occurrenceEvidence`, `stalingsTold`).
3. **Done**, 115dfc291c and b99a628319. Wider than the ten lines: determinations names a withdrawal `withdrawn <event>` in its `dates` feed, and src/forces.ts and src/reading.ts (the mark) go by it too. case-checks has a comment and a case, no code: what it does without the cause by name is Port's safe side.
4. **Left out, not small:** no read names a vote that took a law back once it is withdrawn; it takes an answer of time (70 bytes left) and one of norms (9 left). pr.md, ruling 7, says so.
5. **Cases written, each walked by hand, NOT ONE RUN** (stopped before the first run). All are test/event-withdrawn.test.ts of their package, each to be run first, alone, once, by `pnpm once`:
   substrate/norms, norm-binding, organisations, calendar (4 cases), analysis (2), datasets, obligations (4, by the earlier builder); slice/determinations, success-records, reevaluation, project-journal, case-checks. ui/subjects test/matched-to.test.ts has one line more, for W8.
   slice/reevaluation: `begin` of event-hidden.cases.ts moved to test/workers/met-duty.ts, so that file changed too.
6. **Partly.** Types of the whole repository, test folders included: pass (exit 0, 230 tasks, on this very code but for one sentence in calendar's CLAUDE.md). `biome check --write` ran over the changed files. **Not run:** `biome ci --changed`, `package-keys --check`, `canon merged --dry-run` (the owed page has lines for what is new), `pnpm check packages/edge/words`.

## Missing
- No case: that the new cause "may weaken" a finding (one row in src/causes.ts); `stalingsTold` for one reader beside a hidden paper; a calculation upon another whose payments were told apart so.
- The three checks of point 6, and the joint's newer head.

## What the two readers look at
1. calendar src/observed.ts, whole: `Observed.withdrawn`, `lost` in `toldOf` and in the reading of the whole team; the early return where nobody could read it overdue; src/scan.ts `derivation`.
2. analysis: is a doubt right where such a calculation is stale by its figures for another reason besides? And one reader who never saw the event is told the duty overdue in the read, while `stalingsTold`, asked for all, calls their staling a doubt as well: a change of state may say "undetermined" to them.
3. determinations: a withdrawal is asked of `voted()`, which holds the act's own event too, so an act that is itself the vote is told of as the rule's change beside the flag.
4. obligations `limitsOnce`: it leaves out an attestation whose document is held no more. I read it as right: more limits only make more readings, each judged by itself.
5. obligations rests.ts `limitsBy`: of a trigger withdrawn for all, nobody is told; of a match, by the limits of every attestation.
6. `isSourceWithdrawn` covers `met_late` too: wider than the papers, by ruling 4.
7. Known, harmless as far as read: after a return the change says "matched", as for any unsure match before; a calculation on an event that stands by a hidden paper reads undetermined to who withdrew it, while the last change told them says "met".
8. For Port: determinations src/above.ts:127 asks `eventOf` of each event that bounds a line above, so a line bounded by a withdrawn event is heard of by nobody. It tells less, nothing untrue. Not changed.

## Raised
A flaw on substrate/calendar `overdueRaised`, by `canon notice` ("raised for q31m4r"), found by reading, not by a test, older than this branch: the scan keeps only the day that governs in the whole record, so whoever reads the first meeting's day by another paper may be told "overdue" by the second meeting. Text: notice-overdue.md here.

## To run (whole suites, once, by the last reader, after the small files above)
substrate/time; kernel/record; edge/words; ui/subjects; substrate/obligation-forms, obligations, money, norms, norm-binding, organisations, analysis, datasets, calendar; slice/question-reading, reevaluation, determinations, success-records, project-stances, project-journal, case-checks.
Port #45 read 115dfc291c on 1 January 2027, 06:30 UTC: nothing to change, by reading alone.
