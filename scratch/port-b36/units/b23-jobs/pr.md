# found/ai-exchange, found/ai-jobs and edge/words: two editions and a table in their tried words

What changed between two editions, and the recipe that answers a question from a table, are now asked in the words of `ai-edition-words.md` and `ai-table-words.md`. Of two editions an AI is asked only about sentences that have no partner; the program pairs and marks the rest. Of a table it is told what each column holds, and not the rows: it gives conditions, and the program keeps the rows, has names read in a second asking where that is needed, and works out the answer. `daysToGoBy` tells what every other column of days would give, and `recipeWords` in `edge/words` says a recipe back to a member in sentences. Nothing reaches a member yet: `JOBS_OFFERED` stays empty, and no AI was asked anything.

Items 1337, 1359, 1361, 1367, 1370, 1374, 1375, 1380 and 1381. What callers take stands in `docs/engineering/slices/port/owed/b23-jobs.md`.

## Decided, as rulings

### The exchange
1. **A job may settle four things itself:** an answer of its own shape (`own`), what a field left out can only be (`leftOut`), a fault told once (`isOnce`), and a first message with its own form (`hasForm`). Jobs without them are read, told and judged as before, so `EXCHANGE_VERSION` stays "1". *Tradeoff:* four more things in the contract that only these two jobs use.
2. **A fault that is told once is told by its exact words;** in others it is another fault, told once itself. *Tradeoff:* a recipe changed beside it can bring one more asking.
3. **After a fault that is both told once and firm, "If your answer is right as it stands, give it again ..." isn't said,** since the same answer can't be carried out. *Tradeoff:* the firm faults of other jobs still have that sentence.

### Two editions
4. **A usable second answer stands before the first, also where it says "none".** *Tradeoff:* a right first answer can be lost to a wrong second one. Two bounds on it: a sentence that gave up its line isn't "gone" while another that its first message showed stands for none; and a sentence of the second edition that an answer named which no longer stands isn't "new". Both are told as not compared.
5. **Equal sentences are paired one to one by their place;** of copies too many, those nearest by their share of the stretch have a partner. *Tradeoff:* which copy is left over, the program picks.
6. **Of two that changed places both are "moved"; at most 20 pairs are asked about once more, the likest first; "new" is said only once every sentence of the first has an answer.** *Tradeoff:* one sentence without an answer takes "new" from all that nobody named.
7. **A figure in the AI's line is held against the whole of a very long sentence.** *Tradeoff:* a figure of a piece that wasn't shown passes.
8. **Marked as a day: also a month or a weekday by its name, and "May" with a capital. Marked as a number: also "hundred", "thousand", "million", "billion" and "percent" alone.** "By June 5" and "by July 5" are two days without a year. *Tradeoff:* a "may" that begins a sentence is marked as a day; fractions and ordinals in words, "zero" and "dozen" have no mark, and the words that differ are shown all the same.
9. **A matter whose texts are long but of which little differs is one message:** 120 sentences an edition and 120,000 characters count what is shown. *Tradeoff:* a text with thousands of new sentences is still refused beyond 40 parts.

### A table: what is read and what goes back
10. **Four things that the program proves from the cells go back once:** a group by a column of which nearly every cell differs (4 or more that all differ, or 20 or more of which nine in ten stand once); kept rows that all fall into one group; a sum of a column without a number; a first or last by a column without a day. Given again the first two stand, and the last two are not proposed. *Tradeoff:* a right recipe costs one asking more.
11. **A year is a word of its own.** In a column whose numbers are all whole years from 1800 to 2199 nothing adds up. *Tradeoff:* amounts that all lie there add up nothing, so a line of sums without "Total" is counted.
12. **A line of sums is looked for since the last such line, since the last row that adds up, and among the rows above that share a cell.** One that has a name, a day or a year of its own is counted, and told. *Tradeoff:* no other run of rows is looked at, since in a long table chance makes many sums.
13. **The value of a size test goes back where no cell may be of its kind,** as "more than 5" on a column of days. *Tradeoff:* one asking more.
14. **At most 40 conditions in each of "always" and "any".** *Tradeoff:* 80 in all.
15. **A remark beside a condition is dropped; anything else beside it, as "not": true, sends it back.** *Tradeoff:* a harmless field with a number goes back once.
16. **A condition without its value goes back in its own words,** and not as an item without an answer. *Tradeoff:* none seen.
17. **A day with slashes isn't read in a column that has a day such as "13/5/2041".** *Tradeoff:* such days are told as not read.
18. **Numbers that all differ, are equally long and have a point are told as "identifiers, each different",** as Arch's page has it to the letter. *Tradeoff:* a short column of amounts may be told so; a sum of it isn't refused.
19. **"take": "none" without a line under "can't" ends as `not_answered`; a line beside a recipe that stays ends as `at_fault`, and the line isn't shown.** *Tradeoff:* the member then hears only that the recipe has a fault.

### A table: what comes out
20. **Where rows were kept and none has a usable cell in the column that is taken, nothing comes out,** and not "$0". *Tradeoff:* no figure where one cell in a strange form was the only one.
21. **A column is put in order by the form that at least half of its filled cells have; the others stand last, and the member is told so.** With fewer, `order_unread`. *Tradeoff:* a list that isn't cut isn't called not whole for it.
22. **The program sorts by `found/calc`'s comparing of numbers, and not by its step "sort",** so that who shares the last place goes by the same comparing. Sums and counts are `evaluate`'s alone. *Tradeoff:* `apart` has to tell what a recipe of `found/calc` can't say.
23. **A row without a cell for the order is passed over only where the list is cut, and the outcome then isn't whole.** *Tradeoff:* an empty cell there makes the first five not whole.
24. **What changes nothing is `null` in a result's recipe:** an order of one figure, `most` 1 beside one figure or one first or last, a names column given as its own group. *Tradeoff:* the recipe shown isn't letter by letter what the AI gave.
25. **Cells that look alike are told for a column's conditions together.** *Tradeoff:* an "is not Acme" beside them hides one.
26. **A counted row that is as much as others together is told where any of these is counted too,** and not only where all are. With "All" kept and one of its parts left out by a condition, the other parts are counted twice as well. It is told for a count too. In a sum also one that stands above its parts, or adds up rows and their sum. *Tradeoff:* more that is only chance is told.
27. **Equal cells are equal also where an accent is written as a sign of its own.** *Tradeoff:* none seen.

### Names and days
28. **A name is read only where the other conditions leave a row to hang on it. Nothing comes out while one has no answer.** A row left out by an empty cell is told even if its name was never read. *Tradeoff:* some of those names wouldn't have fitted.
29. **More messages than `mostMore` said: nobody is asked.** *Tradeoff:* three wordings for one short column get no answer.
30. **What every other day gives stands in `daysToGoBy`, and not in the result:** every other column of days, also where it gives the same or nothing, and for days to group or order by too. *Tradeoff:* the caller needs the table at hand and sifts, and the recipe is carried out again.
31. **"The amounts change" is held against all groups that either outcome shows, before any limit or first few.** A group that the other day merely drops from the first five has no other amount. *Tradeoff:* each column of days is worked out twice.
32. **Where the other day needs a name that nobody read, nothing comes out by it.** *Tradeoff:* nobody judges that day until the names are read.
33. **A column is one that a recipe goes by as days where most of its cells are days, or where the recipe took or compared its days, or these make the groups, the names or the order.** Else a column of 2 days among "pending" was gone by without a word. Only the first kind is set beside another as a rival. *Tradeoff:* a rival of which fewer cells are days isn't named.

### A recipe carried out again
39. **`carriedOut` carries a result's recipe out on any table with its columns, by the same code as a result.** The gate holds a recipe against other tables by it. *Tradeoff:* one more function in the contract that no member's page needs.
40. **No message hangs on the digest that a caller hands in:** the names to read are mixed by a lot of the program's own. What the gate asks is then what the product asks. *Tradeoff:* the lot is a plain sum of signs, and no secret.
41. **`RulesTold.short` goes,** since no job tells it (Arch). *Tradeoff:* a later short question brings it back, with a new version.

### What a member reads
34. **Where a thing stands is told by the part of the recipe (`stands.said`), and each sentence says which part it is about (`about`).** *Tradeoff:* a page finds the word within the sentence by the column's name.
35. **Up to four digits a number has no comma, since it may be a year.** *Tradeoff:* "5000" beside "12,500".
36. **Two columns with one heading are "'Paid' (the first)" and "'Paid' (the second)".** *Tradeoff:* longer sentences.
37. **Where nothing came out there is one sentence, the reason.** *Tradeoff:* what the recipe would have done isn't said.
38. **Where all that came out share the last place, it is said that more are given than were asked for; where nothing is kept, no order is said.** *Tradeoff:* one sentence more.

## Words that an AI is told
All were held against the two pages by a script, letter by letter: both askings on editions; of a table the asking, F1, the columns, the lines of sums, the form, the names' asking, and the four texts that go back. `VERSION` of both jobs is "3", with pins.

**Tried** in the second round: everything but the following.

**Never sent to any AI,** each marked so in the code:
- editions: "Say “now” and “before”, and use neither P1, P2 nor a mark."; in a part, "Only a part of each is shown: ... they are asked about apart." and "If none of those shown does";
- a table: the four texts on what the program finds in the cells (ruling 10); the line of a column without a filled cell; "‹E› of ‹N› cells empty" for numbers and identifiers.

"days" is also said of a column whose days are written otherwise than in the tried tables ("January 5, 2041"), and "T1 is a table of 1 rows" of one row, since the words are to the letter. What goes back is else in the exchange's own unchanged words.

## Canon texts to fold (asked of Arch; none is folded here)
- **`b7szx9`, two editions:** same, moved, worded otherwise, gone or new; what a reader would now do or believe otherwise, as the AI's proposal beside both sentences; what the program marks. "The AI says which is which" goes.
- **`b7szx9`, a table:** the AI is told what each column holds, and not the rows, and gives conditions; "no column tells"; the four proofs; names are read in a second asking, each once, only where a row hangs on them, and nothing comes out while one has no answer; what came out isn't shown to the AI, so that "whether the AI said that it doesn't answer the question" goes too; a counted row that sums up others is told where some or all of these are counted; the cells of the days gone by stand in the result, and what every other column of days gives the program works out.
- **`fahg3b`:** what a recipe can't say by itself is now also joining conditions by "or", asking whether a cell is empty, and giving only the first few. "Keeping rows that no column names" goes.
- `3sjajj` is cited by `daysToGoBy`; its "Not built yet" still holds of the menu. `18vwa4` needs no change.

## Old cases changed
- `table-recipe`, `table-figures` and `table-names` are out: they held marked rows or the question on what came out. What still holds stands in `recipe-asked` and `recipe-out`, which are longer than drawn for that reason.
- `told`: its case of a table is out, for the same reason.
- `editions-apart`: all out but the refusal by 41 parts. `two-editions`: what held five labels, `was` and `now`, or answers for the second edition is out. `long-sentences`: the last case answers in the new form.
- `names-read`: the order of its three names and the pin of that message, by the new lot; `pin`: without `short`.
- New: `own` in `found/ai-exchange`; `editions-asked`, `editions-again`, `editions-in-parts`, `copies`, `marks`, `columns`, `conditions`, `recipe-asked`, `recipe-out`, `names-read`, `days-to-go-by`, `twice-and-days`, `carried-out-again` in `found/ai-jobs`; `recipe-words` in `edge/words`.

## Notices
- `nqg5j491f` (`nxra50` on `found/ai-exchange`): met. What is new in the entry, a stronger AI and a choice put to the member, is marked there as not built, and nothing in the package says otherwise.
- `nwjk5fnrp` (`b7szx9` on `found/ai-jobs`): stays open until the folds above, since this changes what the entry tells of editions and tables.
- The merge raises no contract notice (`canon merged --dry-run`).

## Tests
Types of all that depends on the three packages; the suites of `found/ai-exchange` and `edge/words` passed at 32375d0cf6. Of `found/ai-jobs` the two newest files pass; its whole suite, and that of `edge/words`, which rests on its contract, are still to run on the last code (0c63d1f6e2).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
