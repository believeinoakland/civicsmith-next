# Changing what was decided for you: a design on paper

1 January 2027, for Arch #40, by item [1375](../../../../harvest/rulings/1375.md). **A proposal: nothing is built, no AI was asked.** An asterisk marks an inference. Everything in the drawings is invented. Before it: [the steps](ai-exchange-design.md) (§30), [answering](ai-answering.md).

**In short.** A member who sees something wrong presses that very thing, and a small menu opens there with what can be done. Nothing of it is in view before (item [1380](../../../../harvest/rulings/1380.md), Bob's). One pick, and the program works the result out anew, nearly always at once and for nothing. Nobody is asked why.

## 1. What was decided, and how it is changed

The menu says at its head who picked it: "Picked by AI", "Counted by Civicsmith" or "Picked by you" (`0xnnfv`).

| Job | What is pressed | What the menu offers there | Needs an AI? |
|---|---|---|---|
| **Table** | the heading or a cell of the date it went by | "Go by another date": each with an example and what would come first | no |
| | a name counted as a school | "Not a school" | no |
| | "14 schools" in the sentence above | the names, kept and left, to tick | no |
| | a row | "Leave this row out"; "See it in the paper" | no |
| | "2051" in the sentence above | another year; all years | no |
| | "the 5 largest" | 10; all; smallest first | no |
| **Two editions** | a pair of sentences | "These don't belong together": the three nearest by words, or "it's new" | only for a new line on what it means |
| | the line on what is different | "It says the same" | no |
| **Answer** | a sentence | "Leave it out"; "See it in the paper" | no |
| | an amount or a day in it | "I meant another": those found with the same number or name | no |
| | a sentence of an opened page | "Add it to the answer" | no |
| | "24 pages read" | the pages not read, and "Look there too" | **yes** |
| **Evidence** | a paper's label | for; against; both; neither | no |
| | a sentence | "Leave it out"; "Add it", on an opened page | no; the label follows* |
| | the word of the claim that can mean two things | the other meaning | no, if the paper's first label was kept* |
| **Rule beside the record** | the count of days | the other days; business days | no |
| | an exception | "It doesn't fit here", or "It fits" | **yes**, for that point |
| | "differs" | agrees; the record doesn't tell | no |
| **Another account** | the account | "Leave it out" | no |
| | a paper that the claim rests on | "Take it away"; "Add a paper" | **yes** |

- **The same by a press, a right click, a long touch or the keyboard.** Under the pointer, or when reached by the keyboard, the thing is lightly underlined, and no more. A screen reader says "can be changed".
- **A result shows what it rests on,** so that there is something to press: the cells of the date that it went by stand in the list, and one sentence above says what was worked out ("The 5 schools paid the most in 2051, by day paid").
- **A quiet mark only where the program has a sign of doubt,** at that one spot, such as the heading "Day paid" where another date gives another result (items [1370](../../../../harvest/rulings/1370.md), [1378](../../../../harvest/rulings/1378.md)).
- **What was left out** has no spot of its own. It is reached by the number of what was counted.
- **At most five things in a menu,** the ones for this spot alone. What no menu covers is a new question.
- **A rule's "agrees" or "differs"** compares and concludes nothing (`b7szx9`). Once a day or exception is changed, the old label comes off until the member picks one or asks the AI, since code can't prove which holds. Whether a rule was *broken* isn't changed here: a member agrees to that or turns it down (`eg4sh8`).

## 2. What happens after a pick

1. **At once, by the program:** it works the result out anew, marks what is different, and shows "Put it back". Nothing is written to the record yet (`trialEvaluation` of `substrate/analysis` works so; `93c765`).
2. **An AI only after a second press.** The member reads first: "This needs the AI. It reads 31 more pages and costs about ‹cost›, paid from ‹account›. [Ask it] [Leave it]". The estimate is `quoteRun`'s (`qg3bg3`). Only the part that changed is asked, of the cheap model. A change is no sign of a fault, so it never calls in the stronger one.
3. **The member's pick wins.** If an AI answers again, the program sets the member's picks back in its answer. Where that no longer works, it says so.
4. **No reason is asked** for changing. Keeping a table's result as a calculation asks for one, as it does today.

`r2pxqg` ("nothing recomputes by itself") stands: it is about kept calculations whose papers change. Here a member asks.

## 3. How far a pick carries

| To | Does it carry? | Settled by |
|---|---|---|
| The same result, opened again | yes | 1375 (4) |
| This member's next question on the same table | **only to stop the same slip:** they turned "Day paid" into "Day billed", and the AI picks "Day paid" again. Then "Day billed" is used, and the line says "As you picked last time. Change". If the question names "Day paid", that holds | 1375 (4), narrowed here |
| The project and the team | nothing by itself. Once it is *kept*, those who may see it see it, with who made it. Saying what a heading means for all is the act that exists: the table's own kinds and roles (`declareTable`) | `3c03sk`, `vf1wqe`, `p80hn5` |
| Every other pick: rows, limit, order, who counts as a school, a paper's label | no: it belongs to one question, claim or pair of papers | session |

**Never carried:**
- **One member's reading to another,** who would take it for a fact. Two may differ, and both stand.
- **A lean.** No AI is told "this member picked *for* last time"; it would learn to agree with them.
- **Words of a limited paper,** also a name ticked in a list. A carried pick holds only which table and which heading, and is used only where the member may still see both (`gkb9v6`).

**No AI is trained by it:** Civicsmith trains none, and a change without an AI sends nothing out. Only a second asking on a free plan, which a team accepted after a warning, may be trained on by its maker (`jvp2r2`).

**Where it is held.** An answer and its picks stay on the member's device with the conversation, 30 days (`7z23py`); the team's side keeps no words of it (`hrs4jx`). So a carried pick comes from that device, or from a calculation the member kept over the same table. No new store. *Tradeoff:* on another device an unkept pick is unknown.

## 4. What was there before, and who relies on it

- **Before:** "See how it was" shows the AI's version and the last one, with who picked. What was only tried leaves no trace.
- **In the record:** the proposal is held as the AI made it, and beside it what the member took up: as it was, edited, or their own (`b386fv`).
- **After keeping:** a calculation isn't rewritten. Changing a kept one makes a new one "in place of" it, and the old one stays.
- **Whoever rests something on the old one is told once:** "Kim made another that goes by Day billed: $61,000 in place of $84,200. [Look] [Keep mine]". It calls nobody wrong and moves nothing by itself; "Keep mine" is today's re-evaluation (`8a5cd8`). **New:** `slice/reevaluation` has no such cause yet, and a calculation can't say what it replaces. A change made in a hidden project is told only inside it (`yw3b6b`).
- **A published case** doesn't change (`t5sg25`). Its owner is told like the others, and may publish a new edition (`tbgyck`).

## 5. Two screens

**A table as it is seen, then with the heading "Day paid" pressed, then after the pick**

```text
The 5 schools paid the most in 2051, by day paid
 1  North Hill School     $84,200     Day paid ·
 2  Bay Street School     $71,500     5 March 2051, 9 June 2051, ...
 3  Lowell School         $66,900     ...
```
```text
 1  North Hill School     $84,200     Day paid ·
                                     +-------------------------------------------------+
                                     | Picked by AI                                     |
                                     | Go by another date:                              |
                                     |   Day billed, such as 9 January 2051             |
                                     |     First would be Bay Street School, $79,300    |
                                     +-------------------------------------------------+
```
```text
The 5 schools paid the most in 2051, by day billed                       [Put it back]
 1  Bay Street School     $79,300     Day billed
 2  Lowell School         $66,900     ...
 3  North Hill School     $61,000
```

The dot is the quiet mark: another date would change this list. Without such a sign nothing stands there.

**An answer from the record, with the amount pressed**

```text
How much was the bridge painting agreement with Marrow & Finch?
"The Board voted on 14 March 2051 to approve the bridge painting agreement,
 number C-7731, with Marrow & Finch, for $412,300."   Minutes, page 3
                                         +------------------------------------------+
                                         | I meant another amount:                  |
                                         |   $421,300, letter of 2 March 2051       |
                                         | Leave this sentence out                  |
                                         +------------------------------------------+
24 pages read
```

Somebody who doesn't know the program tries these before they are built (§30).

## 6. Counting changes

**What it would give:** which line is changed most in each job, so which of our words or guesses to mend first. **What it can't:** whether an AI was wrong, since a change of mind looks the same (1375 (3)); nor the slips that nobody notices.

- **Settled already:** how often a proposal is taken up unchanged is measured for the team, never by member (`dywcv6`). So is "was this right?" under an answer, for who cares to say (`judgeAnswer`).
- **New would be** a count by line ("day: ‹n› of ‹N›"), no words, no member. In a team of one it is still one person's, and sending it to us would be a further step.
- **It is a measurement, so Bob decides.** *Recommendation: not now.* No job is offered to any team (`JOBS_OFFERED` is empty), so there is nothing to count.

## 7. What is built where

Lines are guesses, without tests.*

| Order | Piece | Where | Lines* |
|---|---|---|---|
| **1** | **"Goes by: this day", with the other days and what each gives,** for first, last and a year's rows | `found/ai-jobs` (`carriedOut` does the sums) | 150 to 200 |
| 2 | A table's other picks | the same | 200 to 300 |
| 3 | The menu that opens at the thing pressed, once for all jobs, and its words | `ui/shell`, `edge/words` | 200 to 350 |
| 4 | On the table's screen, above today's "take up with your changes" | `ui/subjects` (`calculation-proposed.ts`) | 100 to 200 |
| 5 | Editions, then answers (1377), on the panel, with the picks on the device | `found/ai-jobs`, `ui/ai` | 300 to 450 |
| 6 | Carrying a day to the next question | `slice/assistant`, `ui/ai` | 100 to 150 |
| 7 | "In place of", and telling those who rely on it | `substrate/analysis`, `slice/reevaluation` | 200 to 300 |
| Later | Evidence, rules, another account, with those jobs (they wait, item [1369](../../../../harvest/rulings/1369.md)) | `found/ai-jobs`, `ui/ai` | 300 to 450 |

Piece 1 calls no AI and stores nothing. It carries out item [1370](../../../../harvest/rulings/1370.md) (2), decided anyway, and needs the table job's new form with conditions. Members see nothing before piece 4, nor before a job is offered (`3axwg0`).

**Not needed:** a new store, a new kind of proposal, a settings page, a form for reporting mistakes.

## 8. Weakest points

1. **A slip that nobody notices stays,** and what is out of view isn't found by everybody. The quiet mark, and the cells that a result rests on, are what there is against it.
2. **Picking until the figure pleases.** Showing what each pick gives makes that easy. Beside a kept result stands what was picked and by whom, but not what was tried.
3. **A recipe can't yet hold "the last row"** (`first_or_last` in `DoneApart`), so that result can be changed but not kept as a calculation.
4. **A label that follows from fewer sentences** may be wrong for the whole paper; and 96 names to tick are work, not one pick.
5. **A carried day can be wrong for the new question,** and the line that tells of it overlooked.

**Turned down:** a block that lists all that can be changed (item [1380](../../../../harvest/rulings/1380.md)); asking before the result (needless for 55 of 354 right answers, item 1370); a box to tell the AI what to fix (costs each time, and can spoil what was right); asking the strong model after each change; changing teammates' results along with one's own.

## 9. What making the page to try has shown

1 January 2027. A page with both examples was made for Bob to try; what he says of it goes in here before anything is built. Its maker noticed, and Arch #41 settles (technical, none of it Bob's words):

| Noticed | So |
|---|---|
| "I meant another amount" swaps the whole sentence, and the vote and its day are lost with it | The other sentence is set **beside** the first. "Leave it out" is there for who wants only one |
| "Picked by AI" doesn't fit what stood in the member's own question ("2051") | A fourth head: "From your question" |
| Another day changes which payments fall in the year, so the sums too, and not only the order | The menu says it: "The amounts change too" |
| What was left out needs a spot after all | "without 1 payment" and "1 sentence left out" stand in the sentence above, and can be pressed. Only what a member took out is told so |
| An amount stands within a sentence | The smaller thing wins; the sentence is reached by its source |

**The dot stays** (Bob, item [1381](../../../../harvest/rulings/1381.md): "Keep the dot"). It stands at the heading in the list and at the same words in the sentence above; pressing it opens the same menu, which says first why it is there ("Another date would change this list"); it goes once the member has picked.

**Open:** on a touch screen nothing hints at what can be pressed but one line at the top. **Not tried:** a real phone, a screen reader, and by keyboard more than the change of day.
