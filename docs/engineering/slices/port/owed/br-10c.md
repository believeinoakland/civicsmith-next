# Unit 10c of "the evidence decides": the published page and the review copy

`ui/published`, with what it needs of `slice/case-document`, `slice/public-read`, `slice/review-copies` and `edge/words`, to [`screens-answers.md`](../../contracts/screens-answers.md) §4, §5 and §7 (8, 9 and 12). No program makes a case with `rules` before 6b-2, so nothing of it shows until then. Closes `nftmv9qwm`.

## Must act

- `slice/case-document` `FixedWordKey`, `fixedWords`, `writeCaseDocument`, `CaseOutcome` -> none: eight fixed sentences say that a rule was or wasn't followed, and no longer that an act "complied" or was "a breach". Nothing compares the old ones, and the specification that `tool/case-checker` publishes says the same.
- `slice/case-document` `againstOfficeStated` -> none: it takes less than it did, so every call stands.
- `slice/public-read` `CasePage`, `PulledPage` -> none: two fields more, `listsCorrected` and `againstOffice`, which `ui/published` reads here, and which may be absent from a page that is pulled.
- `slice/review-copies` `CopyForReader`, `openReviewCopy` -> none: one field more, `againstOffice`, which `ui/published` reads here.
- `ui/published` `publishedCase` -> none: its comment tells what the page holds now.
- `ui/shell` `lit` -> none: it may take the keyboard's place to the row too, and only where a screen asks for it.
