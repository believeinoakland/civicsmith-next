# Item 1415 (d) first part, (g), (e): what stands beside and under an answer from the record

### Rulings

**(d) The page and the day**
1. **A paper is told by one day that the record surely gives of it** (`daysStated`, substrate/time): adopted, signed, entered, issued or published, found in its text, not stale, known to the day, and only where there is one. Where none of these stands, a meeting's day, as a meeting's. Never a hearing's, nor the day on which the paper was last changed. Of a paper without one nothing says why. *Tradeoff:* minutes that were adopted on another day are told by that day alone ("Adopted: 28 March 2051").
2. **An AI is told the same day in the title line,** a meeting's as "meeting of 14 March 2051". The month is always in words.
3. **The days are read at once, in the run's own sight, and aren't counted as looks.** A paper keeps the day that the AI was told. *Tradeoff:* a date corrected later isn't mended in an old answer, and the log of looks doesn't say that the days were read.
4. **Beside each sentence stand its page and then the day with its kind:** "Rests on: Minutes of the Board · Page 3. Meeting: 14 March 2051." Answers that an AI wrote get the page too.
5. **"No one day is known for 3 of these papers."** stands only where the question has "latest", "last", "now", "current", "today", "still" or the like. "Last year" and its like are a time, and don't count.

**(g) Another amount or day under the same number**

6. **It goes by paper-read.md g1 to g5.** Three sentences in all, and then how many more. Amounts come before days, and a line with both stands once, under amounts. *Tradeoff:* where such a line is only counted, nobody is told that it has another day too.
7. **A line counts where the number stands in it without "contract" too** ("C-7731 was billed at ..."). It doesn't count where another number with the same letters stands beside it: nobody could say whose the amount is. *Tradeoff:* a number of figures alone needs the word, or a street's number would pass for a contract's.
8. **A question or a row of a table is only counted there, like a sentence that the check holds back.** Each needs a word beside it, and g3 wants no second set of notes. *Tradeoff:* payments often stand in rows, so that there "Such sentences not shown here: 5" may be all that is said.
9. **What comes next in the paper, where it stands beneath a sentence, counts as shown,** so that its amount isn't told again.

**(e) Requests**

10. **What begins as a request to write something goes the old way,** by the closed list of the paper, settled before the quote. There is no fourth value.
11. **English alone.** A member may choose Spanish (ui/settings src/account.ts, src/languages.ts), but no Spanish word is there to be shown: `FRAME.language` of ui/interface is `null`, so every word comes in English, and the check of an answer has English lists alone (slice/answer-check src/lists/index.ts). So the product can't be used in Spanish yet. *Tradeoff:* a request typed in Spanish is searched as a question and mostly ends in "none", where the line of ruling 12 stands, in English. Whoever brings Spanish words brings these verbs too.
12. **Under "none" stands the line on how to begin,** in Arch's words, and under no other answer.

Who may learn of what: the asker alone, of papers that the run read. `days`, `withoutDay` and `also` go with `searched` once a member may see less. The page stays, since it is part of the quote that they still read.

slice/answer-check now rests on substrate/time, for the kinds of a date alone: one link more in pnpm-lock.yaml.

### Old cases changed
- found/ai-jobs, from-record.test.ts: the pin is made of a paper with a meeting's day, so that those words are pinned.
- slice/answer-check searched and notes-left, slice/assistant exchange.cases and second-look.cases, ui/ai searched: each whole `searched` has the three new fields, empty. What they assert is the same.

### For the folds (item 1408)
- **`b7szx9`**, a question answered from the record, beside what pr-a.md says. To add: "Beside each sentence stand its page and the one day that the record gives for its paper: one of its own, or a meeting's, which is told as a meeting's. Where the question asks for what holds now or came last, it says of how many of the papers read no one day is known. Under the answer stands what else the pages read have under the same contract's or case's number, where the question asks for an amount or about time: three sentences at most, and how many more. What begins as a request to write something is asked in the way used before, and under 'none' a line says how to begin." *Not done of it:* a day that nobody drew from a paper isn't looked for (d8, Arch's light notice); follow-ups (f); requests in any language but English. *Owes:* the tools of the AI tests, see "For Arch".
- **`5w9vtw`**: no change of text. *Owes:* none.
- **`8vc2p7`**, **`m3nb22`**, **`f49wsh`**, **`xydv97`**: no change of text. *Owes:* none.

### For Arch: what the trial's sender meets that is new
- `RecordPaper` may have `isMeetingDay: true` beside `day`; `day` is a text as `dayInWords` writes it. A sender that hands `null` sends the same words as before.
- With a day, the title lines differ from those of the first trial. To try what a member will get, the sender has to hand the days in.
- The pin is new and `VERSION` is still "1": (f) changes it once for both. No trial should be sent from this head.
- The message as a whole was read with the new title line: "its day where that is known" still holds, and no clash was found. Whoever reads (f) reads it once more.
- The result has `days`, `withoutDay` and `also`. None of them is the AI's, so nothing of `also` counts as named.
- The set's questions that begin with "Write", "Summarize", "Compare" and the like no longer reach the job.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejsA6k53E7uCmnZkFE
