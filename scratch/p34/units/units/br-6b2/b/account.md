# br-6b2, part B (the words and the contracts): account
Commits on claude/br-6b2: 9227b4def (section 14 read a third time; verdict in ../read-2.md) and 761166c91 (part B).

**slice/case-check-forms** (61,128 bytes): `RuleOf`, `RuleUnstated`; six notices (`rule_not_stated`, `rule_reads_otherwise`, `left_out_unmentioned`, `brought_by_rules`, `shown_no_more`, `cause_not_shown`) and `why` of `outcome_left_out`; rows of `CHECKED` for the five checks of what a case states of rules, and `CHECK_VOIDS` over them; comments of `determination_changed`, `material_removed`, `MoveTold`, the want `copy`. New dependency: found/rule-questions.
**slice/case-checks** (61,349 bytes): the contract whole: the rules "the rules of a case" and "asked once"; `CarriedInCase`; `couldBring`, `settles` and the six new answers of `read` in `DeterminationsForCases`; `states` of `OutwardActsReader`; comments of `composeCase`, `judgeCase`, `whatMoved`, `seenOfCase`, `caseStates`, `CasePins`. `src/pins.ts`: `heldBack`, `judgedAlone`, form 4. New dependency: found/rule-questions.
**Comments alone:** slice/case-evidence (`registerRuleEvidence`), slice/case-preparation (the row `void`, `readOwedFile`).
**edge/words:** the words of all that.

Otherwise than the page's section 5, which is corrected:
- `outcome_left_out` says both of its reasons in one sentence, since ui/case shows no `why` until unit 10; the two reasons have words of their own beside it.
- What an earlier edition read is an outcome, and has the words of `rule-questions`: `undetermined` under `case-checks` already means something else.
- The two sentences for what a removal holds are `screen.publish.held-gone` and `screen.publish.held-not-now`; no screen asks them before unit 10.
- found/rule-questions is a dependency of slice/case-check-forms too.

Run: slice/case-check-forms, its suite (types alone, no test file): passed. edge/words, its suite: 40 of 42 passed, two failed for how two types were listed; mended, and test/bound.test.ts, which holds both, run again: 13 of 13. The other files of that suite weren't run again. Typechecked: ui/case, slice/case-signing, case-preparation, action-dates, action, action-keeping, escalation, filings, litigation-holds: no error but those of left.md. app/plane too. The suite of slice/case-checks not run: it doesn't compile before C1. `canon package-keys --check --since origin/main` holds; biome run.
