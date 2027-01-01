# claude/sm-b14-binds: what is left (30 December 2026; governs over old/left-30-dec-first.md)
Pushed at 2a9b66115: read by a first reader, with origin/main at cb7273e17 (Port's br-joint-34 and small-p34-1) in it, merged without a conflict. No pull request is open.
Descriptions: pr.md (8b, commits aef6366a1 to bdebcaf90), gate.md (5c's gate, 8af9c1a72 to 20629a99b). Notices: ids.txt.

## Looked at
The whole repository's type check passed on 2a9b66115; biome and package-keys too.
**No test was run on this code.** Passes from before (norm-binding, norm-answers and others, old/left-30-dec-first.md) no longer count: tools/world has changed.

## New or changed cases, never run
- slice/case-checks: against.cases.ts (the new case on the days of the acts; `acted` in the older ones), beneath.cases.ts (last case).
- slice/success-records: act-told.cases.ts ("that a rule binds the office as a part of another..."). slice/filings: sentences.cases.ts ("what a calculation over a frozen table...").
- slice/determinations: judging.cases.ts (the calculation), and still standing.cases.ts of 8b (two cases).
- ui/matter matter.test.ts and ui/subjects subjects.test.ts (one case each).

## The order to run
1. determinations; 2. success-records; 3. case-checks; 4. filings; 5. case-signing, case-preparation; 6. breach-effects, action*, escalation, litigation-holds, filing-templates, plans, plan-replies, counsel-packets (only their worlds changed); 7. ui/matter, ui/subjects, edge/words, app/plane.

## Read twice against the code by the first reader
No case was found that must fail. By reading: `countsOf` over a frozen table without rows is taken (`datasets` holds such a table in a test of its own; a count of none is none, `nothingCounted`), and a finding is concluded on it. against.cases.ts: the order of causes, `confirmOffices`, the reliance; its expectations follow the mend 57c889060 ("then:" for an act on days of which the answer differs, and for a line whose paper may not go).
`actsHere` of slice/norm-answers is said in its comment to be "for `slice/policy-use`"; slice/success-records asks it now too. The comment wasn't touched.

## Beside it
- A sample drawn from a table of acts counts as one only with c50efa0ba of claude/sm-b15-comparison (nccjezva9): the gate has that hole until both are on main.
- Flaw raised: nzaxfgg19 (`officesReadAlike`, ruling 22).
