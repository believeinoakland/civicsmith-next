# For the description of 12b (parts 1, 2a and 2b)
**What a case now has room to say.** Of a duty it cites whose law or order had ended: that it ended, on what day, and what shows it. Of an event that its owners leave out of the timeline though it bears on a claim: that it was left out. And what was left out, and the account of the bias, are confirmed anew for each edition and may say the same as the last (item 1111).

**A new package, `slice/case-words`,** holds the format's fixed words and the text of the grading method, since slice/case-document was at 97,417 bytes (528). No word changed.

**What a draft keeps now.** Which events its owners leave out of the timeline (`timeline_out`), chosen anew for each edition. And once a newer edition is out, saving "What was left out" or the account of the bias in the same words confirms it for the next one.

**A case says that the law behind a duty it cites had ended** (item 1089): on what day, and which of its documents shows that. Where none does, it names what shows it as left out; where that can't be named, it says only that something was left out. Of an end that only a paper limited to another project shows, nothing is said, to its owners neither.

**Owners may leave an event out of the timeline.** They see before they choose which bear on a claim. One that does is named as left out; of any other the case says nothing.

**What is kept of a prepared case holds no day and no digest that a day could be tried against** (item 925).

## For Arch
- The entry of `slice/case-words` stands (jy9404).
- `f2amss`: take "its fixed words" out, and say that they are `slice/case-words`'.
- `xpbt1b`, `wg1gr8`, `23zjx3`, `r61a2m`: built once all parts are.

## Must act (items)
- `slice/case-document` fixedWords, gradingMethodText, FixedLabel, FixedWordKey (gone to `slice/case-words`) -> none: `tool/case-checker` takes them there.
- `slice/case-document` LeftOutOfCase; `slice/case-facts` CitedOccurrence -> none, once parts 2b and 3 are in.
- `slice/case-judging` RecordCheck, DocumentCheck; `slice/case-check-forms` CHECKED -> none: brought into step here.

- `slice/case-drafts` DraftWords, DraftWordsAsked, DraftPart, PartShown -> `slice/case-checks` and `ui/case`, in parts 2b and 3 of this unit; `edge/words` and `slice/review-copies` brought into step here.

- `slice/case-check-forms` CaseNotice, OnlyAReader, ConflictStated -> `ui/case`, in part 3; `edge/words` brought into step here.
- `slice/case-checks` DeterminationsForCases -> none: `slice/success-records` gives `acts[].event` here.
- `slice/review-copies` CopyEvidence -> none (its comment alone).

## Readings, none Bob's word
Those of questions.md, and: an event left out is named even where its words hold a name kept inside, then by its kind alone.
Design.md §13, 3 to 6 and 8: a law's end is told only by papers that may be told of; an event that was said to meet a cited duty bears on a claim; a calculation that counts events makes none bear; a rule whose name has a word of a name kept inside is told of by no name.
