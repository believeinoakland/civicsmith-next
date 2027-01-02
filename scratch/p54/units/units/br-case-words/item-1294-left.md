# Left of br-case-words
Head febe5bdbfc on claude/br-case-words, pushed; it stands on origin/main at a9aa739852. No test was run, `once` neither. No pull request. Typecheck of slice/case-drafts, slice/review-copies, ui/case, app/plane and edge/words, biome, package-keys, stale citations (local) and a frozen install passed. Its first commit was read whole by somebody new (findings.md); their one commit, 7b9e431cb3 (ui/case alone: ceremony-notices.ts, case-against.ts and the two new test files), nobody else has read. It merges with origin/claude/br-13c without a conflict (git merge-tree; not typechecked together).
## Runs, lowest first (the new file of each first, by `pnpm -w once`)
1. edge/words (screens.ts: one text longer, five new)
2. slice/case-drafts: test/free-words.test.ts, then test/case-drafts.test.ts (an older case changed), then the check
3. slice/review-copies (its test world tells what runs had read; no case changed)
4. ui/case: test/held-against.test.ts, test/no-explanation.test.ts, then the check
5. app/plane (tools.ts, holds.ts, compose.ts, one or two lines each) and whatever else stands on slice/case-drafts: by ci
## To be read with care
- slice/case-drafts keeps its rows by project, so `forgetDraftingWords` goes through every project, each in a transaction of its own; stopped between two, it is asked again and goes on.
- `theirs`, a new column of `decided` (second migration): whether a member left every word as it was. It is asked of the sentences as a whole, as kernel/work judges a place: one changed leaves all the AI's.
- No `uptakeKept`: sentences are told whole or not at all and a flag can't be taken up, so nobody can take up words that they weren't told.
- One line in the holds' feed for each proposal: the feed names `proposal_words` and `decided`, not `decided_words`, whose words go in the same act as the row of `decided` is written anew.
- A position to read on from that the caller may not be told of now counts as the start, also one that cites something hidden; before it told that something stands there.
- An older case held that an AI's flag with no reason is refused; now a member's is.
- kernel/passages went from the dev dependencies of slice/case-drafts to its dependencies; pnpm-lock.yaml was changed by hand for it (a frozen install accepts it).
- ui/case, beyond the notices: why something was suggested against a claim (ceremony-against.ts) says "No explanation is shown." too.
## Not done
- slice/case-check-forms: the comment of the notice `flag_open` doesn't say that `says` may be a text of nothing. Left, since a comment there would run every package above again; to go in with that contract's next change.
- slice/docket-inbox still tells a response's own words by what the suggestion names (U2: n0dxbgh4n and two more); its page is ready.
## Since, 6792fba6aa (a reader of br-contra-words)
A sentence flagged of which the caller is told no word (why, or why it was set aside) can't be removed by its id: slice/case-drafts src/taking-out.ts, contract (`takeOutWords`), five lines in the first case of free-words.cases.ts; ui/case src/case-suggested.ts doesn't offer it. Typecheck, biome, package-keys passed; no test run. Read by nobody else.
## Since, febe5bdbfc
`proposals_of_gone` (slice/case-drafts src/taking-out.ts, `readingAll` in src/free-words.ts, contract `takeOutWords`) takes what a machine sent only for whoever may see all that its run had read. Flags cite nothing and never went by it; what went untold was why somebody had set aside sentences that a member later took up as they were. Lines added at the end of the second case of free-words.cases.ts. body.md, reading 4, says it. Typecheck, biome, package-keys passed; no test run. Read by nobody else.
