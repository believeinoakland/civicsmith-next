# Why table questions are answered wrongly (1 January 2027)

**All of the above, in unequal parts.** When an AI is truly wrong it has nearly always taken the wrong column: 24 of 29 times. In 22 of those 24 we had put a wrong heading over the column on purpose. Beside that, our scoring, keys and second steps did as much harm as the AIs.

*Counted:* 473 stored answers, a line each in `table-answers.csv`. 408 answer a question (Luna 178, Haiku 58, Opus 172; 142 different questions, of which ten make up 100 answers). The other 65 only name what columns hold. No AI was asked. Steps, headings and "a careful person" are my judgment. Opus wrote most questions, so its score is flattered.

## 1. Right then, and right as it ought to be

| Way of asking | Luna and Haiku: then | ought | Opus: then | ought |
|---|---|---|---|---|
| Rows marked, old one-shot | 40 of 50 | 40 | 9 of 10 | 9 |
| Rows marked, exchange, first answer | 73 of 90 | 77 | 26 of 30 | 30 |
| Rows marked, one asking (§24) | – | – | 12 of 12 | 12 |
| Conditions, before the mends | 42 of 48 | 42 | 95 of 96 | 96 |
| Conditions, second round, mended | 44 of 48 | 44 | 24 of 24 | 24 |
| **All** | **199 of 236** | **203**, and 5 open to two readings | **166 of 172** | **171** |

## 2. Whose fault were the 43 scored wrong?

| | Before the mends (336 answers) | Second round (72) |
|---|---|---|
| **Our handling:** the scorer failed a harmless label (8), or a flat list (1) | 9 | 0 |
| **Our question or key** can be read in two ways | 5 | 0 |
| **The AI, in our trap:** it went by a heading over the wrong column | 20 | 2 |
| **The AI, helped along by our words,** such as "The one that ends first at the top" taken as "only the first" | 4 | 0 |
| **The AI, where two columns fit the member's word** | 0 | 2 |
| **The AI alone** (one row marked wrongly) | 1 | 0 |

**Not in the table, and as bad:** our own second steps spoiled 27 right first answers (20 in §14, 6 in §17, 1 in §18) and mended 7.

## 3. The step, for the 29 true misses (28 cheap, 1 Opus)

| Column | What is taken | A condition | Reading names | Understanding, limits' values, groups, order, the first few |
|---|---|---|---|---|
| 24 | 2 | 2 | 1 | 0 |

- **No miss at all:** adding up and counting, which the program does; the number or day of a limit; questions with no condition (16 of 16, cheap); questions that the table can't answer (10 of 10, cheap).
- **Size makes no difference:** 33 of 36 right above 500 rows, 53 of 60 from 32 to 500 (cheap).
- **Names:** 4,765 of 4,780 sorted right. All 15 misses come from one answer that looked for the word "School".
- **A careful person** would have got 27 of the 29 from what the AI was shown, and most people the other 2. The rows would add little. Opus answered 17 of the 23 questions that a cheap AI missed, 20 times, and was right 19 times.

## 4. What separates right from wrong (cheap AIs)

| The headings | Right | Wrong | Open |
|---|---|---|---|
| Fit, or misfit only where it doesn't matter | 92 of 101 | 6 | 3 |
| Misfit, and the title says so | 28 of 31 | 3 | 0 |
| Misfit, not told, but the cells show it (names under "Licence") | 57 of 71 | 12 | 2 |
| Misfit, not told, cells of one kind (two days swapped; a hint tells) | 26 of 33 | 7 | 0 |

- **How we pose it matters.** Same ten questions, same AI (Luna): 7 wrong columns in 40 the old way, none in 40 in the exchange, which says what each column's cells hold.
- **That doesn't cure two swapped columns of one kind:** Luna missed 7 of 15 such new questions. Opus had 10 of 10. Small numbers.
- **Two days in one question:** where the headings carry the member's words (`filing_date`, `payment_date`) both cheap AIs were right. Where "published" meets `date` and `publicdate` both were wrong, and alike.
- **"Or" between conditions:** 10 of 14 right; one miss is the "or" itself. Too few to judge. I saw no pattern by number of conditions, groups or limits.
- **Not known:** how often members' tables have such headings. We swapped ours, and 135 of the 236 cheap answers were on them.

## 5. What follows

**a. The program can prove many misses.** A sum needs numbers; a first or last needs days; a grouping column mustn't differ in every row; the kept rows mustn't all fall into one group. These four catch 11 of the 29 and stop none of the 353 right outcomes. I found them by looking at these very misses, so only new questions can show that they hold.

**b. Running the recipe again with another column of the same kind** nearly always gives another result, so it sorts little: on days it saves 16 needless questions of 71, on numbers none.

| Ask the member where this gives another result | Catches, of the 18 misses left | Asks needlessly, of 354 right answers |
|---|---|---|
| another day | 6 | 55 (24 of 131 questions) |
| another number | 7 | 112 |
| any column of the same kind | 13 | 256 |

**c. Words don't settle it either.** Matching the question to the headings fails where it is needed: "published" looks most like `publicdate`. An AI's own word on which other column could be meant has never been tried.

**d. Two cheap AIs, compared by result,** on the 43 answerable questions that both had: they differ in 4, and Opus is right in all 4. Of the 39 where they agree, 35 are right, 3 have a fault that doesn't show on the member's own table, and 1 is wrong: the two days. The day test catches that one.

**Who settles what.** *The program:* all working out, the kinds of columns, the four proofs, the form, and whether another day changes the result. *The AI:* which column the words mean, what an "or" covers, names. *The member:* only what their words leave open; here that is 4 questions, and perhaps the two days.

**Proposed**
1. The four proofs; a recipe that fails goes back with its fault named.
2. Two cheap AIs, and a strong one only where their results differ.
3. Where another day changes the result, the program says under the answer which day it went by, and offers the other. It asks beforehand only where the AI says that both fit. That avoids the 55 needless questions, but a member may overlook the line.
4. In our sets, misleading headings are counted apart from ordinary tables. No second step is used before it has mended more than it spoils.

*Left out:* facts taken from tables and tables read from pictures (other jobs), 20 imported answers without their text, stand-in trials, and Opus' first answer to R6, where our question was wrong.
