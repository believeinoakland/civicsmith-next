# Unit 4a of "the evidence decides": what a case states of a rule

`slice/case-facts` and `slice/case-document`, to [`case-form-answers.md`](../../contracts/case-form-answers.md), whose §6 gives the units that follow. No case can carry a rule before 4b, 6a and 6b are done.

## Must act

- `slice/case-document` `CaseDetermination`, `JudgedRef`, `CaseMalformed`, `Evidence`, `caseEvidence` -> `slice/case-judging`, `tool/case-checker`: unit 4b. A determination may have `rules` in the place of `norms`, and a place counts in `rules` then; judge them (`StatedCheck`) by `askedAgain` and `civicsmithSays` of `slice/case-facts`, and never by words of their own. Refuse two things laid that are alike in everything but their id. Refuse a reason that tells of something unread or removed (`held_unread`, `evidence_removed`), and a cause or an effect beside rules none of which reads not followed: the form takes both, and beside `not_stated` either tells that an outcome was there.
- `slice/case-document` `CaseDetermination`, `JudgedRef` -> `slice/success-records`, `slice/case-checks`: unit 6b. Fill `rules`, by `stateRule` alone, and leave `norms` empty.
- `slice/case-document` `CaseRule`, `readBefore` -> `slice/success-records`, `slice/case-checks`, `slice/publication`: units 6a and 6b, by `case-held-answers.md` §13. Fill `before` where the newest earlier edition that stated an outcome of the same rule and act stated another; within one edition take the determination of the same id first; and leave it out where neither the rule's id nor its citation nor its words are what that edition has, since `readBefore` finds that wrong. Hold it to the editions by `readBefore`.
- `slice/case-document` `CaseDetermination` -> `ui/published`: unit 10. Show `rules`; it reads `norms` alone until then.
- `slice/case-document` * -> none: the other items promise the same while no case has `rules`; what changed there is told in the comments.
- `slice/case-facts` * -> none: what is new has no users yet, and `AgainstOffice` is what it was.
