A question answered from the record through the exchange, in the program itself (items 1407 and 1412, second landing, commits 1 to 3)

A member's question goes from `startRun` through the program's own search and the exchange to an answer made of the papers' own sentences. Only where `jobs` is handed in at `startAssistant`, which only Civicsmith's own tests do. `JOBS_OFFERED` stays empty; every run of a team goes as before. No AI was asked.

## Rulings
1. **`slice/run-states` has the types of how a run stands, without an alias in `slice/assistant`.** The papers kept one for `slice/case-signing`; that package has a `StoppedBy` of its own and never took this one. *Tradeoff:* a package of types alone.
2. **An answer with `searched` is the papers' own sentences.** `resultWithout` asks of each only whether it still stands where it was quoted, and `searched` becomes `{ withheld: true }`, which counts as left out. *Tradeoff:* a member who lost one paper reads that something was left out, and no count.
3. **`notRead` has more than the paper drew:** `isCut`, `unsearched`, `withoutText` (`null` where nobody can tell), `isBeside`, and `isAllSearchable`, which is false wherever the tally wasn't told, isn't whole, or something changed meanwhile. None may be left out when the lines are written.
4. **`near` (three nearest sentences under "none") isn't built:** the trial needs none.
5. **Each look is known again by its op and what it asks, not by step and number.** So a search cut short goes on under another step too; what was asked after a paper that went is asked anew. *Tradeoff:* looks that are asked anew after a loss count again to the bound; a second loss on a large record may meet it, and the answer then says what wasn't read.
6. **The papers' words stand in the words `exchange` as well as in `used`.** They go whole at the first loss, at an expunging and at the end. *Tradeoff:* up to some 64,000 characters twice while the run goes.
7. **A sentence that the check would hold back is shown with the next one of its page; if that fails too, alone.** One that doesn't stand in what the run read is left out, and then `answers`, `notAnswered` and `counted` say nothing.
8. **"This is a row of a table" is said where the page's text has a tab, a bar or three spaces between two pieces.** A row laid out otherwise has no note.
9. **The reply to a message of another release isn't read** against today's message: it is asked anew. *Tradeoff:* one paid asking more, after a release alone.
10. **What the run keeps as its instructions is the exchange's own version,** and nothing before its AI was told anything.
11. **With no word in any paper nobody is asked:** the run finishes with no sentence and `answers: null`.
12. **Where a bound is met while searching,** the message goes out with what there is, and the run ends as `bound` once the exchange has ended. If not one look was borne, it ends at once.
13. **`browse` is given by `app/plane` to no part;** `driverLooks` alone lets the program use it, `search` and `read_text`, only in such a run and at the step `compose`.

## Not built
- The four gaps that come after the trial (item 1412): requests that aren't questions; follow-ups (they go the old way); the line on another amount; papers' own days (`day` is `null`).
- The second look by other words (commit 4), the lines under the answer (commit 5), and `near`.

## For Arch: how the trial's sender puts a question
As far as the code stands:
1. `startAssistant({ ..., jobs: ["answer_from_record"] })`, with `tools` from `toolsGiven` of `app/plane` and the ops of `slice/find` and `intake/text` at the door.
2. As the member: `quoteRun({ over, asked: { is: "ask", words: question, before: [] }, bounds: null, remakes: null, agreed: [] })`, then `startRun` with the same and its `shown`; it answers `run`. `over` is a project, or the record.
3. `fleet/agent`'s worker does the rest by `assistantDesk`. Without the worker: `desk.next(held, null)` gives the order, `told` and `asked` being the whole message and `answer` `null`; `leave` and `told` stand around the provider's call; the reply's whole text goes back by `desk.next(held, { step, answer: text, cut })`, until `{ halt: true }`.
4. `runProgress({ run })`, as the member, has the answer: `result.sentences`, each with its document and address in `rests`, and `result.searched`. `test/workers/exchange.cases.ts` does all of this with replies by hand, but reads the words instead of `runProgress`.
If only the message is wanted, without accounts: `searchedFor` and `answerFromRecord`, as `src/exchange.ts` puts them together (`ROOM`, `papersOf`).

## For the folds
- **New entry: `slice/run-states`.** Text: "`slice/run-states`: how a run of the assistant stands. The conditions it was formed under, its step, what it waits for, how it ended and what an account was refused for, as types alone. `slice/assistant` moves a run and answers them; whoever shows a run takes them from here." Without the entry `canon package-keys --check` can't pass for the package. Owes: none.
- **`b7szx9`, "Answering a question from the record":** "(Not built yet.)" becomes "(Built for Civicsmith's own tests; no team is offered it.)". Not done of it: the second look and the lines under the answer. Owes: `slice/assistant`, the second look; `edge/words` and `ui/ai`, the lines.
- **`ej0xnp`, `ehs7m7`, `hjk254`, `trqgam`, `3axwg0`, `kpwtmx`:** no change of text. Owes: none.
- **`weerrh`:** a run asked as a job has bounds of its own (`EXCHANGE_BOUNDS`). Owes: none.

## Old cases changed
- slice/assistant states.cases.ts, asking.cases.ts, contract-types.ts; ui/ai declined.test.ts: a field more, or the types' new home. Nothing they assert changed.
- edge/words read.ts, unmet-types.ts: the new package is told as `slice/assistant`; `AnswerSearched` is listed until its words come.

## Notices met
None closed. `ng5jvdxw7` (what is kept of an exchange): nothing is kept of it once the run's words go.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5enP5jFdVedtms9pbW8
