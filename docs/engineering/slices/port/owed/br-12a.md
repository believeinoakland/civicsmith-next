# Notices unit 12a, first part: nothing an AI suggested against a case stays undecided as it is signed

`slice/question-reading` (`evidenceOn`), `slice/case-preparation`, `slice/case-signing`, `slice/case-document` (`LeftOutOfCase`), `slice/case-judging` (`left_out_inconsistent`), `slice/case-checks` (`claimsOf`), `slice/review-copies`, `tool/case-checker` and `edge/words`, to items [1239](../../../../harvest/rulings/1239.md) and [1244](../../../../harvest/rulings/1244.md).

## Owed by others

- `ui/case`: shows an owner what waits for their decision (`suggestedAgainst` of `slice/citing`), before a case is prepared, where `agreeToCase` refuses `suggestion_undecided`, and where `awaits` of `whatToSign` names the signer. Until then such a case can be signed only after a decision that no page offers for another answer.
- `kernel/credentials`: the comments of `AwayCredentials` name `slice/case-preparation` among those that are given it, and what it looks at.

## Owes

- `slice/case-checks` doesn't fill `evidence`, `suggestions` and `othersAside` of `LeftOutOfCase` yet: so no case names evidence against a finding that it leaves out, or a suggestion set aside, and none may be signed that has any before it does. With it come the two checks of the record, what voids a prepared case by it, and the notice to owners.
- The pages: `ui/case` and `ui/published` draw only the rules and `others` of it.

## Must act

- `slice/case-preparation` `agreeToCase` -> `ui/case`: on `suggestion_undecided` show the owner what they have to decide on.
- `slice/case-preparation` * -> none: whoever starts it gives it `citing` and `away`, which this change does everywhere; `ownersLooked`, `ownersAwaited` and `agreedCasesOf` are `slice/case-signing`'s alone.
- `slice/case-signing` `ToSign` -> `ui/case`: `awaits` may name the signer, who has then something to decide on first.
- `slice/case-signing` * -> none: the other items say when a signing stops for it.
- `slice/question-reading` * -> none: `evidenceOn` is new, for `slice/case-checks`, which is this unit's.
- `edge/words` * -> none: words are added.
- `slice/case-document` `CaseDocument` -> none: `rulesLeftOut` became `leftOut` (`LeftOutOfCase`), in every package that reads it, by this change.
- `slice/case-document` * -> none: the new types and fixed words are read by no other package yet.
- `slice/case-judging` * -> none: `left_out_inconsistent` is new, with its words and its line in the checker's specification; a bare `others` is no fault of `determination_unsupported` any more.
- `slice/case-checks` * -> none: `claimsOf` is new, and `seenOfCase` has `beneath`, for `slice/case-preparation`.
- `slice/case-preparation` `PreparedShown` -> `ui/case`: `beneath` has the findings beneath the case's own whose claims count too: ask `suggestedAgainst` with them as well, twenty at a time.
- `slice/review-copies` * -> none: `CopyEvidence` has `leftOut` in the stead of `rulesLeftOut`.
