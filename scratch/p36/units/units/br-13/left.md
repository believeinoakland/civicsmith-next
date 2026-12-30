# Left of 12b and 13 (claude/br-13, worktree /home/user/br-13), which land together from this branch
All parts are written: 12b whole, 13 A and B. claude/br-12b (d48f5056d), origin/claude/br-joint-36 (68dbb97ed) and origin/main (b3a1eb9fc) are in. NO test was run, `once` neither. Whole typecheck, biome and package-keys pass. This is the ONE list for both units; that of br-12b is superseded.

## Read by nobody but its writer (all by the blind reader of 13, who also wrote part B)
- 59d8a23b7 slice/case-checks: an event is told by what states what happened and whom it concerned too (src/timeline.ts `statedBy`, a new case).
- a50883998 slice/case-judging src/marking.ts (the lists of words) and two sentences of slice/case-words.
- 919ed2965 and the commit after "who must act" (ui/published, evidence.ts): part B, with `own` in the want `marking_confirmed`.
Everything else on the branch has been read blind (findings.md; ../br-12b/findings.md, findings-2.md).

## What a reader should look at first
- slice/case-checks src/timeline.ts `statedBy`: an event whose only link to whom a finding is about is stated by a member's testimony, or by a paper outside the case, is no longer told; its owners are told how many were left out.
- slice/case-judging src/marking.ts: MAY_JUDGE, REPORTS_ALL, NEXT (where a sentence ends).
- ui/case src/ceremony-marking.ts; ui/published src/cites.ts `account`.

## The ONE list of runs, at landing, lowest first, after the last reading
1. `pnpm -w once`, 12b's first:
   - slice/case-words test/words
   - slice/case-document test/duty-ended, test/rules, then test/two-kinds, then covered, days, document, edition, evidence, extracts
   - slice/case-judging test/left-out-events, test/marking, test/rules, test/checks
   - tool/case-checker test/specification, test/program
   - slice/case-drafts test/confirming, test/timeline-out, test/case-drafts (it runs proposals), then shapes, moving, writing
   - slice/case-checks test/duty-ended, test/timeline-out, test/copied-event, test/marking, test/confirmed, test/told-left-out, then left-out, chosen, judging, settled, after, told
   - slice/success-records test/act-told, test/whole
   - ui/case test/timeline-out, test/confirming, test/duty-ended, test/record-not-shown, test/marking, then docket
   - ui/published test/duty-ended, test/two-kinds, then left-out, published
2. `pnpm check`, once each: slice/case-words, case-facts, case-document, case-judging, tool/case-checker, slice/case-drafts, review-copies, case-check-forms, case-checks, case-preparation, case-signing, success-records, edge/words, ui/case, ui/published; whoever else the record finds changed goes by `ci`.

## Holds the landing
- The reading of the commits above, then the runs.
- Take origin/main and origin/claude/br-joint-36 in again before the first run, if they moved.

## At landing
- ids-final.txt: the 40 ids of both units in one line. Before closing, read once more nme2dn68p (`1xppq4`) and n97w1295j (`bas156`), which ask of more than facts and opinions (what 12a, 12b and 14 brought), and n0p9zqa7s, n1xykp2kn, nmvnje1z7 (`cg6zej`), whose entry asks for the owners' agreement too.
- `canon merged --dry-run` says that who must act on tool/case-checker's contract isn't stated: that comment came with the joint, not with 12b or 13.

## Doubtful, left as it is
- Those of 12b: "Say the same again" looks among the project's 200 drafts changed last; whoever isn't an owner is told of a waiting statement by the draft's copy alone.
- That an event was put off, where its status says "moved to another day" and its days don't settle it, is worked out from a day which a paper nobody looked through may give; the copy then says only "put off to a day not known", and no word of that paper.
- Pages were drawn wide and for a phone (shots/, draw.ts) with plain buttons and fields; the real interface wasn't run.

## Next
Part C (a law's open words, design-13 §3), by a fresh worker, after this lands or by itself.
