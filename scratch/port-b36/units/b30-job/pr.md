found/ai-jobs: a member's question answered by the papers' own sentences (item 1407, builder 1)

The job `answer_from_record` (`answerFromRecord`), the question for other words (`otherWords`), and `numbersOfMatters`, which the search uses too. The words are those of ai-answering-faults.md §3, taken over line by line. Nobody calls the jobs, `JOBS_OFFERED` stays empty, and no AI was asked.

## Rulings (technical, a session's, under item 1315)
1. **The one element `answer` has the shape `parts`, not `own`.** §3 asks for four fields at the top of the reply, and the exchange takes a reply without the element's id only for `parts`: with `own` every right answer would be read as left out. So that it still holds only together, the job's check finds the faults itself and names no part, also a line that there isn't. *Tradeoff:* `known` takes any single name, so a reply that leaves out "differ" and has a remark of its own beside it goes back once. One case is left where the exchange keeps a part by itself: one reply with the same list under two spellings of its name, and not alike, beside an answer that has no other fault.
2. **`before` is the first round's result whole,** not a list of `{ paper, address, text }`: `differ` and the copies come along, and the joining needs nothing else. Each of its papers is handed in, with no page where it has no new one. *Tradeoff:* the driver keeps the result in its words.
3. **A clash found in the first round stands after the second,** also if the AI doesn't name it again: what either named stands.
4. **Limits are those of one message of every job** (40 papers, 120,000 characters, numbers included), and the driver keeps to 28 and 64,000. So item 1389 (4) can be tried without a change here. *Tradeoff:* the job itself doesn't hold a caller to the sizes that were tried.
5. **The line on naming numbers that other jobs add to the rules isn't added:** §3 says it itself, and no rule is added.
6. **"Two amounts" are of one kind** (money, or percent), in figures or in words: "one hundred ninety-eight thousand five hundred dollars ($189,500)" passes, and the same amount written twice doesn't. Also "thirty (45) days". *Tradeoff:* amounts in other money aren't read, so one such line alone in "differ" goes back, and at the end isn't shown as differing; the fault says so.
7. **All clashes of form are firm, and told once,** not "none" with sentences alone. The same answer given again isn't asked for a third time: it stays a fault, and the sentences stand. *Tradeoff:* a line that gives two names, two times of day or two counts differently, named alone in "differ", costs one asking more and isn't shown as differing, since the program reads amounts and days alone (point 11 of the page). The line itself is shown.
8. **Days are counted only where no sentence may have a day in a form that isn't read** ("9 Oct. 2050", "JULY 15, 2051", "the end of May", "6/30"), and where a number in one sentence stands in, or in the title above, every other. A copy counts as standing under its own paper's title, so that one line in the papers of two contracts isn't counted from. *Tradeoff:* some true counts aren't shown (point 7 of the page takes that).
9. **`answers` is `null`** also where the exchange was stopped before its end, or a line named at the end isn't there. The sentences stand.
10. **A number with letters needs two figures ("J-20"), one of figures alone three,** and a word such as "contract" before it or right behind it ("the T-118 contract"). A federal case's number ("3:22-cv-01234"), "No.:" and "#:" are read, and the letter behind "1234-A" is kept. No number: a day, a time, a telephone's number, "COVID-19", and before such a word a year ("the FY2051 contract") or a road. *Tradeoff:* figures of three signs or more right behind such a word are taken where they only count ("order 500 chairs"), as are an invoice's or a parcel's behind "No.": for the search one look more, for the days a count not shown. "C-7731" in a sentence without such a word isn't followed (1389, 3).
11. **A title line has the pages too,** "(day; pages 2, 3 and 9)", as §3 has it, where every page shown has a number. A page without words counts as not shown.
12. **`other_words` is a name of its own in `JobName`,** since its state and version are its own. Of its words one over 100 signs is dropped as well as one with a new figure.

## Old cases changed
- edge/words test/unmet-types.ts: `AnswerFromRecord` is listed as told by its caller (`between_packages`). `JobName` stood there already.

## For the folds
- `b7szx9`, "Answering a question from the record": its text holds. "(Not built yet.)" stays until the driver lands. What the code does not do of it: search, page titles and days in a result, "which pages were read and how many weren't". All of that is the driver's.
- `0cznyk`: to add, "It also reads the numbers of contracts and cases in a text, for the search." Nothing of it isn't done.
- Owing after this: `slice/assistant`, drives the job and searches; `slice/answer-check`, holds its result; `edge/words` and `ui/ai`, the lines under the answer.

## Notices
None closed. nwqfmwbyp (rows of a table run together into one sentence) is open and bears on this job before tables are asked about.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejsA6k53E7uCmnZkFE
