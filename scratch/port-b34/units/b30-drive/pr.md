A question answered from the record through the exchange, in the program itself (items 1407 and 1412, second landing)

A member's question goes from `startRun` through the program's own search and the exchange to an answer made of the papers' own sentences. What is left open is looked for once more, and under the answer stands how far it goes and what was read. Only where `jobs` is handed in at `startAssistant`, which only Civicsmith's own tests do. `JOBS_OFFERED` stays empty; every run of a team goes as before. No AI was asked.

## Rulings
1. **`slice/run-states` has the types of how a run stands, without an alias in `slice/assistant`.** The papers kept one for `slice/case-signing`; that package has a `StoppedBy` of its own and never took this one. *Tradeoff:* a package of types alone.
2. **An answer with `searched` is the papers' own sentences.** `resultWithout` asks of each only whether it still stands where it was quoted, and `searched` becomes `{ withheld: true }`, which counts as left out. *Tradeoff:* while something of a lost paper is still held, a member who lost it reads that something was left out, and no count. An answer made anew without it says nothing of it.
3. **`notRead` has more than the paper drew:** `isCut`, `unsearched`, `withoutText` (`null` where nobody can tell), `isBeside`, and `isAllSearchable`, which is false wherever the tally wasn't told, isn't whole, or something changed meanwhile. Each has a line of its own under the answer.
4. **`near` (three nearest sentences under "none") isn't built:** the trial needs none.
5. **Each look is known again by its op and what it asks, not by step and number.** So a search cut short goes on under another step too; what was asked after a paper that went is asked anew. *Tradeoff:* looks that are asked anew after a loss count again to the bound; a second loss on a large record may meet it, and the answer then says what wasn't read. Where not one look is left, the run ends as ruling 12 has it, and no answer says so.
6. **The papers' words stand in the words `exchange` as well as in `used`.** They go whole at the first loss, at an expunging and at the end. *Tradeoff:* up to some 64,000 characters twice while the run goes.
7. **A sentence that the check would hold back is shown with the next one of its page; if that fails too, alone.** One that doesn't stand in what the run read is left out, and then `answers`, `notAnswered`, `counted` and `differ` say nothing.
8. **"This is a row of a table" is said where the page's text has a tab or a bar between two pieces.** Spaces alone stand in a filled line too, and the mark of a list's item is no cell. *Tradeoff:* a row laid out by spaces has no note.
9. **The reply to another message than the one last given out isn't read, and it is asked anew.** That message is known by its id, which stands with the papers and goes with them. *Tradeoff:* one paid asking more, after a release alone.
10. **What the run keeps as its instructions is the exchange's own version,** and nothing before its AI was told anything. With a second look each job stands there in turn. *Tradeoff:* a teammate who sees the run's conditions can tell that its first answer left something open; that says nothing of a paper.
11. **With no word in any paper nobody is asked of one.** Where all in scope went in, the run finishes with no sentence and `answers: null`. Where the search found no page, other words are asked for first (ruling 16).
12. **Where a bound is met while searching,** the message goes out with what there is, and the run ends as `bound` once the exchange has ended. If not one look was borne, it ends at once.
13. **`browse` is given by `app/plane` to no part;** `driverLooks` alone lets the program use it, `search` and `read_text`, only in such a run and at the step `compose`.
14. **A question of signs alone that nobody sees isn't a job,** and goes the old way. A search that is refused is judged anew before it ends the run, so that a member who left the project reads today's line.
15. **The second look is for "some" and "none" alone, and only where something in scope wasn't handed over.** Where everything went in, other words could bring nothing. Nor does it begin once a bound was met. *Tradeoff:* notes and comments beside a paper's text stay unread, and the answer says so.
16. **Where the question's own words find no page at all, an AI is asked for other words at once.** The papers say this only of an answer "some" or "none"; but that no word was found is what other words are for. *Tradeoff:* one asking where before there was none.
17. **Other words are asked for once, in one message.** A reply that can't be read brings none, and what the first search found and had no room for is looked at all the same. A phrase is searched as all its words on one page, and a word whose search was cut isn't narrowed: the answer says that a search was cut.
18. **An AI's word that accuses, or gives a figure that the question hasn't, is neither searched nor shown.** `checkJoiningWords` judges it; that it has no list for a word, or that it rests on nothing read, holds none back. What is of several sentences is no phrase and goes too, since the check tells only of the first that fails. *Tradeoff:* an accusing word of a language without a list, or a name that the AI thought of, may be searched and shown, marked as the AI's own.
19. **The second look takes only the looks that the first left.** With none left no AI is asked for other words. A word with no look left counts as a search not made, and is no bound that ends the run.
20. **The first answer stands until the second is whole,** whatever stops the run. Without a new page it is the answer, with what was searched since beside it. After the second message, how far it all answers is the second's, with two exceptions where it names nothing more. If it says that no line answers, the first's "some" and what it left open stand, by all the pages read. If it never settles, the first answer stays as it stood, its counts too. Where it names something more and never settles, both rounds' sentences stand and `answers` is `null`: whether the part is still open nobody can tell. *Tradeoff:* the words searched since, and the pages handed over since, aren't told of a second message that never settled or was stopped.
21. **The lines under the answer say that all was read only where nothing stands against it,** and then as "all the text that the assistant could look in". The two sentences on what is never counted stand always, in the same words. With `{ withheld: true }` nothing stands but that something was left out.
22. **Beneath each sentence that differs stands "Another sentence here gives this differently."** One that gives two things itself has words of its own. The draft had "The papers don't agree on this:" above them; but a sentence that doesn't differ may stand between or after them and would seem to, and both may be of one paper. *Tradeoff:* the line stands at each. For the same reason "Nothing found for" reads "No sentence here answers:", since it also names a sum or a count that is missing, for which something was found.

## Not built
- The four gaps that come after the trial (item 1412): requests that aren't questions; follow-ups (they go the old way); the line on another amount; papers' own days (`day` is `null`).
- `near`, the three nearest sentences under "none" (ruling 4).

## For Arch: how the trial's sender puts a question
As far as the code stands:
1. `startAssistant({ ..., jobs: ["answer_from_record"] })`, with `tools` from `toolsGiven` of `app/plane` and the ops of `slice/find` and `intake/text` at the door.
2. As the member: `quoteRun({ over, asked: { is: "ask", words: question, before: [] }, bounds: null, remakes: null, agreed: [] })`, then `startRun` with the same and its `shown`; it answers `run`. `over` is a project, or the record.
3. `fleet/agent`'s worker does the rest by `assistantDesk`. Without the worker: `desk.next(held, null)` gives the order, `told` and `asked` being the whole message and `answer` `null`; `leave` and `told` stand around the provider's call; the reply's whole text goes back by `desk.next(held, { step, answer: text, cut })`, until `{ halt: true }`. Most orders are the question; after "some", "none" or no page found, one is the question for other words, which is a list. The sender does nothing otherwise for it: each order is sent as it stands.
4. `runProgress({ run })`, as the member, has the answer: `result.sentences`, each with its document and address in `rests`, and `result.searched`. `test/workers/exchange.cases.ts` does all of this with replies by hand, but reads the words instead of `runProgress`; `test/workers/second-look.cases.ts` has the second look and `runProgress`.
A run over a question searches the whole record, as one over the record does: only a project narrows it. The door has to put each call before `assistantGate`.

If only the message is wanted, without accounts: `searchedFor` and `answerFromRecord`, as `src/exchange.ts` puts them together (`ROOM`, `papersOf`).

## For the folds
- **`8bzc9n`, `slice/run-states`:** the entry exists, and the package's list of keys names it. Owes: none.
- **`b7szx9`, "Answering a question from the record":** "(Not built yet.)" becomes "(Built for Civicsmith's own tests; no team is offered it.)". Not done of it: the four gaps above and `near`. Owes: `slice/assistant`, the four gaps, before the offer.
- **`ej0xnp`, `ehs7m7`, `hjk254`, `trqgam`, `3axwg0`, `kpwtmx`:** no change of text. Owes: none.
- **`weerrh`:** a run asked as a job has bounds of its own (`EXCHANGE_BOUNDS`). Owes: none.

## Old cases changed
- slice/assistant states.cases.ts, asking.cases.ts, contract-types.ts; ui/ai declined.test.ts: a field more, or the types' new home. Nothing they assert changed.
- edge/words read.ts, unmet-types.ts: the new package is told as `slice/assistant`; `AnswerSearched` has words, and is listed no more.
- app/plane tools.test.ts: `browse` is named as what the program alone looks by.
- slice/assistant exchange.cases.ts gives out `asking` and `reply`.
- slice/assistant second-answer.cases.ts is new, by the reader: what a second message leaves of the first answer.
- ui/ai declined.test.ts: how the panel is drawn stands in test/drawn.ts, for searched.test.ts too. What it asserts is the same.

## Notices met
None closed. `ng5jvdxw7` (what is kept of an exchange): nothing is kept of it once the run's words go.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejsA6k53E7uCmnZkFE
