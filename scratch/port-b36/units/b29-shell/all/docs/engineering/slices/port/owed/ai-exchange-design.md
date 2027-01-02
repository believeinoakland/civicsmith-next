# The exchange module: a design, being vetted with Bob

31 December 2026, by Arch #35, second draft. **Decided by Bob are the four stages and that an answer gets codes (item [1311](../../../../harvest/rulings/1311.md)), and that the tests use this module ([1310](../../../../harvest/rulings/1310.md)). All else is a draft. A first version was built on `claude/arch35-exchange` and tried on `gpt-6-luna` on 31 December (item [1312](../../../../harvest/rulings/1312.md)): §14 has what came of it, and goes before §5 to §7 where they differ.** It follows his aims ([1307](../../../../harvest/rulings/1307.md)) and the ideas in [`ai-exchange.md`](ai-exchange.md). Where it says "today", that was read in the code.

**What goes into the product first, for Bob to read:** [`ai-exchange-first-jobs.md`](ai-exchange-first-jobs.md).

## 1. In short

One module takes a piece of writing or judging work through four stages (Bob, item 1311):

1. **The first try is made as good as it can be,** by how the record's data is put before the AI (§2).
2. **What didn't meet the grade goes back,** reworded, with what was wrong. Every answer gets its codes. It goes on until a most number of tries, or until it no longer gets enough better (§7).
3. **Another AI,** where that is justified and one is available. Its answer is coded with the others.
4. **The member,** if the requirements are still not met: the results so far, with the elements that fall short, for their answer.

**Each stage costs more than the one before it, so each is there to spare the next.** Bob, 31 December: "it's important to appreciate that we want to keep overall costs down as we try to get a correct answer quickly and only fall back to human interaction if necessary." What is measured is therefore the cost and the time of a *right* answer, over the whole exchange, and not of a call. Looks at several sentences go out in one call where that serves as well, and none is made for what code has settled.

Civicsmith does what code can do, so an AI is asked for judgment and wording alone. The module is used by the Assistant, by our tests and by a team's own tester.

It covers the steps in which an AI writes or judges (`compose` and `mend` today). Looking through the record with tools stays as it is: of Luna's 239 faults only four came from reading too little. Pictures of pages use the same module later (§9).

## 2. The first try: what goes to the AI

**A brief, made by code, in place of raw tool results.** Today the AI is given each tool's answer as it came, in the order in which it was asked. The brief sorts and labels what the record holds already:

| In the brief | From | What it spares the AI |
|---|---|---|
| **A line on each source:** what it is, whose, its date, the contract, rule or office it belongs to | capture, contracts, offices, norms | Using a paper on another firm's contract as an explanation (`investigate_no_account`, three times) |
| **Its sentences, numbered** (`S2.3`) | the text that was read | Copying: 33 of the 82 faults that code could notice were quotes not word for word, under the wrong page or cut short |
| **Tables with each cell named by its row and column,** and what kind of value a column really holds | the tables read | Going by a heading that doesn't fit its cells (`table_recipe`, `table_roles`: six) |
| **Days counted, sums made, a rule's standing on the day asked about** | calculation, calendar, norms | Sums and counting, which an AI may not do in any case |
| **The items to answer, one by one,** with their choices, "neither" among them | the kind of work | Leaving something out unseen |
| **What was looked for and not found** | the log of looks | Taking silence for absence |

- **The brief says only what the record holds,** each thing with where it stands. What an AI read out of a page and no member confirmed is marked so. *Tradeoff:* a label that is wrong misleads every AI that reads it, where a raw page wouldn't have. So a label is made from what the record states, never guessed; where two things in the record disagree, there is no label, and that is said; each label is given beside the source's own first lines, never in their place; and the tests try some wrong labels, to see whether an AI follows them or notices.
- **It is made as far as possible when a document comes in,** once and by code, and not while a member waits. Whether an AI should prepare more then (what each paper is about, say) is left open: it costs tokens for papers that nobody asks about.
- **It obeys the limits** that hold for the member: what they may not see isn't in it, and isn't hinted at.
- **The order matters to a small model:** what bears most on the question first, and the question again at the end. That is a matter for the dialect (§9).
- *Tradeoff of whole sentences:* a quote is always a whole sentence. The check asks for that mostly already, since a part of a sentence can turn its sense.

**Two kinds of work aren't told to quote:** putting a member's notes into clean words, and translating. There a sentence points at the lines that it comes from, the program compares figures and days ("6 de enero de 2048" is "January 6, 2048"), and a line that no sentence points at is shown as left out. The words told there in place of the rules on quoting were drafted in `qnn2jttnj`, withdrawn on 31 December since this design takes it in; Bob approves them before any AI is told them.

**The provider's own strict form is used where it has one.** Otherwise the form is described in words, as today.

## 3. The round

| Step | Who | What |
|---|---|---|
| 1. Ask | AI | The whole work, or a part of it at a time where the dialect says so |
| 2. Read | code | Takes any reply whose meaning is plain (§4) |
| 3. Check | code | Gives each element its codes |
| 4. Look | AI | Of each sentence without a flaw so far: do these sources say this? It adds codes (§5) |
| 5. Choose | code | The best version of each element so far (§6) |
| 6. Send back | AI | What still falls short, asked in another way (§7) |
| 7. Close | code | The chosen elements are put together and checked once more as a whole |

Steps 2 to 6 go round. What is good is locked, and isn't asked again.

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

The looker gets one sentence and the sources it names, and nothing else: not the question, and not who wrote it. It answers with one choice: **they say it**, **the sentence goes beyond them**, **they say otherwise** or **they don't speak of it**; and, but for the first, the words of the sentence that go too far. All sentences are looked at side by side.

- **Who looks:** the same AI, asked this narrow question. Another one looks only where that is justified and available (item 1311). `claude-haiku-5-5` failed 29 of the 75 questions in which such a look would be needed, so another cheap model shares some of the blind spots. Both ways are measured.
- **A doubt decides nothing by itself.** The sentence goes back to its writer, with the doubt.
- *Tradeoff:* it is wrong at times. Then a true sentence is sent back, and may come back worse. The codes (§6) limit that, and the tests count it.

## 6. The codes

**Each element gets one code or more.** A code says what is good or what is wrong. Each has four things beside it, all of them data: its rank; whether code or a look gives it; what the AI is told when it goes back; and what a member is told.

| Rank | Codes, to begin with |
|---|---|
| **Exceptional** | `says_it_directly`: one source says it in so many words. `borne_out_twice`: two sources that don't rest on each other |
| **Acceptable** | `borne_out`: no check and no look found a flaw. `read_as_meant`: acceptable, after code put its form right |
| **Not judged** | `no_check`: nothing here can judge it, and that is said |
| **Falls short** | `goes_beyond`, `not_spoken_of` (from the look); `cut_short`; `left_out`; `unclear` (two readings) |
| **Unacceptable** | `says_otherwise` (from the look); `figure_not_read`, `source_unknown`, `rule_not_read`, `cause_not_sourced`, `verdict_given`, `contradicts_itself`, and the rest that `slice/answer-check` gives today, thirteen in all |

- **Codes need an order, or no version can be called better.** An element's worst code counts first; where two versions have the same, the number of flaws; and then the earlier stays. So three small merits can't outweigh one false figure.
- **"Better enough" is told by the codes too:** a flaw went, and none as bad came.
- **Elements that hold only together are chosen together:** a sentence with its sources, an amount with its day and payee. Taking the sentence of one version with the source of another makes a new version, which is checked.
- **Leaving out is no way to win:** it has a code of its own.
- **The codes are ours to evolve.** A test knows the right answer, so it shows which code was given wrongly, which flaw had none, and how often the order picked the worse version. The list is versioned, and each result names its version.

## 7. Sending back

In the past runs an answer wrong in form was asked for once more, in the same words. Of the six that stayed wrong at Luna, three were the same to the letter. So no try repeats the one before:

1. **What was wrong, by its code, and the source.** "Your sentence says that the council approved the report. S2.3 says that it approved the agreement. Write the sentence again."
2. **A narrower question.** A choice in place of writing: "Which of these sentences speaks of when the report was completed: S1.2, S2.3, S4.1, none?"
3. **Smaller still, or the same element afresh,** without its former answer in sight.

**It ends** when no element falls short, at the most number of tries, or when a try brought nothing better by the codes. The first runs have a high limit, so that we see where getting better ends.

**Then another AI,** where that is justified and available: the team has one, its privacy checks allow the material, and past results show that it is better at this kind of work. It gets the elements that fall short alone, with the same brief. Its answers are coded and chosen from like all others.

**Then the member:** all that is good, and beside it each element that falls short, with what is wrong and its source, for their answer. Whether an element that is only doubted is shown so or left out isn't decided: Bob, 31 December: "We need more experienc before deciding". So the module hands over everything with its codes, and drops nothing by itself.

"I can't say from these sources" may be answered at every try, so that an AI isn't pushed to invent something that passes. Each message stands by itself, with only the sentences it needs. That keeps it short, and works in the same way with a provider's program, which takes a single prompt.

## 8. An example

*The matter and the replies are made up, after a fault that Luna really made. It shows how the module works, and doesn't show that Luna would mend it.*

**The work:** which sources bear on the claim "The report was completed by 1 March 2041"? The brief:

> **S1,** the clerk's letter of 27 February 2041, on the report. S1.2 The final report was delivered to the clerk on 26 February 2041.
> **S2,** the council's vote of 2 January 2041, on the agreement for the report. S2.3 On 2 January 2041 the council approved the agreement for the report.
> **S3,** the department's note of 15 March 2041, on the report. S3.1 As of 15 March 2041 two chapters of the report were still being written.

**First reply:** `{"S1":{"bears":"for","at":"S1.2"},"S2":{"bears":"against","at":"S2.3"},"S3":{"bears":"Against","at":["S3.1"]},"note":"done"}`

| Element | What happens | Codes |
|---|---|---|
| `note`, "Against", the list | Read as meant; no call | |
| S1 for | The look finds no flaw | `borne_out`; locked |
| S2 against | No check by code sees a flaw. The look: it doesn't speak of it | `not_spoken_of` |
| S3 against | The look finds no flaw | `read_as_meant`, `borne_out`; locked |

**Sent back, S2 alone:** "You wrote that S2.3 speaks against 'The report was completed by 1 March 2041'. S2.3 reads: 'On 2 January 2041 the council approved the agreement for the report.' It doesn't speak of when the report was completed. Answer again for S2: for, against or neither."

**Second reply:** `{"S2":{"bears":"neither"}}`. Its code is `borne_out`, so it is chosen. The member sees one source for the claim and one against it.

Today, "against" for S2 would have reached the member: no check by code sees it. And `note` alone would have cost the whole answer.

## 9. What differs from model to model

A **dialect** is data, and one belongs to an exact version of a model: added words on how to answer, settings, how sources and examples are laid out, how many items are asked for at once, whether the provider's strict form is used, and how it is asked again. It never changes an approved rule, a check, or what counts as passed. Every model starts with none, and gets one only where tests show a gain on questions that it wasn't tuned on.

**Pictures of pages** need another way: two AIs read the same page, code compares line by line, and only the lines that differ are asked again or marked for the member. That is one kind of work in which a second AI is likely to be justified. Same module; designed after this.

## 10. What is recorded

- **In a test:** every message whole; each element's versions and codes; which repair, look or try changed it; tokens and time of each call; and, beside it, the right answer.
- **In a member's run:** the counts, codes, tokens and times alone, and no words, as now.

From one test run we can then reckon what it would have given with no second look, one round fewer, or a tighter limit. Where a change alters what is asked next, that has to be run.

## 11. Where it stands in the program

- **A new pure package,** say `found/ai-exchange`: it takes the state and what came back, and says what to ask next, or that it is done. It calls nobody and stores nothing, so the Assistant, the tests and a team's tester can each drive it. Its state can be put away and taken up again, as a run needs.
- **Each kind of work hands it** its form, its checks and its words.
- **The provider's side stays:** `fleet/agent`'s adapters, leave for each call, the choice of account.
- **The hard part:** the checks stand in `slice/answer-check`, a layer that a team's tester may not reach. Its pure core (quotes, figures, names, verdicts) would have to move down beside the new package.
- `found/ai-gate` keeps the invented matters and the marks, and gives up its own reply forms and its own way of asking.

## 12. What isn't known

1. How much the brief alone gains. **It is tried first:** it helps every model, and adds no call.
2. Whether Luna puts an element right when it is told exactly what is wrong. No run has tried it.
3. How often the look doubts a true sentence, and whether the same AI sees its own faults.
4. How much another AI adds, and a dialect, once all this is there.

If the answer to 2 is no, the brief, the generous reading and the look are still worth having.

## 13. For Bob

- **How a task is worded** is the session's (item [1315](../../../../harvest/rulings/1315.md)); the 24 rules stay his (`mhtmea`).
- **No AI is asked** before he allows those runs, with their cost before him (items [1135](../../../../harvest/rulings/1135.md), [1303](../../../../harvest/rulings/1303.md)).

## 14. What the first trial showed (31 December 2026)

Five tests of ten questions, `gpt-6-luna`: three runs in the new way, two in the old, the same day and the same questions. Scored by the program alone; in the old way two tests still want a reader.

| Test | Old way, of 20 | New, first try, of 30 | New, at the end, of 30 | New, sending back only what code proved, of 30 (reckoned) |
|---|---|---|---|---|
| `real_norm` | 9 | 29 | 26 | 29 |
| `hard_editions` | 11 | 24 | 24 | 29 |
| `table_recipe` | 17 | 28 | 8 | 28 |
| `hard_sides` | 15 | 18 | 14 | 18 |
| `investigate_no_account` | 15 | 30 | 30 | 30 |
| **All** | **67 of 100** | **129 of 150** | **102 of 150** | **134 of 150** |

**The first try is much better, and cheaper than the old way:** about half the tokens, calls and seconds for each right answer.

**The look did all of the harm.** Each of the 34 spoiled exchanges was sent back by it alone. It doubted 148 of 1,434 right elements, and caught 8 of 23 wrong ones: 19 of 20 doubts were false. Of the 7 saved, code saved 5. Why:
1. **It was asked what its sources can't say,** without the question or the meaning of a label: a label's definition ("and is never added up"), or a verdict ("agrees with what the rule asks").
2. **The doubt was told as a fact:** "Your answer to this item fell short." Of 148 right elements so doubted Luna held to 33.
3. **Giving up looked clean.** "Not settled", "open" and "neither" claim nothing, so no look doubts them, and the codes ranked them above a right answer with a false flaw.

**What code sent back was always just:** 14 of 14. 13 of them code could have put right by itself.

**What the figures don't show:**
- **No sign that Luna judges better.** 28 of the old way's 33 faults are of kinds that the program now takes over: copying, identical sentences, columns, numbers. `hard_sides`, where judgment alone counts, isn't better (15 of 20 before, 18 of 30 now); why, see below.
- The questions were known to whoever made the design; ten a test are few; and in `investigate_no_account` the right answer is always "none", to which brief and check lean. `investigate_account` has to be asked beside it.

**1 to 3 are decided by Bob (item [1314](../../../../harvest/rulings/1314.md)), and go before §5 to §7; 4 and 5 are proposed:**
1. Code puts right what it can prove and mend; only what it can prove, but not mend, goes back.
2. A doubt that no code can prove sends nothing back as a fact, changes no choice, and isn't shown to a member. If a look is tried again, then on `hard_sides` alone, with the question and the meaning of the labels before it, its doubt put as a question ("If your answer is right, keep it"), and another AI beside the same one.
3. "Not settled" never takes the place of a written answer. It stands beside it.
4. The gain is in the brief. So it is made for more kinds of work next, and `hard_sides` is looked into first: what in the brief or the form made it no better.
5. Another run needs Bob's yes: the leave of item 1312 is used up. How a task is worded is the session's (item 1315). Tests may try other rules than the approved 24, which change once, at the end, with his yes (item [1316](../../../../harvest/rulings/1316.md)).

**Why `hard_sides` got no better** (read from the records by a worker of Arch #36, 31 December; no AI was asked). A question holds 26 to 28 papers, and one wrong paper fails it.
- **By paper the two ways are alike:** 22 of 816 wrong in the new, 14 of 544 in the old. Luna misses evidence, and never invented any. 15 of 20 against 18 of 30 is no more than chance (p = 0.37).
- **5 of the 12 wrong tries are in two questions,** which the old way had right each time. What differs there is ours. The new message left out the line "read each passage whole before you sort it", and the claim came only after all the papers. Both are proved from the messages; that they did the harm is supposed.
- **In both ways** Luna misses some papers that speak for *and* against, and one firm that doesn't fit a claim about many.
- **One question is arguable:** it doesn't say whether a cost that is paid back in full is a cost.

*Decided by the session (item [1315](../../../../harvest/rulings/1315.md)); the words, and those of sending back, stand in `qhjhqt2se`:* (a) the claim and the labels' meaning before the papers and again after them, with the lost line back; (b) sentences numbered, and for each paper two lists asked for, those for the claim and those against, from which code makes the label; (c) "one case that doesn't fit a claim about many speaks against it"; (d) the arguable question mended. It is scored by paper too: at 2.6% wrong by paper about half of such questions fail, so ten questions can't show whether a change helps.

**How the message itself worked** (counted from the stored replies by Arch #36, 31 December, after Bob asked in chat whether the codes sent back "are not specific enough about what actually needs improving" or "are too judgmental"). First replies to an answer sent back:

| What was sent back | Of | Right afterwards | Gave up | Another wrong answer |
|---|---|---|---|---|
| A fault that code had proved | 14 | 14 | 0 | 0 |
| A wrong answer that the look doubted | 8 | 3 | 5 | 0 |
| A right answer, told "It says more than its source: '…'" | 87 | 26 | 52 | 9 |
| A right answer, told "Its source says otherwise." | 50 | 6 | 23 | 21 |
| A right answer, told "Its source doesn't speak of this." | 11 | 1 | 5 | 5 |

- **Too vague: yes.** Nothing said what the source says instead. One right "neither", told "Its source says otherwise", became "supports", and then "against". Where the fault was plain beside the message (13 of the 14: the same sentence in both editions) Luna mended it each time.
- **Too judgmental: likely.** The harder line made it change sides far more often (21 of 50 against 9 of 87; within `table_recipe` alone 7 of 35 against 1 of 60). The items differ, so this is no proof. The tone alone doesn't spoil: the 14 were told in the same words.
- **It was invited to give up:** each message ended "If the sources don't settle it, say so", and 80 of the 148 right answers did.
- **Context wasn't missing for the writer:** each message had the sources in it. It was missing for the look.

**A message that goes back therefore** says what stands and stays; names the one fault, with both things that clash; asks for the smallest change; and lets the AI keep its answer with a reason. *Decided by the session (item 1315).*

**Being built (item [1317](../../../../harvest/rulings/1317.md)): comparing in place of doubting.** On `hard_sides` the three first tries disagreed on 12 of 272 papers, and 19 of the 22 wrong answers lie there; one paper was wrong all three times. So asking twice, each afresh, and asking once more, neutrally, only where the two differ, would find most misses without a false doubt. Taking the majority of three alone would have gained nothing (6 of 10 questions). It roughly doubles the calls for that kind of work. Not tried.

**The records** are in the tests' store (`canon ai-tests material <digest> --out <file>`; each has a README): run 1 `a73d0c9b0422d2827c08e0f9f801d27106d9d154d2d30d4a081dc92796138af5`, run 3 `b79be40f278e4ee4124e586d5e9b0c372ba44ca732506f40de0e7fe86caa3e91`, run 5 `e2da6abd6302773d58208f2855a8f7d061eaee1d2d57ea3810d9ec0d45d66d82`, the old way `0fb13bcab3a011e13961953a0f461b74ce2fc5a243b38800e4955558434c39a1`, notes, figures and scripts `706e5bbcd208a51ac64263ff2f15dbf97768cdfc1d5885b2b8ad6f8d473fd73d`.

## 15. What the second trial showed (31 December 2026)

`gpt-6-luna`, exchange-2, rules `trial-1`, by item [1319](../../../../harvest/rulings/1319.md). Scored by the program. Known questions, few of them: it shows what works, not that Luna is capable.

| Test | Old way, of 20 | First trial at the end, of 30 | Second trial at the end |
|---|---|---|---|
| `hard_sides` | 15 | 14 | 27 of 30 (1 open) |
| `real_norm` | 9 | 26 | 10 of 10 |
| `hard_editions` | 11 | 24 | 8 of 10 |
| `table_recipe` | 17 | 8 | 10 of 10 |
| `investigate_no_account` | 15 | 30 | 10 of 10 |
| `investigate_account` | not asked | not asked | 10 of 10 |

**Later requests no longer spoil what code sent back:** five answers had a fault that code proved, and all five came back right, each paper whole.

**Evidence for and against, by paper, of 816:**

| | Wrong | Open | Calls |
|---|---|---|---|
| First trial, first try | 22 | 0 | 30 |
| One asking alone | 8 | 0 | 34 |
| Two, compared | 0 | 17 | 67 |
| With the third | 6 | 1 | 75 |

- **Most of the gain is in the message:** the claim before and after, the lost line, sentences in place of labels (22 to 8). Which of them, isn't known.
- **Comparing found every wrong paper.** The two askings were never wrong alike.
- **The third asking is the weak step:** of 17 it settled 10 rightly and 6 wrongly, and left 1. By the measure set beforehand asking twice stays.

**All six wrong papers come from an approved rule.** The claim speaks of firms outside California. Luna wrote that a passage "gives the firm's location as San Francisco but does not state whether that location is inside or outside California": the rule says "Use no fact, rule or figure from your own knowledge". The next set of trial rules, `trial-2`, lets it use what everybody can look up and nobody disputes, if it says so. *Tradeoff:* what an AI takes for common knowledge may be wrong; so it is said, and a member sees it.

**The rest is the program's to mend:** every message sent back was for a sentence named "12" where "P373.12" was meant; both faults in `hard_editions` are in the words that differ ("275,152" for "$275,152", "half" for "half a"), which code can find by itself.

**Each `hard_sides` answer used more text than reckoned,** since Luna thinks longer over the new form: about 6,600 tokens out for an exchange, where 2,800 were expected.

**After the mends,** the stored first tries of `hard_editions` come out right in all 40 (32 before), and nothing in `hard_sides` would go back any more. That shows that the known faults are gone, and no gain on new questions. **The records:** `hard_sides` `c5b6b9e4f0cf30f32de1e8eef038246ebc625f1230035bcbdeb5cbb1715b4b16`, `1b8b43cb4b95a0f98be4f0ce0ee22387a562e421fc0e75bf9b1cff23f1b295d3`, `44eff229c9dbfdb13c946d4409f5331bc4e953c282d4f2267c8333460632a4f0`; the other five `fa5452f2f2ec8c8330e2619ea8c7b33b147da9e76c0ad0ea263c3d4e0c23f64d`.

## 16. What fresh questions showed (31 December 2026)

`gpt-6-luna`, exchange-3, rules `trial-2`, by item [1323](../../../../harvest/rulings/1323.md): 50 questions on invented matters, written by workers who weren't shown this design and checked blind by others, and 20 on payments drawn anew. Once each.

| Test | Right |
|---|---|
| `hard_sides` | 18 of 20; of 539 papers 534 |
| `real_norm` | 7 of 10; of 68 rows 65 |
| `hard_editions` | 9 of 10 |
| `table_recipe` | 7 of 10 |
| `investigate_no_account`, `investigate_account` | 20 of 20 |
| **All** | **61 of 70** |

**By the measure set beforehand:** 60 of 70 is reached, and wrong papers are 1 in 108 where 1 in 60 was allowed. `real_norm` and `table_recipe` fall below 8 of 10, so nothing is built on them until the reasons below are met. The other four go on.

**Nothing went back:** code found no fault in any of the 70. So all nine misses are of the kind that code can't see:
- **Three rows of `real_norm`.** Twice Luna answered "open", naming no sentence, where the rule and the record settle it. Once it named the right two sentences (the fee isn't charged in such a case; the fee was charged) and answered that they agree.
- **Three recipes.** A sum of the wrong one of two columns whose headings are swapped; "party" for a school; the one row that comes first, where all were asked for in order.
- **Three where the question is arguable:** two papers that tell of billing after the work, where the claim speaks of paying; three that tell of a gift or of nothing bought, where the claim says "bought under another body's contract"; and "denies that it was to blame" beside "says that it was not to blame". They are counted as wrong here all the same.

**Asking twice found none of the five wrong papers:** both askings were wrong alike. It cost twice the calls. With §15: of 13 papers that one asking had wrong, in 1,355, the whole way of asking twice and a third time put 1 right and left 1 open; 11 stayed wrong. *Decided by the session (item 1317, reading 1): it is left out, and stays in the package as a choice for a kind of work where it shows a gain.*

**To be tried next, for the two that fell short** (widened by item [1325](../../../../harvest/rulings/1325.md), which goes before this list, its third point too)**:**
1. "Open" claims nothing, so nothing doubts it. Each row answered "open" is asked once more, afresh and by itself, with no word of the first answer.
2. The program carries out a proposed recipe, which costs no AI, and shows the AI the question beside what came out: "Does this answer the question? If not, give the recipe anew."
3. Of two sentences that Luna named and a label, ask nothing more: one such miss in 68 rows.

**The records:** `1a009b605e684d3945696100ea7289ad9c99305717e71cc38510af54e5303ee4`; the scripts by which all three trials were read: `bb45b74b6a85ba03e0bf2d90d2b6b854b44c8da94c24883ed8f549d08e4484d1`.

## 17. What the new steps showed (31 December 2026)

`gpt-6-luna`, exchange-4, rules `trial-2`, by item [1326](../../../../harvest/rulings/1326.md): 60 new questions on invented matters, each answered blind by somebody who hadn't written it, with the same outcome as its key. Half of the claims have a word that can fairly be read in two ways.

| Test | First answer | At the end | The new step | What was settled beforehand |
|---|---|---|---|---|
| `real_norm` | 15 of 20 | 19 of 20 | An "open" row asked again: 4 mended, 0 spoiled | The step stays, and the test joins the design |
| `table_recipe` | 14 of 20 | 12 of 20 | What came out, beside the question: 4 mended, 6 spoiled | The step goes as it was tried, and nothing is built on the test |
| `hard_sides` | 11 of 20 without the readings | 9 of 20 with them | The words with two readings asked first: 17 papers of 540 wrong without, 31 with | The step goes |

**Why the first call on a claim did harm.** Luna finds second readings that nobody means, and then holds to them. "Held on a weekend" was read as "actually took place", so that all eight papers on planned events fell out. "The record in this matter" cost seven. It named the arguable word in 7 of the 10 claims that have one, and found one in each of the 10 claims that have none. Of 31 wrong papers 11 were named for the key's side.

**Why showing the result did harm: our own words.** Each of the six spoiled recipes was right, and our message named its column by a heading that doesn't fit its cells ("in order by C, headed 'Licence'", where C holds the holders' names). So Luna changed to the column whose heading fits. All four mends were real. The step isn't refuted, and that wording is.

**Evidence for and against is weaker than §16 had it.** 17 of 540 papers wrong is 1 in 32, where 1 in 60 was the measure. Both fresh sets together: 22 of 1,079, or 1 in 49.

| Claims | Right | Papers wrong |
|---|---|---|
| With no arguable word | 7 of 10 | 4 of 270 |
| With one | 4 of 10 | 13 of 270 |

Of the 17:
- **Seven are "against" by what a paper lets one suppose:** the nurse works 32 hours a week, so she hasn't left. The key says that it doesn't speak of it.
- **Four are "both",** in claims with an arguable word: the paper fits by one reading and goes against it by the other. So "both" is itself a sign that a word is arguable, and costs no call.
- **Two needed a sum:** 96 and 104 pupils in a building rated for 225. The rules tell an AI to do no sums, and nobody did this one for it.
- **Four others** were misread: who paid whom, a principal for a parent, a post by its hours, snow for a season.

**A flaw of our program, found before the run and mended:** it took the time of a condition ("whoever asks within seven days shall be given a pass") for the duty's own, and would have told Luna that five right answers contradict themselves.

**What follows,** *decided by the session (item 1315):*
1. `real_norm` joins the first jobs ([`ai-exchange-first-jobs.md`](ai-exchange-first-jobs.md)). Evidence for and against leaves them until its misses are met.
2. For evidence: a line that only what a paper says counts, and not what it lets one suppose; the program adds up numbers of one kind that stand together in a paper, and shows the sum; and where an answer is "both", the paper is asked about once more by itself, with its two sentences, whether they speak of two things or read one word in two ways.
3. For tables: columns are named by what they hold and by some of their cells, and the headings are said not to be trusted.
4. These are built and tried on stored replies first, as far as that goes. A run needs new questions and Bob's yes.

**The records:** `ed700608b1e2d80ccfd13fabcd78ba72ee9fda660c7ddbee68fcff1ae13199f3`, with the digests of the questions, which are used and no longer fresh.

## 18. What the mends showed (31 December 2026)

`gpt-6-luna`, exchange-5, rules `trial-2`, by item [1328](../../../../harvest/rulings/1328.md): 40 new questions on invented matters. The blind answers agreed with all 20 keys for tables, and for evidence with 535 of 537 papers; one question was mended for the other two and seven papers made plainer, and somebody new answered what had changed as the keys do.

| Test | First answer | At the end | The step | What was settled beforehand |
|---|---|---|---|---|
| `table_recipe` | 14 of 20 | 16 of 20 | What came out, beside the question: 3 mended, 1 spoiled | It joins at 16, and the step stays |
| `hard_sides` | 14 of 20; 24 of 537 papers wrong | 14 of 20; 21 wrong, 1 in 26 | "Both" asked again: 3 papers mended, 0 spoiled | It falls short (16, and 1 in 60). The step stays for whenever the job is taken up |

**Tables:** three of the four misses take the wrong one of two columns, and one only calls a column of names a note, where the recipe itself is right.

**Evidence:** the arguable words are no longer what does the harm: six of the 21 wrong papers are in claims that have one. 13 are in two questions where a figure has to be taken from another and compared (signatures handed in, struck out and needed; a bill and what was paid on it). The program adds figures of one kind that stand together, and subtracts none; Luna left such papers out, or gave them as both. The six on what an owner owes are "both" even after the second asking.

**What follows** (item [1330](../../../../harvest/rulings/1330.md)): tables are the fourth job. Evidence gets no further round of mends; Bob has the choice between a stronger AI and leaving it out (`q15c4wbxh`). The way of asking stays as it is until then, so that the same questions are still a fair test for another model.

**The same evidence questions to `claude-haiku-5-5`,** asked alike (items [1331](../../../../harvest/rulings/1331.md), [1332](../../../../harvest/rulings/1332.md)): 17 of 20 right, and 3 of 537 papers wrong, 1 in 179. So evidence joins as the fifth job. Its three misses are papers that say nothing of the claim and were given a side; one of them Luna had wrong too. Asking "both" again mended 2 papers and spoiled none. It took the two questions with subtractions without a fault. At the other four jobs it hasn't been asked in the new way. The records of both: `3a4dd4409e1d30d8a1e9411a3b220efd81cb5667cf2944850724029d84ad464c`.

**The records of Luna's run:** `9744e0d3f23b70c9ae78285c3f63a72dbdfcf9caaa453aeeb335b8c26e3b2e81`, with the digests of the questions, the briefs and the scripts. The driver's branch is `claude/arch38-exchange`.

## 19. For the jobs that come next: faults of form, and one thing too many

*Decided by the session (item [1315](../../../../harvest/rulings/1315.md)), 31 December 2026, by Arch #38, after Bob asked in chat what can be done about both. Nothing of it is tried yet, and a trial needs his yes. The first five jobs are built without it; it is taken up with the jobs that follow.*

It rests on the readers' reasons for the 140 answers of `claude-haiku-5-5` that were right but not in the form asked for, and the 78 that misled, all got in the old way. The kinds are sorted by one reading of the first line of each reason, so the counts are rough.

**Faults of form**

| Kind | About | What meets it |
|---|---|---|
| A quote cut short, a word of it changed, or a day, name or figure in the sentence that its quote doesn't hold | 45 | Sentence numbers in place of quotes, for jobs that write prose too. The program looks for each day, name and figure of a sentence in the sentences it cites, and names what is missing |
| A capture asked for an address that nobody found; a passage named as read that wasn't opened | 15 | The program drops such a request, and fills in by itself what was read |
| A sentence too many, or something added that nobody asked for | 25 | One field for each thing asked; the program counts the sentences, and what is over goes back once, to be shortened. It cuts nothing by itself |
| Slips in copying a page's picture, poor Spanish, unclear wording | 55 | No one means. Some is the question's fault and some the model's limit |

**One thing too many:** something related is reported that doesn't meet the definition. In `link_case` a paper that only mentions the matter was called an answer to the case six times in ten. In this order:
1. **Each report is borne out by a sentence,** and the program makes the label from it, as in evidence. The question isn't "is this an answer?" but "which sentence takes up what was said?" Where none is named, nothing is reported.
2. **The exclusions stand beside the choice,** after the papers too, and "nothing" is said to be a whole and frequent answer.
3. **The program rejects what it can prove wrong,** such as a passage set against itself where two are asked for.
4. **Each report is asked about once more, alone and neutrally,** as with "open" and "both". It isn't told as a doubt (§14). Whether it does here what it did there isn't known.
5. **Another model looks at the reports alone,** if 1 to 4 aren't enough: Luna leaves things out rather than invent them.
6. **Words for one model** come last ([`protocols.md`](protocols.md)).

*Tradeoff:* an AI held to report less misses more, and nobody sees what is missed. So a job is held strictly where a false report would mislead, and loosely where a member looks through suggestions anyway. Both faults are counted apart in every trial.

## 20. What a strong model shows (31 December 2026)

`claude-opus-5-6` through Claude Code, by item [1334](../../../../harvest/rulings/1334.md): each question one fresh asking, without tools, in the words that the others had.

| The new way | Opus | Luna | Haiku |
|---|---|---|---|
| Evidence, of 20 (papers wrong, of 537) | 20 (0) | 14 (21) | 17 (3) |
| Tables, of 20 | 19 | 16 | not asked |
| A rule beside the record, of 20 | 17 | 19 | not asked |
| Two editions, of 10 | 10 | 9 | not asked |

| 32 old tests, those without tools or pictures in which Luna or Haiku fell short three times in ten or oftener | Opus | Luna | Haiku |
|---|---|---|---|
| By the program's count, of 320 | 316 | 247 | 230 |

**Whether it could have known the answers** (Bob asked in chat, 31 December 2026): no way was found. It ran in an empty folder, without tools, memory or skills, and nothing it was sent holds a key. Claude Code itself adds some general lines to each asking (the day, the machine, whose session it is), none of them on the questions.

**How far it can be trusted.** The questions and keys were written and checked by workers that are the same model, so its score is flattered. The old tests were chosen for where the other two were weak. Nobody has read Opus' sentences; reading took 20 answers from Luna and 32 from Haiku. Another account wasn't asked, since it needs tools. Luna's figures for a rule and for editions are from earlier versions of the exchange.

**Its eight misses:**
- **Three are a flaw of our form.** Every verdict on a rule was right, but where an exception decides, two facts of the record are needed: that the case is one of the exception, and what was done. The form asks for one sentence, Opus gave the first and the key wants the second. *Decided by the session (item 1315):* the form takes every sentence that the verdict rests on, and a member sees them all.
- **Two left out a field** whose content stands in the sentence beside it. The program can fill it.
- **One mislabeled a column that the recipe doesn't use,** as Luna had. What doesn't change the outcome isn't asked for, or isn't counted.
- **One raised what the key says is nothing,** and Haiku had raised the same. The key is to be looked at.
- **One is its own:** it went by a table's headings.

**So a strong model is the yardstick for our own work:** where it fails, the question, the key or the form is suspected first, and what it finds is mended for every model.

**Two cheap models, and a strong one only where they differ.** By the stored answers to the evidence test: Luna and Haiku agree on 515 of 537 papers, of which one is wrong. They differ on 22, in 7 of the 20 questions; Opus is right on all 22, Haiku on 20, Luna on 2. So the arrangement would have had 1 paper wrong, at a fraction of Opus' use. It was reckoned from whole answers, on one set, and not run so. It gives the third stage (§1) its trigger: a difference, and not a doubt.

**The records:** `6351fa333eca232fefd888d9c7d301a7ddec66b2ef4b9f66000ffc4086316c5f`, `1791b48768b9afcf04cfdc740e8638b70ad64574b397642152d66e97946f0ab5`, `05249b70d3beed75b747774eb3c81411537a2db288354700e96ee65eff453b5b`.

## 21. Where our questions are biased, and how new ones are made (31 December 2026)

*Bob, item [1337](../../../../harvest/rulings/1337.md): no further rounds "until we've refined the sample questions to be non-biased". What follows was counted by a script over the invented questions of the runs of items 1323, 1326 and 1328; no AI was asked. The remedies are decided by the session (item [1315](../../../../harvest/rulings/1315.md)).*

**What is biased**

| Bias | What shows it | What it does |
|---|---|---|
| **One mind wrote and checked everything.** Workers that are Opus wrote the questions and the keys, and others that are Opus answered them blind | The brief: where the checker differed or doubted, the question was mended or made plain | What Opus reads differently was taken out before anybody was tested. Opus' score is flattered, and by how much isn't known. Another model that reads a paper otherwise is called wrong |
| **Every question is made up alike** | Evidence: each of 60 questions has exactly one paper that is "both", and always papers on each side. A rule: each of 30 has exactly one "open" point. Editions: each of 10 has exactly one sentence moved, one gone and one new | The commonest real cases were never asked: nothing speaks against the claim, nothing at all is found, nothing is open. Whether an AI invents something there isn't known. The steps that ask "open" and "both" again were tried only where there is always exactly one |
| **Arguable questions were made plain** | The same brief | Real records are arguable. The marks tell how an AI does on tidied ones |
| **New questions copy the old ones' form and mix** | The brief: "The mix of easy and hard is like the old set's" | A lean in the first ten is carried into all that follow |
| **The old tests set beside Opus were picked** for where Luna or Haiku was weak | §20 | That comparison favors Opus |

So the figures of §16 to §20 stand as what happened on these questions. They don't show how the models rank, nor how often each would be right for a member.

**How new questions are made**

1. **A program draws the make-up by lot** before anybody writes: how many papers fall on each side, how many points are open, how many sentences moved, each from none upward, and in which place. The writer writes to the draw. The draw is kept.
2. **Where a key can be worked out, a program works it out,** and no mind decides it: the outcome of a table's recipe, the days between two dates, what was done to a text whose second edition the program itself made from a list of edits.
3. **Where a key is a judgment** (evidence, a rule's exception, whether two wordings say the same), it counts only once a person has judged it without seeing the key. A worker's blind answer finds slips and is no proof.
4. **A question on which fair readers differ stays in,** marked so before any AI is asked. Each fair answer counts as right, and such questions are counted apart.
5. **Real public texts where they can be had,** for the matter and the wording; invented ones for traps that a real text doesn't offer. The two are counted apart.
6. **Nothing is mended after an answer is seen,** but for a proven slip, and then for every model, with the result before and after.
7. **Opus isn't ranked** beside other models on judgments whose keys no person has made.

**When they are good enough to ask for a run:** the make-up is as drawn, the worked-out keys come from the program, and people's blind judgments have been set beside the keys, with each difference looked into. Bob's 18 blind judgments are the first of these. How many more are needed, and from whom, follows from how far his differ from the keys, and is put to him then.

*Tradeoff:* people's judgments are slow, so sets with judgments stay small and their figures rough, while tables and editions can grow at no cost.

**The program that draws them is built** (in the store: `7d4ed725aa550ff0fed00df2d0d9a51946a2c8a66bc609fe957947cc10df8386`; `draw.py`, `editions.py`, `tables.py`, `check.py`). It was tried on invented examples alone, and nothing of it has gone through the driver of a run.

| Test | What the program settles | What stays a judgment |
|---|---|---|
| Tables | The rows, the question, the recipe and what comes out | Nothing, but for four kinds of question that only the words of the instructions keep to one answer; they stand at the head of `tables.py` |
| Two editions | Same, moved, gone, new, changed by a value | Reworded in other words, and changed by a word |
| Evidence, a rule | How many of each kind, and where | Every key |

*What it costs in trueness, known now:* the questions about tables come from templates, so they are stiffer than a member's own words and test loose wording less. And a small set holds the cases where nothing is to be found oftener than life does, so its overall figure is no rate: the kinds are told apart.

**Further leans of the old questions, found while building it:** two editions always had equally many sentences, and the first and last were never touched; evidence always had 26 to 28 papers; a table's first column was always the one with the row's number, and 49 of 50 questions kept 4 to 8 rows, never none and never all.

**The first matter for them is collected,** held back like every fresh set (in the store: `cc4f7e1961b6f4e24d480d01a11ce63304dbded1af08155924083f32f84e48dd`, with the generator as mended by it, which goes before the digest above): 10 official texts for two editions and 10 public tables, one draw of each with its keys, and the address of each source. The texts were taken by a drawn place in the publisher's own list. In the tables every name of a firm, a group or a person is invented, since made-up rows would otherwise say untrue things of real ones; sentences that name a person are left out.
- **12 of its wordings wait for a person's judgment** (reworded, or changed by a word); the rest is settled by program.
- **Leans that remain:** a worker chose the kinds of text and three of the tables, and tightened the rule for a fit sentence after reading some; the sources lean to government prose, Oakland and California; "changed" falls mostly on sentences with figures, and four of the ten editions have no changed sentence.

## 22. What Bob's blind judgments show (31 December 2026)

Bob judged 18 of the questions used so far without seeing the keys. They had been picked for being tricky, and not drawn by lot, so none of these figures is a rate.

| Of 14 papers for or against a claim, the same answer as | the key | Bob |
|---|---|---|
| Bob | 9 | |
| Opus | 14 | 9 |
| Haiku | 11 | 6 |
| Luna | 8 | 4 |

With the other four questions Bob agrees with the key on 11 of 18.

**What it shows**
1. **Opus and the keys are one mind.** Wherever Bob differs from the key on a paper, Opus has the key's answer. Whether the key or he reads better can't be told from this; that the two weren't independent can.
2. **Two keys were wrong,** and both had been counted against Opus. In one, a list leaves something unexplained that he would want raised, and the key said that nothing was there; Opus and Haiku had raised it. In the other, a rule doesn't apply because of its exception: he asks only for the fact that shows the exception, as Opus had given, and the key wanted the other fact alone.
3. **Three of the five papers hang on one word of the claim** ("morning", "on time", "shorter"). All three models took the narrow reading without a sign that there is another. So a member who means the wide one gets a wrong label and isn't warned.
4. **On two papers he and the key differ without such a word.** They are set aside and count for nobody, since one judgment against another settles nothing.

**What follows,** *decided by the session (item [1345](../../../../harvest/rulings/1345.md)):*
1. The two keys are mended. Where an exception decides, the fact that shows the exception is what is needed; what was done may stand beside it and isn't asked for. That takes the place of what §20 decided on its first three misses.
2. The five papers were set aside until he had looked at them again (below). No figure of §16 to §20 is reckoned anew but for the one named there: they stand under §21.
3. A key that is a judgment needs a person who answers blind, and a second look at what differs (below).
4. **What a word of a claim means is the member's to say, and not the AI's to guess.** An AI that was asked for second readings named them where there are none (§17), so it isn't asked. When a member changes the label of one paper because they mean a word otherwise, they can say so in the claim's remarks, and the other papers are then judged again by it. To be drawn on paper with evidence's act (`nr48trbre`).

**His second look** (item [1347](../../../../harvest/rulings/1347.md)). He then saw the key, the models' answers and the session's thinking beside his own, and settled all seven differences: his answer counts on three, the key's on four. So 15 of the 18 keys stand.

| Of 14 papers, right by what he settled | |
|---|---|
| Opus, and the key | 13 |
| Haiku | 10 |
| Bob's first answers | 10 |
| Luna | 7 |

1. **The keys were better than his first answers made them look:** one of 14 papers was wrong, a loan paid within its days of grace, which counts as on time. Opus shares that mistake with the key, and so do Haiku and Luna. In the run of §18 to §20 that makes one paper more wrong for each: Opus 1 of 537, Haiku 4, Luna 22. Haiku stays within 1 in 60.
2. **A mistake that every model makes shows only to a person who answers blind.** Asking models where they differ would never have found it.
3. **A person's first answer isn't a key either.** One of his was a misreading of the claim. What makes a key is the blind answer and then the second look, with reasons on both sides. The second look isn't blind, and leans to what is argued there.
4. **One person in two steps might do** where two people were asked for. He has settled it otherwise (item [1350](../../../../harvest/rulings/1350.md)): evidence and rules wait until he and one other judge, and the next run is on tables and editions alone.

## 23. What Opus shows of the new questions (31 December 2026)

`claude-opus-5-6` through Claude Code, exchange-5, rules `trial-2`, by item [1353](../../../../harvest/rulings/1353.md): the ten questions on tables and the ten on two editions that were drawn by lot (§21), each once; 29 askings, no money.

| | By the key | By what a member would get |
|---|---|---|
| Tables, of 10 | 7 | 10 |
| Two editions, of 10 | 5, and 10 without the 12 sentences that a person has yet to judge | the same |

**Every miss but those 12 is ours.** Among the questions were a table of which no row fits, tables of which only one or two parts matter, two editions that are the same word for word, and editions of uneven length. Nothing was made up where there was nothing to find.

**What it shows of our design**
1. **The kinds of columns cost right answers and tell a member nothing.** All three misses on tables are one column called a party where the key has a category, or a category where it has a note. No recipe used the difference, and the two words overlap (a conference's name, an agency that owns a rack). *Decided:* the program settles by itself what is a day, a sum, a number or an identifier. Of words there is one kind. The AI is asked for a column's kind only where the program can't tell and the recipe uses the column. A recipe is scored by what comes out.
2. **"Which conferences does the table have?" can't be answered well.** The recipe's nearest is every row as it stands, so a member gets 27 lines with 11 names. The key says the same, and is wrong for a member. *Decided:* a recipe can give each name once; in the drawn questions the template is mended.
3. **The scorer failed a right answer** because a sentence copied from the paper has the word "criminal". So every model would have been marked down for it. A flaw notice stands on `found/ai-gate`.
4. **Showing the result was of no use to Opus:** nine askings of nine changed nothing. It stays for cheap models, which it helped (§18), and is a third of the cost of a strong one. So it is a setting of the model, and not of the job.
5. **Two editions are nearly settled by the program:** 179 of 179 sentences beside the 12 were right. What is left to an AI is whether a word matters. The set tells good models from bad ones only by that.

**What it doesn't show:** what a cheap model does; tables larger than 31 rows; questions in a member's own loose words, since these come from templates.

**The records:** `fc37fa6c8dfe5d5497bffa37f81618552603b25dae09af8e15198c3d2417499e`. The questions are used and no longer fresh; new ones cost nothing to draw.

## 24. Conditions in place of marking rows, and loose words (31 December 2026)

`claude-opus-5-6` by item [1353](../../../../harvest/rulings/1353.md), 24 newly drawn questions on tables, 108 askings, no money. In the form "conditions" the AI sees no rows: only the title, and of each column its heading, what the program found it to hold, its range and its different values. It says by which conditions rows are kept, and the program applies them ([`ai-large-jobs.md`](ai-large-jobs.md)).

| | Tables up to 30 rows | Tables of 200 to 2,000 rows |
|---|---|---|
| Marking each row | 12 of 12 | can't be asked |
| Conditions | 12 of 12 | 12 of 12 |
| Conditions, the question in looser words | 12 of 12 | 12 of 12 |

**What it shows**
1. **Conditions are sound,** and the size of a table no longer matters: 2,000 rows cost what 30 do. For the 12 long tables marking rows would have shown about twenty times as much.
2. **Nothing is lost by not asking for the kinds of columns** (§23).
3. **The questions no longer tell a strong model from a perfect one.** They are too easy for that, and the looser wordings came out tidy.
4. **Scoring by the outcome alone lets luck pass.** With one condition dropped from the right answer, 11 of 28 still came out the same, and where no row is kept nearly any recipe does. One of Opus' own answers was right only so: it kept four lines that sum up others, which had no name to list.

**Decided by the session** (item [1315](../../../../harvest/rulings/1315.md))
1. Tables over the limit of 60 rows are asked by conditions; until now they were refused. Small ones follow once a cheap model has been tried on both.
2. A recipe counts as right where it comes out right on the table and on several others that a program draws after the same pattern. So luck doesn't pass, and another way to the same answer does.
3. A line that sums up others is told by its form too (one cell filled, a word such as "in all"), and not only by its sum.
4. **The program says back to the member, in plain words, what the recipe does:** which rows, which limits and whether they are included, and what is given. It writes that from the recipe, and no AI does. That is the member's protection where their words could be taken in two ways.

**Not tried:** a column of words with more than 40 different values, where names have to be read; conditions joined by "or"; and many sums and groups. They come next, with Opus alone.

**The records:** `c7764b35dd449081c282dd1c919b8d44ba991bd8d4952ee459b1349b12a1baf2`.

## 25. Whether a changed word matters: Bob's judgment of 12 sentences (31 December 2026)

He judged them blind on a private page: would a reader learn exactly the same from both? Eight had been written as "changed by a word" and marked so in the key, and one more by a value of direction; three as "the same in other words".

| Of the 11 that he answered | The same answer as Bob |
|---|---|
| The key | 3 |
| Opus | 8 |

- **The key was wrong on six.** The writer had changed one word for another of the same meaning ("ended" and "closed", "increased" and "raised") and called it a change. Opus and Bob both read them as the same. So four of the five answers of Opus that the key had marked wrong (§23) are right; the fifth hangs on one of the two below.
- **On two he sees a change where Opus sees none** ("voluntarily" and "willingly"; a sentence turned from what a judge allows to what influences a judge's conduct).
- **On one he saw none where there is one:** cross members "perpendicular" to a wall became "parallel" to it. Opus and the key have the change. *Read by the session as overlooked, for him to overturn.*

**What it shows of the design**
1. **"Reworded or changed" is no question with one answer** where one word stands for another of nearly the same meaning. Asking for it as a fact makes a key, a model and a member disagree over nothing.
2. **What is worth an AI's work is what a member overlooks:** a word that turns the sense around, hidden in a long sentence.

**Decided by the session,** item [1355](../../../../harvest/rulings/1355.md):
1. For each sentence whose words differ, the member always sees the words that differ. That is the program's, and a fact.
2. The AI answers one thing more: what a reader would now do or believe otherwise, in one short line, or nothing. What it names comes first in the list; the rest is shown as "worded otherwise". It is a proposal, and hides nothing.
3. In a test only those count that are plain: a value, a direction, a "not", who does it, "may" and "shall". A word for a near synonym is counted for nobody.
4. The form as built ("reworded", "changed") stays until this one is tried with Opus.

*Tradeoff:* the member reads a line more for each changed sentence, and nobody tells them that a synonym is safe to skip.

## 26. Harder questions on tables (31 December 2026)

`claude-opus-5-6` by item [1353](../../../../harvest/rulings/1353.md): 24 newly drawn questions on tables of 30 to 3,000 rows, in the form "conditions" (§24) and in everyday words; 81 askings, no money. An answer counts as right where it comes out right on the table and on five others drawn after the same pattern.

| Of 8 each | Right |
|---|---|
| Names that have to be read, such as the schools among up to 400 payees | 7, with 1,600 of 1,600 names sorted right |
| Conditions joined by "or" or "neither ... nor", or a limit on a group's result | 8 |
| Sums, counts and firsts by group, in order, the first few only | 8 |

**The one miss is our form's:** three conditions came as a flat list, where the form wants a list of lists. Read as one group they are right. *Decided:* the program takes a flat list as one group, since that has only one meaning; the form is worded so that the outer list is plain.

**The scoring is sound:** of 118 small slips made on purpose, 18 pass on the table itself and none on all six; all 47 other ways to write a right recipe pass. One name sorted wrongly often doesn't show in the outcome, so names are counted beside it.

**One slip of ours was found:** a question said "by department" where its key goes by vendor. It was put right and asked anew; its first answer isn't counted.

**So this form is what the table job is to be built on,** with "read", "or" and a limit on a result. What it can't say yet: how many different names there are; averages and shares; the largest by a number within each group; the first few of each group; one column against another; groups that have none.

**What the set is fit for:** a first sieve of cheap models. Not for ranking good ones: Opus is at the top of it, eight of a kind are few, and Opus wrote the everyday wording. Whether Luna and Haiku are asked it is before Bob as `qy9vwbswm`.

**Two weak points found on 1 January 2027,** while the words were cut out for the builders ([`ai-table-words.md`](ai-table-words.md)): the titles of five of the 24 tables say outright that headings are swapped, so the set shows little of how an AI does with a heading that misleads; and the form asked for one number where "between" needs two.

**The records and the set:** `26280b56e5be6c8827d5366f2001cb938407b96eb21328da36ce68ccb83544e9` (its README says how another model is asked).

## 27. What a reader would now believe otherwise (1 January 2027)

`claude-opus-5-6` by item [1353](../../../../harvest/rulings/1353.md): 12 newly drawn pairs of editions, each asked once, no money. A program drew by lot what was done to which long sentence; the wordings were written to the draw. Of each sentence that doesn't stand word for word in both, the AI said which sentence stands for it, and in one line what a reader would now do or believe otherwise, or nothing (item [1355](../../../../harvest/rulings/1355.md)).

| | Opus | The program alone |
|---|---|---|
| A plain change, of 15 | 15 | 9 |
| A plain change in a sentence reworded throughout, of 14 | 14 | 9, one by luck |
| Only reworded, and raised all the same, of 36 | 0 | 2 |
| Gone 22, new 9 | all, none wrongly | not tried |

"The program alone" puts first each sentence in which a number, a day, a word such as "not" or "unless", "may", "shall" or "must", or "and" or "or" differs.

**What it shows**
1. **The question works.** Nothing had to be mended, so no second round was asked.
2. **What an AI adds is 12 of the 29 changes:** which way something goes, who does it, when a time begins. The rest the program sees by itself.
3. Each open sentence with one neighbor on each side is enough to go by.

**Decided by the session,** item [1359](../../../../harvest/rulings/1359.md): the job is built so, in place of the labels "reworded" and "changed". Where no answer comes, or an AI isn't used, the program's own list puts first what it can find, and a member is told that this is all it goes by.

**What it doesn't show:** what a cheap model does (`qk5p3x79r`, before Bob); texts with more than 12 open sentences, or cut into parts; two changes in one sentence, sentences split or joined, near synonyms. Opus wrote the wordings, answered, and read the answers, which flatters it. Each kind of change is few, from one to eight.

**The tried words.** For the builders, to the letter; the two editions follow, and nothing after them. The system prompt was: "You compare two editions of a text for the people who read it. Do just what is asked."

```text
P1 and P2 are the first and the second edition of one text. Only a part of each is shown: every sentence that does not stand word for word in the other edition, with the sentence before it and the one after it.
Each line is one sentence, with a mark before it: E and a number in the first edition, F and a number in the second. The numbers of the second are its own and tell nothing of the first. A line with = after its mark stands in both editions word for word; it is there only to show the place. A line with three dots stands for sentences that are left out.

Take each line of the first edition that has no =, and say two things of it.
1. Which line of the second edition without = stands for it. If none does, null.
2. Otherwise: what would a reader of the second edition now do or believe otherwise than a reader of the first? One short line that tells what it is now and what it was. If nothing, null. A sentence can be turned around or put in other words throughout and still tell its readers the same: that is null. A small word that matters can stand in a sentence that looks nearly the same, or in one that is worded anew. So read both sentences to the end, and set each part of the one beside its part in the other.

Answer with a JSON list and nothing else. It has one entry for each line of the first edition that has no =, in their order, and each entry is a list of three: the mark, the mark of the line that stands for it or null, what is otherwise or null.
```

**The records and the set:** `5d3fab6492915e46779daf55cb7e1fcc76325e39348146ed7a4e6139fa0f5f03`. Its second editions are altered for a test and are nobody's own words. Builders don't open it.

## 28. Luna and Haiku on both sets (1 January 2027)

By item [1360](../../../../harvest/rulings/1360.md): the questions of §26 and §27, each once to each model, in the very words that Opus had been sent.

| | Opus 5.6 | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|
| Tables right, of 24 | 23 | 20 | 22 |
| Names to read / "or" and limits / groups, of 8 each | 7 / 8 / 8 | 7 / 5 / 8 | 7 / 7 / 8 |
| Names sorted right, of 1,600 | 1,600 | 1,600 | 1,585 |
| Editions: plain changes told, of 29 | 29 | 28 | 24, and 28 with one answer whose form was wrong |
| Only reworded, and raised all the same, of 36 | 0 | 0 | 0 |
| Sentences paired, of 65 | 65 | 65 | 53: 5 called gone, 7 in that one answer |

These are single askings of few questions. They rank no model and reach no mark.

**Where the misses come from**

| Cause | Misses |
|---|---|
| The question can fairly be taken in two ways, or no column tells what it asks | 3: a status "paid" that the key doesn't ask for; whether "US" is a state; "how many committees" of a table that names none |
| The form | 2 of Haiku's editions: null stands both for "no sentence stands for it" and for "nothing is otherwise", and was mixed up |
| Our words | 2: "what to look for" came back as how a name is spelled, and all 15 names sorted wrongly follow from that; and of two swapped headings only the title told |
| The model | 2: a condition that holds beside an "or" was left out of its second group; an amount "less than that", turned around within a long sentence, which both models missed and Opus saw |

**What it shows of the architecture**
1. **The split holds.** The AI says what is wanted, and the program does the work: both cheap models come near Opus, on tables of up to 3,000 rows.
2. **In the editions test, neither raised a sentence that was only reworded.** So what they name can go first in a member's list.
3. **Of nine causes seven are ours.** The program would have caught four faults by their form (a part that is no column, a mark of the wrong edition, a sentence called gone beside a new one much like it). It can't catch a recipe that is well formed and means something else: there the member is protected by reading in plain words what the recipe does (§24).

**Decided by the session** (item [1361](../../../../harvest/rulings/1361.md)), to be tried on fresh questions with Opus first:
1. Conditions that hold for every row stand in a list of their own, "always"; those joined by "or" in another, "any". Nothing has to be repeated.
2. What is to be read is told by what the thing is, and not by its spelling.
3. An AI can say in one line that no column tells what the question asks. Then nothing is worked out, and the member reads that line.
4. For editions each answer has its own word: "none", "nothing", "gone". No null.
5. A sentence called gone that shares half its words with a new one is asked about once more, the two side by side.

**The records:** `097a4e23502dca3d3d4cb5f51147cd65907ac715113fb4e440dd1cd61b0b0386`.

## 29. The second round: our faults mended first (1 January 2027)

By item [1362](../../../../harvest/rulings/1362.md). Fresh questions, the mends of item [1361](../../../../harvest/rulings/1361.md), and before any cheap model was asked two readers who hadn't written the sets went through them. They found 22 faults by which a right answer would have failed or a wrong one passed, and 18 places that could trip a weaker reader, though Opus had answered both sets without a miss. All but a few small ones were mended, and Opus was asked anew.

| | Opus 5.6 | `gpt-6-luna` | `claude-haiku-5-5` |
|---|---|---|---|
| Tables right, of 24 | 24 | 21 | 23 |
| Of these, the five that no column can answer | 5 | 5 | 5 |
| "Can't" said where the table can answer, of 19 | 0 | 0 | 0 |
| Names sorted right, of 790 | 790 | 790 | 790 |
| Changes told, of 52 | 52 | 50 | 51 |
| Only reworded, and raised all the same, of 58 | 0 | 0 | 0 |
| Gone, of 29 / wrongly called new | 29 / 0 | 29 / 0 | 29 / 0 |

Each question was asked once. The questions aren't those of the first round, so the rounds can't be set against each other figure by figure.

**What it shows**
1. **No miss came back of any kind that a mend was made for:** conditions beside an "or", names told by their spelling, null with two meanings, a guess where no column tells.
2. **All four misses on tables are one kind: the wrong one of two columns.** Twice the day on which something was put online for the day on which it was published, in a column headed "publicdate"; once a column whose heading is planted wrong; once the condition on one day and the last by another. The table's own heading leads astray, so more words to the AI won't end it. The program can show which column was taken, with its span, and name the other (item [1367](../../../../harvest/rulings/1367.md)).
3. **All three misses on editions are lines that fall short,** of sentences rightly paired. In two the word that was left out ("may" for "must") is one that the program marks by itself.
4. **A perfect answer of Opus doesn't show that a question is sound.** Who didn't write it has to answer it blind, and to try the scoring with right answers in other forms and with wrong ones.

**What it doesn't show:** a rate. To show that at most 1 answer in 100 misleads takes about 300 with none that does. Programs draw both sets, so 300 are within reach once the product itself asks, in the words that members' runs use.

**The records:** `99585a0a4444b89e9cc5d7d185312df0bfb24c15eff233859a4d1fa8c03ed99a` (the questions on tables) and `dbeba6e48afa11f7ec79251f8c6b82e0d81b452003061efa51e7c8a860e02a1f` (all else).

## 30. One account, one cheap model (1 January 2027)

By items [1373](../../../../harvest/rulings/1373.md) and [1374](../../../../harvest/rulings/1374.md): most teams will have a single account, in which one model is cheap and the others cost much more. So every job goes up these steps, and stops at the first that settles it.

| Step | Who | Costs |
|---|---|---|
| 1. All that code can do | the program | nothing |
| 2. The one small thing that needs reading | the cheap model | well under a cent |
| 3. What can be proved wrong goes back once | the cheap model | the same again |
| 4. What is still in doubt | the strong model of the same account, judiciously, within the team's limit | many times more |
| 5. Only what that can't settle | the member: one simple choice, or what is good and what is doubtful told apart | a moment |

**What calls for step 4** has to be something that the program sees: a proof that fails twice, or a cheap check that disagrees. In the 86 answers of Luna and Haiku in the new form to table questions that can be answered, 7 were wrong. The proofs point at 2 answers, one of them wrong. That another day gives another result points at 12, three of them wrong.

**A cheap check that fits one account:** the same model asked twice, the columns in another order, and what comes out compared. On ten old questions Luna's answers were often not wrong the same way: of 20 pairs with a wrong answer in them 16 differed. In the new form it did no good (§31). Elsewhere a second asking did harm (§14, §17), since its answer replaced the first. Here it replaces nothing: a difference only says "look again".

**A choice put to a member,** as it would read where a table on books has two days for each:

> Each book here has two dates. Which one do you mean?
> - **"date"**, for example 5 March 1908. The last book is then *The Long Pier*.
> - **"publicdate"**, for example 2 June 2014. The last book is then *Harbor Songs*.
> - **Show me both**

It is asked only where the answers differ and the strong model can't tell either which is meant, or the team's limit allows none, and under the result, not before it. Before anybody builds such a choice, its words are read by somebody who doesn't know the program.

## 31. The same cheap model asked twice (1 January 2027)

By item [1376](../../../../harvest/rulings/1376.md): the 24 table questions of the second round once more to Luna and Haiku, the columns in another order, and what comes out compared.

| Sign that an answer may be wrong, in 48 questions with 3 wrong results | Signs | Needless | Wrong ones left unnoticed |
|---|---|---|---|
| Two askings differ | 2 | 1 | 2 |
| The four proofs (item [1370](../../../../harvest/rulings/1370.md)) | 1 | 0 | 2 |
| The proofs, and another day gives another result | 13 | 10 | 0 |

**Asking twice isn't worth it here.** Two of the three wrong results came out the same again: a heading that misleads does so in any order. What had spoken for it, ten old questions of which 16 of 20 pairs differed (§30), came from the older form, in which the slips were of chance. The new form has done away with most of those, and what is left is steady.

*Small:* three wrong results give no rate. The proofs were found on answers that include these.

**Decided by the session,** item [1378](../../../../harvest/rulings/1378.md): no second asking. The signs are the proofs and the other day.

**The records:** `3214b2db216ec88761ddb08833e8d8a55cec4c975d1ca9b7b625657e6fc7d08a`.

## 32. The 300 fresh questions are drawn (1 January 2027)

150 on tables (120 ordinary, 30 with a heading that misleads; 25 that no column can answer) and 150 on two editions, in the format of the gate's paper. **No AI has been asked any of them.** In the store: `bde3f668995dbfe65416fd8690f8bd0e6780af9d7258ecedffe3944d79b6674f`, with the program that draws them, its proofs and what it doubts (`FAULTS.md`).

**What is left before an AI is asked:** the gate's own `check` (its pieces G2 to G4); then somebody who didn't write them answers a sample blind and mends what is ours; then Opus; then, with Bob's yes and the cost, Luna and Haiku.

**What to mind**
1. **They aren't 300 separate questions.** The tables come from 25 registers with six questions each, and the editions use some 180 invented rules again with other figures. No misleading answer in 300 would therefore show less than item [1119](../../../../harvest/rulings/1119.md)'s 1 in 100 asks. Either the set is spread wider before it is asked, or Bob is told so with the result.
2. **The lines need a reader.** The lists by which a line counts as telling a change are wide.
3. **Not in the set:** a sentence split into two, two changes in one sentence, lines of totals, a question with two fair answers, and a right recipe that can't be carried out.
