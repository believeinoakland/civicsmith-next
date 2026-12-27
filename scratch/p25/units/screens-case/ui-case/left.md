# ui/case: left for the next writer (after part 2 of 5)

Built, on claude/ui-case (worktree /home/user/ui-case, on claude/six-case-signing + origin/main of 27 Dec, merged once):
- `packages/ui/case`: contract.ts exports `theCase` and `reviewCopy`, both joined to ui/interface (src/screens.ts). CLAUDE.md, "What is where" and the rules, are current. Words `screen.case.*` and `screen.review-copy.*` stand at the end of edge/words' screens.ts, before `...OUTSIDE_SCREEN_WORDS`.
- docs: port/ui-drawings.md "`ui/case`", port/owed/ui-case.md. Keep both current by part.
- Tests: ops, case, review (test/a-draft.ts, drawn.ts): all pass. ui/interface and edge/words are type-checked, not run: the last writer runs them.

Text for contract.ts, to be added by the part that builds each (each `defineScreen(...)`, with its canon line):
- `ceremony`, `/app/publish/<project>/<draft>` (cg6zej): publishing one edition, for an owner with a registered key; first what would refuse it, writing nothing; it can't be undone. Opens kind `prepared_case`.
- `docket`, `/app/docket/<case>` (bpbtr1): a published case's filings and public entries, inside the team. Opens kinds `case` and `filing`.
- `importedCase`, `/app/imported-case[/<imported>]` (czthvc): another team's case. Opens `imported_case`, `imported_edition`, `bringing`.
`AT` and `at()` of parts.ts have all five addresses. Links to the docket stand on Case now, though nothing opens it before its part.
Kinds of items: `case_draft`, `credit_ask` (Case opens both), `prepared_case`, `case`, `filing`, `inbox_item` (ui/intake's).

What later parts can take:
- removing.ts (`removing`, `groundOf`; a screen's memory needs `removing` and `ground`); case-home.ts and case-mending.ts turn on CaseView: the ceremony shows `wants` with the way to Case (`at("case", ...)`), and needs none of these forms again. case-needs.ts `placeSaid` says where a fault lies, for any screen. case-credits.ts `choosing` takes a CaseView. `factsOf(copy)` gives a copy's evidence typed. case-drafts.ts `whichDraft` and `draftRow` take the screen they lead to: add "publish" there.
- For the ceremony: `checked.notices`, `checked.documents`, `checked.concerns` are shown nowhere yet but for `left_out` (Case, "Documents it carries"). `checkCase` is asked on Case with `opens: "closed"`. Photos are marked on Document (ui/document); the ceremony's own marking is its part. `expungeFromEvidence` and `expungeFromChecks` are offered nowhere: where the ceremony shows the words again, it may offer them.
- For the docket: its home-details op is another (`docketHomeDetails`); case-home.ts shows the form to follow.

Must know:
- `then` of an act that writes gets `{ written: ... }`; of one that reads (`exportReviewCopy`), the answer itself. An act of a reading op works, with `forGood` for its dialog and a `label` of its own.
- `mayWrite` wants contribute now; `isOpenTo` is without it. Ops with target `case_draft` are pressed without `on`: the screen judges who may.
- `subsection` takes a word alone. A row without a `mark` squeezes on a phone. Icons: packages/ui/assets/src/files.ts (`mark` is the logo). `columns` are of unequal width.
- An `each` may not be the ask given to another `each`; the asks it makes may be. The same ask under two names is sent twice.
- Pictures: `POS=owner CAP=16000 node shot.mjs fix.mjs <address> draw/x both light ["js to run first"]` in this folder; words: put them in addwords.py's list and run it, then Biome. `words.sh <file> <regex>` prints words, `c.sh` is `canon`, `weights.mjs <package>:<op>...` an op's weight.
- tsc: `npx tsc -b packages/ui/case/test`; Biome: `npx biome check --write packages/ui/case`.

Contract changes: none of others'. edge/words: `grant_review` and `draft_moved` corrected (none must act), and before that `case-document`'s `act`.
Notices taken: none stood on this package. Raised: `nq2tprmth` on slice/review-copies (CASE_DRAFTS_ITEMS): no read answers what readers sent on a draft; Review copy reads the feed meanwhile.
Decisions with tradeoffs: owed/ui-case.md, "Decided".
Possible questions for Bob: none.
For the last writer: fold the package's entry, then `canon package-keys` (the markers in CLAUDE.md are empty); the "Owes" rows of ui/projects (Prepare a case, drafts, cases, docket, dashboard, other teams' cases) and of ui/question and ui/home.
