# Left of br-hidden-end (item 1286), branch claude/br-hidden-end, from claude/br-ends (taken in again at 5cdfa8b311, origin/main with it; head b40c4334aa; claude/br-ends has since 35ae60d7ab, not taken in)
No test was run. Whole typecheck passed at a4e0957931 (tc3.log), slice/case-checks' at b40c4334aa; biome and package-keys are clean.

## Runs, lowest first (new or changed files by `pnpm -w once`, then the package's one `pnpm check`)
1. slice/case-evidence: reach (its case on a duty's end expects "in sight" now)
2. slice/docket-signing: duty-not-owed (new)
3. slice/case-checks: end-not-shown (new), duty-ended (its helper moved to workers/ended-duty.ts, its last case replaced by the new file); then the check, which covers conflicts, moved, judging
4. edge/words
5. ui/case: end-not-shown (new), record-not-shown, case, agreeing-moved
slice/case-check-forms has types and one table row (CHECKED: "now"); slice/case-document comments alone. All else by ci.

## Read by nobody but its writer: b40c4334aa (the reader's, `endOwn` of slice/case-checks src/ended.ts). All before it was read; see findings.md

## Worth a second look
- slice/case-evidence src/reach.ts: the end of a duty's law no longer puts the leg out of a call's sight. Before, that is what kept an owner who couldn't see the paper from preparing at all.
- slice/case-checks src/ended.ts isOtherwise and isStillApart: the first compares two days that may be "at the latest"; the second only whether they differ, so that a changed hidden day voids nothing.
- due and `ended` of a leg go by the project's own sight now, whoever prepares, and so does derivedMark's day.

## Doubts
- A hidden paper that ends the law BEFORE the day that set the duty running: a flaw that stands on main, noticed as nh7pw2jv2 (`reachOf`), since three packages must change together. The owners can leave the finding out.
- slice/question-reading tells a member that a duty under a leg moved, or is gone, by a paper they can't see: on main, added to notice n3b5fymw3 (`LegCondition`).
- That a rule which the case states was changed in the record is a cause by itself (`standard_changed`, the norms feed, which goes by nobody's sight). So where the hidden end was recorded on the rule itself after the case was prepared, or its record changed, the owners are told that a rule is held otherwise now. That is older than this unit and holds for every rule a case states.
- Such an end that comes up only after publishing is no entry that the docket owes; nor is one shown by an open paper (12b).
- The page wasn't drawn.
