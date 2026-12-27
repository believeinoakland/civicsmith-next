# ui/case: left for the next writer (after part 3 of 5)

Built, on claude/ui-case (worktree /home/user/ui-case, on claude/six-case-signing + origin/main of 27 Dec, merged once), pushed:
- `packages/ui/case`: contract.ts exports `theCase`, `reviewCopy`, `ceremony` (id `publish`), all joined to ui/interface (src/screens.ts). CLAUDE.md, "What is where" and rules 1 to 20, are current. Words `screen.case.*`, `screen.review-copy.*`, `screen.publish.*` stand at the end of edge/words' screens.ts, before `...OUTSIDE_SCREEN_WORDS`.
- docs: port/ui-drawings.md "`ui/case`", port/owed/ui-case.md. Keep both current by part.
- Tests: ops, case, review, ceremony (test/a-draft.ts, drawn.ts): all pass. ui/interface and edge/words are type-checked, not run: the last writer runs them.

Text for contract.ts, to be added by the part that builds each (each `defineScreen(...)`, with its canon line):
- `docket`, `/app/docket/<case>` (bpbtr1): a published case's filings and public entries, inside the team. Opens kinds `case` and `filing`.
- `importedCase`, `/app/imported-case[/<imported>]` (czthvc): another team's case. Opens `imported_case`, `imported_edition`, `bringing`.
`AT` and `at()` of parts.ts have all five addresses. Links to the docket stand on Case and the ceremony now, though nothing opens it before its part.
Kinds of items: `case_draft`, `credit_ask` (Case opens both), `prepared_case` (the ceremony), `case`, `filing`, `inbox_item` (ui/intake's).

What later parts can take:
- removing.ts (`removing`, `groundOf`; a screen's memory needs `removing` and `ground`). case-drafts.ts `whichDraft`, `draftRow` take the screen they lead to. `factsOf(copy)` gives a copy's evidence typed. parts.ts `whoAndWhen` is `byAndWhen` after words that end in "by".
- A docket entry is signed: ceremony-key.ts `waysToSign(view, accepted)`, `wayTaken`, `choosingKey`, `keyMissing`, `keyGiven`, `ending`, `keptHere`, and `whole` in ceremony-sign.ts (a signed text shown line by line). They take a CeremonyView of which they use `memory.kept`, `memory.with`, `remember` alone: narrow that type to a `Pick` for the docket, as removing.ts does. The namespace there is `NS_DOCKET`, here `bio-ratify`. `begins` of ceremony.ts reads the kept key.
- For the docket: its home-details op is another (`docketHomeDetails`); case-home.ts shows the form to follow.
- case-needs.ts `faultRow`, `wantRow` take what is done about it as `says`; `calculationNamed` is exported.

Must know:
- `then` of an act that writes gets `{ written: ... }`; of one that reads (`exportReviewCopy`), the answer itself. An act of a reading op works, with `forGood` for its dialog and a `label` of its own.
- `mayWrite` wants contribute now; `isOpenTo` is without it. Ops with target `case_draft` are pressed without `on`: the screen judges who may.
- The shell asks for the password by itself, by the op's `asksPassword`. `first` of an act runs `signWith` after the member's press.
- edge/words has no plurals: "Documents: {count}".
- Case's `Reads.published` and `readiness` are optional, so that the ceremony's view is one that Case's parts take.
- `subsection` takes a word alone. A row without a `mark` squeezes on a phone. Icons: packages/ui/assets/src/files.ts (`mark` is the logo). `columns` are of unequal width.
- An `each` may not be the ask given to another `each`; the asks it makes may be. The same ask under two names is sent twice.
- Two acts of one op in one row need a `key`; two alike throw, and the page then stays "Still loading".
- Pictures: `POS=owner CAP=16000 node shot.mjs fix.mjs <address> draw/x both light ["js to run first"]` in this folder; fix3.mjs is the ceremony's (`ST=draft|ready|held|void|undet|publishing|stopped|published`, `OPENS`, `NOKEY`). Words: copy addwords3.py, change its list, run it, then Biome. `words.sh <file> <regex>` prints words, `c.sh` is `canon`, `weights.mjs <package>:<op>...` an op's weight.
- tsc: `npx tsc -b packages/ui/case/test packages/ui/interface`; Biome: `npx biome check --write packages/ui/case`.

Contract changes: none of others'. edge/words: `grant_review` and `draft_moved` corrected (none must act), and before that `case-document`'s `act`.
Notices taken: none stood on this package. Raised: `nq2tprmth` on slice/review-copies (no read answers what readers sent on a draft); `nczn60sdx` on slice/case-signing (`askToSign`: no read answers whether an owner is asked already; the ceremony says that it can't tell).
Left out besides: no list of a project's thinking gives the reasons for a chosen document or a bar, so they can't be judged here and stay closed (page, "Decided"). `expungeFromEvidence` is offered nowhere, since no read shows those words. `numbers_unsure` is told in the ceremony with the way to Case: part 4 may lead it to the docket, where the numbers are settled (`mendedAt` of ceremony.ts).
Decisions with tradeoffs: owed/ui-case.md, "Decided".
Possible questions for Bob: none.
For the last writer: fold the package's entry, then `canon package-keys` (the markers in CLAUDE.md are empty); the "Owes" rows of ui/projects (Prepare a case, drafts, cases, docket, dashboard, other teams' cases) and of ui/question and ui/home.
