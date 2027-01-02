# What the second trial showed, the rest: what answers stands first (item 1415, (e) to (g))
To be joined to ../b31-after/pr.md; the rulings are numbered on from there.

**For a member, once a question is asked of the papers as a job:** the sentences that another one here replaces or repeats stand last, beneath "Set apart by the AI, as replaced or repeated by another sentence here:". None is hidden or folded. A recommendation, a request, a plan or a draft that doesn't say itself that it is one comes with the line that shows it.

### Rulings
50. **The AI sorts by one field more, `"replaced_or_same"`, whose lines stay in `"sentences"`.** The words are Arch's (paper-read.md §4), to the letter; `VERSION` of `answer_from_record` is "3", and `other_words` stays "1". *Tradeoff:* the message grows by some 1,600 characters, and nothing proves the sorting: a wrong mark has a line stand too low, never gone.
51. **The result has the marked ones as places, `apart`, beside `differ`.** The sentences keep the papers' order there, and `ui/ai` alone puts them in the order shown (`asRead`). Every place that one tells of another goes by that order, and so do the words given back to an AI and the quotes that go along with the next question. *Tradeoff:* in what goes back to an AI as said before, the marked ones stand last without a word on why.
52. **What is amiss in the field alone is put right, and nothing goes back for it:** it may be missing, empty, one text or several numbers in one text; a number that no line has, a title's, and one that is in `"differ"` too are left out; a marked line that `"sentences"` lacks is added there, if that names any line. A fault of the field alone is also kept out of the result's faults, so that it changes neither how far the lines answer, nor the days counted, nor which of two answers stands. **But one thing goes back:** where the field is missing and some other field that nobody asked for stands there, or it is given twice and not alike, the exchange (found/ai-exchange) asks again, as it does for every list. To change that would change that package for all jobs. If it isn't mended, the answer stands without the mark.
53. **A sentence that differs is never set apart,** whichever look said so. One that contradicts itself (a price in words, another in figures): in `"differ"`, or in both, it stands above with "This gives one thing in two ways." or the place of the other; marked alone, it stands beneath and nothing says that it contradicts itself. *Tradeoff:* the last is the AI's choice, and only the member's reading finds it.
54. **A sentence is set apart only where each of its named copies is,** and never are all of them.
55. **With a second look, the second reply sorts the sentences that it names or marks; every other keeps what it was.**
56. **What may change another sentence (ruling 46) is never set apart,** also where its words stand twice.
57. **The mark goes as `differ` goes:** with a sentence not shown, for whoever may see less, and with an expunging. *Tradeoff:* an old fee may then stand unmarked, under the word that something was left out.
58. **An answer kept by an older release has no `apart`:** the type lets it be missing, and it is read as none in both looks and on the screen.

### Where `differ` and `notes` are carried, and where `apart` went
- found/ai-jobs `resultOf`: made there, with the first look's. slice/assistant `exchange.ts` `resultOf`: only where every sentence is shown; `kept.first.came` carries it from the first look to the second with the rest.
- slice/answer-check `without.ts` and slice/assistant `expunging.ts`: no change, since both keep the notes alone. slice/assistant `without.ts` gives the result whole or by `resultWithout`.
- ui/ai `searched.ts`: `papersShown`, `saidWithNext` and `namedAlone` get the order of `asRead`; `conversation.ts` calls that in `bodyOf`, `wordsOf` and `quotesOf`. `namesIn` only collects ids, so that no order matters. There is no way in ui/ai to copy an answer or have it read aloud.

### Old cases changed
- The made-up replies of found/ai-jobs (asks-how-long, counted-in-part, differ-sets, follow-up, from-record, paper-day) and slice/assistant (exchange.cases.ts, on-record.ts) have the new field, empty.
- Whole results have `apart: []`: found/ai-jobs from-record; slice/assistant exchange.cases.ts, second-look.cases.ts.
- The pins in from-record.test.ts and follow-up.test.ts are those of the new words.

### For Arch: what the trial's sender meets
`answer_from_record` is version "3", with five fields; `AnswerFromRecord.apart` has places in `sentences`.

### For the folds (item 1408)
- **`b7szx9`**, to add to the text of ../b31-after/pr.md: "Where another sentence here replaces or repeats one, an AI says so; such sentences stand last, beneath a line that says that the AI set them apart, and none that differs from another is among them." *Not done of it:* nothing proves the sorting. *Owes:* the tools of the AI tests, by "For Arch".
- All other entries named there: no change of text. *Owes:* none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emx3MQYzRVYUWQzNnZ
