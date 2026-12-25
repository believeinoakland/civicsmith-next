# w2-case-judging: what judges a case, apart from the case

`slice/case-judging` holds the code moved up from `slice/case-document`: the check of a sentence, the publication checks, the records a case names, a passage in a text, and the case file. Its contract is the paper's, word for word, and the paper is out of the folder. `slice/case-document` passes nothing on, and its contract is its paper, whole. One flaw of what moved is mended: in "$2 to 3 million" the range lends its scale to its first figure, and lent it to every other figure of the sentence written alike too, so that "and gave back $2" passed where the evidence says only two million.

## Met

- `slice/case-judging`, `slice/case-document`: the "Owes" rows that `w2-case-contracts.md`, `w2-case-facts.md` and `w2-case-document.md` have for whoever moves the code of `slice/case-judging`.

## Must act

- `slice/case-document` `recordsNamed` -> `slice/publication`, `tool/case-checker`: the comments of `Naming` and of `RecordNotInCase` say that it is `slice/case-document`'s; it is `slice/case-judging`'s.
- `slice/case-document` `checkSentences` -> `slice/filings`: the comment of `SentenceContradictedHeld` says that it is `slice/case-document`'s; it is `slice/case-judging`'s.
- `slice/case-document` * -> none: the other items that left it are taken from `slice/case-judging` by all their users since the new names, and those that stay are unchanged.
- `slice/case-judging` * -> none: each item is the same under the same name; it is now declared here and not passed on.
