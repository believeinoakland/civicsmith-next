# claude/sm-b14-binds: what is left (30 December 2026; governs over old/left-30-dec-first.md)
Pushed at 20629a99b. Both units are written; no pull request is open. In it: br-joint-34 at 506dcae43, small-p34-1 at 2d5d6c4e4, main at c414b763b. br-joint-34 has moved since (fcf653b4e, 45a59e446, d767961b1 and others, workbooks and redaction): take it in before any run.
Descriptions: pr.md (8b, commits aef6366a1 to bdebcaf90), gate.md (5c's gate, 8af9c1a72 to 20629a99b). Notices: ids.txt.

## Looked at
The whole repository's type check passed (before the last documents were written); biome; package-keys; `canon merged --dry-run` names nothing "not stated" (it would raise h0j44b on ui/case, of slice/renditions, which is Port's).
**No test was run on this code.** Passes from before (norm-binding, norm-answers and others, old/left-30-dec-first.md) no longer count: tools/world has changed.

## New or changed cases, never run
- slice/case-checks: against.cases.ts (the new case on the days of the acts; `acted` in the older ones), beneath.cases.ts (last case).
- slice/success-records: act-told.cases.ts ("that a rule binds the office as a part of another..."). slice/filings: sentences.cases.ts ("what a calculation over a frozen table...").
- slice/determinations: judging.cases.ts (the calculation), and still standing.cases.ts of 8b (two cases).
- ui/matter matter.test.ts and ui/subjects subjects.test.ts (one case each).

## The order to run
1. determinations; 2. success-records; 3. case-checks; 4. filings; 5. case-signing, case-preparation; 6. breach-effects, action*, escalation, litigation-holds, filing-templates, plans, plan-replies, counsel-packets (only their worlds changed); 7. ui/matter, ui/subjects, edge/words, app/plane.

## For whoever reads it next
The new cases were read against the code once, not twice. Least sure, by reading alone:
- `countsOf` (tools/world-stances/src/like-cases.ts) counts over a frozen table WITHOUT rows, and a finding is concluded on that count, which rests on no document. If either is refused, give the table one use (`useOf` in like-cases' own tests).
- against.cases.ts: which causes come, and in which order (`finding_moved`, `standard_changed`); that `confirmOffices` takes a correction back.
- act-told.cases.ts: the outcome `asked_nothing` once the office is outside, and that `faults` stays empty.
- src/measured.ts and `isTurned`: what ends a prepared case; src/bound.ts `answerOf` on the day of an act.
- `actsHere` of slice/norm-answers is said in its comment to be "for `slice/policy-use`"; slice/success-records asks it now too. The comment wasn't touched.
