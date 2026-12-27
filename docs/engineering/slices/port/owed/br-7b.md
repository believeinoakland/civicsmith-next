# Unit 7b: the answer whether an office broke a rule leaves what is kept

To [`claims-answers.md`](../../contracts/claims-answers.md) §2 and §5. A question's own conclusion has no field for it any more, its form and reader are gone from `slice/basis`, and one kept before is read without it. Unit 12b takes out the argument that is still sent and read by nobody ([`br-7a2.md`](br-7a2.md)).

## Must act

- `slice/basis` `OfficeAnswer`, `OfficeAnswerMalformed`, `OfficeAnswerMissing`, `OfficeAnswerPart`, `OfficeKept`, `OfficeSaid`, `OFFICE_TEXT_MAX`, `readOfficeAnswer` -> none: gone, and nobody uses them any more. No version of the grading method had any part in them.
- `slice/question-keeping` `ConclusionMade` -> none: `againstOffice` is gone from it; `slice/inquiry` hands it on whole and reads no such field.
- `slice/question-reading` `OwnConclusion` -> none: `againstOffice` is gone from it; no screen reads it.
