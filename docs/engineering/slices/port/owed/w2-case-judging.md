# w2-case-judging: what judges a case, apart from the case

`slice/case-judging` holds the code moved up from `slice/case-document`: the check of a sentence, the publication checks, the records a case names, a passage in a text, and the case file. Its contract is the paper's, word for word, and the paper is out of the folder. `slice/case-document` passes nothing on, and its contract is its paper, whole. One flaw of what moved is mended: in "$2 to 3 million" the range lends its scale to its first figure, and lent it to every other figure of the sentence written alike too, so that "and gave back $2" passed where the evidence says only two million.

Its blind check found more of what moved, mended here too: a claim denied in another tense (`has not voted` against `voted`, `are not waived` against `were waived`); a time in four digits after a day with no year; an hour or a part of the day in words; and texts of the team's own that were not judged for the hour, such as why a norm binds, a bias statement and a method note.

## Met

- `slice/case-judging`, `slice/case-document`: the "Owes" rows that `w2-case-contracts.md`, `w2-case-facts.md` and `w2-case-document.md` have for whoever moves the code of `slice/case-judging`.

## Must act

- `slice/case-document` `recordsNamed` -> `slice/publication`, `tool/case-checker`: the comments of `Naming` and of `RecordNotInCase` say that it is `slice/case-document`'s; it is `slice/case-judging`'s.
- `slice/case-document` `checkSentences` -> `slice/filings`: the comment of `SentenceContradictedHeld` says that it is `slice/case-document`'s; it is `slice/case-judging`'s.
- `slice/case-document` `DocumentCheck` -> `slice/determinations`: the comment of `CauseOfNoBreach` says that `determination_overstated` is `slice/case-document`'s; it is `slice/case-judging`'s.
- `slice/case-document` `CheckFault` -> `slice/case-preparation`: the contract's head gives `slice/case-document` the checks anybody can run on a case, and the comment of `FaultPlace` says that a fault's place is as `slice/case-document` says it; both are `slice/case-judging`'s.
- `slice/case-document` `caseFilePath` -> `slice/inquiry`: the comment of `SIGNED_TEXT` in `src/earned.ts` says that `slice/case-document` lays a case file out; `slice/case-judging` does.
- `slice/case-document` `checkPassages`, `caseFilePath`, `DocumentCheck` -> `tool/case-checker`: the comment of `caseFileSpecification`, the head of `src/specification.ts` and `CLAUDE.md` in three places (what each check says, the reading for passages, what `specification.ts` says) name `slice/case-document` alone; the checks, the reading for passages and the case file's layout are `slice/case-judging`'s.
- `slice/case-judging` `DocumentCheck` -> `tool/case-checker`: `src/specification.ts` says of `hour_told` that a time of day in words is one by a clock, an hour, as in `at two`, or a part of the day, as in `that evening`; which of the publisher's own words are judged, as the item now lists them; and that a time told in any other way, or in four digits that may be a day's year, only a reader can judge. Of `sentence_contradicted` it says that a claim is denied in any tense, but not by what will or would be.
- `slice/case-document` * -> none: the other items that left it are taken from `slice/case-judging` by all their users since the new names, and those that stay are unchanged.
- `slice/case-judging` * -> none: each other item is the same under the same name; it is now declared here and not passed on. `SentenceContradicted` says besides that a denial of what will be denies nothing of what was, which asks nothing of its users.
