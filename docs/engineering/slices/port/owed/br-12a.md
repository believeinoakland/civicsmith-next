# Notices unit 12a, first part: nothing an AI suggested against a case stays undecided as it is signed

`slice/question-reading` (`evidenceOn`), `slice/case-preparation`, `slice/case-signing` and `edge/words`, to items [1239](../../../../harvest/rulings/1239.md) and [1244](../../../../harvest/rulings/1244.md).

## Owed by others

- `ui/case`: shows an owner what waits for their decision (`suggestedAgainst` of `slice/citing`), before a case is prepared, where `agreeToCase` refuses `suggestion_undecided`, and where `awaits` of `whatToSign` names the signer. Until then such a case can be signed only after a decision that no page offers for another answer.
- `kernel/credentials`: the comments of `AwayCredentials` name `slice/case-preparation` among those that are given it, and what it looks at.

## Owes

- What a case leaves out: the form of the case with what was left out and set aside, its checks, what voids a prepared case by it, and the pages.

## Must act

- `slice/case-preparation` `agreeToCase` -> `ui/case`: on `suggestion_undecided` show the owner what they have to decide on.
- `slice/case-preparation` * -> none: whoever starts it gives it `citing` and `away`, which this change does everywhere; `ownersLooked`, `ownersAwaited` and `agreedCasesOf` are `slice/case-signing`'s alone.
- `slice/case-signing` `ToSign` -> `ui/case`: `awaits` may name the signer, who has then something to decide on first.
- `slice/case-signing` * -> none: the other items say when a signing stops for it.
- `slice/question-reading` * -> none: `evidenceOn` is new, for `slice/case-checks`, which is this unit's.
- `edge/words` * -> none: words are added.
