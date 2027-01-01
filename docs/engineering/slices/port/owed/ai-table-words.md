# The tried words of the table job

Cut out of the material of §24 and §26 of `ai-exchange-design.md` by one who may see it. **No question, table, heading, name, value or key of the test stands here.** All of it was sent to `claude-opus-5-6` alone, one message to a job, with nothing before it.

**Signs.** What stands between ‹ and › varies; everything else is to the letter. A block ends without a line break. "An empty line" is one line break after another. Nothing is escaped: a question, a heading or a cell that itself has a quotation mark or an apostrophe was sent as it is.

**The program's words for its count of rows:** "the rows that count" are the table's rows without those that only add up others (part c4).

## What a builder takes, and what not

**Wait with the form for large tables (piece B)** until its next words stand here: item [1361](../../../../harvest/rulings/1361.md) changes the conditions, "read" and adds a part. Piece A goes on.

*Decided by Arch #40, 1 January 2027, under item [1315](../../../../harvest/rulings/1315.md). Everything else is taken to the letter.*

1. **Up to 60 rows "names" is offered too,** with "where several rows share that day, all of them are taken": both were tried (part f).
2. **The outer list** is worded as part g proposes, and a flat list is still read as one group.
3. **"between" under "result"** asks for a list of two: "value": the number, or for "between" a list of two numbers. The tried words say "the number", which is a slip of ours.
4. **Rows that only add up others** are found by the rule of the builders' paper and not by the test's: that one takes any row with one filled cell for a sum, and adds money with rounding. The line to the AI stays as tried.
5. **Names to read** are only those in rows that the other conditions leave open, since each is judged by itself. Their ids are as tried.
6. **The six cells shown** are spread over the column's different cells by a fixed rule, never the first six. A long cell may be cut where the code already does so, with its sign for it.
7. **A column of more than one sort** is told as "words".
8. **The system prompt** stays as tried until the rules change once, at the end (item [1316](../../../../harvest/rulings/1316.md)). It is that of a writing step and doesn't suit a recipe; that is noted for then.
9. Points 2 and 3 are words that no AI was sent. The next set that is asked carries them.

## The whole message over 60 rows (§26)

```text message
‹ASK›

[F1] What a recipe is made of (id F1)
‹F1›

[T1] ‹TITLE› (id T1)
‹COLUMNS›

‹ASK›

‹FORM›
```

- ‹ASK›: part a, the same words both times. ‹F1›: part b. ‹COLUMNS›: part c. ‹FORM›: part d.
- ‹TITLE›: the table's title, as it is.

**What an AI is told beside it (the system prompt).** It was the program's own, no words of the exchange: to the letter what `instructionsFor("extract", "compose")` of `packages/fleet/agent` gives. It was the same for both askings and for the small form. Nothing in it speaks of tables or recipes.

## a. The question's fixed sentences (§26)

Yes, the first is "T1 is a table of N rows, of which you are shown the title and what each column holds, and not the rows."

```text ask
T1 is a table of ‹N› rows, of which you are shown the title and what each column holds, and not the rows. A member asks of it: "‹QUESTION›" Don't work out the answer. Propose the recipe that a program is to follow, of the parts that F1 tells of. A column is given by its letter.
```

- ‹N›: how many rows count, in figures without a comma.
- ‹QUESTION›: the member's question, whole and as typed, its own question mark or period inside the quotation marks, if it has one.
- §24 had another sentence in place of the last; §26's is the later one and the one to use.

## b. F1, whole (§26)

No example in it comes from a question of the test, so nothing was replaced. Its only examples are general ones ("Neither this nor that", "only the groups whose sum is more than an amount", 5 for "the five largest").

```text f1
A recipe says how the rows of a table are made into the answer to a question. It has these parts, each named by one word.
keep: which rows are kept, in groups of conditions. A condition is a column, a test and a value. A row is kept where it meets all the conditions of at least one group. So conditions that must all hold stand in one group, and conditions joined by "or" stand in groups of their own; a condition that holds beside an "or" is repeated in each of its groups. "Neither this nor that" is one group with two conditions "is not". Without any group every row is kept. The rows are kept before anything is taken of them, so of a first or a last every row is kept among which it is looked for. The tests:
"is" and "is not": the cell is, or isn't, this value. "is one of": the cell is one of a list of values. "less than", "at most", "more than", "at least": for numbers and days; for days, earlier and later. "between": from the first of two values to the second, both included. "is empty" and "isn't empty": whether the cell holds anything; they have no value. "read": where a row can only be kept by reading the column's values, and not all of them are shown; the value says in words what to look for, and each different value of the column is then read.
An empty cell meets "is empty" and no other test, "is not" included.
group: the column whose equal cells put rows together, or "none" where the rows aren't put into groups.
take: what is taken of each group, or of all the rows kept where there is no group. "sum": the numbers of one column added up. "count": how many rows there are. "first": the row with the earliest day in one column. "last": the row with the latest day in one column. Where several rows share that day, all of them are taken. "list": every row, as it stands. "names": each different name or word in one column, once, without the empty cells.
of: for sum, the column that is added up; for first and last, the column of the day; for names, the column of the names; "none" for count and list.
result: a limit on the sum or the count itself, once it is worked out, such as only the groups whose sum is more than an amount. It has a test and a value. Where there is no such limit, null.
sort: what the answer is put in order by: "result" for the sum or the number that was worked out, or else a column; "none" where the question asks for no order.
order: "up" for the smallest, the earliest or the letter A at the top, "down" for the largest or the latest at the top; "none" where sort is none.
most: how many are given at most, counted from the top once they are in order, such as 5 for "the five largest". Where several share the last place, all of them are given. Where all are to be given, null.
```

## c. What is told of the columns (§26)

### c1. The lines

The first line, then one line for each column in the table's order, then at most one line on rows that add up others (c4). One line break between them, no empty line.

```text columns-head
The columns, each by its letter and its heading, with what the program found in its cells. A heading may not fit the cells below it:
```

```text column
‹LETTER›, headed "‹HEADING›": ‹KIND›; ‹EMPTY›; ‹DIFFERENT› different‹RANGE›‹CELLS›
```

- ‹LETTER›: A, B, C and so on. ‹HEADING›: the column's heading, as it is.
- ‹DIFFERENT›: how many different cells there are, empty ones aside, in figures without a comma. Two cells are different where their text differs in any sign.
- Empty cells and rows that only add up others count for nothing in ‹KIND›, ‹DIFFERENT›, ‹RANGE› and ‹CELLS›.

‹KIND› is one of these, by the first line that fits:

| Words | Where |
|---|---|
| `nothing` | no cell is filled. **Never sent** |
| `days` | every filled cell is a day, month/day/year in figures, the year with four, and is in the calendar |
| `identifiers, each different` | every filled cell is a number, all of them differ and there are two or more, all are equally long, of four signs or more, and none has a comma or "$" |
| `numbers` | every other column of which every filled cell is a number: figures, with or without "$", a minus, a point, and commas at the thousands |
| `identifiers, each different` | all filled cells differ and there are two or more, and each has a figure in it and no space |
| `words` | everything else, so also a column with cells of more than one sort |

There is no word for a sum of money: a column of amounts is `numbers`, and its cells show their "$" if they have one. There is no word for cells of more than one sort either.

‹EMPTY› is one of two:

```text empty-none
no cell empty
```

```text empty-some
‹E› of ‹N› cells empty
```

- ‹E›: how many of them are empty. ‹N›: how many rows count. Both in figures without a comma. It was sent for columns of days and of words; for numbers and identifiers it was **never sent**.

‹RANGE› stands for `days` and `numbers` alone, and is nothing for the other kinds:

```text range
; from ‹LEAST› to ‹MOST›
```

- ‹LEAST›, ‹MOST›: the smallest and the largest cell, or the earliest and the latest, each as the cell writes it.

‹CELLS› is one of two. Where the column has at most 40 different cells, all of them:

```text cells-all
; all its values: ‹LIST›
```

Where it has more than 40, six:

```text cells-some
; some of its cells: ‹LIST›
```

- ‹LIST›: the cells as they are written, each between two apostrophes, with a comma and a space between them: `'‹CELL›', '‹CELL›'`.
- Nothing stands at the end of the line.

### c2. So the lines that can come

```
‹LETTER›, headed "‹HEADING›": days; no cell empty; ‹D› different; from ‹LEAST› to ‹MOST›; some of its cells: ‹six›
‹LETTER›, headed "‹HEADING›": days; ‹E› of ‹N› cells empty; ‹D› different; from ‹LEAST› to ‹MOST›; all its values: ‹all›
‹LETTER›, headed "‹HEADING›": numbers; no cell empty; ‹D› different; from ‹LEAST› to ‹MOST›; some of its cells: ‹six›
‹LETTER›, headed "‹HEADING›": numbers; no cell empty; ‹D› different; from ‹LEAST› to ‹MOST›; all its values: ‹all›
‹LETTER›, headed "‹HEADING›": words; no cell empty; ‹D› different; all its values: ‹all›
‹LETTER›, headed "‹HEADING›": words; ‹E› of ‹N› cells empty; ‹D› different; all its values: ‹all›
‹LETTER›, headed "‹HEADING›": words; no cell empty; ‹D› different; some of its cells: ‹six›
‹LETTER›, headed "‹HEADING›": identifiers, each different; no cell empty; ‹D› different; some of its cells: ‹six›
```

### c3. Which cells are picked, and their order

- At most 40 different: all, in order. Numbers by size, days from the earliest, words and identifiers by their signs' code (capitals before small letters). No limit on the length of a cell was set or tried.
- More than 40: exactly 6 of the **different** cells, each at most once, drawn by lot without regard to how often a cell stands in the table, and shown in the order drawn. The lot is fixed by the asking's own id and the column's letter, so the same asking gives the same six. It is not the first six, nor the most frequent.

### c4. The line on rows that only add up others

It stands last, and only where there is such a row. For one:

```text sums-one
1 more row in the table only adds up others. The program leaves it out by itself, and nothing above counts it.
```

For more:

```text sums-more
‹S› more rows in the table only add up others. The program leaves them out by itself, and nothing above counts them.
```

- ‹S›: how many, in figures. The line doesn't say which they are.

**How the program of the test found them.** From the top, row by row. A row is one **by its form** or **by its sums**.

By its form: the table has three columns or more, and either
1. only one cell of the row is filled, or
2. no more than half of its cells, and a half more, are filled (2 of 3, 2 of 4, 3 of 5), none of them is a day, and one of them is wholly "in all", "all together", "altogether", "sum", "total", "totals", or "total" or "totals" after "grand", "sub" or "sub-"; any case; with "of ..." or "for ..." behind it, or a colon, or neither.

By its sums, only from the third row on, and all of this must hold:
1. The table has a column that isn't one of numbers. (Here a column is one of numbers where at least nine in ten of its filled cells are numbers.)
2. The row has a filled cell in a column of numbers, at least one cell that is empty, and at most one filled cell outside the columns of numbers.
3. Each of its numbers is exactly the sum of its column over **all** rows so far that aren't themselves such rows; or each is exactly the sum over the rows **since the last such row**, of which there must be one or more. In the second case its one filled cell of words, if it has one, may stand in at most 4 rows of that column, this row among them.

A cell that is no number counts as 0 in a sum.

## d. The form of the answer, line by line (§26)

```text form
Answer with one JSON object and nothing else, with exactly these fields:
- "keep": a list of groups, empty where every row is kept; each group is a list of conditions, each of them an object {"column": the letter of a column, "test": one of the tests of F1, "value": the value}. A word is written as its cell has it, a number in figures, a day as YYYY-MM-DD; for "is one of" and "between" the value is a list; for "is empty" and "isn't empty" it is null
- "group", "of": the letter of a column, or "none"
- "take": "sum", "count", "first", "last", "list" or "names"
- "result": {"test": "less than", "at most", "more than", "at least", "is" or "between", "value": the number}, or null
- "sort": the letter of a column, "result" or "none"
- "order": "up", "down" or "none"
- "most": a number, or null
```

- No sign stands in it: it is the same for every table. "group" and "of" share a line, and no letter is listed.
- For "between" under "result" it says "the number", though the program of the test could read only a list of two there.
- Of an answer, what stands from the first "{" to the last "}" was read.

## e. The second asking, which reads names (§26)

The whole message; the system prompt is the same as above, and the first asking isn't shown:

```text names
‹ASK2›

[T1] ‹TITLE› (id T1), values of the column "‹HEADING›"
‹VALUES›

‹ASK2›

Answer with one JSON object and nothing else, with exactly these fields:
- ‹IDS›: "keep" or "leave"
```

‹ASK2›, the same both times:

```text names-ask
A member asks of a table: "‹QUESTION›" For the answer a program keeps rows by what their cell in the column "‹HEADING›" holds. That has to be read. What to look for: "‹WORDS›". Below are ‹K› different values of that column, each with its id. Say of each "keep" where it is what is looked for, and "leave" where it isn't. Go by this alone; the program sees to every other condition of the question.
```

‹VALUES›, one line for each:

```text names-value
v‹I›: ‹CELL›
```

- ‹QUESTION›, ‹TITLE›, ‹HEADING›: as in the first asking. F1 and the columns' lines aren't shown.
- ‹WORDS›: the "value" that the AI gave with "read" in the first asking, whole and as it is, whatever marks are in it.
- ‹K›: how many values stand in this message. ‹I›: 1 to ‹K›, without a zero in front, beginning at 1 in every message. ‹CELL›: the cell as it is, without marks.
- ‹IDS›: every id of this message, each in quotation marks, with a comma and a space between them: `"v1", "v2", "v3"`.
- **The form of the answer:** one object with a field for each id, whose value is "keep" or "leave": `{"v1": "keep", "v2": "leave"}`.
- **Which values:** every different filled cell of the column among all the rows that count, **whether or not the recipe's other conditions leave its row open.** They were mixed by a fixed lot first, and then cut into 60 at a time, the last message with what was left. Each column with the same words was read once, however many groups name it.

## f. Up to 60 rows: each row marked (§24)

It was tried on tables of up to 30 rows, **with "names" in F1 and in the form,** and with no question of what each column holds. F1, whole:

```text f1-small
A recipe says how the rows of a table are made into the answer to a question. It has these parts, each named by one word.
The rows it keeps, by their ids: those that the answer is made from, and no others. They are kept before anything is taken of them, so of a first or a last every row is kept among which it is looked for.
group: the column whose equal cells put rows together, or "none" where the rows aren't put into groups.
take: what is taken of each group, or of all the rows kept where there is no group. "sum": the numbers of one column added up. "count": how many rows there are. "first": the row with the earliest day in one column. "last": the row with the latest day in one column. Where several rows share that day, all of them are taken. "list": every row, as it stands. "names": each different name or word in one column, once, without the empty cells.
of: for sum, the column that is added up; for first and last, the column of the day; for names, the column of the names; "none" for count and list.
sort: what the answer is put in order by: "result" for the sum or the number that was worked out, or else a column; "none" where the question asks for no order.
order: "up" for the smallest, the earliest or the letter A at the top, "down" for the largest or the latest at the top; "none" where sort is none.
```

What differs from the page that `packages/found/ai-jobs/src/table-recipe.ts` has today: in "take", "the row with the earliest day" and "the row with the latest day" in place of "the one row with ..."; after them "Where several rows share that day, all of them are taken."; and "names" in "take" and in "of". "result" and "most" aren't in it.

Its question's sentences, and the form of its answer:

```text ask-small
T1 is a table, one row to a line, with the ids of its rows at the left and a letter before the heading of each column. A member asks of it: "‹QUESTION›" Don't work out the answer. Propose the recipe that a program is to follow, of the parts that F1 tells of. For each row, by its id, "keep" where the recipe keeps it, and "leave" where it doesn't. For each of the five parts group, take, of, sort and order, by that word, the label that F1 gives for it; a column is given by its letter.
```

```text form-small
Answer with one JSON object and nothing else, with exactly these fields:
- ‹IDS›: "keep" or "leave"
- "group", "of": the letter of a column, or "none"
- "take": "sum", "count", "first", "last", "list" or "names"
- "sort": the letter of a column, "result" or "none"
- "order": "up", "down" or "none"
```

- ‹IDS›: the ids of all rows, in the table's order, each in quotation marks, with a comma and a space between them.

## g. The outer list (§26, decided, never sent)

The program takes a flat list of conditions as one group. The form is also to be worded so that the outer list is plain.

**Tried** (the line of "keep" in part d):

```text keep-tried
- "keep": a list of groups, empty where every row is kept; each group is a list of conditions, each of them an object {"column": the letter of a column, "test": one of the tests of F1, "value": the value}. A word is written as its cell has it, a number in figures, a day as YYYY-MM-DD; for "is one of" and "between" the value is a list; for "is empty" and "isn't empty" it is null
```

**UNTRIED, a proposal; no AI was ever sent it:**

```
- "keep": a list of groups, and each group is itself a list of conditions, so there are always two lists, one inside the other, even where there is only one group or one condition: [[a condition, a condition]] is one group, [[a condition], [a condition]] is two. It is [] where every row is kept. Each condition is an object {"column": the letter of a column, "test": one of the tests of F1, "value": the value}. A word is written as its cell has it, a number in figures, a day as YYYY-MM-DD; for "is one of" and "between" the value is a list; for "is empty" and "isn't empty" it is null
```

Only its first three sentences differ from the tried line.
