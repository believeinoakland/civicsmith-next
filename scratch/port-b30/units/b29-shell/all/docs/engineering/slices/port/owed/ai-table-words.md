# The tried words of the table job

Cut out of the material of §24 and §26 of `ai-exchange-design.md` by one who may see it. **No question, table, heading, name, value or key of the test stands here.** One message went out to a job, with nothing before it.

**Signs.** What stands between ‹ and › varies; everything else is to the letter. A block ends without a line break. "An empty line" is one line break after another. Nothing is escaped: a question, a heading or a cell that itself has a quotation mark or an apostrophe was sent as it is.

**The program's words for its count of rows:** "the rows that count" are the table's rows without those that only add up others (part c4).

## What a builder takes, and what not

*Decided by Arch #40, 1 January 2027, items [1361](../../../../harvest/rulings/1361.md) and [1367](../../../../harvest/rulings/1367.md). Parts a to e are the words of the second round (the design's §29), asked of Opus, Luna and Haiku; everything else is taken to the letter.*

1. **This form serves tables of every size.** Marking each row (part f) is dropped, and with it a second form to keep. *Tradeoff:* an oddity that shows in one row alone isn't seen by the AI; the member sees the rows.
2. **A line under "can't"** is shown to the member as the AI's words, and nothing is worked out.
3. **Which column was taken is told** (item [1370](../../../../harvest/rulings/1370.md)): the program says under what came out which column of days it went by, with its span ("by “publicdate”, from 2013 to 2020"). Where the same recipe with another column of days gives another result, it names that one with its span and offers it. It asks nothing beforehand, and for columns of numbers it says nothing of others.
4. **Sent back once, since the program can prove it:** a column to group by of which every cell, or nearly every one, differs; kept rows that all fall into one group; a sum of a column that isn't one of numbers; a first or last by a column that isn't one of days. "can't" filled and a recipe beside it. A flat list under "any".
   For the first, **in words that no AI was sent yet:** "You gave "group": "‹C›". Nearly every cell of column ‹C› is different, so grouping by it puts no rows together. Give the column whose equal cells belong together, or "none". If the question does ask for each cell of ‹C› by itself, give the same answer again." Given again, it stands.
   The others, by Port B #23, not sent yet either (‹N› in figures, ‹TAKE› is `first` or `last`):
   - "You gave "group": "‹C›". All ‹N› rows that the recipe keeps have the same cell in column ‹C›, so grouping by it makes only one group. Give another column, or the same answer again if the question asks for that."
   - "You gave "take": "sum" and "of": "‹C›". The program reads no cell of column ‹C› as a number, so nothing in it can be added up. Give another column."
   - "You gave "take": "‹TAKE›" and "of": "‹C›". The program reads no cell of column ‹C› as a day, so no row is the first or the last by it. Give another column."
5. **Plain, and not sent back:** null or [[]] for no "or"; a field left out whose value can only be "none" or null.
   **What came out isn't shown to the AI** (it was, by item [1330](../../../../harvest/rulings/1330.md), in the form that marked rows): the second round was asked without it.
6. **Two "read" conditions on one column** are kept apart, each with its own words. "most": 1 beside "first" or "last" gives all that share the day. "names" with its own column under "group" is the same as without.
7. **Rows that only add up others** are found by the rule of the builders' paper, not by the test's. **Names to read** are only those in rows that the other conditions leave open.
8. **Cells shown:** of a column of words 12, of others 6, spread over its different cells by a fixed rule and never the first ones.
9. **The system prompt** stays until the rules change once, at the end (item [1316](../../../../harvest/rulings/1316.md)).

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

## b. F1, whole (second round, §29)

No example in it comes from a question of the test, so nothing was replaced. Its only examples are general ones ("Neither this nor that", "only the groups whose sum is more than an amount", 5 for "the five largest").

```text f1
A recipe says how the rows of a table are made into the answer to a question. It has these parts, each named by one word.
can't: null where the table can answer the question. Where the question asks for something that no column tells, even if that is only one of its conditions, one short line on what that is; the recipe is then left empty, and nothing is worked out. What a heading's abbreviation or a cell's words commonly mean counts as told. Null stands too where the question is hard, where perhaps no row fits, and where the words in a column must be read to tell: for that there is the test "read" below.
always: the conditions that every kept row meets, all of them. A condition is a column, a test and a value. "Neither this nor that" is two conditions "is not" here.
any: only for conditions joined by "or": a list of groups, each a list of one or more conditions. A kept row meets all the conditions of at least one group, and those under always as well. So a condition that holds beside an "or" stands once, under always, and isn't repeated in the groups. An "or" inside one condition, as in "10 or more", or inside the one thing that a "read" looks for, as in "roads or bridges", makes no groups. Where no "or" joins conditions, the list is empty: [].
With no condition at all, every row is kept. The rows are kept first, and only then is anything taken of them; so to be the first or the last is never a condition. The tests:
"is" and "is not": the cell is, or isn't, this value. "is one of": the cell is one of a list of values. "less than", "at most", "more than", "at least": for numbers and days; for days, "less than" is earlier and "more than" is later. "between": from the first of two values to the second, both included; so a year is "between" its first day and its last. "is empty" and "isn't empty": whether the cell holds anything; they have no value. "read": where a row can only be kept by reading the column's values, and not all of them are shown; the value then tells what the thing looked for is, in a few words, with what belongs to it and what doesn't, and not how its name is spelled. Each different value of the column is then read.
An empty cell meets "is empty" and no other test, "is not" included.
group: the column whose equal cells put rows together, or "none" where the rows aren't put into groups. The group's own cell is given beside what is taken of it.
take: what is taken of each group, or of all the rows kept where there is no group. "sum": the numbers of one column added up. "count": how many rows there are. "first": the row with the earliest day in one column. "last": the row with the latest day in one column. Where several rows share that day, all of them are taken. "list": every row, as it stands. "names": each different name or word in one column, once, without the empty cells; group is then "none".
of: for sum, the column that is added up; for first and last, the column of the day; for names, the column of the names; "none" for count and list.
result: a limit on the sum or the count itself, once it is worked out, such as only the groups whose sum is more than an amount. It has a test and a value, for "between" two values. Where there is no such limit, null.
sort: what the answer is put in order by: "result" for the sum or the count that was worked out, whether or not it has a limit, and not the column that was added up; or else a column; "none" where the question asks for no order.
order: "up" for the smallest, the earliest or the letter A at the top, "down" for the largest or the latest at the top; "none" where sort is none.
most: how many are given at most, counted from the top once they are in order, such as 5 for "the five largest". Where several share the last place, all of them are given. Where all are to be given, null; so too for the one first or last itself, which take already tells.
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

Where it has more than 40, six, and for a column of words twelve:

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
- More than 40: exactly 6, and for a column of words 12, of the **different** cells, each at most once, drawn by lot without regard to how often a cell stands in the table, and shown in the order drawn. The lot is fixed by the asking's own id and the column's letter, so the same asking gives the same six. It is not the first six, nor the most frequent.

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

## d. The form of the answer, line by line (second round, §29)

```text form
Answer with one JSON object and nothing else, with exactly these fields:
- "can't": null, or the one short line; with a line, "always" and "any" are [], "result" and "most" null, and all the others "none"
- "always": a list of conditions, or []; each condition is an object {"column": the letter of a column, "test": one of the tests of F1, "value": the value}. A word is written as its cell has it, a number in figures, a day as YYYY-MM-DD; for "is one of" and "between" the value is a list; for "is empty" and "isn't empty" it is null
- "any": a list of groups, or []; each group is itself a list of such conditions, also where it has only one
- "group", "of": the letter of a column, or "none"
- "take": "sum", "count", "first", "last", "list" or "names"; "none" only beside a line under "can't"
- "result": {"test": "less than", "at most", "more than", "at least", "is" or "between", "value": the number, or for "between" a list of two numbers}, or null
- "sort": the letter of a column, "result" or "none"
- "order": "up", "down" or "none"
- "most": a number, or null
```

- No sign stands in it: it is the same for every table. "group" and "of" share a line, and no letter is listed.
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
A member asks of a table: "‹QUESTION›" For the answer a program keeps rows by what their cell in the column "‹HEADING›" holds. That has to be read. What to look for: "‹WORDS›". Below are ‹K› different values of that column, each with its id. Say of each "keep" where it is what is looked for, and "leave" where it isn't. Go by what to look for alone; the program sees to every other condition of the question.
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

**Part f is history:** the form for small tables isn't built (point 1 above).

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
