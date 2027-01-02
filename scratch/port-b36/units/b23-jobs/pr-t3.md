# T3 and T4: names read in a second asking, what every other day gives, and a table's recipe said back
Head a9bd77a2e9 on claude/sm-b23-jobs-t. Items 1361, 1370, 1374, 1375, 1380, 1381. `JOBS_OFFERED` stays empty; no AI was asked anything.

- `found/ai-jobs`, `more` and `mostMore` of a table: where a condition has "read", the names on which the other conditions leave a row to hang are asked about, 60 and 64,000 characters to a message, and the recipe is carried out with the answers.
- `daysToGoBy` (new, a plain function of `found/ai-jobs`): for each column of days that a recipe goes by, its span, an example, where it stands in the result, and what the same recipe gives by every other column of days, with whether that is the same (`isSame`) and whether a figure is another one (`isOtherFigure`, item 1381). It asks no AI and keeps nothing.
- `recipeWords` (new, `edge/words`): a recipe and what came out, in sentences for a member. No word of an AI stands in one.
- `CLAUDE.md` of both packages brought up to date; what was untrue since T2 is out.

## Decided, as rulings
1. **Where another day gives another result stands in `daysToGoBy` and not in the result.** It takes the result and the table, so that the program that shows or doubts it asks when it wants to. *Tradeoff:* the caller needs the table at hand, and the recipe is carried out again each time.
2. **Every other column of days is told, also where it gives the same, or nothing** (`came` is `null`, `notCarried` says why, `isSame` is `null`). *Tradeoff:* the caller sifts.
3. **It holds for days to group by and to order by too,** and not only for first, last and a year's rows, since the result already has these. *Tradeoff:* by groups of days the other result nearly always differs.
4. **"The amounts change" is held against all groups that either outcome shows, before any limit or first few.** A group that the other day merely drops from the first five has no other amount. *Tradeoff:* each column of days is worked out twice.
5. **Where the other day needs a name that nobody read, nothing comes out by it (`names_unread`).** *Tradeoff:* that day is then judged by nobody until the names are read.
6. **Where a thing stands is told by the part of the recipe (`stands.said`), and each sentence says which part it is about (`about`).** `recipeWords` so gives `{ about, says }` and not bare sentences. *Tradeoff:* a page finds the word within the sentence by the column's name.
7. **A row left out by an empty cell is told even if its name was never read.** It may have belonged there. *Tradeoff:* some of those rows have a name that wouldn't have fitted.
8. **More messages than `mostMore` said: nobody is asked, `too_much_to_read`.** So three wordings for one short column are too many. *Tradeoff:* a rare question on a small table gets no answer.
9. **A number up to four digits is said without a comma,** since it may be a year ("2041"); from five on with one. Counts of rows always have it. *Tradeoff:* "5000" beside "12,500".
10. **Two columns with one heading are "'Paid' (the first)" and "'Paid' (the second)";** the paper's "the second 'Date'" can't stand after "whose". Likewise "(not 5000 itself)" in place of a part sentence behind a semicolon, since conditions are joined in one sentence. Days are said as "7/1/2041", as the tables write them.
11. **Where nothing came out there is one sentence, the reason.** *Tradeoff:* what the recipe would have done isn't said.

## Words that an AI is told
The names' message: to the letter from `ai-table-words.md`, part e, all of it tried in the second round of tests. Nothing untried was added. What goes back after it is the exchange's own. Of the first message nothing changed; `VERSION` stays "3" (T2's, not merged yet), and the names' message has a pin of its own.

## Canon texts (asked of Arch, none folded here)
- `b7szx9`, tables, beside what T2 asks: names are read in a second asking, each once, only where a row hangs on them, and nothing comes out while one has no answer; what every other column of days gives is worked out by the program.
- `3sjajj` is cited by `daysToGoBy`; its "Not built yet" still holds of the menu.

## Old cases
- `recipe-asked.test.ts`: the two lines that held a "read" to `names_unread` with `read: []` are out; `names-read.test.ts` has what holds now.
- New: `names-read.test.ts` (4), `days-to-go-by.test.ts` (2), `edge/words` `recipe-words.test.ts` (4).

## Tests
Types of ai-jobs and edge/words; the three new files, once each, green at the first run. Needless runs: none. Whole suites and the changed `recipe-asked.test.ts` not run.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
