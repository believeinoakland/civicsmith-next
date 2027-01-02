# Item 1415 (f): a question that leans on the one before it

### Rulings

1. **A question with turns before it is asked of the papers only where the last turn that was sent may be told, was asked by "ask", wasn't a request, and was answered with at least one quote** (src/jobs.ts). Every other goes as before, with every turn that may go, and is told no quotes. *Tradeoff:* "And in Spanish?" behind an answer with quotes is asked of the papers, since English alone is read (ruling 11); it ends in "none", with the line on how to begin.
2. **The quotes go with the newest turn alone** (ui/ai), and with none where nothing of that turn is left on the device. So no earlier answer passes for the last. At most 20, and they count into the 200,000 characters of a conversation. *Tradeoff:* a very long conversation loses its oldest turns a little sooner.
3. **Of what a device sends, a line counts only where the program finds it again.** The run searches the first five quotes, by their first 40 words, in the document that each names, and reads the page (two at most) to see that the quote stands there word for word. Those pages go into the message first, with the one before and after. The contracts' numbers in the quotes found are searched too. Of a quote not found nothing is used or said. *Tradeoff:* whether a line that does stand there was really shown isn't checked; a device that says so wrongly misleads its own member alone.
4. **The quotes searched aren't among the words that the member reads as searched; the former question's words and the numbers are.**
5. **Both questions' things are searched as one list, the new question's first,** at the first look and the second, and an AI's word may lean on either. The two are read apart and then put together, so that no name or open quotation mark runs from one into the other. Time, what is left open, the days counted and the other amounts go by the new question alone.
6. **A run with a question before it shares out its looks beforehand:** of what is left, 4 of 9 are searches and the others reads, by what is left of the pages too; never more than a question alone may make (40 and 50). So the first look meets no bound of looks or pages. After a stop it shares out as before. *Tradeoff:* with few looks left it finds less, and says what it didn't search or read.
7. **A line is told as shown only where it is a quote whole, or one of the two that stand there as one quote.** Stricter than f7 ("stands in the quote"): a short line such as a name would stand in many quotes and was never shown. *Tradeoff:* where a former answer quoted a part of a sentence, its page comes in and no line is named.
8. **Two questions of more than 40,000 characters together go the old way,** since they might not fit the message beside 64,000 characters of papers.
9. **Once the former run is expunged, `exchange` goes, and a kept answer's `searched` is withheld;** its sentences and their notes stay (f5). The same holds where a document that the former answer rests on is expunged. *Tradeoff:* there the member's own former question stays what it is, and the words searched are hidden all the same.
10. **`VERSION` of `answer_from_record` is "2",** for these words and "meeting of ..." together. **`other_words` stays "1":** without a former question its message is the same to the letter, so a run under way isn't begun anew; and no "1" was ever asked with one. *Tradeoff:* its version alone doesn't tell whether a former question stood there. Each new message has a pin of its own; both old pins stand.

### Old cases changed
None. Searched: found/ai-jobs, slice/assistant (searching, searching-bounds, searching-further, asking, carried, desk, still-had, telling, exchange, second-look, whole-run), slice/run-kinds, ui/ai and app/plane. Every old case with a turn before sends no quotes or offers no job, and so goes as it did.

### For the folds (item 1408)
- **`b7szx9`**, a question answered from the record. To add: "A question that follows one answered with quotes is asked together with that one: the program searches by both, puts the pages of the quotes that it finds again first, and tells the AI the former question and which lines were shown for it. Only the new question is answered. Every other question with something said before it is asked in the way used before." *Not done of it:* more than the one turn before; a former answer without quotes. *Owes:* the tools of the AI tests, see "For Arch".
- **`7z23py`**, **`d5kpaf`**, **`weerrh`**, **`hjk254`**, **`ehs7m7`**: no change of text. *Owes:* none.

### For Arch
**What the trial's sender hands over for a follow-up**
- `answerFromRecord(..., { question, papers, before, former: { question, quotes: [{ paper, text }] } })`. `paper` is the id of a paper in `papers`; `text` is a sentence shown before, in the page's own words, or that sentence with the next one as one text. A quote that is no line of the message is passed over, unsaid.
- `otherWords(..., { question, notAnswered, former: "the former question" })`.
- Without `former`, or with `null`, both messages are as before. To try what a member gets, the papers should have the pages of the former lines first, as the search gives them.
- The result has nothing new. `answer_from_record` is now version "2".

**Clashes seen on reading the whole message once more. Nothing of them is changed.**
1. **"name one of those lines again only if it answers that one too" goes against point 6** ("with each of these, every line without which it would be misread: who or what "it" is"). The former line is often just the one that says which contract is meant. *Proposed:* "name one of those lines again only if it answers that one too, or if a line that you name would be misread without it."
2. **Where no former line stands in the message, "those lines" points at nothing.** Only the line with the numbers was to be left out. *Proposed there:* the last sentence ends after "Only the member's question is to be answered."
3. **In the question for other words, "this part of it" now stands behind the former question.** *Proposed, only with a former question:* "A search found nothing for this part of the member's question: ..."
4. **"not_answered" is to be "copied from the question".** With two questions there, words may be copied from the former. The program drops them, so that nothing wrong is shown, and then nothing is said of what was left open. *Proposed, only with a former question:* "copied from the member's question".

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejsA6k53E7uCmnZkFE
