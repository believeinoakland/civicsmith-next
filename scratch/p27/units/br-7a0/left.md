# br-7a0 (unit 7a-0), 27 December 2026
Branch claude/br-7a0, worktree /home/user/br-7a0, no pull request; body.md is its description. 1051, 1049 and 1050 are on main and merged in.

## The nine faults of on-br-7.md, and how each is settled
1. `offices` asked too early: **way (b)**, two passes. The digest of a finding says nothing of a leg's binding (`writeFinding`), so `chainStated` states each finding first, takes its digest, then asks `offices` with it (`FindingStatedAs`), then measures each standard. In slice/success-records `read` and `offices` choose by the same two functions (`onFindings`, `carriedAs`) and leave out by the same `isReadWhole`.
2. The worlds of slice/case-preparation and slice/case-signing: one line each (`offices: () => []`).
3. `null`, a throw or an empty slot: the part `determinations` is unread (with it `outcomes`), nothing is signed, legs are measured as where there is none; `Pins.concerned` is `null`, by which the ties and whom the case concerns are unread too (`people`).
4. Which findings: every one of the chains. `offices` is given the case's own findings to choose by, as `read` is, and tells also which findings beneath them each determination rests on (`"beneath"`), so a leg there is measured against the same office.
5. The files left out of the table are done: compose, shown, said, the CLAUDE.md, the test's world.
6. `CaseChecksStart.citing` goes, with its line in app/plane and three worlds. The package still depends on slice/citing (`readVersion`).
7. The sentence that claimed too much: the contract says it only of the office judged there. Where several are named and the question is about none or several of them, the leg is undetermined, and says so in words of its own (`BODIES_SEVERAL`), since the old words would have been untrue of a question about one other body.
8. 1032 and 1051 are on main; this waits for nothing.
9. claude/br-7: whoever merges main there takes main's slice/docket whole. Nothing was done to that branch.

## Taken over from case-held-answers.md
Its §1, 13 and what §5 and §6 say of the yes: `office_answered`, `cause_not_established`, `effect_left_out`, `src/office.ts`, `mayBeDuty`, `sidesSaid`, `isSideOf`, the comment of `ConcernsShown`, the bullet of `whatMoved`; in ui/case the three records. `bindingUnder` stays: legs still use it.
**Waits:** 6b-2 (outcomes, `brings`, rounds: it asks `offices` in each and keeps it); 3b-4. Until then a case states each determination as main does today.

## Notices
Done by this: n38v5nvnb (ghfdbc, slice/case-checks). nv691neya (nh6ewp, slice/case-checks): only its part on the yes, cause and effect; the rest is 6b-2's. No other is taken.

## Weak points
- What a case is kept by (`Pins`) is of form 2, so a case prepared by an earlier program can't be looked at and is prepared again. No copy is installed.
- `offices` and `read` are asked at two moments: a determination made between them gives a leg and a determination that differ, and is told as moved (`determination_changed`), since the feeds' places are taken before either.

## Passed
pnpm check of the eight packages, 27 December: slice/case-check-forms (types alone), slice/success-records, ui/case in the first run; edge/words, slice/case-checks, case-preparation, case-signing, app/plane in a second, since the first ran out of memory beside other workers (30-second limit on storage), and edge/words lacked a line for FindingStatedAs.
After those passes origin/main was merged once more (1052 and the handoffs; no conflict): types checked, tests not run again; ci runs them.

## The blind reading, 27 December, second worker
Fault mended: a tie declared to an office before it was corrected was disclosed nowhere (substrate/organisations `tiesConcerning`, `discloseTie`, the matches; slice/case-checks names the office as it really is). The weak point is tested: slice/case-checks against.cases.ts, slice/success-records moved.cases.ts. pnpm check of the nine packages passed over main with 1064 and 1065.
