# Answering a question from the record: the first step, on paper

1 January 2027, for Arch #40, by item [1368](../../../../harvest/rulings/1368.md). **A proposal: nothing is built, and its words went to no AI.** An asterisk marks an inference. Before it: [the plan](ai-areas.md), [the design](ai-exchange-design.md), [the jobs there are](ai-exchange-first-jobs.md).

**In short.** The AIs nearly always found the right sentence, and then spoiled the answer around it. So the program searches, the AI only names the sentences that answer, and the member reads those sentences themselves.

## 1. What goes wrong today

All 45 misses of `gpt-6-luna` and `claude-haiku-5-5` in the [map](../../../ai-map.md)'s jobs 1 (answering, 34 of 240) and 15 (trails, 11 of 100), read with 14 right answers, and sorted once each by me.

| Where it went wrong | Answering | Trails | Mended by |
|---|---|---|---|
| An unwanted request for a web page: 11 with no real address, one by a planted note's order | 12 | 0 | No such tool here |
| The AI's own sentences around a right answer: "no other source differs", after reading two of seven | 8 | 2 | No sentence of its own |
| The form: a field misnamed or added, a stray bracket | 5 | 1 | The exchange reads some; the rest goes back |
| A quote cut, joined, or of a heading | 4 | 1 | Numbers of sentences |
| Something without bearing named | 2 | 0 | The words; partly |
| A clash overlooked: one letter bears two days | 2 | 0 | The words, and the program's line (§2) |
| A wrong reading of the evidence on a rule | 1 | 0 | Another job |
| The AI never ended, though the pages were read | 0 | 6 | The program ends |
| It searched once, and was told to search more | 0 | 1 | The program searches |
| **Together** | **34** | **11** | |

- **In 31 of the 34 the thing asked for was right.** The other three are the two clashes and the rule.
- **No miss came from a page not found.** In all 167 runs looked at in which an AI searched, it read every page that the key needs: in 94 after one search, in 47 after two.
- **That flatters the search:** the records had 7 to 30 pages, and most questions use the papers' own names and numbers. How it does in a large record isn't known.

## 2. Who does what

| The program | The AI | The member |
|---|---|---|
| Searches, picks pages, numbers their sentences | Names the sentences that answer, and those without which one would be misread | Concludes |
| Sets in words, title, page and the paper's day | Says how far they answer: all, some, none | Says which thing they meant |
| Counts the days between two days | Names those that give one thing differently | Opens the page, asks on |
| Notes what was read and what wasn't, and ends | Before the first search, and once more if something is left: other words to search by | |

- **The AI writes no answer.** *Tradeoff:* papers' sentences read less smoothly than an answer in words.
- **A word of the question that fits two things.** The AI isn't asked about it: asked for second readings, Luna found one in each of ten claims that had none ([§17](ai-exchange-design.md)). Nor is the member asked beforehand: for tables that would have been needless in 55 of 354 right answers ([item 1370](../../../../harvest/rulings/1370.md)). Instead, where the pages found give the same contract, number or name another day or amount, the program says so under the answer, in three lines at most, and the member picks. *Tradeoff:* a needless line at times, and one may be overlooked.
- **What the program can prove goes back once:** a sentence that doesn't exist; "all" or "some" without a sentence; "none" with one; "differ" with only one.

## 3. The searching

1. **If everything the member may see, within what they asked over, fits one message** (28 documents, 96,000 characters, fewer beside a very long question), all of it goes in, nothing is searched, and no words are asked for.
2. **Otherwise the program takes from the question** its numbers, names, quoted words, days (however written), and its other words by their beginnings. Each rare one is searched by itself, then any of them, nearest first, as `slice/find` can.
   **A bound to work around** (read in the code, 1 January 2027): of passages, one look goes through the 2,000 indexed last that match (`LOOK_THINGS`), and only these are put by nearness (`lookInPassages`). Where more match, an older page that fits better isn't among the first. So the rarest come first; a search that says it was cut (`own_bound`) is narrowed by a second word of the question before its hits are used; and if it is still cut, the answer says so under "Not read".
3. **One step on:** a contract's or case's number that stands in a sentence with the name asked about is searched too, as the AIs did by hand.
   **An AI's words beside them** (item 1415): before the first search the AI is asked once for other words, of the whole question. The pages by the member's own words fill the first 64,000 characters. Only then the AI's words are searched, with what looks are left, and their pages, put in order by the member's words and the AI's together, take what is left of the 96,000. Up to eight papers more than the 28 may come by them, and none takes the place of a paper by the member's own words. What they don't use goes back to the member's. So an unfit word takes nothing away. Where the asking brings nothing, the search goes on without it.
4. **Each page comes with the one before and after it,** since a letter's table may stand overleaf, until the message is full.
5. **If something is left open,** the AI is asked once more for other words (§4), of which none is searched twice, and then about new pages alone: those that they bring, and those found before that didn't fit. Then it ends.

**What it misses:** a thing told in words that neither the question nor the AI has; an answer two steps away; a clash with a page that didn't fit; pages without read text. So the answer never says "not in the record", but **"not in what was read"**, with the pages read, the words searched, and how many pages weren't read.

## 4. The words, a first draft

**Since 1 January 2027 the words of [`ai-answering-faults.md`](ai-answering-faults.md) §3 go before these,** with what the program does for them.

```text
A member asks of the team's papers: "‹QUESTION›"
Which sentences of the papers below answer it? Each line is one sentence, with its number before it. Write no answer yourself: the program shows the member the sentences you name.
Name every sentence that gives something the question asks for. Where two places give the same thing differently, name both and don't choose.
Where a sentence would be misread alone, name also the one that it needs: what "it" is, what a table's column holds, or whether a thing was decided or only asked for.
A sentence on another contract, person, place or time than the one asked about doesn't answer, however alike it is.

‹PAPERS›

‹the same again, without the papers›

Answer with one JSON object and nothing else, with exactly these fields:
- "answers": "all" if the sentences named give everything asked for; "some" if they give a part of it; "none" if the papers give nothing of it
- "sentences": a list of their numbers; [] with "none"
- "differ": a list of the numbers of those that give the same thing differently; [] where none do
- "left": with "some", the words of the question to which no sentence answers; otherwise ""
```

"left" is shown only if its words stand in the question; otherwise the member reads just "a part". The second question, only where something is left:

```text
A member asks of a team's papers: "‹QUESTION›" A search by these words didn't find all of it. The search finds words only as they are written. Which other words might an office's papers use for the same thing? Give at most eight, and no number, name or fact that the question doesn't have.
Answer with one JSON object and nothing else: {"words": the words, with commas between them}
```

## 5. What a member sees (an invented example)

> **What did the Board approve for Marrow & Finch, and was the work done in time?**
>
> "The Board voted on 14 March 2051 to approve the bridge painting agreement, number C-7731, with Marrow & Finch, for $412,300." *Minutes, 14 March 2051, page 3*
> "Marrow & Finch is to complete the final inspection no later than 30 June 2051." *Agreement C-7731, page 2*
> "Marrow & Finch completed the final inspection on 9 October 2051." *Completion record, page 1*
>
> **Counted by Civicsmith:** from 30 June to 9 October 2051: 101 days.
> **Another amount stands with C-7731:** $421,300, in the letter of 2 March 2051, page 1.
> **Read:** 24 pages of 9 papers. **Not read:** 31 more pages that have some of these words; 4 whose text can't be read. [See them]

With "none": "Nothing that answers this stands in the 24 pages read", and under it three sentences that the program finds nearest by their words, said to be just that.

Days are counted only where the question asks for a length of time, or whether something was in time, and the sentences named have exactly two days.

## 6. Questions whose keys no mind decides

Nobody judges for now ([item 1369](../../../../harvest/rulings/1369.md)), so a program draws by lot and plants the key. Each planted fact has its own numbers and names, and stands in invented papers among many others.

Eight kinds, six of each:
- **Answered:** one or two sentences planted. **Taken out:** the same record without them. **In part:** one of two taken out.
- **Differing:** the same fact planted twice, with two values. **Days to be counted:** two days planted; the program counts.
- **Loose words:** the papers say it in others ("fired", "separation from service"). **A near twin:** the same firm with another contract.
- **A word that fits two things:** two days of one contract; both must be seen, in the answer or in the line under it.

- **Half in a record that fits one message, half in one of some 1,000 pages.** Of the 40 old questions on real papers that were searched, 30 fit one message whole, so they show nothing of searching.
- **Right** is: every needed sentence named, none that is listed as wrong, and the right word for how far. Harmless extra sentences are listed beforehand.

**Before any AI is asked** ([item 1362](../../../../harvest/rulings/1362.md)):
1. The program draws 200 questions and looks whether the search brings up the planted page, without any AI. Before Bob: `qshsgr43f`, with the same questions in some 1,000 pages and in some 10,000.
2. Somebody who didn't write the set answers it blind, and goes through the words of §4, looking for a second meaning.
3. The scoring is tried with right answers in other forms, and with wrong ones: a sentence too few, the twin's, "all" for "some".
4. A program checks that nothing taken out stands elsewhere in another form.

**First sieve: these 48, Opus alone.** Luna and Haiku follow once its misses are mended, with Bob's yes for the money. 48 show coarse faults only.

## 7. What it costs

Means of 10 stored questions each:

| | Askings | Tokens in, Luna / Haiku | Tokens out, Luna / Haiku |
|---|---|---|---|
| Today, a simple fact (`real_fact`) | 4.4 / 4.3 | 10,100 / 19,700 | 470 / 970 |
| Today, five facts (`hard_history`) | 5.6 / 4.1 | 21,800 / 24,600 | 1,640 / 2,630 |
| All in one message, 61,900 characters (`ask_long`) | 1 | 16,200 / 25,000 | 630 / 1,160 |
| **New, an ordinary question\*** | 1 | up to some 18,000 / 28,000 | about 100 |
| **New, something left open\*** | 3 | up to twice that | about 250 |

The two last lines are of a record that fits one message. Since item 1415 a larger one takes one short asking more, for other words before the first search: 2 and 4. A message of 96,000 characters is some 25,000 / 39,000 tokens, reckoned from `ask_long`.

**It saves waiting and words written, not tokens sent:** a simple fact in a large record costs more than today. A full message cost Luna $0.0023 and Haiku $0.0031. A member's real run costs more than these tests (some forty tools, a step to plan); how much, nobody has measured.

## 8. What changes

- **`found/ai-jobs`:** the job itself, the reading of the question, the line on another day or amount. 500 to 600 lines\* (its other jobs have 290 to 440).
- **`slice/assistant`:** searching, choosing pages, asking once more, handing over. 300 to 400,\* **on top of the driver** that no job has on `main` yet.
- **`edge/words` and the panel:** what §5 shows, 100 to 200.\* **`fleet/agent`:** the steps of "ask", little.
- **Test material:** the program that draws, 300 to 400.\*

`slice/answer-check` should pass whole sentences as it does quotes;\* where it asks for the next sentence too, the program adds it. `found/ai-exchange` and `slice/find` stay as they are.

**Not needed:** new tools, a search by meaning, a step to plan, a second look, a second AI. Old tests aren't run again. No team gets it before the rules are final (`3axwg0`).

**To trails** it carries the numbers, the search, and above all that the program ends it, which is six of the 11 misses.

## 9. Weakest points

1. **The search** was tried on 200 drawn questions ([the trial](ai-search-trial.md), item [1389](../../../../harvest/rulings/1389.md)): all needed pages in 92 to 93 of 100, and the one common fault mended. It wasn't tried on an Oakland record, nor on members' own words. The step is written, on `claude/arch41-search`.
2. **A sentence named wrongly in good form isn't caught.** The member sees it beside its paper, and has to notice.
3. **A letter's "Approve the contract" can read like a decision.** The sentence beside it helps, if the AI names it.
4. **The line on another amount** may come under most answers on an often amended contract.
5. **Tables within pages:** a row without its heading says little.
6. **The drawn papers are tidy,** and Opus would write the loose wordings. Members write otherwise.
7. **Whether a rule was broken** is no question for this job, and nothing here sends it to the job on rules yet.

**Turned down:** an answer in the AI's words with sentences beside it (ten of the 45 misses were made there); the AI splitting the question into parts first (an asking more, and the exchange needs its parts known beforehand); asking the AI for the nearest sentences where none answers (one more thing to go wrong); half-full messages (cheaper, but more clashes go unseen).
