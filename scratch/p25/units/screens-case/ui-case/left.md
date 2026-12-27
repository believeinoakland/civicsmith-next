# ui/case: left for the next writer (after part 4 of 5)

Built, on claude/ui-case (worktree /home/user/ui-case, on claude/six-case-signing; origin/main merged in twice, last on 27 Dec with 980 and 984), pushed:
- `packages/ui/case`: contract.ts exports `theCase`, `reviewCopy`, `ceremony` (id `publish`), `docket`, all joined to ui/interface (src/screens.ts). CLAUDE.md, "What is where" and rules 1 to 25, are current. Words `screen.case.*`, `screen.review-copy.*`, `screen.publish.*`, `screen.docket.*` stand in edge/words' screens.ts (the last before `...OUTSIDE_SCREEN_WORDS`).
- docs: port/ui-drawings.md "`ui/case`", port/owed/ui-case.md. Keep both current by part.
- Tests: ops, case, review, ceremony, docket (test/a-draft.ts, drawn.ts): all pass after this part. ui/interface and edge/words are type-checked, not run: the last writer runs them.

Text for contract.ts, to be added by part 5 (`defineScreen(...)`, with its canon line):
- `importedCase`, `/app/imported-case[/<imported>]` (czthvc): another team's case. Opens `imported_case`, `imported_edition`, `bringing`.
`AT` of parts.ts has its address. Docket opens `case` and `filing`; `/app/docket/<filing>` shows one thing filed.

What part 5 can take:
- removing.ts (`removing`, `groundOf`; a screen's memory needs `removing` and `ground`). docket-stating.ts `documentField` finds a document by name (memory `looked`, `document`; reading `found`). docket-seen.ts `factsOf` reads a signed text's facts. parts.ts `whoAndWhen` is `byAndWhen` after words that end in "by".
- ui/home: the docket's and the case's items that name what they are about without leading there want rows in `ELSEWHERE` of packages/ui/home/src/acts.ts (owed/ui-home.md, "Owes").

Must know:
- `then` of an act that writes gets `{ written: ... }`; of one that reads (`exportReviewCopy`), the answer itself. An act of a reading op works, with `forGood` for its dialog and a `label` of its own.
- `mayWrite` wants contribute now; `isOpenTo` is without it. Ops with target `case_draft` are pressed without `on`: the screen judges who may.
- The shell asks for the password by itself, by the op's `asksPassword`. `first` of an act runs `signWith` after the member's press.
- edge/words has no plurals: "Documents: {count}".
- Case's `Reads.published` and `readiness` are optional, so that the ceremony's view is one that Case's parts take.
- `subsection` takes a word alone. A row without a `mark` squeezes on a phone. Icons: packages/ui/assets/src/files.ts (`mark` is the logo). `columns` are of unequal width.
- An `each` may not be the ask given to another `each`; the asks it makes may be. The same ask under two names is sent twice.
- Two acts of one op in one row need a `key`; two alike throw, and the page then stays "Still loading".
- Pictures (the earlier scripts were on another machine; these are here): `node shot.mjs <fixtures.mjs> <address> draw/x <desktop|phone|both> <light|dark> ["js to run first"]` in this folder, with fixd.mjs as the docket's fixtures (`POS`, `LATER`, `BARS`); entry.ts is the page. An op of a package not in its `mods` list has to be added there. Words: copy words-docket.py. `c.sh` is `canon`.
- tsc: `npx tsc -b packages/ui/case/test packages/ui/interface`; Biome: `npx biome check --write packages/ui/case`.

Contract changes in part 4: none.
Contract changes: none of others'. edge/words: `grant_review` and `draft_moved` corrected (none must act), and before that `case-document`'s `act`.
Notices taken: none stood on this package. Raised in part 4: `n0tw934wq` on slice/docket (a filing whose words are gone tells neither case nor edition), `n5d9tr7mw` on slice/docket-inbox (no contract states what a sent item is about). Before: `nq2tprmth` on slice/review-copies (no read answers what readers sent on a draft); `nczn60sdx` on slice/case-signing (`askToSign`: no read answers whether an owner is asked already; the ceremony says that it can't tell).
Left out besides: no list of a project's thinking gives the reasons for a chosen document or a bar, so they can't be judged here and stay closed (page, "Decided"). `expungeFromEvidence` is offered nowhere, since no read shows those words. `numbers_unsure` leads from the ceremony to Docket, where the numbers are settled.
Decisions with tradeoffs: owed/ui-case.md, "Decided".
Possible questions for Bob: none.
For the last writer: fold the package's entry, then `canon package-keys` (the markers in CLAUDE.md are empty); the "Owes" rows of ui/projects (Prepare a case, drafts, cases, docket, dashboard, other teams' cases) and of ui/question and ui/home.
