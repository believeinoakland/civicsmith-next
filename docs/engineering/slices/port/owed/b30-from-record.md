# `found/ai-jobs`: a question answered from the record, the job alone

The first half of item [1407](../../../../harvest/rulings/1407.md)'s driver: the job `answer_from_record` (`answerFromRecord`), the question for other words (`otherWords`), and the numbers of contracts and cases in a text (`numbersOfMatters`). The words are those of [`ai-answering-faults.md`](ai-answering-faults.md), §3. Nobody calls the jobs yet, no team is offered them (`JOBS_OFFERED` is empty, canon `3axwg0`), and no AI was asked.

## Owes

Nothing of its own.

## Owed by others

- `slice/assistant`, the driver: searches, hands in the pages by their papers, keeps what came as `before` for a message on other pages, and asks `otherWords` once where something is left open. It gives a page's number only where the member may know of the pages between, and a paper's `day` only where the record states one, never the day on which it came in. It makes its messages no larger than the sizes that were tried: 28 papers and 64,000 characters.
- `slice/answer-check`: a result with the sentences, how far they answer, the days counted, and what was read.
- `edge/words` and `ui/ai`: the lines under the answer. Words of `otherWords` are marked as an AI's own.

## Must act

- `found/ai-jobs` `JobName` -> none: nothing goes by the whole list, and no job is offered.
- `found/ai-jobs` * -> none: the rest is new, and nobody uses it yet.
