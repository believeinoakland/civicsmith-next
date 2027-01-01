# Changing what was decided for you: a design on paper

1 January 2027, for Arch #40, by item [1375](../../../../harvest/rulings/1375.md). **A proposal: nothing is built, no AI was asked.** An asterisk marks an inference. Everything in the drawings is invented. Before it: [the steps](ai-exchange-design.md) (§30), [answering](ai-answering.md).

**In short.** Under each result stands "What this goes by": up to five lines in everyday words, each with "Change". One press shows the other picks, each with what would come out; one pick changes it. The program does nearly all of it at once and for nothing. Nobody is asked why.

## 1. What was decided, and how it is changed

Each line says "Picked by AI", "Counted by Civicsmith" or "Picked by you" (`0xnnfv`).

| Job | The line, as a member reads it | The picks | Needs an AI? |
|---|---|---|---|
| **Table** | "Goes by: **Day paid**" | the other dates in the table | no |
| | "Counted as schools: **14 of 96 names**" | a list to tick; each tick counts at once | no |
| | "Rows kept: **2051 only**" | another year; all rows; see what was left out | no |
| | "Put together by: **who was paid**" | the other headings that have repeats; not at all | no |
| | "Shows: **the 5 largest**, largest first" | 10, all; smallest first | no |
| **Two editions** | "This sentence took the place of **that one**" | the three nearest by words; "none, it's new" | only for a new line on what it means |
| | "Says something else" | "Says the same" | no |
| **Answer** | "Uses these **3 sentences**" | leave one out; add one from a page | no |
| | "Amount meant: **$412,300**" | the other one found with that number | no |
| | "Days counted from **30 June**" | the other days in the sentences shown | no |
| | "Looked in **24 pages**" | "Look in the other 31 too" | **yes** |
| **Evidence** | "This paper: **for**" | against; both; neither | no |
| | "Because of **these 2 sentences**" | leave one out; add one | no; the label follows* |
| | "“Late” taken to mean **after the due day**" | the other meaning | no, if the paper's first label was kept* |
| **Rule beside the record** | "Counted from **the day it came in**" | the other days; business days | no |
| | "This exception **fits here**" | "It doesn't fit" | **yes**, for that point |
| | "**Differs**" | agrees; the record doesn't tell | no |
| **Another account** | "This could also explain it" | "No, leave it out" | no |
| | "The claim rests on **these papers**" | add one or take one away | **yes** |

- **Order of the lines:** first those where another pick gives another result, which the program finds out by trying them. At most five stand in sight; the rest under "More you can change".
- **A rule's "agrees" or "differs"** compares and concludes nothing (`b7szx9`). Once a day or exception is changed, the old label comes off until the member picks one or asks the AI, since code can't prove which holds. Whether a rule was *broken* isn't changed here: a member agrees to that or turns it down (`eg4sh8`).
- **What no pick covers** is a new question.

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

**A table, before, then after one press on "Change" and one pick**

```text
Which schools were paid the most in 2051?
 1  North Hill School     $84,200        What this goes by
 2  Bay Street School     $71,500        Day paid             Picked by AI  [Change]
 3  Lowell School         $66,900        14 names as schools  Picked by AI  [Change]
 4  ...                                  2051 only            Picked by AI  [Change]
                                         The 5 largest        Picked by AI  [Change]
[Keep this]                              [More you can change]

   Change: which day should it go by?
   ( ) Day paid      such as 5 March 2051.    First: North Hill School, $84,200
   (•) Day billed    such as 9 January 2051.  First: Bay Street School, $79,300
```
```text
 1  Bay Street School     $79,300        Day billed           Picked by you  [Change]
      was 2nd, $71,500                     [Put it back]
 2  Lowell School         $66,900        14 names as schools  Picked by AI   [Change]
      was 3rd                            ...
 3  North Hill School     $61,000
      was 1st, $84,200                   [See how it was]
```

**An answer from the record, before and after**

```text
How much was the bridge painting agreement with Marrow & Finch?
"The Board voted on 14 March 2051 to approve the bridge painting agreement,
 number C-7731, with Marrow & Finch, for $412,300."   Minutes, page 3   [Leave out]

What this goes by
  Amount meant: $412,300                  Picked by AI  [Change]
     Also found with C-7731: $421,300, letter of 2 March 2051
  Looked in 24 pages; 31 more have some of these words  [Look there too]
```
```text
"Our price for C-7731 is $421,300."   Letter of 2 March 2051, page 1   [Leave out]
  Amount meant: $421,300                  Picked by you  [Change]  [Put it back]
     Also found with C-7731: $412,300, minutes of 14 March 2051
```

Somebody who doesn't know the program reads these before they are built (§30).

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
| 3 | The block "What this goes by", once for all jobs, and its words | `ui/shell`, `edge/words` | 200 to 300 |
| 4 | On the table's screen, above today's "take up with your changes" | `ui/subjects` (`calculation-proposed.ts`) | 100 to 200 |
| 5 | Editions, then answers (1377), on the panel, with the picks on the device | `found/ai-jobs`, `ui/ai` | 300 to 450 |
| 6 | Carrying a day to the next question | `slice/assistant`, `ui/ai` | 100 to 150 |
| 7 | "In place of", and telling those who rely on it | `substrate/analysis`, `slice/reevaluation` | 200 to 300 |
| Later | Evidence, rules, another account, with those jobs (they wait, item [1369](../../../../harvest/rulings/1369.md)) | `found/ai-jobs`, `ui/ai` | 300 to 450 |

Piece 1 calls no AI and stores nothing. It carries out item [1370](../../../../harvest/rulings/1370.md) (2), decided anyway, and needs the table job's new form with conditions. Members see nothing before piece 4, nor before a job is offered (`3axwg0`).

**Not needed:** a new store, a new kind of proposal, a settings page, a form for reporting mistakes.

## 8. Weakest points

1. **A slip that nobody notices stays.** "Picked by AI" under everything soon goes unread. Putting first what would change the result is untried.
2. **Picking until the figure pleases.** Showing what each pick gives makes that easy. Beside a kept result stands what was picked and by whom, but not what was tried.
3. **A recipe can't yet hold "the last row"** (`first_or_last` in `DoneApart`), so that result can be changed but not kept as a calculation.
4. **A label that follows from fewer sentences** may be wrong for the whole paper; and 96 names to tick are work, not one pick.
5. **A carried day can be wrong for the new question,** and the line that tells of it overlooked.

**Turned down:** asking before the result (needless for 55 of 354 right answers, item 1370); a box to tell the AI what to fix (costs each time, and can spoil what was right); asking the strong model after each change; changing teammates' results along with one's own.
