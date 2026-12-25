# w2-case-judging: what judges a case, apart from the case

`slice/case-judging` holds the code moved up from `slice/case-document`: the check of a sentence, the publication checks, the records a case names, a passage in a text, and the case file. Its contract is the paper's, word for word, and the paper is out of the folder. `slice/case-document` passes nothing on, and its contract is its paper, whole. One flaw of what moved is mended: in "$2 to 3 million" the range lends its scale to its first figure, and lent it to every other figure of the sentence written alike too, so that "and gave back $2" passed where the evidence says only two million.

Its blind check found more of what moved, mended here too: a claim denied in another tense (`has not voted` against `voted`, `are not waived` against `were waived`); a time in four digits after a day with no year; an hour or a part of the day in words; and texts of the team's own that were not judged for the hour, such as why a norm binds, a bias statement and a method note.

## Met

- `slice/case-judging`, `slice/case-document`: the "Owes" rows that `w2-case-contracts.md`, `w2-case-facts.md` and `w2-case-document.md` have for whoever moves the code of `slice/case-judging`.

## Must act

- `slice/case-document` `caseFilePath` -> `slice/inquiry`: the comment of `SIGNED_TEXT` in `src/earned.ts` says that `slice/case-document` lays a case file out; `slice/case-judging` does. A running unit holds that package, so it isn't mended here.
- `slice/case-document` * -> none: the other items that left it are taken from `slice/case-judging` by all their users since the new names, and those that stay are unchanged. The comments of other packages that named the old holder are mended in this pull request.
- `slice/case-judging` * -> none: each item is the same under the same name; it is now declared here and not passed on. `DocumentCheck` says more of `hour_told`, and `SentenceContradicted` says that a denial of what will be denies nothing of what was: `tool/case-checker`'s specification says both in this pull request, and neither asks anything of another user.
- `slice/publication` * -> none: the comment of `Naming` names `slice/case-judging` as the holder of `recordsNamed`.
- `slice/filings` * -> none: the comment of `SentenceContradictedHeld` names `slice/case-judging` as the holder of `checkSentences`.
- `slice/determinations` * -> none: the comment of `CauseOfNoBreach` names `slice/case-judging` as the holder of `determination_overstated`.
- `slice/case-preparation` * -> none: the head and the comment of `FaultPlace` name `slice/case-judging` as the holder of the checks.
- `slice/case-signing` * -> none: one comment names `slice/case-facts` as the holder of `dayOf`.
- `tool/case-checker` * -> none: two comments name `slice/case-judging` beside, or in place of, `slice/case-document`.
