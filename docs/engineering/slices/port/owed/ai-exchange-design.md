# The exchange module: a first design, to be vetted with Bob

31 December 2026, by Arch #35. **A draft; nothing in it is decided or built, and no AI was asked for it.** It follows Bob's aims ([1307](../../../../harvest/rulings/1307.md), [1310](../../../../harvest/rulings/1310.md)) and the ideas in [`ai-exchange.md`](ai-exchange.md). Where it says "today", that was read in the code.

## 1. In short

One module takes a piece of writing or judging work, asks an AI for it, and goes back and forth until every value is as good as that AI can make it. Then it hands over the best version of each value, and says what it left out.

- **Civicsmith does what code can do,** so the AI is asked for judgment and wording alone.
- **Each value is read, checked and scored by itself.** Only what failed goes back, with the reason and the source.
- **A second try is never the same question again.** Each step of the ladder asks in another, easier way.
- **It is one module,** used by the Assistant, by our tests and by a team's own tester.

It covers the steps in which an AI writes or judges (`compose` and `mend` today). Looking through the record with tools stays as it is: of Luna's 239 faults only four came from reading too little. Pictures of pages use the same module later, with two readers (§9).

## 2. What goes to the AI

**Sources go in numbered sentences.** `S2.3` is the third sentence of source 2. The AI points at numbers and copies nothing. The program sets the quote's words, its page and its document.

- *Why:* 33 of the 82 faults that code could notice were in copying: 14 quotes not word for word, 15 under the wrong page, 4 cut short. They can't happen any more.
- *Tradeoff:* a quote is always a whole sentence. The check asks for that in most cases already, since a part of a sentence can turn its sense.

**Every item gets an answer of its own.** Where the work goes through a list (which passages bear on a claim, what changed between two editions), the form has one line for each item, "neither" among the choices. Leaving something out then shows as an empty line, and isn't taken for "nothing found".

**No sums, days or ids.** The program supplies them, or a tool of ours does.

**The provider's own strict form is used where it has one.** Otherwise the form is described in words, as today.

## 3. The round

| Step | Who | What |
|---|---|---|
| 1. Ask | AI | The whole work, or one part of it at a time where the dialect says so |
| 2. Read | code | Takes any reply whose meaning is plain (§4) |
| 3. Check | code | Each value, by today's checks and a few new ones |
| 4. Look | AI | Of each sentence that passed: do these sources say this? (§5) |
| 5. Score and choose | code | The best version of each value so far (§6) |
| 6. Send back | AI | What still fails, one step further up the ladder (§7) |
| 7. Close | code | The chosen values are put together and checked once more as a whole |

Steps 2 to 6 go round until nothing fails, or the ladder is used up. What passed is locked, and isn't asked again.

## 4. Reading a reply

| The reply | What code does |
|---|---|
| A fence or a sentence round the JSON | Takes the JSON (today, too) |
| A field that the form doesn't name | Drops it. Today the whole answer is refused |
| An empty field left out | Reads it as empty. Today the whole answer is refused |
| One thing where a list was asked for; "Yes" for `true`; another spelling of a choice | Reads it as what it plainly is |
| An unknown source number, or a choice that isn't offered | Doesn't guess: that value goes back |
| Two readings are possible | Doesn't guess: that value goes back, with both |
| A figure, day or name that isn't in the source | Never mended by code: it goes back |

Each such repair is counted by its kind. The tests then show how much of it each model needs, and that no repair changed a meaning.

## 5. The second look

The check by code can't see that a sentence claims more than its source. That is where 34 of Luna's 48 misleading answers outside of pages lie.

The looker gets one sentence and the sources it names, and nothing else: not the question, and not who wrote it. It answers with one choice: **says it**, **says less**, **says something else** or **doesn't speak of it**; and, but for the first, the words of the sentence that go too far. All sentences are looked at side by side.

- **Who looks:** an AI of another maker where the team has one whose privacy checks allow that material; else the same AI, asked this narrow question. `claude-haiku-5-5` failed 29 of the 75 questions in which such a look would be needed, so how much another maker's cheap model adds has to be measured.
- **A doubt decides nothing by itself.** The sentence goes back to its writer, with the doubt.
- *Tradeoff:* it is wrong at times. Then a true sentence is sent back, and may come back worse. The score (§6) limits that, and the tests count it.

## 6. The score

**Each value has a state, not a number.** The higher state wins, and at a tie the earlier version stays:

| State | |
|---|---|
| 3 | Passed the checks by code, and the look found nothing |
| 2 | Passed the checks by code; doubted |
| 1 | Failed a check by code |
| none | No check can judge it: the first version stays |

- *Why no points:* points could let three small merits outweigh one false figure.
- **Values that hold only together are chosen together:** a sentence with its sources, or an amount with its day and payee. Taking the sentence of one version with the source of another is allowed; it then counts as a new version, and is checked.
- **Leaving out is no way to win.** An item that a former version had, and a later one lacks, counts as missing.
- **A value in state 1 is never shown.**
- **In the tests** the right answer is known. So we see how often the state picked the better version, and mend the checks where it didn't.

## 7. The ladder

In the past runs an answer that came back wrong in form was asked for once more, in the same words. Of the six that stayed wrong at Luna, three were the same to the letter. So each step asks in another way:

1. **The reason and the source.** "Your sentence says that the council approved the report. S2.3 says that it approved the agreement. Write the sentence again, or answer 'leave out'."
2. **A narrower question.** A choice in place of writing: "Which of these sentences speaks of when the report was completed: S1.2, S2.3, S4.1, none?"
3. **A stronger model,** for that value alone, where the team has one and allows it.
4. **Left out,** and the member is told what was left out and why.

"Leave out" may be answered at every step, so that an AI isn't pushed to invent something that passes. Each message stands by itself, with only the sentences it needs. That keeps it short, and works in the same way with a provider's program, which takes a single prompt.

## 8. An example

*The matter and the replies are made up, after a fault that Luna really made. It shows how the module works, and doesn't show that Luna would mend it.*

**The work:** which sources bear on the claim "The report was completed by 1 March 2041"?

> S1.2 The final report was delivered to the clerk on 26 February 2041.
> S2.3 On 2 January 2041 the council approved the agreement for the report.
> S3.1 As of 15 March 2041 two chapters of the report were still being written.

**First reply:** `{"S1":{"bears":"for","at":"S1.2"},"S2":{"bears":"against","at":"S2.3"},"S3":{"bears":"Against","at":["S3.1"]},"note":"done"}`

| | What happens | State |
|---|---|---|
| Read | `note` is dropped, "Against" and the list are read as meant. No call | |
| S1 for | The look: "says it" | 3, locked |
| S3 against | The look: "says it" | 3, locked |
| S2 against | Passes every check by code. The look: "doesn't speak of it" | 2 |

**Sent back, S2 alone:** "You wrote that S2.3 speaks against 'The report was completed by 1 March 2041'. S2.3 reads: 'On 2 January 2041 the council approved the agreement for the report.' A second reading found that it doesn't speak of when the report was completed. Answer again for S2: for, against or neither."

**Second reply:** `{"S2":{"bears":"neither"}}`. The look finds nothing, so it is in state 3 and is chosen. The member sees one source for the claim and one against it. Had S2 come back as "against" again, step 2 of the ladder would have followed.

Today, "against" for S2 would have reached the member: no check by code sees it. And `note` alone would have cost the whole answer.

## 9. What differs from model to model

A **dialect** is data, and one belongs to an exact version of a model: added words on how to answer, settings, how sources and examples are laid out, how many items are asked for at once, whether the provider's strict form is used, and at which step the ladder begins. It never changes an approved rule, a check, or what counts as passed. Every model starts with none, and gets one only where tests show a gain on questions that it wasn't tuned on.

**Pictures of pages** need another way: two AIs read the same page, code compares line by line, and only the lines that differ are asked again or marked for the member. Same module, another kind of work; designed after this.

## 10. What is recorded

- **In a test:** every message whole; each value's versions, states and reasons; which repair, look or step of the ladder changed it; tokens and time of each call; and, beside it, the right answer.
- **In a member's run:** the counts, codes, tokens and times alone, and no words, as now.

From one test run we can then reckon what it would have given with no second look, one round fewer, or a tighter limit. Where a change alters what is asked next, that has to be run.

## 11. Where it stands in the program

- **A new pure package,** say `found/ai-exchange`: it takes the state and what came back, and says what to ask next, or that it is done. It calls nobody and stores nothing, so the Assistant, the tests and a team's tester can each drive it. Its state can be put away and taken up again, as a run needs.
- **Each kind of work hands it** its form, its checks and its words.
- **The provider's side stays:** `fleet/agent`'s adapters, leave for each call, the choice of account.
- **The hard part:** the checks stand in `slice/answer-check`, a layer that a team's tester may not reach. Its pure core (quotes, figures, names, verdicts) would have to move down beside the new package.
- `found/ai-gate` keeps the invented matters and the marks, and gives up its own reply forms and its own way of asking.

## 12. What isn't known

1. Whether Luna puts a value right when it is told exactly what is wrong. No run has tried it. **The whole design hangs on this.**
2. How often the second look doubts a true sentence.
3. Whether numbered sentences make Luna better at picking sources, or only spare it the copying.
4. How much a dialect adds once all this is there.

If the answer to 1 is no, then §2, §4 and the look are still worth having: they need no mending by the AI, and a doubted sentence is left out instead of put right. More would then be missing from answers, and less would be wrong.

## 13. For Bob

- **A sentence that is still doubted when the ladder is used up:** leave it out and say so, or show it with its doubt? *Recommended: leave it out.* A member then has nothing to judge. *Tradeoff:* now and then a true sentence is lost, which the tests will count.
- **New words that an AI is told** (the look's question, "leave out") are approved by him before any AI is told them, as the 24 rules were (`mhtmea`). The drafts come with the plan for the first runs.
- **No AI is asked** before he allows those runs, with their cost before him (items [1135](../../../../harvest/rulings/1135.md), [1303](../../../../harvest/rulings/1303.md)).
