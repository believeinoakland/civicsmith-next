claude/br-held-to-evidence at 4299ce6291 has 11a, its reading, 11b and 23w6jr, with claude/br-joint-35 merged in at 9692f911be. No test was run; typecheck only. Read by its writer alone: every commit after 2841be7885.
1. origin/main was 2 commits ahead (cb7273e174); merge it, then the runs. package-keys and stale were clean.
2. One check each, at landing: slice/case-document, slice/case-judging, slice/case-facts, slice/success-records, slice/case-checks, slice/case-check-forms, slice/case-drafts, slice/review-copies, slice/case-preparation, slice/case-signing, slice/publication, edge/words, ui/case, ui/published, tool/case-checker. (app/plane: typechecked.)
   Likeliest to need a look: tool/case-checker (claims and titles written anew), case-checks judging.cases (new case: flags and words to check), case-judging checks.test (told words), ui/case case.test (a workbook explained).
3. `slice/citing`, `slice/project-stances` could tell a member as they conclude what `claim_not_shown` will refuse; the canon doesn't ask it. No notice.
4. Close on merge: ids.txt. 5ptd22's comment stands in slice/case-document.
