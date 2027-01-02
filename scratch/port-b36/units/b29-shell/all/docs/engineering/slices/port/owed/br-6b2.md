# Unit 6b-2: a case states what the evidence shows of a rule

[`case-held-answers.md`](../../contracts/case-held-answers.md) §14 and §15.

## Owed by others

- `slice/case-document`, `slice/case-checks`, `slice/success-records` (unit 6c): a cure by which the office undid its act has no form in a case, and is carried by none.
- The form of a determination with `norms` (`NormJudged` of `slice/case-document`) is written by nobody any more, and goes with unit 12a.
- Evidence left out of a case though it points against a claim (`q0306b`) is named by nobody yet: a rule left out is. Nor are the owners shown, before they sign, what only the AI has suggested speaks against a claim (item [1227](../../../../harvest/rulings/1227.md)), nor does signing wait until an owner has decided on each (item [1239](../../../../harvest/rulings/1239.md)), nor are they told how many such suggestions were set aside, and where they are (item [1228](../../../../harvest/rulings/1228.md)). Nor does a case name those (item [1235](../../../../harvest/rulings/1235.md)).

## For the canon

In the pull request's description.

## Must act

- `slice/case-checks` * -> none: only `slice/success-records`, `slice/case-preparation` and `app/plane` use what changed, and all are brought into step here.
- `slice/case-check-forms` * -> none: `slice/case-preparation` and `slice/case-signing` hand notices on; `ui/case` shows each by its sentence.
- `slice/case-document` * -> none: `rulesLeftOut` and the four reasons are read by the packages brought into step here.
- `slice/case-facts` * -> none: `not_stated` is gone; whoever gives a reason gives one of the four.
- `slice/case-judging` * -> none: a document that states no rule is judged as before.
- `slice/case-drafts` * -> none: `rules` is a part like the others, and stays empty until somebody writes it.
- `slice/case-preparation` * -> none: a comment names the new checks alone.
- `slice/case-evidence` * -> none: `ReachAsked.chosen` is given by `slice/case-checks` alone.
- `slice/review-copies` * -> none: a copy has the new parts by the same types.
- `slice/norm-answers` `normsRead` -> none: the last argument, `within`, may be left out, and then nothing is otherwise; so may that of `normStatement`.
- `slice/determinations` `determinationOf` -> none: the same of its `within`, and of that of `statementOf` and `determinationsOnFindings`.
- `slice/norm-answers` `normStatement` -> none: the argument `undated` may be left out, and only a case asks by it. `stoodFor` is used by `slice/success-records` alone.
- `slice/determinations` `statementOf`, `DeterminationInLine`, `determinationsOnFindings` -> none: `undated` may be left out; a line gives its event and office as they are read now, which its users asked for themselves.
- `slice/success-records` * -> none: `answers` and `text` are given by `app/plane`; `RemovedForCases` is gone, since `DeterminationsForCases` has `removed`.
