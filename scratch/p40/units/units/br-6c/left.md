# Left of unit 6c (claude/br-6c, worktree /home/user/br-6c), 31 December 2026
All of design.md §3 and §4 is written and pushed. NO test was run, `once` neither. The type check of everything passes (226 tasks) but for the last small edit of slice/case-checks and ui/published, each checked by itself after it. Nobody but the writer has read any commit after de7e16f0. Main wasn't taken in anew.

## The ONE list of runs, lowest first (13 C's files with it)
Each: its new or changed file by `pnpm -w once`, then its one `pnpm check`.
1. slice/breach-effects: test/undoing.test.ts (workers)
2. slice/norm-answers: no new file (contract `wordsHeld`; opened by the provisions joint anyway)
3. slice/case-words: no new file
4. slice/case-document: test/undone.test.ts, test/open-words.test.ts
5. slice/case-judging: test/undone.test.ts, test/open-words.test.ts (changed)
6. tool/case-checker: test/specification.test.ts (changed); left to `ci` only if the list of CHECK_HOST says so
7. slice/case-drafts, slice/review-copies: 13 C's open-words.test.ts
8. slice/case-check-forms: contract alone
9. slice/case-checks: test/cut-undone.test.ts, and 13 C's cut-open and open-words
10. slice/success-records: test/undone.test.ts, test/outcomes.test.ts (changed)
11. edge/words
12. ui/published: test/undone.test.ts, 13 C's open-words
13. ui/case: 13 C's open-words
14. ui/matter: test/matter.test.ts (changed)

## Doubtful
- slice/success-records `undoingIn` keeps out a document without a capture letter, by `listed().copy` null. Whether a member's own account always gives null there wasn't looked up; if one didn't, the case's own check refuses it (`outcome_unsupported`), so nothing false is signed.
- The world of slice/success-records reads "Of 2024-08-04: ..." as a day by the recognisers' ISO form (content/matchers.ts); read, not run.
- slice/case-checks has no worker case of a whole case with an undoing: the package's own world gives a made-up slot. The path through `Judgement` was read: `mayGo(document, null)` is held back by nothing but what holds for every rule, and a paid text by `isKept`.
- ui/case's line beside the document has no case of its own; nor has the form's new sentence in ui/matter.
- The comment on `RuleEvidence` in slice/case-evidence (that an undoing's document is brought too) is left to unit 15, as design.md says. If 15 is put off, write it.
- docs/engineering/slices/contracts/case-held-answers.md §9 is still the older drawing.

## Where the design was left
- The words are drawn with place and label as every passage is ("The office's own document, by the team's word, says:", then the passage), not in one sentence with the document's name.
- A harm addressed had the cure's flaw too: its page opened with the day of the member's statement. Both now say "A member recorded this on {on}."
- "Checked" (§8): slice/norm-answers has the one place that tells it, so it gives it (`wordsHeld`). A scan that a member checked goes in.
- tool/case-checker and slice/case-checks search the document's text as they do a rule's; the program has two new sentences for it.

## Elsewhere
- S/p18/runs/parse.mjs refuses packages/slice/standing-acts/src/expunge.ts:322, `for (const of of [...])`. origin/main hasn't that line, but claude/br-provision-out (25420ff5) and so this branch have it: Node can't load that module until main is merged in or it is mended there. Not this unit's; no notice was raised.

## Added by reading 1 (300f5d8401), for the ONE list of runs
slice/case-checks test/undone.test.ts; slice/success-records test/undone-unseen.test.ts; ui/case test/undone.test.ts; and changed again: slice/case-document and ui/published test/undone.test.ts, ui/matter test/matter.test.ts.
