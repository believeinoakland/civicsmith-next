# Left

Fourth reader done; findings-4.md. It wasn't clean: names still got out (474d78e14 mends them), so one more reading of slice/case-drafts src/inside.ts is due before any test. Read by nobody but its writer: 474d78e14 (the finder, `letsOut`, test/inside.test.ts), c85ba7445 and 8b4b7b802 (the two missing cases; `toldIn` taken out of the form in ui/case). Main is in (30 December); types of case-drafts, case-evidence, case-checks and ui/case, biome and key lists clean. No test was run by anybody.

**First, by `pnpm -w once` in the package's folder** (new files): slice/case-drafts test/inside.test.ts, test/letting-out.test.ts; slice/case-judging test/told-by-title.test.ts; slice/case-evidence test/reach-amounts.test.ts, test/hidden-limit.test.ts; ui/case test/person-told.test.ts; slice/case-checks test/telling.test.ts; slice/review-copies test/word-alone.test.ts.
**Then each once, `pnpm check <folder>`:** slice/case-drafts, slice/case-document, slice/case-judging, slice/case-evidence, slice/review-copies, slice/success-records, slice/case-check-forms, slice/case-checks, slice/docket, tool/case-checker, edge/words, ui/case, ui/published. Changed test files: case-drafts writing.cases + states.cases; review-copies copies.cases + composer; success-records act-told.cases + given; case-checks judging.cases + told.cases.

- `canon merged --dry-run`: slice/case-document came from f739a5855 of this branch, and is mended in told-by-title.md. found/rule-questions comes from e8ae18dc3 (claude/br-act-case, and so in br-joint-35, br-12a, ui-action, ui-plans and here): the comments of `ThingNamed` and `fitsToo` changed. Line 72 of docs/engineering/slices/port/owed/act-named.md names `ActNamed` alone; on claude/br-joint-35 it has to name `ActNamed`, `ThingNamed`, `fitsToo` -> none.
- The notice for a word alone uses the words of `name_in_small_letters`.
- br-held-to-evidence and br-12a touch case-judging checks.ts, case-document contract and evidence.ts, ui/case, case-check-forms: small overlaps to join by hand.
- Not taken from slice/question-reading's page: the question-reading `documentUnder` part stands there still.
- Close with the merge: ids.txt. No pull request opened.

For Bob to overturn, in body.md: one word of a name alone only warns the owners, but is covered to a reader outside; no program holds a title to a source or a day; an edition after one that gave the name can't change to the title while the earlier title or claims have the name.
