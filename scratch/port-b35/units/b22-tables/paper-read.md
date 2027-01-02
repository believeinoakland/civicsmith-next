# Unit "tables": what is built (blind reading of paper.md, 31 December 2026)
Read against origin/main 64ab08ad8d (1419 is on it) and the paper. No code changed, no test run, no AI asked, the store not opened. **This page governs and is enough by itself; the paper needn't be opened.** Paths without a folder are in `packages/found/ai-jobs/`. `JOBS_OFFERED` stays empty. The branch claude/sm-b22-tables stands before 1419: take origin/main in first.

## 1. Verdict
| Piece | | Code / tests | Branch |
|---|---|---|---|
| **A** small form: no kinds, "names", the setting | **Ready** | 95 / 85 | claude/sm-b22-tables, now |
| **B1** conditions over 60 rows, without reading names | **Ready but for the tried words (§9, question 1).** All else can be written before they come | 700 / 330 | after A |
| **B2** names to read; the say-back in `edge/words` | as B1. A second builder, once B1's `contract.ts` stands | 320 / 170 | on B1's |
| **C** the gate | **Not yet:** after F1's part for two editions and B2 are on main | 400 / 190 | later |

B was 1,190 lines in one piece; it is 1,020 in two.

## 2. Findings (W = weighs)
| | Paper | What is wrong | What is built |
|---|---|---|---|
| 1 W | §3.2 (a) | A line of sums is any row that lacks one cell and whose number is a run of the rows above. With 5,000 rows, small counts and a column that is often empty, that is by chance true of many rows. True rows are left out | §5.2: its parts are fixed, and its other cells must say nothing of their own |
| 2 W | §3.2 (b) | "Total" counts only where a column is empty in it and filled in EVERY part. One blank among 5,000 rows, or a table of two columns, and the grand total is counted: the sum is doubled | §5.2: the word is enough where the row has nothing else but numbers |
| 3 W | §3.2 (b) | "All", "Sum", "Overall" by form alone: "All" is an ordinary value (district "All") | They go out of the list |
| 4 W | §3.5 | "The AI may hold to an absent word: then it is carried out." By the code it isn't: `check` proves the fault anew each time, so `madeBy` says `at_fault`, held or not (`src/table-recipe.ts` `madeBy`; `rounds.ts` `heldOf`) | §5.5: the absent word goes back by the exchange's own rules and never stops the recipe; `absent` tells it |
| 5 W | §3.5, §6.2 | A fault cites its column, and `cite` gives all its cells: 5,000 of them in the message that goes back | §5.4: `cite` gives the column's line of facts |
| 6 W | §3.9 | A row whose cell in the column of the ORDER is empty is taken out of a list. "All grants to schools, by day" loses true rows only since they can't be put in order | §5.7: such rows stand at the end of the list. Only where a list is cut are they passed over |
| 7 W | §3.8-9 | One name without an answer: its rows are passed over and a figure is shown. Arch: no figure if a batch fails | A batch with any name unanswered has failed: `names_unread`, no figure. `no_answer` goes out |
| 8 W | §2.3, §4 | `alike` is told of conditions alone. Groups by "Acme" and "ACME" with "only over $50,000" or "the first five": each half falls below, and nobody learns of it | §4: `alike` also for the column of groups and of names, and then `isWhole` is `false` |
| 9 W | §2.4 | Words of the AI stand within the program's own sentence ("No cell of 'Department' is '…'"), and an AI can put any sentence there, a finding on a person too | §7: a word that no cell has, and `looksFor`, are never in a `Said`; they are shown beside it as `AiWords` |
| 10 W | §2.4 | The say-back doesn't tell that an AI read the names; a member takes the choice for a fact | §7, sentence "read" |
| 11 W | §3.4 | A reply with 10,000 conditions is tried on 5,000 rows each, against the exchange's rule on hostile replies | At most 40 conditions in all, and `looksFor` at most 300 characters; else `not_offered` |
| 12 W | §9, §12 | The builder is sent to `set.json` for words "to the letter". That is the held-back store | Arch hands the words over (§9) |
| 13 W | §7 (C) | `recipeOn` gives `null` on another table if the first didn't ask about a name there; and a condition word absent from the first table is `AiWords` in the recipe, though the next table may have it. Right recipes would fail | §8 |
| 14 | §3.7, §12.5 | A question more ("do these numbers only name things?"), in words never tried, a field, two codes | Out: §3, decision 5 |
| 15 | §2.3 | `columns` with `ColumnHolds`: the design's §23 found that kinds tell a member nothing | Out, with its six words |
| 16 | §7.5 | `rightByLuck` in a measure that is kept and joined | Out: §3, decision 9 |
| 17 | §3.5 | `between` with the larger first goes back. It has one meaning | Put right (`spelling`) |
| 18 | §3.5 | "read" is refused on columns of codes ("PS-118") | Only where all filled cells are numbers or days |
| 19 | §3.5 | "a column without a number": of "€5" the program can't say so | A fault only where every cell `isNo` number and day, as today |
| 20 | §4 | Two columns of one heading, or of none, can't be told apart in the say-back: a condition on the other column isn't noticed | §7: "the second 'Date'", "column 3, which has no heading" |
| 21 | §10 A(2) | An empty cell is "passed over" of a list of names. It is no name; the list is whole | Not passed over |
| 22 | – | "0012" and "12" are one number to the program, and two accounts to a member | In `is`, `is_not`, `one_of` a cell or value with a zero before other digits is compared as a word |
| 23 | §4 | `units_mixed` for a test of size. Many printed tables have "$" on the first line only: every question on size would come to nothing | A test compares the numbers. The code stays for a sum and an order |

What the paper has right and could have been missed: "not Parks" isn't said of an empty cell; a tie at "the first five"; the bound of `found/calc` that today's `select … in` breaks from about 1,000 rows; `countedTwice` and `totalsIn` going by the square.

## 3. The paper's decisions
1. **61 to 5,000 rows by conditions, more is refused: agreed.**
2. **A row that can't be decided is passed over, named, and the outcome isn't whole (§3.9, §12.2): agreed,** with findings 6, 7, 21. It is sound because it is three-valued: kept where one group is met; passed over where none is met and one group has no "no" but something that can't be told; else left. One bad cell among 5,000 would otherwise stop every sum.
3. **"Is not" isn't met by an empty cell: agreed.**
4. **"Or", empty cells, first few, names once stay out of `found/calc`: agreed.** `found/calc` isn't changed.
5. **The question on what numbers are: overruled, out.** Arch's rule is that a kind is asked only where the program can't tell AND the recipe uses it. All that a recipe uses of a kind is whether the numbers can be added, and by "sum of D" the AI has just answered that. The say-back names the column. No run showed such a miss. *Tradeoff:* a sum over account numbers is caught by the member's eye alone, as today.
6. **With names to read, what came out isn't shown to the AI (§12.6): agreed.** It would take a third list, which the package's form doesn't have, and the step is a setting anyway. The member sees every name. `stands` is `null`.
7. **Lines of sums are taken out over 60 rows, and marked as today up to 60: agreed,** by the rule of §5.2.
8. **"Names" in the small form (§12.8): agreed.** The message changes there anyway since the kinds go, and Arch's own example has 27 rows. Its one line is §26's. `limit` and `most` aren't offered there.
9. **`rightByLuck`: overruled, out.** Arch asked for a count apart when labels were scored. Now the score itself goes by six tables, so luck doesn't pass.
10. **An absent word goes back only where not all values were shown (§12.9): agreed.** Where all were shown, "there is no Zoo" is an answer, and sending it back presses the AI to pick a wrong value.
11. **Names aren't held against a recipe in the gate (§12.10): agreed,** if the tables are drawn so that a wrong name shows (§8).
12. **A shape more in `found/ai-exchange` ("own"): needed, agreed.** The tried form gives `keep` as a list of lists under one name. The four shapes read any list or object there as `not_offered` (`src/reading.ts` `partOf`), and a job sees a reply only after that. Without a new shape the form would have to be another: numbered slots, or JSON within a text. Neither was ever tried. It is 18 lines, it changes no word and no reading of the four other shapes, so `EXCHANGE_VERSION` stays "1", and nothing of what an answer is checked for is loosened.

## 4. Contracts
### 4.1 A
```ts
export type Handed = { readonly rules: RulesTold; readonly digest: (text: string) => string;
  /** Whether an AI is shown once what came out of its recipe. A setting of the model that is asked: on where it isn't there, and
   *  `false` only for a model that a test has shown to gain nothing by it. */
  readonly showsWhatCameOut?: false };
/** `names`: each different cell of a column once. */
export type Take = "sum" | "count" | "first" | "last" | "list" | "names";
export type DoneApart = /* as today */ | "names_once";
export type CameOut = /* as today */
  /** As the first row that has it writes it, with how many rows kept have it. */
  | { readonly is: "names"; readonly names: readonly { readonly cell: string; readonly rows: number }[] };
```
Gone: `ColumnHolds`, `TableRecipe.columns`. `stands` is `null` also where it wasn't shown.
### 4.2 B1, `found/ai-exchange`
```ts
/** What a job's own reading makes of an answer. `value` is `null` where nothing usable came, and else never `null`. */
export type OwnRead = { readonly value: JsonValue; readonly repairs: readonly FormRepair[]; readonly findings: readonly Finding[] };
export type Shape = /* as today */
  /** An answer that no other shape has, read by the job itself. `read` is given anything that a reply holds, `null` and a hostile
   *  value too, but none nested too deep to read. It is pure and never throws, and gives back unchanged, with no repair, a value
   *  that it gave once. */
  | { readonly is: "own"; readonly read: (given: JsonValue) => OwnRead };
```
`partOf`: a case, which counts its repairs; `isMeantFor`: false; `nothingOf`: `null`. An element that the reply doesn't name is `left_out` before `read` is called, as today.
### 4.3 B1, `found/ai-jobs` (B2 fills `read` and adds `recipeOn`)
```ts
// JobTooLarge as today; `rows` has 5,000 as its most.
export type ConditionTest = "is" | "is_not" | "one_of" | "less" | "at_most" | "more" | "at_least" | "between";
/** A condition on a row's cell in a column, told by its place from 0. `one_of` has one value or more, `between` two, both included and
 *  the smaller first. A day is YYYY-MM-DD, a number has no sign but its minus and its point, a word is the cell's own. One that no
 *  cell of the column has is the AI's. */
export type RowCondition = { readonly column: number } & (
  | { readonly test: ConditionTest; readonly values: readonly (string | AiWords)[] }
  | { readonly test: "is_empty" | "is_filled" }
  /** An AI read each different cell of the column and kept or left it, by what these words look for: `TableRecipe.read`. */
  | { readonly test: "read"; readonly looksFor: AiWords });
/** A limit on what was worked out for each group. */
export type ResultLimit = { readonly test: "is" | "less" | "at_most" | "more" | "at_least" | "between"; readonly values: readonly string[] };
export type RecipePart = "keep" | "group" | "take" | "of" | "limit" | "sort" | "order" | "most";
export type ProposedRecipe = {
  /** Groups of conditions: a row is kept where it meets all of at least one. `[]`: every row. `null`: the AI marked each row. */
  readonly keep: readonly (readonly RowCondition[])[] | null;
  /* group, take, of, sort, order as today */
  readonly limit: ResultLimit | null;
  /** How many are given at most, from the top. All that share the last place are given. */
  readonly most: number | null;
};
/** `isWhole`: `false` where a row was passed over, or a name is written in two ways (`TableRecipe.passed`, `alike`): then a figure isn't
 *  shown as the whole, nor a list as all there is. */
export type CameOut = { readonly isWhole: boolean } & ( /* the four of A */ );
export type DoneApart = /* those of A */ | "rows_joined" | "cells_empty" | "first_few";
export type NotCarried = /* as today */ | "names_unread" | "too_much_to_read" | "units_mixed";
/** A row that isn't in what came out though it may belong there, and the first column of which that hangs: its cell there is
 *  empty, or can't be read as the number or the day that is needed. */
export type PassedOver = { readonly row: string; readonly column: number; readonly why: "empty" | "unread" };
export type TableRecipe = {
  /* rows (by conditions: what the program made of them, no faults, `null` for a row passed over and one of `sums`), recipe, parts,
     came, notCarried, apart, stands, twice as today; `unread` goes, `passed` takes its place */
  readonly passed: readonly PassedOver[];
  /** Rows that only sum up others, which the program left out of a table asked by conditions before anything else. */
  readonly sums: readonly { readonly row: string; readonly why: "adds_up" | "by_its_form" }[];
  /** Each column that was read: every different cell asked about, whether it was kept (`null`: no usable answer), how many rows have it. */
  readonly read: readonly { readonly column: number; readonly looksFor: AiWords;
    readonly cells: readonly { readonly cell: string; readonly keeps: boolean | null; readonly rows: number }[] }[];
  /** Words of a condition that no cell of the column has. */
  readonly absent: readonly { readonly column: number; readonly words: AiWords }[];
  /** Cells that differ only by capitals, spaces, accents, periods, commas or apostrophes, and that the program took for different
   *  ones: of a condition one that it names and others that it doesn't, or those of the column of groups or of names. */
  readonly alike: readonly { readonly column: number; readonly cells: readonly string[] }[];
  /** Where only the first few are given: how many of how many. */
  readonly cut: { readonly shown: number; readonly of: number } | null;
};
/** (B2) What comes out of a recipe on another table with the same columns, by the same names kept and left. `null` where it can't be
 *  carried out there, a name wasn't read, or the AI marked rows. For whoever tests an AI by several tables. */
export const recipeOn: (made: Pick<TableRecipe, "recipe" | "read">, table: { readonly headings: readonly string[]; readonly rows: readonly TableRow[] }) =>
  Pick<TableRecipe, "came" | "passed" | "cut"> | null;
```
By marked rows: `passed` is what `unread` was, `isWhole` is `false` where one of them isn't kept, or by `alike`; `sums`, `read`, `absent` are `[]`, `limit`, `most`, `cut` `null`. A kept cell that can't be read still stops a sum.
### 4.4 B2, `edge/words`
`export const recipeWords: (made: TableRecipe, headings: readonly string[]) => readonly Said[]`

## 5. The way by conditions (B1; new `src/conditions.ts` reads, tests and keeps; `src/by-conditions.ts` has the job)
1. **Refused before anything is read:** over 5,000 rows, 20 columns or `TEXT_IN_PARTS` characters. Up to 60 rows go by A. No row: nobody is asked. The throws of today stay.
2. **Lines of sums,** `sumLinesOf` in `src/table.ts`. A row with a number is one by either way:
   - **By its form:** a cell of it is wholly "Total", "Totals", "Subtotal", "Grand total" or "In all" (any case; a colon behind; "Total for X", "X total" where X is a cell shared by the rows right above), and every other filled cell is a number. Is another filled cell the same as in all its parts, it must add up too.
   - **It adds up:** its number in some column is the sum of ALL its parts there, two or more; every filled cell that is no number is a word as above or the same as in all its parts; and a column is empty in it that is filled in more than half of its parts.
   - **Its parts** are one of three and no other run: the rows since the last line of sums; the rows right above that share a filled cell with it; for a line under lines of sums, all of those since the last line that summed up such.
   - Sums run from the top, one look for each row and column, never each row against all.
   - A row that adds up to all its parts but has words of its own is counted. If it is counted together with all of them it stands in `twice`; so does one that is as much as all others counted. `twice` has nothing else here: in long tables chance makes many sums.
   - Up to 60 rows `totalsIn` and `sumRowsOf` stay to the letter.
3. **The message:** §6.2. Over 120,000 characters shown: refused as `text`. Of a column all different values are shown where they are at most 40 and none is over 100 signs; else some of them, chosen by the table's order alone.
4. **The job:** elements `keep`, `group`, `take`, `of`, `result`, `sort`, `order`, `most`; `keep`, `result`, `most` of shape `own`.
   - A flat list of conditions, or one alone, is one group (`one_as_list`). `[]` and `[[]]`: every row. `null` for `keep`, and an empty group beside others: `not_offered`. `null` or "none" for `result` and `most` is the value "none".
   - A test by its sign or another spelling: `spelling`. One value for a list, or the other way: `one_as_list`, `list_as_one`. `between` with the larger first is turned round (`spelling`).
   - A value is read by its column: as a day, as a number, else a word. A word that is no cell but differs from exactly one by capitals and spaces is that one (`spelling`).
   - More than 40 conditions, or a `looksFor` over 300 characters: `not_offered`. `looksFor` goes through `inLine`.
   - `cite`: a line of F1, or for a letter **the column's line of facts, never its cells.** Asked again in any way, the whole message is shown; there is no narrower one.
   - `Job.version` is "2", or "2-unshown" with the setting off, for a changed `later` is another job. The same in the small form.
5. **What goes back.** Firm, with `says` where it stands in quotation marks:
   - less, at_most, more, at_least, between on a column every cell of which `isNo` number and day: "You gave "more" for C, and no cell of it is a number or a day."
   - its value is neither: "You gave "more" 'X' for C, and that is no number and no day."
   - "read" on a column whose filled cells are all numbers or all days: "You gave "read" for C, and its cells are numbers." (or "days")
   - without `says`, as two answers that don't go together: `result` without a group, or with a take that is no sum and no count; `most` without a sort; "names" with a group of another column, or sorted by another; today's of `take`, `of`, `sort`, `order`. "First" or "last" without a group gives one: `most` beside it is none.
   - **Not firm, and only where not all values were shown:** a word that no cell has. Code `figure_not_read`, `words`, `at: [letter]`: "You gave "is" 'X', and no cell of C is that. Not all its values are shown." `madeBy` and the result pass over this one finding, so that the recipe is carried out whatever the AI answers; `absent` always tells it.
6. **A cell against a condition.** `is_empty`, `is_filled`: always decided. Else an empty cell: can't be told (`empty`). Tests of size: compared where the cell is such a number or day; any other filled cell, "n/a" and "to be decided" too: can't be told (`unread`). `is`, `is_not`, `one_of` of a number or a day: compared; differs where the cell `isNo` such; else `unread`. Of a word: to the letter. Finding 22 for zeros. "$" isn't compared.
7. **Carried out** (`src/carried-out.ts`): sums out; rows by §3.2; then a kept row whose cell in `of` is empty or unread is passed over (for "names" an empty one is just no name). `found/calc` gets the kept rows alone, and the step `select … in` goes. `CELLS` 20,000,000 (5,000 days cost 1,088 each and more). `countedTwice` compares with the group's sum. Amounts with and without "$" in a sum or an order: `units_mixed`.
   Order: rows without a usable cell there stand last, either way, in the table's order, as those without words do today. Where the list is cut by `most` they are passed over. Then the limit on results, the order, `most` with its ties, and `cut`.
8. **Shown to the AI once,** unless the setting is off or `keep` has a "read". Over 40 lines: their count, the first and last 20.
9. **B1 alone:** a "read" comes out as `names_unread`, `read: []`, `mostMore: 0`. That is true, and nothing is offered yet.

**Names to read (B2, `src/names-to-read.ts`).** `more`, once the first job has ended and no fault but an absent word stands: for each column with a "read" and each different `looksFor`, its different cells in the table's order, of those rows alone that the other conditions of the group leave open; at most 60 and 64,000 characters to a job, `v01` on, each whole and on one line, "keep" or "leave". `mostMore`: twice the batches that all columns other than of numbers or days take, at most 39; where more would be needed: `too_much_to_read`, and `more` gives `[]`. **Any name without a usable answer: `names_unread`, no figure;** `read` shows which, and that job alone can be asked again.

## 6. Words to an AI
### 6.1 Up to 60 rows (A)
- The question ends its second sentence at "…of the parts that F1 tells of."; "and say what each column holds. It has three kinds of things." and the sentence "For each column…" go, and the form's line of kinds. (Tried, §24, Opus alone.)
- F1 and form: `"list" or "names"`. In `take`: `"names": each different name or word in one column, once, without the empty cells.` In `of`: `for names, the column of the names;` (§26's words; not tried in the small form unless Arch says so.)
- What came out: "D (count, as '1,200')" → "D (as '1,200')"; "A, identifier: P-1" → "A: P-1"; for names "each different name in B (as 'Acme'), once", a name to a line. **Not tried.**
- All else to the letter. `VERSION` "2", the pin anew. No mend and no `says_it_directly` of a column any more.
### 6.2 Over 60 rows (B): only words that Arch hands over (§9), to the letter
**Never tried, all of them:** (a) "cells of more than one sort" of a mixed column; (b) the four `says` of §5.5; (c) in what came out: the conditions in one line ("Rows kept: 132 of 2,000, where B is 'Parks' and C is at least 2041-07-01, or where …"), "Passed over: 3 rows, whose cell in C is empty or can't be read", "(212 lines, the first 20 and the last 20 of them)", and the columns' facts in place of the table. No other word is made up.

## 7. What a member is told (B2, `edge/words`, `src/recipe-words.ts`)
Made from the recipe and result alone, in this order: rows kept; read; taken; limit; order and most; then only where there are any: absent, passed over, alike, sums.
- "Of 2,000 rows 132 are kept: those whose 'Department' is 'Parks' and whose 'Paid' is from 500 to 1,000, both included; or those whose …" · "more than 500; 500 itself isn't among them" · of a day "after 1 July 2041, that day not included". The number is given without a unit: the heading and the table's title stand beside it.
- "Which cells of 'Payee' fit was read by an AI: 41 of 312 are kept. Each stands below."
- "The numbers in 'Paid' are added up for each 'Vendor'. Only sums of more than 5,000 are given; 5,000 itself isn't." · "The largest is at the top. The first 5 are given, and all that share the last place: 6 of 23." · "Rows without a day that can be read stand at the end."
- "A condition on 'Department' names a word that none of its cells has. It stands beside this." · "This is without 3 rows that have nothing in 'Paid'." · "… without 2 rows whose 'Paid' can't be read." · "'Acme' and 'ACME' are taken for two." · "2 rows were left out as lines that sum up others."
- **No word of an AI in a sentence.** A value that is `AiWords` is said as "a word that none of its cells has". A heading that stands twice: "the second 'Date'"; an empty one: "column 3, which has no heading".
- Codes: keep "Which rows are kept"; limit "Which results are given"; most "How many are given"; names "Each different name, once" (A); `names_unread` "Some of the names that had to be read have no answer, so nothing is shown."; `too_much_to_read` "Too many different names would have to be read."; `units_mixed` "Some of these amounts are in dollars and others have no sign."; empty "Nothing stands here."; unread "It can't be read as a number or a day."; adds_up "It is the sum of the rows above it."; by_its_form "It says that it is a total."; `names_once` (A), `rows_joined`, `cells_empty`, `first_few` "A recipe has no step for this: each name once" / "conditions joined by “or”" / "whether a cell is empty" / "only the first few". Gone (A): identifier, category, party, money, date, note; `count` stays as what is taken.

## 8. C, the gate (drawn anew where F1's paper has §3.4; the rest of F1 stands)
```ts
  | { readonly check: "came"; readonly came: CameOut; readonly inOrder: boolean;
      /** Of a table whose rows an AI marks: the rows kept, by the caller's ids. `null` by conditions. */
      readonly keeps: readonly string[] | null;
      /** Five others drawn after the same pattern, and what the right recipe gives there. `[]` where rows are marked. */
      readonly others: readonly { readonly headings: readonly string[]; readonly rows: readonly TableRow[]; readonly came: CameOut }[] }
```
1. `src/through.ts` drives `jobs`, then `more(first)`, one after another; `nextTurn` stays a function of the replies. It throws where a drawn item has more than one first job. `turns` is `6 * (1 + mostMore)`.
2. `src/table-form.ts`, part `extract`: `table_rows` (6 to 24 rows) and `table_conditions` (61 to 200). By lot: how many rows are kept (none, one, several, all), take, group, order; for the second also "or", "neither", a condition that leaves nothing out, a limit, the first few with and without a tie, names once, 50 to 100 names to read (their kind stands in the name), 0 to 2 empty cells in a column that is tested. The four kinds with one answer by the instructions' words alone are left out, as in F1. All is invented here; the store isn't opened.
3. The form works out the right answer itself, not by `found/ai-jobs`, empty cells passed over.
4. **Right** (one check, `right_answer`), by conditions: `came`, `isWhole` with it, on the table and by `recipeOn` on all five others. By marked rows: the same rows, and what came out. Figures by their number; rows and names as sets, in order only where `inOrder`. No pass mark changes.
5. **So that a right recipe never fails and a wrong name shows:** every name of the five others stands in the first table too, in a row that the right recipe's other conditions leave open; every name read stands in such a row of at least one of the six with an amount above 0; and an item with names to read has no limit and no first few.
6. `recipeOn` reads each value of a condition, one that is `AiWords` too, anew against the other table's cells.

## 9. Asked of Arch (can be sent as it stands)
> 1. **Piece B needs the tried words, and its builders may not open the store.** Please put into `/tmp/claude-0/s/533151957361/scratchpad/p19/b22-tables/words.md`, cut out by whoever may see them, without any question, table or key, a sign for what varies: from §26 (a) the question's fixed sentences, and whether the first is "T1 is a table of N rows, of which you are shown the title and what each column holds, and not the rows."; (b) F1 whole; (c) the lines that tell of the columns, with every form that they can take, which cells are picked where not all are shown, and the line on rows that only add up others; (d) the form of the answer, line by line; (e) the whole message of the second asking, which reads names (`ask.py`). From §24 (f) F1 of the form for small tables, if it had "names". Without (a) to (d) B1 can't be finished, without (e) B2. A doesn't wait.
> 2. **For you to know, no answer needed; say so if you see it otherwise.** An AI is asked for no column's kind at all: the only thing a recipe uses of it is whether numbers can be added, and by asking for their sum the AI has said that. And the count "right by luck" goes out, since an answer is now scored on six tables. `found/ai-exchange` gets one shape more, 18 lines, since the tried form gives a list of lists, which it reads today as no answer; nothing else in it changes.
> 3. **Canon, to fold with B2** (`b7szx9`, "Working from a table"): "The AI proposes a recipe for a member's question: which rows, which columns, and what is done with them. The program carries it out. Of a table of up to 60 rows the AI sees every row and says which are kept. Of a longer one, up to 5,000, it sees of each column what the program found in it, and gives the conditions by which the program keeps rows. Where names have to be read for that, as for which payees are schools, they are put to an AI in lists of at most 60, and a member sees each that was kept or left. Where one of them has no answer, no figure is shown. A member is told in plain words what the recipe does, with each limit and whether it is included; the program writes that, and no AI does. Rows that can't be decided, since a cell is empty or can't be read, are counted and named, and names written in two ways are told; what came out then isn't called whole. Lines that sum up others are left out of a longer table, and named. All that share the first or last day, or the last place of a list that was cut, are given. What came out is shown to the AI once, unless a test has shown that its model gains nothing by it, or names had to be read. A recipe that has a fault, or that the program can't carry out, isn't proposed." The sentences on a number that is the sum of others counted, on headings that may not fit, and on no row as an answer stay. In the last paragraph "A job is refused whole where it holds more than can be asked in one message" becomes "A job that holds more than one message takes is done in parts, and is refused whole only over its limits", which is true since pull request 1419. `fahg3b`: after "putting words in order," add "joining conditions by “or”, giving each name once or only the first few,".

## 10. Files, sizes, cases
| | Files (code lines) |
|---|---|
| **A** 95 | `contract.ts` 20; `src/table-recipe.ts` −60 +45; `src/carried-out.ts` 20; `CLAUDE.md`; `edge/words` `src/words/codes/found-ai-jobs.ts` 10, `test/unmet-types.ts` |
| **B1** 700 | `found/ai-exchange` `contract.ts` 10, `src/reading.ts` 8, `CLAUDE.md`; `contract.ts` 105; new `src/conditions.ts` 200, `src/by-conditions.ts` 190; `src/table-recipe.ts` 40 (what both share moves to `src/recipe.ts`); `src/carried-out.ts` 85; `src/table.ts` 55; `src/laid.ts` 5; the new codes in `edge/words`, without which it doesn't compile |
| **B2** 320 | new `src/names-to-read.ts` 75; `src/by-conditions.ts` 35; `recipeOn` 20; `edge/words` `contract.ts` 8, `src/recipe-words.ts` 125, sentences 55 |
| **C** 400 | `found/ai-gate`: `contract.ts` 18, `src/through.ts` 35, `src/table-form.ts` 300, `src/score.ts` 35, `src/answer.ts` 5, `src/forms.ts` 4, `CLAUDE.md` |

**A**, `test/table-names.test.ts`: both messages to the letter, with the pin; names once (5 rows, 3 names, an empty cell: whole); names by a group of another column; the setting off: one message, `stands` `null`, another version.
**B1**, `test/conditions.test.ts`: the message for 70 rows; 60 and 61 rows; a list of lists, flat, one condition, `[]`, `[[]]`, `null`, an empty group, 41 conditions, deep brackets; each test on day, number, word, empty, unread, "n/a", "0012"; a row that one group can't tell and another keeps; each fault with its words; an absent word sent back, given again, and then carried out; the message that goes back has no cells; lines of sums: two columns with "Total", a blank among the parts, a district "All", a count that adds up by chance, halves and a whole; a limit; the first five with a tie; a list with an empty day in its order, whole and cut; `alike` of a condition and of groups; the AI's words in every field. `test/large-table.test.ts`: 5,000 rows by day and grouped. `found/ai-exchange` `test/own.test.ts`: read, sent back, `null`, hostile.
**B2**, `test/names-read.test.ts`: 130 names in three jobs; one never answered, one name unanswered: nothing shown; two wordings; too much to read; `recipeOn` with a word absent from the first table and with a name not read. `edge/words` `test/recipe-words.test.ts`: every test and part; two headings alike; an AI's sentence as a value isn't in any `Said`.
**C**, `test/table-forms.test.ts`: 60 draws of each form: every kind occurs, and the right recipe by `found/ai-jobs` gives what the form worked out, on all six; another way to write it is right; a dropped condition that shows only on another table is wrong; names read, one wrong: wrong.

**Old cases to bring up to date first.** A: `test/table-recipe.test.ts` `LABELS`, `QUESTION`, the cases at 71, 120, 127, 146, 153, 184, 232, 252; `test/table-figures.test.ts` (labels in its replies); `test/told.test.ts` 58; `test/every-fault.test.ts` if it lists the elements. B1: `table-recipe.test.ts` 261 (now 5,001 rows; the bound of the sums' text stays at 60 rows), `unread` → `passed` and `isWhole` in 127, 143, 204 and in `table-figures.test.ts` 97 to 152. The reader runs, once: `found/ai-jobs`, `edge/words`; for B1 also `found/ai-exchange`; for C `found/ai-gate`.
`CLAUDE.md` of `found/ai-jobs`: the lines on `VERSION`, on `unread`, on `src/table.ts`, and one for each new file.
