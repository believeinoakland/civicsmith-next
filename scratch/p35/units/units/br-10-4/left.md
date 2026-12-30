# Left

Commits read by nobody but their writer: the reader's seven, 48d851e04 to 15bbb103b (on b99e5d89d6). The writer's nine were read whole. No test was run by either; types and biome clean in the thirteen packages.

**First, by `pnpm -w once` in the package's folder** (new files): slice/case-drafts test/inside.test.ts, test/letting-out.test.ts; slice/case-judging test/told-by-title.test.ts; slice/case-evidence test/reach-amounts.test.ts; slice/case-checks test/telling.test.ts.
**Then each once, `pnpm check <folder>`, after a merge of main:** slice/case-drafts, slice/case-document, slice/case-judging, slice/case-evidence, slice/review-copies, slice/success-records, slice/case-check-forms, slice/case-checks, slice/docket, tool/case-checker, edge/words, ui/case, ui/published. Changed test files: case-drafts writing.cases + states.cases; review-copies copies.cases + composer; success-records act-told.cases + given; case-checks judging.cases + told.cases.

- The three missing cases are written. None of its own yet: the form's question where a title is typed and nothing chosen (ui/case).
- The branch is 81 commits behind main; main wasn't taken in, for the joining. `canon package-keys --check --since origin/main` after that; the key lists are right as the branch stands.
- br-held-to-evidence and br-12a touch case-judging checks.ts, case-document contract and evidence.ts, ui/case, case-check-forms: small overlaps to join by hand.
- Not taken from slice/question-reading's page: the question-reading `documentUnder` part stands there still.
- Close with the merge: ids.txt. No pull request opened.

For Bob to overturn, in body.md: a surname alone only warns the owners, and a reader outside sees it meanwhile; no program holds a title to a source or a day; an edition after one that gave the name can't change to the title while the earlier title or claims have the name.
