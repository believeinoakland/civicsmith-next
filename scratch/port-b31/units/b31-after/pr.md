Answering from the record: what the first trial showed (item 1415)

`JOBS_OFFERED` stays empty: no team is offered a question asked as a job, so that what is told here of an answer from the record is seen in Civicsmith's own tests alone.

### What changes for a member
**Today, for every team:** under an answer, the page stands beside each paper's name, and a question after an answer that had line breaks is no longer refused.

**Once a question is asked of the papers as a job:**
- The sentence that answers stands by itself. What comes next in its paper and may change it stands beneath it, told as that; where it can't be shown, a line says to read it there.
- Beside each sentence stand its page and the one day that the record gives for its paper, a meeting's as a meeting's. Where the question hangs on what is newest, a line says of how many papers no one day is known.
- Under the answer stands what else the pages read have under the same contract's number: three sentences at most, and how many aren't shown.
- Days are counted only where a length of time is asked for, or whether something was in time.
- "And when does it end?" after an answer with quotes is asked together with the question before it.
- Where the papers don't all fit one message, an AI is asked first for other words that an office's papers may have ("fee" for "charge"). The papers are searched by the member's words and by these, which stand under the answer as the AI's. A message has half as much room again.
- "Write ...", "Summarize ..." and "Compare ..." are written by an AI as before. Under "none", a line says how to begin.

### Rulings
**What comes next, a word on why, and the days counted**

1. **The check isn't changed for the idle line behind a right one.** All 12 such lines, in 10 questions, came in by one place: `speaksOfLast` (slice/answer-check, src/lists/english-around.ts) says that the line points back. Each form that it takes wrongly there can also take a sentence back ("No payment was made on this item."; "... looked at the payments and found them invented"), so that no narrowing is sure.
2. **The sentence that was named and what comes next are shown apart.** The sentence stands as the answer, and beneath it, always, "What comes next in the paper may change what this says: “...”". Neither is without the other, and `words` still has both, so that the check is asked the same. *Tradeoff:* the idle line is still read; and where an AI names the next line too, that line stands twice.
3. **One word on why for a sentence held back that stands alone:** "What stands around this in the paper may change what it says. Read it there." (`around`). A quote of the program's own can fail for nothing else. A question and a row of a table have a word already, and get that one alone. *Tradeoff:* it doesn't say which words beside it are meant.
4. **Whoever may no longer see all that was read keeps the notes of the sentences that are left,** at their new places. Each is made of its own sentence's page alone. Without this a held-back sentence stood bare for them.
5. **Days are counted only for a length of time, or for whether something was in time, late, due or within a term** (src/asks-how-long.ts of found/ai-jobs). No longer for "when", "what date", "by when", "before" or "after". *Tradeoff:* some questions worded otherwise get no count ("how prompt was the city"), and both days stand there to be read; "how long is the bridge" may get a true count that nobody asked for. The job's `VERSION` stays: no word told to an AI changes, nor what is asked again.

**The page and the day**

6. **A paper is told by one day that the record surely gives of it** (`daysStated`, substrate/time): adopted, signed, entered, issued or published, found in its text, not stale, known to the day, and only where there is one. Where none of these stands, a meeting's day, as a meeting's. Never a hearing's, nor the day on which the paper was last changed. Of a paper without one nothing says why. *Tradeoff:* minutes that were adopted on another day are told by that day alone ("Adopted: 28 March 2051").
7. **An AI is told the same day in the title line,** a meeting's as "meeting of 14 March 2051". The month is always in words.
8. **The days are read at once, in the run's own sight, and aren't counted as looks.** A paper keeps the day that the AI was told. *Tradeoff:* a date corrected later isn't mended in an old answer, and the log of looks doesn't say that the days were read.
9. **Beside each sentence stand its page and then the day with its kind:** "Rests on: Minutes of the Board · Page 3. Meeting: 14 March 2051." Answers that an AI wrote get the page too.
10. **"No one day is known for 3 of these papers."** stands only where the question has "latest", "last", "now", "current", "today", "still" or the like. "Last year" and its like are a time, and don't count.

**Another amount or day under the same number**

11. **Under the answer, and beside none of its sentences, stands what else the pages read have under the same contract's or case's number:** other amounts or other days, where the question asks for one and is answered. An amount counts only behind "$" or before "dollars". It says: "In the pages read, C-7731 also stands beside other amounts. They may be for something else." Three sentences in all, and then how many more. Amounts come before days, and a line with both stands once, under amounts. *Tradeoff:* where such a line is only counted, nobody is told that it has another day too.
12. **A line counts where the number stands in it without "contract" too** ("C-7731 was billed at ..."). It doesn't count where another number with the same letters stands beside it: nobody could say whose the amount is. *Tradeoff:* a number of figures alone needs the word, or a street's number would pass for a contract's.
13. **A question or a row of a table is only counted there, like a sentence that the check holds back.** Each needs a word beside it, and there is no second set of notes. *Tradeoff:* payments often stand in rows, so that there "Such sentences not shown here: 5" may be all that is said.
14. **What comes next in the paper, where it stands beneath a sentence, counts as shown,** so that its amount isn't told again.

**Requests**

15. **What begins as a request to write something goes the old way,** by a closed list of words, settled before the quote. There is no fourth value.
16. **English alone.** A member may choose Spanish (ui/settings src/account.ts, src/languages.ts), but no Spanish word is there to be shown: `FRAME.language` of ui/interface is `null`, so every word comes in English, and the check of an answer has English lists alone (slice/answer-check src/lists/index.ts). So the product can't be used in Spanish yet. *Tradeoff:* a request typed in Spanish is searched as a question and mostly ends in "none", where the line of ruling 17 stands, in English. Whoever brings Spanish words brings these verbs too.
17. **Under "none" stands the line on how to begin,** in words that Arch settled, and under no other answer.

**A question that leans on the one before it**

18. **A question with turns before it is asked of the papers only where the last turn that was sent may be told, was asked by "ask", wasn't a request, and was answered with at least one quote** (src/jobs.ts). Every other goes as before, with every turn that may go, and is told no quotes. *Tradeoff:* "And in Spanish?" behind an answer with quotes is asked of the papers, since English alone is read (ruling 16); it ends in "none", with the line on how to begin.
19. **The quotes go with the newest turn alone** (ui/ai), and with none where nothing of that turn is left on the device. So no earlier answer passes for the last. At most 20, and they count into the 200,000 characters of a conversation. *Tradeoff:* a very long conversation loses its oldest turns a little sooner.
20. **Of what a device sends, a line counts only where the program finds it again.** The run searches the first five quotes, by their first 40 words, in the document that each names, and reads the page (two at most) to see that the quote stands there word for word. Those pages go into the message first, with the one before and after. The contracts' numbers in the quotes found are searched too. Of a quote not found nothing is used or said. *Tradeoff:* whether a line that does stand there was really shown isn't checked; a device that says so wrongly misleads its own member alone.
21. **The quotes searched aren't among the words that the member reads as searched; the former question's words and the numbers are.**
22. **Both questions' things are searched as one list, the new question's first,** at the first look and the second, and an AI's word may lean on either. The two are read apart and then put together, so that no name or open quotation mark runs from one into the other. Time, what is left open, the days counted and the other amounts go by the new question alone.
23. **A run with a question before it shares out its looks beforehand:** of what is left, 4 of 9 are searches and the others reads, by what is left of the pages too; never more than a question alone may make (40 and 50). One page is always left, since nothing may be searched with none. So the first look meets no bound of looks or pages. After a stop it shares out as before. *Tradeoff:* with few looks left it finds less, and says what it didn't search or read.
24. **A line is told as shown only where it is a quote whole, or one of the two that stand there as one quote.** A short line such as a name would stand in many quotes and was never shown. *Tradeoff:* where a former answer quoted a part of a sentence, its page comes in and no line is named.
25. **Two questions of more than 40,000 characters together go the old way,** since they might not fit the message beside 64,000 characters of papers.
26. **Once the former run is expunged, `exchange` goes, and a kept answer's `searched` is withheld;** its sentences and their notes stay. The same holds where a document that the former answer rests on is expunged. *Tradeoff:* there the member's own former question stays what it is, and the words searched are hidden all the same.
27. **`VERSION` of `answer_from_record` is "2",** for these words and "meeting of ..." together. **`other_words` stays "1":** without a former question its message is the same to the letter, so that a run under way isn't begun anew; and no "1" was ever asked with one. *Tradeoff:* its version alone doesn't tell whether a former question stood there. Each new message has a pin of its own; both old pins stand.
28. **What was said before may have line breaks,** as a page that it quotes has, and a draft in parts; only half a sign is refused. Until now such a turn had the next question refused, and with quotes going along that would have been nearly each follow-up. To an AI the turns go as values of one JSON, and the former question on one line, so that no break passes for a line of the program's own.
29. **What an AI is told of the question before,** in words that Arch settled: the question, the numbers of its lines that stand in this message, that the member's question is read by it where it leans on it, and that one of those lines is named again only if it answers this one too, or if another would be misread without it. Where none stands there, nothing is said of lines. What is left open is then "copied from the member's question". Without a former question every word is as it was.

**More room, and an AI's words before the first search**

30. **A message takes 96,000 characters of papers instead of 64,000;** how many papers, ruling 38 says. With the questions never more than 104,000, as before, so that the job's 120,000 always hold: the room is smaller beside more than 8,000 characters of questions, and never under 64,000. The same in the second message. *Tradeoff:* the largest message is some 35,000 tokens at 3 characters to a token, and nothing here knows how much an AI takes: one that takes less ends such a run with "too long", where 64,000 characters might have fitted.
31. **Where not everything in scope fits, `other_words` is asked before the first search, of the whole question.** Where everything fits, nothing is asked or paid. It isn't asked either with one call left, or once a bound was met. *Tradeoff:* one short call more for each question of a larger record, and some seconds.
32. **The pages by the member's own words fill their 64,000 characters first, with the same searches and reads as until now;** only then are the AI's words searched, with what looks are left and never up to a bound. So an unfit word takes nothing away. Their pages are put in order by the member's words and the AI's together (Arch), and what they leave goes back to the member's pages. *Tradeoff:* a question that uses up its looks has none for the AI's words, which is told as a search not made. And whether everything fits is looked at up to 96,000 characters first, where it was 64,000: in a scope of at most 28 papers that just doesn't fit, more looks and pages are gone before the search.
33. **Where the asking brings nothing fit, can't be read, or is declined by the AI, the search goes on without it, unsaid.** A provider that is down or refuses the form has the run wait or end, as for the question itself.
34. **No new stage:** `words` and `search` without a first answer are those before the first search. A stop or a release goes on from there and counts no look twice, but for one at a paper without text, which is refused and so not held: in a scope of at most 28 papers each such paper costs one look more once the words are there. A loss or an expunging drops them, and the words are asked for anew, since they may lean on a question that went.
35. **The second look stays,** and passes over each word that was searched already. Where the AI gives none but these (ruling 41), only the pages that were left are looked at.
36. **The quote counts four askings for a question asked as a job** (words and question, both twice), where it counted three by the steps of a usual question. It is the most with nothing sent back: before the search nobody knows whether everything fits, and then one is enough, or none.
37. **`other_words` stays "1":** its line before a search is a new form (ruling 43).
38. **Up to eight papers more may come by the AI's words, 36 at most;** the member's own keep all 28 places, also those still free when the AI's pages go in. What they leave free once their pages are in, the AI's fill. The characters stay 96,000. The job takes 40 papers, in a second message too, where a paper with a sentence named before and a new page counts twice. *Tradeoff:* a scope of 29 to 36 short papers that would fit one message is searched all the same, since whether everything goes in is settled by the 28. 
39. **A second message has 36 places too, less those of the papers named before.** So a first answer that names more papers than before leaves the second look no fewer new ones than it had; where all 36 are named, it has none.
40. **140 looks and 200 pages are usual for a question asked as a job,** where 100 and 150 were; the most (200, 300) and the tokens stay, and the quote shows them. The worst first message takes 99 looks, so that 41 are left for a second look. A follow-up shares out 40 searches and 50 reads, as many as a question alone; with 150 pages it was 49 reads.
41. **A later asking for other words tells which were searched:** "Searched already, so give others: ...", the AI's first and then the member's, in the order quoted words, days, numbers, names, other words; 25 at most, and none of more than 100 characters. Without any there is no line. *Tradeoff:* of a long question some searched words aren't told, and one that the AI gives again is passed over as before.
42. **A number that the search itself took out of a page isn't told there,** though the member reads it among the words searched: the asking has nothing of any paper in it. The words told are made anew from what the run keeps, and go with it.
43. **`other_words` is still "1":** no other version was ever on main. Without words told its message is as it was, to the letter, and the pins stand.

Who may learn of what: the asker alone, of papers that the run read. `days`, `withoutDay`, `also` and the counts go with `searched` once a member may see less; the notes of the sentences that are left stay, each made of its own sentence's page.

### Not built
- A request in another language than English ends in "no line answers", with the line on how to begin. No Spanish verbs are there, since the product shows every word in English.
- A day that stands in a paper and that nobody drew from it isn't looked for.
- No line on several contracts' numbers under one answer.
- More than the one turn before, or one that was answered without quotes, doesn't go along to the job.
- The check of an answer is as it was: nothing lets a sentence stand alone that it held back.

### For Arch: what the trial's sender meets that is new
- `answerFromRecord(..., { question, papers, before, former: { question, quotes: [{ paper, text }] } })`: `paper` is the id of a paper in `papers`, `text` a sentence shown before, in the page's own words, or that one with the next as one text. A quote that is no line of the message is passed over, unsaid. `otherWords(..., { question, notAnswered, former: "the former question" })`. Without `former`, or with `null`, both messages are as before.
- `RecordPaper` has `day` as `dayInWords` writes it, and may have `isMeetingDay`. To try what a member will get, the sender hands the days in, and puts the pages of the former lines first.
- `answer_from_record` is version "2"; `other_words` is "1" still.
- With the note `with_next`, the sentence that was named is `words` up to `ends`; the rest, and all of `also`, `days` and `withoutDay`, is none of the AI's.
- `otherWords(..., { question, notAnswered: null, former })` is the asking before any search, with the line "A search will now be made for the member's question." For a later asking `searched` takes the words searched already, an AI's first and no number that came out of a page; without it there is no such line.
- The set's questions that begin with "Write", "Summarize", "Compare" and the like no longer reach the job.

### For the folds (item 1408)
- **`b7szx9`**, a question answered from the record. "the program counts the days between two days" becomes "the program counts the days between two days, where the question asks for a length of time, or whether something was in time". To add: "A sentence that what comes next in its paper may change stands with that, each told for what it is; where that can't be shown, one line says that what stands around it may change it. Beside each sentence stand its page and the one day that the record gives for its paper: one of its own, or a meeting's, which is told as a meeting's. Where the question asks for what holds now or came last, it says of how many of the papers read no one day is known. Under the answer stands what else the pages read have under the same contract's or case's number, where the question asks for an amount or about time: three sentences at most, and how many more. What begins as a request to write something is asked in the way used before, and under 'none' a line says how to begin. A question that follows one answered with quotes is asked together with that one: the program searches by both, puts the pages of the quotes that it finds again first, and tells the AI the former question and which lines were shown for it. Only the new question is answered. Every other question with something said before it is asked in the way used before. Where not everything in scope fits one message, an AI is asked for other words before the first search, and the program searches by the member's words first and then by these, which are told as the AI's; what the member's own words find takes its share of the message before them." *Not done of it:* a day that nobody drew; requests in any language but English; more than the one turn before; a former answer without quotes. *Owes:* the tools of the AI tests, by the part "For Arch".
- **`5w9vtw`**, **`7z23py`**, **`8vc2p7`**, **`d5kpaf`**, **`ehs7m7`**, **`ej0xnp`**, **`f49wsh`**, **`hjk254`**, **`kpwtmx`**, **`m3nb22`**, **`weerrh`**, **`xydv97`**: no change of text. *Owes:* none.

### Old cases changed
- slice/answer-check, searched.test.ts: what is left of `searched` has the note of a sentence that stays, and each whole `searched` has the three new fields, empty.
- slice/assistant: exchange.cases.ts, whose first sentence, behind which "Was it owed?" stands, was held back all along and now says so; whole-run.cases.ts, where the sentence shown with the next says where it ends, and `{ withheld: true }` has `notes`; second-look.cases.ts, the new fields.
- slice/assistant, the askings before the first search: test/workers/on-record.ts answers that asking in `ordered` (`asked` gives each order as it comes); whole-run.cases.ts and follow-up.cases.ts answer it where a search is cut off or refused; second-look.cases.ts has it among the versions told.
- fleet/agent, exchange.test.ts: the usual looks and pages. slice/assistant, follow-up-search.test.ts: what such a run has left.
- ui/ai, searched.test.ts: the same two forms. What it asserts is the same.
- found/ai-jobs, from-record.test.ts: the pin is made of a paper with a meeting's day, so that those words are pinned.

slice/answer-check rests on substrate/time now, for the kinds of a date alone: one link more in pnpm-lock.yaml.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejsA6k53E7uCmnZkFE
