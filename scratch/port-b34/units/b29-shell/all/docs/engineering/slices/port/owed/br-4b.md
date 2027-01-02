# Unit 4b of "the evidence decides": a stranger works a rule out again

`slice/case-judging` and `tool/case-checker`, to [`case-form-answers.md`](../../contracts/case-form-answers.md) §4 and §5. No case can carry a rule before 6a and 6b are done.

## Must act

- `slice/case-judging` `CaseFileEntry`, `checkManifest`, `StatedCheck`, `StatedFault`, `readStatedParts`, `checkStated`, `checkAnswerWords` -> `slice/publication`: unit 6a. List the two files of each rule with an outcome, `lists/<digest>.json` and `places/<digest>.json`, and call the third set of checks where it calls `checkCaseDocument`; from then on a case is refused while its members' own words accuse (`words_accuse`), a case without rules too.
- `slice/case-judging` `CaseFileEntry` -> `slice/case-preparation`: unit 6a. Give those files' bytes, the canonical JSON of what `found/jurisdictions` ships.
- `slice/case-judging` `DocumentCheck`, `StatedCheck` -> `slice/case-checks`: unit 6b. The document checks judge `rules` now. A document an outcome rests on is carried with its text or as a copy, and self-attested only where that is said; a document held in which nothing names the act is one of them.
- `slice/case-facts` `stateRule` -> `slice/case-checks`: unit 6b. It puts `elsewhere`, `days` and `named` in canonical order, each once, so a caller needn't.
- `tool/case-checker` `CaseCheck`, `Missing`, `Unconfirmed`, `Difference` -> `slice/import-keeping`: when it next changes. `rules` says what came of each rule, and nobody is shown it there until another team's answers are set beside ours (`bcw5xd`). Its type check passes as it is.
- `slice/case-judging` *, `tool/case-checker` * -> none: the rest promises what it did for a case without rules, but that the checker finds a member's words that accuse.
