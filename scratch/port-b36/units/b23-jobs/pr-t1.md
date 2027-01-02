# T1: columns, lines of sums and conditions of a table's recipe
Three new files in `found/ai-jobs` with types of their own; the old job, `contract.ts` and `edge/words` are untouched, and nothing uses the new files until T2. No AI was asked, and `JOBS_OFFERED` stays empty. Items 1361, 1367, 1370.

- `src/columns.ts`: part c of `ai-table-words.md`, to the letter. Untried: the line of a column without a filled cell (`nothing`), and "‹E› of ‹N› cells empty" for numbers and identifiers.
- `src/sum-lines.ts`: lines that only add up others, by their words or their sum.
- `src/conditions.ts`: "always", "any", "result" and "most" as read from a reply; a row kept, left, or not decided; and a condition as a result has it.

## Rulings
1. **A year is a word of its own.** In a column whose numbers are all whole years from 1800 to 2199, a number neither adds up nor is added: "| 2042 | 30" is counted. *Tradeoff:* amounts that all lie between 1800 and 2199 add up nothing in that column, so a line of sums without "Total" is counted there (it can be told only as `twice`).
2. **A sum is looked for since the last line of sums and since the last row that adds up.** A name that adds up by chance would else hide the true line of sums below it. *Tradeoff:* one look more for each row; the rows looked at are still only the three kinds of run.
3. **The cells right above count for "Parks total" and for a shared cell without the lines of sums between them.** *Tradeoff:* none seen.
4. **The value of a size test goes back also where no cell may be of ITS kind,** as "more than 5" on a column of days, and not only where no cell is a number or a day. Else every row would be passed over. *Tradeoff:* one asking more there. A column without any cell proves nothing, and doesn't go back.
5. **At most 40 conditions in each of "always" and "any",** and not in both together: each is read for itself. *Tradeoff:* 80 in all.
6. **A remark beside a condition (a text or null) is dropped; anything else beside it, as "not": true, sends the condition back,** since it may turn it round. *Tradeoff:* a harmless field with a number goes back once.
7. **A condition without its value goes back as `not_offered` with its own words,** not as `left_out`: "You gave no answer to this item" would be untrue of a list that is there.
8. **A cell as it is written goes before any other reading, and a day with slashes isn't read in a column that has a day such as "13/5/2041".** An AI that writes YYYY-MM-DD, as it is told, is read. *Tradeoff:* none seen.
9. **Numbers that all differ, are equally long and have a point ("12.50", "13.75") are told as "identifiers, each different",** since Arch's page says so to the letter. *Tradeoff:* a short column of amounts may be told so; a sum of it isn't refused.

## Asked of Arch
The exchange puts "If your answer is right as it stands, give it again and say which sentence shows it." behind EVERY fault that has an answer (`backOf` in `found/ai-exchange/src/rounds.ts`), firm ones too. So it would follow "Give another column." of the two firm proofs, and the firm faults of a condition here. To leave it out where all faults told are firm is one line there, but it changes what today's jobs say of their firm faults as well, so `EXCHANGE_VERSION` would rise, unless it is left out only for `isOnce` with `isFirm`, which no job has yet. Recommended: the latter.

## Tests
Two new files, 9 cases, each passed by `pnpm once` at its first run. Types of `found/ai-jobs` and `biome ci` pass. Whole suites not run.
Larger than drawn: 704 lines of code for 430 (conditions 462), 317 of cases for 180; the limit, "most" and the form for a result stand in `conditions.ts` too.
