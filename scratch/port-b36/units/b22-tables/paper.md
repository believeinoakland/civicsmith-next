# Unit "tables": working from a table by conditions, and its way through the gate
Read at claude/sm-b22-tables 598986cd33 and claude/sm-b22-parts 8b48438f5c with its uncommitted changes, 31 December 2026. No code changed, no test run, no AI asked. Paths without a folder are in `packages/found/ai-jobs/`. "The design" is `ai-exchange-design.md`. `JOBS_OFFERED` stays empty.
**What I read of the held-back material:** §24's `forms.py`; §26's README, `system` and `F1` of `set.json`; and those sentences that stand word for word in all 24 of its messages, taken out by a script, so that no question, table or key was printed. My copies are deleted. **Not opened, and needed by the builder:** (W1) the words of the second asking, in §26's `ask.py`; (W2) `F1['text']` in §24's `gen/tables.py`, the page of the small form with "names". Neither file is among those named to me. Arch is asked for both (§12).
## 1. In short
| Rows handed in | The AI is shown | It gives |
|---|---|---|
| 1 to 60 | every row, as today | a row "keep" or "leave", and five parts; no column's kind |
| 61 to 5,000 | title, and of each column what the program found in it; no row | groups of conditions, and seven parts |
| 0 | nobody is asked, as today | |

Three pieces: **A** the small form without kinds, with "names", and the setting; **B** conditions and reading; **C** the gate, after F1's part for two editions is on main.
**`found/calc` isn't changed** (§5). **`found/ai-exchange` gets one shape more** (§2.1): it has none for a list of lists.
## 2. Contracts
### 2.1 `found/ai-exchange` (B)
```ts
/** What a job's own reading makes of an answer. `value` is `null` where nothing usable came, and else never `null`. */
export type OwnRead = { readonly value: JsonValue; readonly repairs: readonly FormRepair[]; readonly findings: readonly Finding[] };
export type Shape = /* as today */
  /** An answer that no other shape has, read by the job itself. `read` is given any value at all that a reply holds, a hostile one too, but
   *  none nested deeper than 32. It is pure and never throws, and what it once gave as a value it gives back the same, with no repair. */
  | { readonly is: "own"; readonly read: (given: JsonValue) => OwnRead };
```
`partOf` gets a case; `isMeantFor`: false; `nothingOf`: `null`. An element with no field in the reply is `left_out` before `read` is called; one with `null` is handed to it. `EXCHANGE_VERSION` stays "1": nothing is told or read otherwise for the other shapes.
### 2.2 `found/ai-jobs`: every job
```ts
export type Handed = { readonly rules: RulesTold; readonly digest: (text: string) => string;
  /** Whether an AI is shown once what came out of its answer (of a table's recipe). A setting of the model that is asked, and none of the
   *  job: on where it isn't there, and `false` only for a model that a test has shown to gain nothing by it. */
  readonly showsWhatCameOut?: false;
};
```
`JobTooLarge` as today; `rows` has 5,000 as its most, and its comment says so.
### 2.3 `found/ai-jobs`: a table (whole but for `TableRow`, as today; what isn't here goes)
```ts
/** What all the filled cells of a column are by their form, as the program read them. `codes`: words with figures in them. An AI isn't asked. */
export type ColumnHolds = "days" | "numbers" | "words" | "codes" | "mixed" | "empty";
/** `names`: each different cell of a column once. The others as today. */
export type Take = "sum" | "count" | "first" | "last" | "list" | "names";
/** `one_of` has one value or more, `between` two, both included and the smaller first. */
export type ConditionTest = "is" | "is_not" | "one_of" | "less" | "at_most" | "more" | "at_least" | "between";
/** A condition on a row's cell in a column, told by its place from 0. A day is YYYY-MM-DD and a number has no sign but its minus and its
 *  point; a word is the cell's own. One that no cell of the column has is the AI's, and so `AiWords`. An empty cell meets `is_empty` alone. */
export type RowCondition = { readonly column: number } & (
  | { readonly test: ConditionTest; readonly values: readonly (string | AiWords)[] }
  | { readonly test: "is_empty" | "is_filled" }
  /** Each different cell of the column was kept or left by an AI that read it, by what these words look for: `TableRecipe.read`. */
  | { readonly test: "read"; readonly looksFor: AiWords });
/** A limit on what was worked out for each group. */
export type ResultLimit = { readonly test: "is" | "less" | "at_most" | "more" | "at_least" | "between"; readonly values: readonly string[] };
export type RecipePart = "keep" | "group" | "take" | "of" | "limit" | "sort" | "order" | "most";
export type ProposedRecipe = {
  /** Groups of conditions: a row is kept where it meets all of at least one. `[]`: every row. `null`: the AI marked each row (`rows`). */
  readonly keep: readonly (readonly RowCondition[])[] | null;
  readonly group: number | null; readonly take: Take; readonly of: number | null;
  /** The AI's field "result". */
  readonly limit: ResultLimit | null;
  readonly sort: number | "result" | null; readonly order: "up" | "down" | null;
  /** How many are given at most, from the top. All that share the last place are given. */
  readonly most: number | null;
};
/** What came out. `isWhole`: `false` where a row was passed over (`TableRecipe.passed`), so that a figure isn't shown as the whole, and
 *  a list not as all there is. */
export type CameOut = { readonly isWhole: boolean } & (
  | { readonly is: "figure"; readonly figure: string }
  | { readonly is: "groups"; readonly groups: readonly { readonly cell: string; readonly figure: string }[] }
  | { readonly is: "rows"; readonly rows: readonly string[] }
  /** As the first row that has it writes it, with the number of rows kept that have it. */
  | { readonly is: "names"; readonly names: readonly { readonly cell: string; readonly rows: number }[] });
/** As today, and: `rows_joined`: conditions joined by "or"; `cells_empty`: a test of whether a cell is empty; `first_few`: only the first of
 *  a list; `names_once`: a recipe can count the rows of each name, and then has a number more. */
export type DoneApart = "rows_unnamed" | "first_or_last" | "order_by_letters" | "rows_joined" | "cells_empty" | "first_few" | "names_once";
/** As today, and: `names_unread`: some of a column that had to be read came back from no asking; `too_much_to_read`: more than `mostMore`
 *  askings would be needed; `names_added`: the numbers added up only name things; `units_mixed`: amounts with "$" and numbers without it. */
export type NotCarried = "not_answered" | "at_fault" | "amount_unread" | "day_unread" | "order_unread" | "order_not_of_groups" | "not_calculated"
  | "names_unread" | "too_much_to_read" | "names_added" | "units_mixed";
/** A row that isn't in what came out though it may belong there, and the first column of which that hangs. `empty`: its cell has nothing.
 *  `unread`: its cell can't be read as the number or the day that is needed. `no_answer`: no usable answer came of what stands in it. */
export type PassedOver = { readonly row: string; readonly column: number; readonly why: "empty" | "unread" | "no_answer" };
export type TableRecipe = {
  /** Every column, in the order of the headings. */
  readonly columns: readonly { readonly holds: ColumnHolds }[];
  /** Every row, in the table's order. Where the AI marked them, its answer; else what the program made of the conditions, without a fault,
   *  and `null` for a row passed over and one of `sums`. */
  readonly rows: readonly ({ readonly row: string; readonly keeps: boolean | null } & Part)[];
  readonly recipe: ProposedRecipe | null; readonly parts: { readonly [part in RecipePart]: Part };
  readonly came: CameOut | null; readonly notCarried: NotCarried | null; readonly apart: readonly DoneApart[];
  /** As today. `null` also where the model isn't shown what came out, and where names had to be read. */
  readonly stands: boolean | null;
  /** Of a column that is added up and whose numbers may only name things, as those of accounts do: what the AI says they are. `null`: the
   *  program can tell, or nothing is added up. `not_known`: no usable answer came. */
  readonly added: "amounts" | "names" | "not_known" | null; readonly twice: /* as today */;
  /** Of a table asked by conditions: the rows that only sum up others, which the program left out before anything else. `adds_up`: its number
   *  is the sum of the rows right above it, and it lacks what they have. `by_its_form`: it lacks that, and its words are such as "Total". */
  readonly sums: readonly { readonly row: string; readonly why: "adds_up" | "by_its_form" }[];
  /** The rows passed over. By marked rows: those that `unread` had until now, and `isWhole` is `false` where one of them isn't kept. */
  readonly passed: readonly PassedOver[];
  /** Each column that was read: every different cell in it, whether it was kept, and how many rows have it. `null`: no usable answer. */
  readonly read: readonly { readonly column: number; readonly looksFor: AiWords; readonly cells: readonly { readonly cell: string; readonly keeps: boolean | null; readonly rows: number }[] }[];
  /** Words of a condition that no cell of the column has. */
  readonly absent: readonly { readonly column: number; readonly words: AiWords }[];
  /** Cells that differ from a condition's word only by capitals, spaces, accents or marks, and that it doesn't name. */
  readonly alike: readonly { readonly column: number; readonly word: string; readonly cell: string; readonly rows: number }[];
  /** Where only the first few are given: how many of how many. */
  readonly cut: { readonly shown: number; readonly of: number } | null;
};
export const tableRecipe: /* signature as today */;
/** What comes out of a recipe on another table with the same columns, by the same names kept and left; `null` where it can't be carried
 *  out there, has a name that wasn't read, or marks rows. For whoever tests an AI by several tables. */
export const recipeOn: (made: Pick<TableRecipe, "recipe" | "read">, table: { readonly headings: readonly string[]; readonly rows: readonly TableRow[] }) =>
  Pick<TableRecipe, "came" | "passed" | "cut"> | null;
```
### 2.4 `edge/words` (A the codes, B the sentences)
```ts
/** What a recipe does, as sentences for a member, made from the recipe alone: which rows, each limit and whether it is itself included, what is
 *  given, in what order, how many. After them what was passed over, left out as sums, not found and cut off. `headings`: the member's own. */
export const recipeWords: (made: TableRecipe, headings: readonly string[]) => readonly Said[];
```
## 3. The way of one question, by conditions
1. **Refused before anything is read:** over 5,000 rows, over 20 columns, over `TEXT_IN_PARTS` (2,560,000) characters handed in. Two rows of one id, a row of too many cells, no question: it throws, as today.
2. **`tableOf`,** as today. Then `sumLinesOf` (`src/table.ts`, new) takes out the lines of sums; nothing below counts them.
   - A line's *parts* are the rows right above it, down from the line of sums before it. It is one only where **some column is empty in it and filled in every part.** Beside that either (a) a number of it is the sum of two or more amounts that stand right above it, or of the sums above it; or (b) every other filled cell of it is a word of sums ("Total", "Subtotal", "Grand total", "In all", "All", "Sum", "Overall", with a number or colon behind) or is the same in all its parts, and it has a number.
   - (a) goes by sums run up from the top in a map, one look for each cell. Today's `totalsIn` tries each row against all above it: with 5,000 rows some 12 million additions a column.
   - Small tables keep `totalsIn` and `sumRowsOf` as they are, since both stand in the message.
3. **The message** (§6.2). Over 120,000 characters shown: refused as `text`. A column's different values are all shown where they are at most 40 and none is longer than 100 signs; else six of them, evenly spread through the table's order, so that the message is the same each time.
4. **The first job:** elements `keep`, `group`, `take`, `of`, `result`, `sort`, `order`, `most`. `keep`, `result` and `most` are `own` shapes, read in `src/conditions.ts`:
   - A flat list of conditions is one group (`one_as_list`), and so is one condition alone. `[]` and `[[]]`: every row. `null` for `keep` is no answer; an empty group beside others is `not_offered`.
   - A test by its sign ("=", "<=") or in other spelling: `spelling`. One value where a list is meant, and the other way: `one_as_list`, `list_as_one`. A value is read by its column: a day by `daysIn`, a number by a cell's own form; else it is a word, matched to a cell to the letter, or where exactly one cell differs from it by capitals and spaces alone, to that one (`spelling`).
   - `null` for `result` and `most` is "none", a value, since `null` is no answer to the exchange. "none" is taken too.
5. **What goes back** (`check`; those marked * are firm). Each has `says` in exact words:
   - * a test of less or more on a column without a number or a day; * a value of a number's or a day's test that is none; * `between` with the larger first; * `read` on a column of numbers, days or codes, or without words.
   - * `limit` without a group, or with another `take` than sum and count; * `most` without an order, but for first and last; today's faults of `take`, `of`, `sort` and `order`; * `names` sorted by another column than its own.
   - A word that no cell has, **only where not all values were shown**: "You gave "is" 'X', and no cell of C is that. Not all its values are shown." The AI may hold to it, naming the column: then it is carried out, and `absent` says it. Where all were shown it doesn't go back, since that nothing fits is an answer: `absent` alone.
6. **What came out is shown once** (the `Later`), unless the setting is off or `keep` has a "read": then nothing has come out yet, and there is no third list. Rows and groups: their count, and of more than 40 lines the first and last 20.
7. **What the numbers are** (Arch's 3) is one field more of the same `Later`, only where `take` is sum and no cell of that column has "$", a comma or a point, so that it may be a number of an account. With the setting off, or after a "read", the `Later` asks this alone. "names": nothing came out, `names_added`. No answer: `not_known`, and the member is told.
8. **The second list** (`more`), once the first job has ended without a fault: for each column with a "read" and each different wording, its different cells in the table's order, at most 60 and at most 64,000 characters to a job, each "keep" or "leave" beside the member's question and what is looked for. Only the cells of rows that every other condition of a group leaves open are asked about. `mostMore`: twice the batches that all columns of words would take, at most 39; more than that: `too_much_to_read`, and nobody is asked. Each job is `table_recipe` too, by its own words.
9. **`resultOf`.** A row is kept where one group is met; **passed over** where none is met and at least one has no "no" in it but something that can't be told; else left. Then `carriedOut`: a kept row whose cell in `of`, or in the column of the order, is empty or can't be read is passed over too. Then `limit`, the order, `most`. A batch of which nothing usable came: no figure (`names_unread`); one name in it without an answer: its rows are passed over.
10. **Kept between:** one exchange state for each job, by its list and place, as for every job of the package (`Made`); nothing else. The conditions, the batches and the result are made anew from them each time. A state begun under the other setting is begun anew: `Job.version` is `2`, or `2-unshown`.
11. **By marked rows** (up to 60) all is as today but for: no elements for columns; `take` offers "names"; point 7; `sums`, `read`, `absent`, `alike` are `[]`, `limit`, `most`, `cut` `null`.
## 4. What could be untrue, and how it is told
| What | How |
|---|---|
| The AI took the words otherwise ("over" as "at least") | `recipeWords`: "Kept are the rows whose 'Paid' is more than 500; 500 itself isn't among them." So with a condition too few or too many: there the number kept of how many stands too, and `stands` |
| **An empty cell** in a condition: is "not Parks" said of a row without a department? | Not decided: passed over as `empty`, `isWhole: false`. So in what is added, dated or put in order: "without 3 rows that have nothing in 'Paid'" |
| "€5", "(500)", "5%", "n/a", "13/5/2041" beside "5/6/2041" | Passed over as `unread`. Where no row is left that can be read: nothing came out, and why |
| **A unit:** "$500" beside "500" in one column | By conditions `units_mixed`, for the sum and for any test of its size; by marked rows `not_calculated`, as today. Another unit in a heading ("in thousands") is no form: the figure stands beside the heading, and no unit is added to it |
| Numbers of accounts added up | §3.7. Those with a comma, a point or "$" aren't asked about |
| **A tie** at the first or last day, or at the last place of "the first five" | All are given; `cut` says "6 of 23" |
| **A cut-off list** taken for all | `cut` stands with every list that `most` cut. What an AI is shown of a long list says how many lines it has |
| "Parks" and "PARKS" | Conditions keep to the letter, as `found/calc` does; `alike` names the other writing with its rows. Names and groups show both |
| A name that no cell has | `absent`; what came out may then be nothing, and both stand together |
| A name sorted wrongly | Often doesn't show in the outcome (§26): `read` has every name, kept and left, for the member to look through |
| A line of sums counted | Taken out by `sums`, and what is left by `twice` |
| **A true row taken for a line of sums** | `sums` names it. It isn't counted, and that is said |
| What this form can't say (averages, shares, how many different names, the largest in each group, one column against another, groups that have none) | Not found by code. A nearest recipe may be proposed; `recipeWords` says what it does do. Told to no AI, since the words tried didn't |
## 5. What `found/calc` can carry
| Of a recipe | In `bio-calc/2` |
|---|---|
| Conditions in one group; "one of"; "between" | `select`. "Is not" on an empty cell: the row is set aside as undetermined, which is what "passed over" says |
| "read" | `select` with `in` and the names kept. A name that comes later isn't in it |
| A limit on a group's result | `group`, then `select` on its field `sum` or `count` |
| "or" between columns; empty or not | No: `where` is "and" alone, and a cell without a value is set aside. `rows_joined`, `cells_empty` |
| The first few; first and last; letters | No. `first_few`; the others as today |
| Each name once | `group` by the column with a count: the names, and a number more. `names_once` |

**"Names" belongs in the job alone,** and "or" too: each new step of the grammar is a new method version (`xkehs3`), kept and checked for good by a stranger's checker, for what no member has asked to keep yet.
**How it is carried out:** the program itself decides which rows are kept (`src/conditions.ts`), and `carriedOut` hands `found/calc` those rows alone. Today it hands over all rows and the kept ones' numbers as an `in`, each compared with each: 5,000 rows are 25 million, over its bound of 1,000,000, and nothing would come out. The bound is raised to 20,000,000 for the order of 5,000 days. `countedTwice` adds up all other rows for each row: it goes by the group's sum instead (a row is all the others where twice its number is the sum), with the same outcome.
## 6. The words to an AI
### 6.1 Up to 60 rows: what changes
| Where | From → to | Tried |
|---|---|---|
| Question; the form loses its line of kinds | "…that F1 tells of, and say what each column holds. It has three kinds of things. For each column, by its letter (…), …"free words"." → "…that F1 tells of." | `rowsform`, §24: 12 of 12, Opus alone |
| F1 and form | `take`: ", "list" or "names"". F1 gets §26's words: `"names": each different name or word in one column, once, without the empty cells.` and in `of`: "for names, the column of the names;" | "names" was offered in §24's small form; whether by these very words, W2 shows |
| What came out | "D (count, as '1,200'…)" → "D (numbers, as '1,200'…)", by the program's own word for the cells; "A, identifier: P-1" → "A: P-1", as the table has it | not tried |
| What came out, only for numbers that may be names | `"added": "amounts" where the numbers of D say how much or how many of something, or "names" where each only names or numbers a thing, as an account's number does` | not tried |

A column is no longer asked about again in the narrower way. All else to the letter: the order of the blocks, the facts of the columns, "Rows of sums", the second message's frame. `VERSION` "2", the pin anew.
### 6.2 Over 60 rows: new, by §26's words
- **Question:** `T1 is a table of N rows, of which you are shown the title and what each column holds, and not the rows. A member asks of it: "…" Don't work out the answer. Propose the recipe that a program is to follow, of the parts that F1 tells of. A column is given by its letter.` The first sentence is §24's; whether §26 has it so, Arch confirms.
- **`[F1] What a recipe is made of (id F1)`** and `F1` of `set.json`, to the letter. It already has the list of lists in plain words, `result`, `most` and "names".
- **`[T1] title (id T1)`,** then "The columns, each by its letter and its heading, with what the program found in its cells. A heading may not fit the cells below it:", and for each `A, headed "…": days; no cell empty; 12 different; from … to …; all its values: '…'` or `; some of its cells: '…'`; then "2 more rows in the table only add up others. The program leaves them out by itself, and nothing above counts them." (`facts`, `condform`.) Not tried: "cells of more than one sort" for a mixed column.
- **The form:** as §26 has it, `keep` "a list of groups, empty where every row is kept; each group is a list of conditions, each of them an object {"column": …, "test": …, "value": …}" and on. The question stands before and after, as in every job.
- **What came out** (not tried): today's frame; the columns' facts in place of the table; "Rows kept: 132 of 2,000, where B is 'Parks' and C is at least 2041-07-01, or where …"; "Passed over: 3 rows, whose cell in C is empty or can't be read"; a long list as "(212 lines, the first 20 and the last 20 of them)".
- **Reading names:** W1's words to the letter (1,600 of 1,600 right, §26), cells numbered `v01` on. **What goes back:** the `says` of §3.5, not tried.
## 7. The gate (C)
F1's paper §3.4 is drawn anew; the rest of F1 holds with the changes here. Not opened for it: the drawn questions. The gate's own are invented here, and differ in matter and names.
```ts
// AsksThrough, table_recipe: as in F1's paper.
// Expect, in place of `labels` and `came` of a table:
  | { readonly check: "came"; readonly came: CameOut; readonly inOrder: boolean;
      readonly keeps: readonly string[];   // the rows kept, by the caller's ids
      /** Other tables drawn after the same pattern, and what the right recipe gives there. `[]` where the AI marks rows. */
      readonly others: readonly { readonly headings: readonly string[]; readonly rows: readonly TableRow[]; readonly came: CameOut }[];
      /** What each name that has to be read is. */
      readonly names: { readonly [cell: string]: boolean } | null }
export type PartMeasure = { /* as F1 */
  /** Of the askings about a table, how many recipes were wrong and gave the member the right answer all the same. No figure goes by it. Not there
   *  where no table was asked about. */
  readonly rightByLuck?: number;
};
```
1. **`src/through.ts`** drives both lists: the jobs of the first, then `more(first)`, one after the other in their order, each reply given to the job whose turn it is. So `nextTurn` stays a function of the replies. `madeOf` no longer throws for `mostMore` above 0; it throws where a drawn item has more than one first job. `turns` is `6 * (1 + mostMore)`, and `sizeOf` counts by it.
2. **`src/table-form.ts`**, part `extract`, two forms: `table_rows` (6 to 24 rows, F1's table) and `table_conditions` (61 to 200 rows). Drawn by lot for both: how many rows are kept (none, one, several, all), and `take`, a group, an order. For the second also: one group or several; "neither"; a condition that leaves nothing out; a limit on a result; the first few, with and without a tie; names once; a column of 50 to 100 names of which some are to be read, each with its kind in the name itself ("… Elementary School") and as many of other kinds; 0 to 2 empty cells in a column that a condition tests.
3. **The right answer the form works out itself,** in whole numbers and days as numbers, and not by `found/ai-jobs`; that empty cells are passed over is part of it.
4. **Right** (one check, `right_answer`): *by conditions*, `came`, `isWhole` included, is as expected on the table itself and, by `recipeOn`, on five others. The rows and names aren't held against it. *By marked rows*, there is no recipe to carry to another table: the same rows kept, and what came out. Figures go by their number, rows and names by their set, and by their order only where `inOrder`. No pass mark changes.
5. **By luck:** an asking that isn't right though `came` on the table itself is as expected: `rightByLuck`, the count that Arch asked for in its smallest form.
6. The four kinds of question with one answer by the instructions' words alone (F1's §3.4 a to d) are left out, as there. So are limits "by about", and columns of numbers that may be names. `joinMeasures`, `movedApart`, `readMeasure`: `rightByLuck` as `putRight`.
## 8. Refusals and what isn't carried out
Refused whole, nobody asked: `rows` 5,000, `columns` 20, `text`. Not carried out: the eleven of `NotCarried`. All have a sentence in `edge/words`. A job of the second list that fails by its AI is no refusal: `names_unread`, and it alone can be asked again.
## 9. Pieces, files, lines
| | Files | Code | Tests |
|---|---|---|---|
| **A** | `contract.ts` 60 (`Handed`, `ColumnHolds`, `Take`, `came`, `passed`, `added`; the other fields only in B); `src/table-recipe.ts` −45 +60; `src/carried-out.ts` 30 ("names", `isWhole`); `CLAUDE.md`; `edge/words` `codes/found-ai-jobs.ts` 20 and its `test/unmet-types.ts` | 170 | 110 |
| **B** | `found/ai-exchange` `contract.ts` 10, `src/reading.ts` 8, `CLAUDE.md`; `contract.ts` 130; new `src/conditions.ts` 240 (reads, tests, keeps rows), `src/by-conditions.ts` 260 (words, job, faults, result), `src/names-to-read.ts` 90; `src/table-recipe.ts` 60 (what both share goes to `src/recipe.ts`, moved and not new); `src/carried-out.ts` 110; `src/table.ts` 80; `src/laid.ts` 5; `edge/words` `contract.ts` 8, `src/recipe-words.ts` 130, codes and sentences 60 | 1,190 | 520 |
| **C** | `found/ai-gate`: `contract.ts` 25, `src/through.ts` 35, `src/table-form.ts` 330, `score.ts` 35, `answer.ts` 5, `measure.ts` and `measured.ts` 20, `forms.ts` 4, `CLAUDE.md` | 455 | 230 |

Nobody but `edge/words` depends on `found/ai-jobs` today, so no caller breaks. No new edge between packages but those of F1. **Whoever hands in `showsWhatCameOut`:** the Assistant's unit (9b), from what is kept of a model; until something keeps it, nobody does, and it is on.
## 10. Cases
**A**, `test/table-names.test.ts`: (1) both messages to the letter, with the pin; (2) names once: 5 rows, 3 names, an empty cell told as passed over; (3) numbers that may be names: asked in the second message, "names" gives no figure, no answer is told; "1,200" isn't asked about; (4) setting off: one message, `stands` null, and only the question of (3) where it is needed; its version differs; (5) a row left whose amount can't be read: `isWhole` false.
**B**, `test/conditions.test.ts`: (1) the message for 70 rows, to the letter; (2) 60 rows and 61: marked and conditions; (3) a list of lists, a flat list, one condition, `[]`, `[[]]`, `null`, an empty group beside another, 10,000 brackets; (4) each test on days, numbers, words, an empty and an unread cell: kept, left, passed over; (5) a row that one group passes over and another keeps is kept; (6) each fault of §3.5 with its words; (7) an absent word goes back only where not all values were shown, and stands where held to; (8) lines of sums: by sum, by form, a row that is a sum by chance and lacks nothing, two halves and a whole; (9) a limit on a result, five largest with a tie, `cut`; (10) `units_mixed`, `alike`; (11) a word of the AI's in every field: only in `AiWords`.
`test/names-read.test.ts`: (12) 130 names: three askings, joined; (13) one never answered: no figure; one name without an answer: its rows passed over; (14) two wordings of one column; more than `mostMore`: nobody asked; (15) `recipeOn`: another table, one with a name that wasn't read. `test/large-table.test.ts`: (16) 5,000 rows by day, grouped, and with all counted. In `found/ai-exchange`, `test/own.test.ts`: (17) read, sent back, a hostile value. In `edge/words`, `test/recipe-words.test.ts`: (18) every test and part said; what is included; nothing passed over and three rows.
**C**, `test/table-forms.test.ts`: (1) 60 draws of each form: every kind of §7.2 occurs, `came` by the form is what `found/ai-jobs` makes of the right recipe on all six tables; (2) a right recipe in other words is right; (3) a condition dropped that shows only on another table: not right, `rightByLuck` 1; (4) with names to read: two lists driven, one name wrong; (5) a measure with and without `rightByLuck`.
**Old cases made untrue.** A: `test/table-recipe.test.ts` `LABELS`, `QUESTION`, the two messages and the pin (71), 127, 146, 153 (the first three labels, "says_it_directly"), 232 (`columns[0].open`, `holds`); `test/table-figures.test.ts` 56 to 152 (labels in the replies; `unread` is `passed`; `figure()` gets `isWhole`); `test/told.test.ts` 58 (labels, `columns[0].faults`: `parts.take` instead). B: `table-recipe.test.ts` 261 (5,000 rows of 3 columns are taken now: 5,001; the bound of the sums' text stays at 60 rows). F1's `came` in C, where F1 has built it.
To run, by the reader: `found/ai-jobs`, `edge/words`; B also `found/ai-exchange`; C `found/ai-gate`, and what F1's paper lists for a moved version.
**`edge/words`, codes:** days "Days", numbers "Numbers", words "Words", codes "Words with figures in them", mixed "Cells of more than one sort", empty "Nothing"; names "Each different name, once"; keep "Which rows are kept"; limit "Which results are given"; most "How many are given"; `names_unread` "Some of the names that had to be read have no answer, so no figure is shown."; `too_much_to_read` "Too many different names would have to be read."; `names_added` "By the AI's reading these numbers only name things, so they aren't added up."; `units_mixed` "Some of these amounts are in dollars and others have no sign."; `unread` "It can't be read as a number or a day."; `no_answer` "The AI gave no usable answer to what stands here."; `rows_joined`, `cells_empty`, `first_few`, `names_once` "A recipe has no step for this: …". Gone: identifier, category, party, money, date, note. `empty` means two things (a column, a cell): two vocabularies.
**`recipeWords`,** some: "Of 2,000 rows 132 are kept: those whose 'Department' is 'Parks' and whose 'Paid' is from $500 to $1,000, both included; or those whose …" · "The numbers in 'Paid' are added up for each 'Vendor'. Only sums of more than 5,000 are given; 5,000 itself isn't." · "The largest is at the top. The first 5 are given, and all that share the last place: 6 of 23." · "This is without 3 rows that have nothing in 'Paid'." · "2 rows were left out as lines that sum up others: …" · "No cell of 'Department' is 'Park'."
## 11. Canon, for Arch to fold with B
**`b7szx9`, "Working from a table":** "The AI proposes a recipe for a member's question: which rows, which columns, and what is done with them. The program carries it out. Of a table of up to 60 rows the AI sees every row and says which are kept. Of a longer one, up to 5,000, it sees of each column what the program found in it, and gives the conditions by which the program keeps rows. Where a name has to be read for that, as for which payees are schools, its different values are put to an AI in lists of at most 60, and a member sees each that was kept or left. Where one of these lists has no answer, no figure is shown. A member is told in plain words what the recipe does, with each limit and whether it is included; the program writes that from the recipe, and no AI does. Rows that can't be decided, since a cell is empty or can't be read, are counted and named, and what came out isn't called whole. Lines that sum up others are left out of a longer table, and named. All that share the first or last day, or the last place of a list that was cut, are given. What came out is shown to the AI once, unless a test has shown that its model gains nothing by it. A recipe that has a fault, or that the program can't carry out, isn't proposed." The sentences on `twice`, on a heading that may not fit and on no row as an answer stay.
**The same entry, last paragraph:** "A job is refused whole where it holds more than can be asked in one message" → "A job that holds more than one message takes is done in parts, and refused whole only over the limits of the job" (true of the other four since `sm-b22-parts`; whoever folds first takes it).
**`fahg3b`:** after "putting words in order," add "joining conditions by "or", giving each name once or only the first few,".
## 12. Decided here, that no ruling says
1. **A table of 61 to 5,000 rows is asked by conditions; over that it is refused.** 3,000 were tried. *Tradeoff:* a register of 20,000 rows has to be narrowed by the member first.
2. **A row that can't be decided is passed over, named, and what came out is not whole; one such cell no longer stops a sum.** By marked rows a kept cell that can't be read still stops it, as today. *Tradeoff:* tables with many empty cells often say "without 40 rows".
3. **"Is not" isn't met by an empty cell.** So the words tried say it, and `found/calc` too. *Tradeoff:* "all but Parks" lacks the rows without a department, and says so.
4. **Names once, "or", empty cells and the first few stay out of `found/calc`'s grammar.** *Tradeoff:* such a recipe can't be kept as a calculation whole; the member is told what is missing.
5. **What the numbers of a column are is asked in the message that shows the result,** and only for whole numbers without "$" or comma that are added up. *Tradeoff:* hours are asked about too, one line more; numbers of accounts written with a point aren't.
6. **With names to read, what came out isn't shown to the AI.** It would take a third list. *Tradeoff:* there the member alone looks at it, with every name before them.
7. **Lines that sum up others are taken out by the program over 60 rows, and only marked as today up to 60.** *Tradeoff:* two rules until small tables move over too.
8. **The small form offers "names".** Arch's point 1 has a table of 27 rows as its example, though "to the byte" would forbid it; the message changes there anyway. *Tradeoff:* the first few and a limit on a result can't be said of a small table.
9. **A word that no cell has goes back only where the AI wasn't shown all values.** *Tradeoff:* a slip in spelling among shown values, if more than capitals and spaces, comes out as "no cell is that".
10. **In the gate names by their rows aren't held against a recipe that comes out right on six tables.** *Tradeoff:* one name sorted wrongly may pass (§26). `read` shows it to a member.

**Asked of Arch:** (W1) the words of the second asking in §26's `ask.py`, and (W2) `F1['text']` of §24's `gen/tables.py`, each cut out from the questions by whoever may see them; and whether §26's first sentence is as in §6.2. Point 8, if "to the byte" was meant to go first: then "names" waits for conditions. B can't be built without W1; A needs W2 only to say that its words were tried.
## 13. Where the design is wrong against the code
1. **"The exchange: nothing changes"** (`ai-large-jobs.md` §5): it has no shape for a list of conditions, and would read one as no answer.
2. **"`found/calc` has the tests"** (§3 there): for one group alone. No "or", no empty cell, and it sets such rows aside as undetermined.
3. **"Conditions … the program applies them to every row"** by today's `carriedOut` would come out as `not_calculated` from about 1,000 rows on, by its bound.
4. **"Asked for a column's kind only where the recipe uses it"** can't be asked in the first message, which comes before the recipe: §12.5.
5. **"What came out is shown to the AI as today"** can't hold with names to read (§12.6), nor **"right on the table and on several"** where rows are marked (§7.4).
6. **`totalsIn` and `countedTwice`** were written for 60 rows and take the square of them.
