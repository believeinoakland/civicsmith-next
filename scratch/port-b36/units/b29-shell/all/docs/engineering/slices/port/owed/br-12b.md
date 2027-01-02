# Notices unit 12b: a case says that a cited duty's law had ended, names the events left out of its timeline, and has its statements confirmed for each edition

`slice/case-words` (new), `slice/case-facts`, `slice/case-document`, `slice/case-judging`, `slice/case-drafts`, `slice/case-check-forms`, `slice/case-checks`, `slice/review-copies`, `slice/success-records`, `tool/case-checker`, `edge/words`, `ui/case` and `ui/published`, to items [1089](../../../../harvest/rulings/1089.md), [1111](../../../../harvest/rulings/1111.md) and [1112](../../../../harvest/rulings/1112.md).

## For the canon

- `f2amss`: take "its fixed words" out, and say that they are `slice/case-words`'.
- `xpbt1b`, `wg1gr8`, `23zjx3`, `r61a2m`, and `1xppq4` as far as each event of the timeline: built.

## Must act

- `slice/case-document` `fixedWords`, `gradingMethodText`, `FixedLabel`, `FixedWordKey` -> none: they are `slice/case-words`' now, where `tool/case-checker` takes them.
- `slice/case-document` `LeftOutOfCase` -> none: `events` and `ends` are filled and drawn in this change.
- `slice/case-document` * -> none: comments.
- `slice/case-facts` `CitedOccurrence` -> none: `ended` is stated and drawn in this change.
- `slice/case-judging` `RecordCheck`, `DocumentCheck` -> none: `statement_unconfirmed` stands for `statement_repeated` wherever that was named.
- `slice/case-drafts` `DraftWords`, `DraftWordsAsked`, `DraftPart`, `PartShown` -> none: `ui/projects` writes no part of a draft, and every other user is brought into step here.
- `slice/case-drafts` * -> none: comments.
- `slice/case-check-forms` `CaseNotice`, `OnlyAReader`, `ConflictStated`, `CHECKED` -> none: `ui/case` draws the new notices, and `slice/case-preparation` passes them on.
- `slice/case-checks` `DeterminationsForCases` -> none: `slice/success-records` gives `acts[].event`, and `slice/case-signing` reads none of it.
- `slice/review-copies` * -> none: comments.
