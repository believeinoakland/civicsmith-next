# Unit "jobs": a table's recipe and two editions in their final words (drawn 1 January 2027)
Drawn at /home/user/sm-b22-replies 7e6e6a6bcc. No test run, no AI asked, no test set opened. Paths without a folder are in `packages/found/ai-jobs/`.
**TW** = `docs/engineering/slices/port/owed/ai-table-words.md`, **EW** = `ai-edition-words.md` beside it; both are on main (1426). **R** = `/tmp/claude-0/s/533151957361/scratchpad/p19/b22-tables/paper-read.md`. TW and EW govern, then this page, then R where this page names it. Items 1359, 1361, 1367.
`JOBS_OFFERED` stays `[]`, `3axwg0` closed, the 24 rules as they are; what an AI is told over its question is `rules.work` (TW point 9, EW point 5).
## 1. What there is, what goes
| There is | What becomes of it |
|---|---|
| `src/table-recipe.ts` (401): one element for each row, `PAGE`, `asked`, facts with "Rows of sums" and "Sums made by the program", cells shown, the question on what came out | Written anew. Marking, its page, question, facts and the fault "You gave "keep" for this row and for ..." go |
| `src/table.ts`: `totalsIn`, `sumRowsOf`, `lacksOfParts`, `rangeOf`, kinds "codes" and "mixed", bars and quotation marks changed in cells and headings | The runs of any length go; lines of sums by R §5.2; kinds by TW c1; text on one line and otherwise as it is (TW "Nothing is escaped") |
| `src/carried-out.ts` | Stays; gets kept rows, limit, most, joined conditions, rows passed over |
| `src/two-editions.ts` (683): five labels, `was`/`now`, an answer for each sentence of the second edition, sentences that stand in both asked about too, "Compared by the program" | Written anew: only a sentence of the first edition without `=` is an element |
| `src/compare.ts`: `whatDiffers`, `spanOf`, `trimmed`, `asItStands`, `cutOut`, the inexact way of `runsIn` | Go, since an AI gives no words that differ. `wordsApart`, `longApart`, `touching` stay |
| `src/editions-apart.ts`: copies too many (`spare`, `sparesBy`, `sparesNear`, `sparesLike`, `bound`, `fewer`) | Go (§5.1). Cutting, likeness and the second list's units stay |
| `Handed.showsWhatCameOut`, `TableRecipe.stands` | **Hang on ask 3 (§12).** Drawn here: gone |

Nobody calls either job today (`slice/assistant`, `fleet/agent`, `found/ai-gate` import neither): no caller breaks. No migration. `found/calc` isn't changed: as today `evaluate` adds, counts, groups and sorts, for the kept rows alone.
## 2. Contracts
### 2.1 `found/ai-exchange`: three things, each for any job
```ts
/** What a job's own reading makes of an answer. `value` is `null` where nothing usable came, and else never `null`. */
export type OwnRead = { readonly value: JsonValue; readonly repairs: readonly FormRepair[]; readonly findings: readonly Finding[] };
export type Shape = /* the four of today */
  /** An answer that no other shape has, read by the job itself. `read` is given anything that a reply holds, `null` and a hostile
   *  value too, but none nested too deep. It is pure, never throws, and gives back unchanged, with no repair, a value it gave once. */
  | { readonly is: "own"; readonly read: (given: JsonValue) => OwnRead };
// in Job:
  /** What an element that a reply left out, or gave as `null`, can only be by the answers that stand beside it: `given` has those of this
   *  reply, already put right, and those that stood. `null` where it can be more than one thing: then it is `left_out` as ever. */
  readonly leftOut?: (id: string, given: Values) => JsonValue | null;
  /** `asks(null)` itself says how to answer, in words that were tried so: no form is put behind the first message. What is asked
   *  again has the form of `formOf` as in every job, and `asks` then leaves its own out. */
  readonly hasForm?: true;
```
- `src/reading.ts` `partOf`: `case "own"`, its repairs counted; `isMeantFor`: false; `nothingOf`: `null`. A missing element is `left_out` before `read` is called; `null` reaches `read`.
- `src/rounds.ts` `takeAnswers`: after all items are read and mended, in the elements' order, each with no value, `!isSaid` and no `kept` is given to `leftOut`; an answer counts as `empty_read`, loses its `left_out`, and stands in `given` for the next. `wordsOf`: for "first", without `formOf` where `hasForm`.
- **Why all three.** `own`: "always" and "any" are lists of objects, which no shape reads (R §3, 12). `leftOut`: TW point 5 wants a field left out not sent back, and a check can't take `left_out` away. `hasForm`: EW's form stands within the asking, before the editions, and they end the message.
- No word and no reading of the four shapes changes: `EXCHANGE_VERSION` stays "1", its pin stays. `words_that_differ` and `mark_taken_off` stay in the types, made by no job now.
### 2.2 `found/ai-jobs`: tables (whole for what is new)
```ts
// JobTooLarge: `rows` has 5,000 as its most. Handed: without `showsWhatCameOut` (ask 3).
export type ConditionTest = "is" | "is_not" | "one_of" | "less" | "at_most" | "more" | "at_least" | "between";
/** A condition on a row's cell in a column, told by its place from 0. `one_of` has one value or more, `between` two, both included and the
 *  smaller first. A day is YYYY-MM-DD, a number has no sign but its minus and its point, a word is the cell's own. One that no cell of the
 *  column has is the AI's. */
export type RowCondition = { readonly column: number } & (
  | { readonly test: ConditionTest; readonly values: readonly (string | AiWords)[] }
  | { readonly test: "is_empty" | "is_filled" }
  /** An AI read each different cell in question and kept or left it, by what these words look for: `TableRecipe.read`. */
  | { readonly test: "read"; readonly looksFor: AiWords });
export type ResultLimit = { readonly test: "is" | "less" | "at_most" | "more" | "at_least" | "between"; readonly values: readonly string[] };
/** The parts of a recipe that an AI answers; `limit` is what it is told of as "result". */
export type RecipePart = "cant" | "always" | "any" | "group" | "take" | "of" | "limit" | "sort" | "order" | "most";
export type ProposedRecipe = {
  /** A kept row meets all of `always` and, where there is an "or", all of at least one list of `any`. */
  readonly always: readonly RowCondition[];
  readonly any: readonly (readonly RowCondition[])[];
  readonly group: number | null; readonly take: Take; readonly of: number | null; readonly limit: ResultLimit | null;
  readonly sort: number | "result" | null; readonly order: "up" | "down" | null;
  /** How many are given at most, from the top, with all that share the last place. */ readonly most: number | null;
};
/** A place of a recipe that goes by a column. `kept`: a condition, of `always` or `any`. */
export type RecipePlace = "kept" | "group" | "of" | "sort";
/** Which column a recipe goes by, made by the program for every recipe. `span`: its least and greatest cell as they are written, of all rows but
 *  lines of sums; `null` for a column of words. `others`: every other column of days, where this one is gone by as days, or of numbers, that isn't
 *  used in this place, used elsewhere or not. A member sees them always: the wrong one of two looks right in all else. */
export type GoesBy = { readonly place: RecipePlace; readonly column: number; readonly span: readonly [string, string] | null;
  readonly others: readonly { readonly column: number; readonly span: readonly [string, string] }[] };
/** `isWhole`: `false` where a row was passed over or a name is written in two ways: then a figure isn't shown as the whole, nor a list as all. */
export type CameOut = { readonly isWhole: boolean } & ( /* figure, groups, rows, names as today */ );
export type DoneApart = /* the four of today */ | "rows_joined" | "cells_empty" | "first_few";
/** `no_column_tells`: the AI says that the table can't answer (`cant`). `names_unread`, `too_much_to_read`: a name to be read has no answer, or
 *  there are too many. `units_mixed`: some amounts to be added or put in order have "$" and others don't. */
export type NotCarried = /* as today */ | "no_column_tells" | "names_unread" | "too_much_to_read" | "units_mixed";
/** A row that isn't in what came out though it may belong there, with the first column on which that hangs. */
export type PassedOver = { readonly row: string; readonly column: number; readonly why: "empty" | "unread" };
export type TableRecipe = {
  /** What no column tells, in the AI's words: then there is no recipe. */ readonly cant: AiWords | null;
  /** Every row in the table's order, and what the program made of it by the recipe: `null` where there is none, for a line of sums, and for a
   *  row passed over. No AI saw the rows. */
  readonly rows: readonly { readonly row: string; readonly keeps: boolean | null }[];
  readonly recipe: ProposedRecipe | null; readonly parts: { readonly [part in RecipePart]: Part }; readonly goesBy: readonly GoesBy[];
  readonly came: CameOut | null; readonly notCarried: NotCarried | null; readonly apart: readonly DoneApart[];
  readonly twice: /* as today */; readonly passed: readonly PassedOver[];
  /** Lines that only add up others, left out before anything else. */ readonly sums: readonly { readonly row: string; readonly why: "adds_up" | "by_its_form" }[];
  /** Each column that was read, for each thing looked for: every cell asked about, whether it was kept (`null`: no usable answer), and how many rows have it. */
  readonly read: readonly { readonly column: number; readonly looksFor: AiWords;
    readonly cells: readonly { readonly cell: string; readonly keeps: boolean | null; readonly rows: number }[] }[];
  /** Words of a condition that no cell of the column has. */ readonly absent: readonly { readonly column: number; readonly words: AiWords }[];
  /** Cells that differ only by capitals, spaces, accents, periods, commas or apostrophes and were taken for different ones: of a condition one that
   *  it names and others that it doesn't, or those of the column of groups or of names. */
  readonly alike: readonly { readonly column: number; readonly cells: readonly string[] }[];
  /** Where only the first few are given. */ readonly cut: { readonly shown: number; readonly of: number } | null;
};
```
`unread` goes (`passed` has the kept ones; of a row that isn't kept nothing is added). `tableRecipe` keeps its input and its throws.
### 2.3 `found/ai-jobs`: two editions
```ts
/** `same`: word for word, among the same sentences. `moved`: word for word, at another place; of two that changed places with each other both.
 *  `worded`: another sentence stands for it, in other words. `gone`, `new`: as today. */
export type WhatWasDone = "same" | "moved" | "worded" | "gone" | "new";
/** What the program marks where two sentences differ, whatever the AI says: a number, a day, "not" and its like, "may", "shall" or "must", "and" or "or". */
export type WordMark = "number" | "day" | "not" | "may_or_must" | "and_or";
export type TwoEditions = {
  readonly unread: readonly string[]; readonly first: readonly ({ readonly quote: Quote;
    /** `null` where no usable answer came. "gone" only where every part came back and, where it was to be asked about once more, that was answered. */
    readonly label: Exclude<WhatWasDone, "new"> | null; readonly as: Quote | null;
    /** Of a sentence that is `worded`: what a reader would now do or believe otherwise, in the AI's words, for a member only beside both sentences;
     *  "nothing", by the AI's word; or `null`, where it didn't say it usably. A proposal: what it names goes first in a list, then those with a mark. */
    readonly otherwise: AiWords | "nothing" | null;
    /** Where no answer came: the sentence of the second edition that shares half of its words or more and stands for none, found by the words alone. */
    readonly near: Quote | null;
    /** Every place at which its words differ from those of `as`, or of `near`, as today, each with what the program marks there. */
    readonly differ: readonly { readonly was: string; readonly now: string; readonly marks: readonly WordMark[] }[] | null;
  } & Part)[]; readonly second: /* as today */ };
```
### 2.4 `edge/words`
`export const recipeWords: (made: TableRecipe, headings: readonly string[]) => readonly Said[]` (§7).
## 3. A table: what an AI is told
`around(ask, [F1, T1])`, then the exchange's `formOf`, gives TW's "whole message" sign by sign: the elements go in the form's order, and "group" and "of" have one `form`, so they share a line.

| Part of the message | Words |
|---|---|
| ask, twice | TW "a", block `ask`. ‹N›: rows without lines of sums |
| `[F1] What a recipe is made of (id F1)` and F1 | TW "The whole message" line 4; "b", block `f1` |
| `[T1] ‹TITLE› (id T1)`, the head, a line for each column | TW line 7; "c1", blocks `columns-head`, `column`, `empty-none`, `empty-some`, `range`, `cells-all`, `cells-some`, and the table of ‹KIND› |
| the last line on lines of sums | TW "c4", blocks `sums-one`, `sums-more` |
| "Answer with one JSON object ..." and ten fields in nine lines | head: `ai-exchange/src/words.ts` `formOf`, the same words; lines: TW "d", block `form`, each after its `: ` as the element's `form` |

- **Kinds** by TW's table, first line that fits. "days" are days that the program reads (`Cell.day`, so "January 5, 2041" too), since its conditions go by these. An empty column, never sent: `nothing`, its empty cells, `0 different`, and no list.
- **Cells shown** (TW point 8 over c3): up to 40 different: all, in c3's order. Of more: 12 for words, 6 for others, those at `floor((i + 0.5) * n / k)` of c3's order, in that order: spread, always the same, never the first.
- Title, question, headings, cells: through `inLine`, and no sign of them changed. Each stands on a line of the program's, so none can begin a line.
- **Asked again:** the whole message in every way, then the exchange's own words on what goes back, then `formOf`. `cite`: a line of F1 by `F1.n`, or for a letter that column's line, never its cells.
**Names, in the second list.** TW "e": blocks `names`, `names-ask`, `names-value`; the last lines are `formOf` with `"keep" or "leave"`. ‹K›, ids `v1`... begin anew in each message. Not `hasForm`.
- Asked: for each column with "read" and each different ‹WORDS› the different filled cells of those rows that, with every "read" still open, are neither surely kept nor surely left (TW point 6). One reading serves every group that has it; two wordings on one column are two.
- Order: by `digest` of letter and cell, a fixed lot; then cut at 60 and at 64,000 characters.
## 4. A table: reading, checks, rounds, what comes out
**Read as plain** (nothing goes back): `null` or "none" for "can't", "result", "most" is none (kept as "none", since a value is never `null`); `null`, `[]`, `[[]]` for "always" and "any" is `[]`; one condition alone is a list of one; "any" with one single flat condition is that one group; "always" as a list with one list in it is that list; groups and single conditions mixed under "any": each single one is a group; a test by its sign (`>=`) or spelled otherwise; `between` with the larger first is turned round; a number as JSON or as "$1,200"; a day written another way; a word that differs from exactly one cell by capitals and spaces; most 1 beside "first" or "last"; "names" with its own column as group (told as no group).
**Left out** (`leftOut`), in the elements' order: with a line under "can't" all others are empty; "can't" beside a "take" is none; "group" with names; "of" with count and list; "result" with a take that is no sum and no count; "sort" with a sum or count without group; "order" with no sort; "most" with one figure, or first or last without group. Every other goes back.

| Goes back | Code and words | May the AI hold to it? |
|---|---|---|
| "can't" filled and a part of a recipe beside it, or "take" is "none" without a line | `contradicts_itself` between "can't" and each such part, at F1's line | firm |
| A flat list of two or more under "any" | `unclear`, `ways`: the JSON of `[[a],[b]]` and of `[[a,b]]` | never |
| A group by a column of which nearly every cell differs: 20 filled cells or more, nine in ten with words that no other has | **its sentence is missing: ask 1** | yes; then it is carried out |
| take and of, sort and order, sort "result", names with another group or order | as today, to the letter | as today |
| "result" with no sum or count, or without a group; "most" without a sort | `contradicts_itself` between the two | firm |
| A test of size with a value that is no number and no day, or on a column every cell of which surely is neither; "read" on a column of numbers or days alone | `not_offered`, `words`: the condition as JSON, `at`: the column | firm |
| A word that no cell has, only where not all were shown | `figure_not_read`, `words`, `at`: the column | the recipe is carried out whatever comes; `absent` tells it |
| Something that can't be read as its form; over 40 conditions; a line or "what to look for" over 300 signs | `not_offered`, or `left_out` for none | never |

All words but those of ask 1 are the exchange's own (`src/words.ts` `TOLD`), which were tried. "Sent back once" (TW point 4) is kept by the exchange: the fault is told once, and then asked once afresh; no message goes out twice. **A member never sees `ways` of "any"**: they are the AI's words.
**Carried out** only where no flaw stands but the third and the seventh of the table.
**Limits.** 5,000 rows, 20 columns, 2,560,000 characters handed in, 120,000 shown, 60 names and 64,000 characters an asking, six tries a job. `mostMore`: twice the batches that all columns other than of numbers or days alone would take, at most 39. More needed: `too_much_to_read`, and nobody is asked. `CELLS` of `carried-out.ts` is 20,000,000.
**Lines of sums:** R §5.2 whole, now for a table of any size (TW point 7). A row that adds up but has words of its own ("All", "Oak") is counted, and stands in `twice` if all its parts are. So that halves and a whole are still seen there, its parts run from the last row that added up, left out or not. `totalsIn` tries these three runs and no other; `beneath` stays; "as much as all others counted" goes by the group's sum and not by every pair.
**A cell against a condition,** three-valued: R §5.6 whole. A row is kept where `always` and one group are met; passed over where nothing says no and something can't be told; else left. A kept row without a usable cell in `of` is passed over (for names: just no name).

| | None kept | One | Several | Can't be told |
|---|---|---|---|---|
| list, first, last | `rows: []` | that row | all; of first and last all that share the day | in `passed`, `isWhole` false |
| names | `names: []` | one | each once, with how many rows | the same |
| sum, count | "0" or "$0"; grouped: `[]` | a figure | a figure, or one for each group | the same |
| order by a cell that isn't there | | | at the end of the list; where the list is cut by `most`, passed over | |
| one name has no answer | no figure at all: `names_unread`; `read` shows which, and that job alone can be asked again | | | |

Then the limit, the order, `most` with its ties, `cut`. No row in the table: nobody is asked, `not_answered`.
**`goesBy`:** one line for each place and column, in the order kept, group, of, sort. "Another column of days or of numbers": one of which more than half of the filled cells are read so and that isn't told as identifiers.
## 5. Two editions
### 5.1 What the program settles
- **Copies are paired one to one** (`pairedBy`, in place of `sharedBy`): a sentence that stands once in each; then equal ones in order between two such that weren't moved; then what is left, in order. A copy that one edition has more of has no partner, and is a line without `=` like any other. So "Reserved." may stand for a sentence, and may be gone or new.
- A pair is "same" where it is in every longest row of pairs in the same order, else "moved". Nobody is asked about a pair any more.
- Asked at all only where both editions have a line without a partner; else what is left is gone, or new, by the program.
### 5.2 The messages
| | Words |
|---|---|
| First asking | EW "The asking", whole, with EW point 1's sentence after "One short line that tells what it is now and what it was." (point 2 of the asking); then `P1`, its lines, an empty line, `P2`, its lines. `hasForm`; nothing after it. No title, no facts |
| A line | `E4 ‹sentence›`; in both `E4 = ‹sentence›`; `...` where some are left out (ask 4) |
| Shown | each line without `=`, with the one before and the one after it, in both editions |
| Second asking, a pair | EW "The second asking", whole, with the same sentence added; `hasForm` |
| Asked again within an exchange | the asking without its last block ("Answer with one JSON ..."), the lines (narrow: those about what is asked), the exchange's words, `formOf`. An element's `form`: the second asking's from `an object {"stands"` to `or "gone"`, three lines |
| In parts | today's `ONLY_SOME` to the letter, on its own before "Take each line", until ask 2 is answered. A line of the first edition without `=` that another part asks about is left out as `...`, so that "each line that has no =" is true |

Element: each such line of the first edition. Shape `parts`: `stands`, a choice of the lines without `=` shown of the second, and "none"; `otherwise`, a text.
**Put right:** "none" with no second answer is "gone"; "Nothing." and "Gone" are the words of the form (`spelling`).
**Goes back,** all in the exchange's words:
- `stands` with a line, `otherwise` empty or `null`: `left_out`, that part alone.
- "none" beside "nothing" or a line: `unclear`, ways "gone" and what it gave. A line named beside "gone": `unclear`, ways "none" and its mark. Two sentences of the first with one of the second: `contradicts_itself`, not firm, as today.
- A figure or day in the line that neither sentence has (`figuresNotIn`, the marks of the message taken out first): `figure_not_read`, that part. This is what today's check of `was` and `now` held. If it stands, the line isn't shown.
- A number of a line that there isn't, or one with `=`: `not_offered`. Not sent back: a line that leaves out a marked word (EW point 3), and one that names a mark of ours; the member sees both sentences.
### 5.3 The second list
1. **Pairs** (EW point 2): each sentence called "none" that shares half of its different words or more (words, numbers and days as `tokensOf` cuts them, small letters) with a line of the second that stands for nothing: the likest, those two alone, one job each, in the first edition's order. At most 20; what has no room is `not_compared`. Two may have the same partner: if both then claim it, both are told so.
2. **Only for a matter in parts,** today's units (`editions-apart.ts`, b22-parts §1.4), asked in the first asking's words: clashes between parts, and "none" with up to four unnamed lines that its part didn't show, but not the pair's own.
3. `mostMore`: how many sentences have such a partner at all, at most 20, and for a matter in parts as many more as it has parts.
4. **Joined:** the program's; a second answer that names a line, a pair's before a unit's; a line named in the first list; "none". "Gone" and "new" only as the contract says; "new": every part came back, no standing answer names it, each sentence without an answer was shown beside it, and what was due on it was answered.
Limits as today: 120 sentences an edition and 120,000 characters for one message, now of what is **shown**; 64,000 in a part; 40 parts.
### 5.4 The marks (new `src/marks.ts`)
For every place of `differ`, by the program alone, for every sentence with a partner or a `near`: a mark where the words of that kind in `was` and in `now` aren't the same, in their order. The AI's line never adds or takes away a mark.
- number: figures and number words by their value, so "5" and "five" are one; day: by `daysIn`, and its figures are no number besides; not: not, n't, cannot, no, never, none, nobody, nothing, neither, nor, without, unless, except; may_or_must: may, shall, must; and_or: and, or.
## 6. What a member is told of the editions
Words of codes (`edge/words`): same, moved, gone, new as today; worded "Worded otherwise"; nothing "An AI found nothing that a reader would now do or believe otherwise"; number "A number", day "A day", not "“Not” or a word like it", may_or_must "“May”, “shall” or “must”", and_or "“And” or “or”". `reworded` and `changed` go. Order, both sentences side by side, and the sentence that says "these were put first by such words alone" (item 1359, 3) belong to the page that shows it, which comes with the caller.
## 7. A recipe in plain words (`edge/words`, new `src/recipe-words.ts`)
R §7 whole, its rules too (no AI's word in a sentence; "the second 'Date'"; "column 3, which has no heading"), in this order, with these changes:
1. `cant`: "The AI says that no column of this table tells what was asked. What it says stands beside this. Nothing was worked out." Then no more.
2. Kept: "Of 2,000 rows 132 are kept: those whose 'Department' is 'Parks' and whose 'Paid' is from 500 to 1,000, both included." With "or": "..., and of these only those whose ..., or those whose ...". Nothing asked: "All 2,000 rows are kept."
3. **After each place, its column:** "These are kept by 'publicdate', which goes from 3/14/2013 to 11/2/2020." And where there is another: "The table also has 'Posted', from 1/5/2019 to 11/30/2020, which isn't used for this." For of: "added up by", "the last by"; for sort: "put in order by". A column of words: its heading alone.
4. read, taken, limit, order and most, absent, passed over, alike, sums: R §7.
Codes new or changed: cant "What no column tells"; always "What every kept row has to meet"; any "Of what a kept row has to meet at least one"; limit, most, `names_unread`, `too_much_to_read`, `units_mixed`, empty, unread, adds_up, by_its_form, rows_joined, cells_empty, first_few as R §7; `no_column_tells` "The AI says that no column tells what was asked."; places kept "Which rows are kept" (group, of, sort have words). Tests of conditions are said by sentences, so `ConditionTest` goes to `test/unmet-types.ts`. The new types go into `Met`.
## 8. Versions, pins, contract sizes
`VERSION` "3" in both jobs; "2-unshown" goes. New pins for both first messages, the names' message and the pair's message (`test/pin.ts`, which takes `hasForm` as it is). `EXCHANGE_VERSION` "1". No stored state of these jobs exists anywhere.
Contracts, bytes now and after (about): `found/ai-jobs` 28,967 to 37,500; `found/ai-exchange` 22,380 to 24,300; `edge/words` 15,064 to 15,400. The bound is 100,000.
## 9. What callers take (F1 comes after; not in this unit)
1. `found/ai-gate` drives `jobs`, then `more(first)`, and counts `6 * (jobs.length + mostMore)` askings at the most.
2. Editions: a drawn item has the partner of each sentence, and whether something plain was changed in it. Right: every `label` and `as`, and "nothing" exactly where nothing plain was changed. Its paper's labels "reworded" and "changed" are both `worded`.
3. What a line says, no program can score. That a line was given can be counted; whether it tells the change, somebody reads, as in the second round. Marks aren't scored: they are the program's.
4. Tables: right is `came` with `isWhole` on the table and on five others of the same pattern; a question that no column answers is right by `cant` alone; names are counted apart.
5. For the five others F1 adds `recipeOn(made, table)` to `found/ai-jobs` (R §4.3, about 20 lines). Not built here, since nothing here asks for it.
6. Who writes the forms doesn't check them alone (item 1367, 4). `fleet/agent`: the rules for `table_recipe` and `two_editions` as `RulesTold`; no setting of a model (ask 3).
7. `slice/assistant`: hands a table in whole, in its order; shows `recipeWords`, `goesBy`, `cant`, `read`, `passed`, `twice` beside what came out; proposes only where `came` is there; passes `AiWords` through `slice/answer-check`.
8. It shows editions in the order of §2.3, both sentences beside every line of the AI, and the sentence of §6.
## 10. Cases
**Made untrue** (test files; the lines are those of the branch above):
- `table-recipe.test.ts` 24-43 (helpers), 46-63, 66-109, 141-168, 170-199: marking, stands, 60 rows. 113-139 stays, with `limit` and `most` in `Parts`.
- `table-figures.test.ts` 22-29, 53-92, 94-117, 139-158. 119-137 stays. `table-names.test.ts` 26-147, 149-166; 168-190 stays. `told.test.ts` 58-88.
- `two-editions.test.ts` 39-52, 54-266, 288-323 (`sharedBy`, `whatDiffers`), 325-388; 268-286 and 390-408 stay but for how they are answered (the second now asks about two sentences alone). `editions-apart.test.ts` 51-69, 84-427, but the refusal by 41 parts. `long-sentences.test.ts` 63-83.
- `edge/words/test/unmet-types.ts` 268-271. `found/ai-exchange`'s old cases and `every-fault.test.ts` all stay.
**New.** *Exchange* `test/own.test.ts`: read, sent back, `null`, hostile, nested too deep; a field left out that can only be one thing, by another that was itself left out, and one that can be two; a first message with its own form, and what is asked again with the exchange's.
*Editions* `test/editions-asked.test.ts`: the first message and the pair's to the letter, with pins; `...` and neighbors; nothing, one and two things otherwise; each fault of §5.2 with its words; a line with a wrong figure isn't shown; "nothing" from the AI where "may" became "shall": marked all the same; half of the words and one fewer: asked and not; the pair says yes, no, doesn't answer; two with one partner; 21 pairs; copies: three and two, a copy that took another's place; two that changed places; an edition without words; no answer: `near`, its marks; no word of a reply outside `AiWords`, `ways` included. `test/marks.test.ts`: each kind, "5" and "five", a day, two amounts exchanged, "cannot", none. `test/editions-apart.test.ts` anew: 90 cut, a clash of two parts, denied, never shown together, a failed part, refused.
*Tables* `test/columns.test.ts`: each kind by its first line, the two edges of 40 and 41 cells, 12 and 6 cells, a cell with a quotation mark, lines of sums one and two, a district "All". `test/conditions.test.ts`: each row of §4's "read as plain"; each test on day, number, word, empty, unread, "0012"; `always` beside `any`; kept, left and can't tell. `test/recipe-asked.test.ts`: the message to the letter with its pin; each row of the table of what goes back, with its words; "can't" alone, and beside a recipe; fields left out; an absent word carried out after it was given again; 41 conditions. `test/recipe-out.test.ts`: none, one, several; a row passed over; an empty day in an order, whole and cut; the limit; first five with a tie; `most` 1 beside "last" on a shared day; `alike`; `units_mixed`; `twice`; `goesBy`: two columns of days, the other used elsewhere, identifiers not named, one only; 5,000 rows, grouped; no word of a reply outside `AiWords`. `test/names-read.test.ts`: the message with its pin; 130 names in three jobs; only open rows; two wordings; one unanswered; one job not reached; too many.
*Words* `test/recipe-words.test.ts`: every sentence; two headings alike; no heading; an AI's sentence as a value is in no `Said`.
## 11. Decisions, as rulings
1. **Both jobs land together, in seven pieces.** They share `contract.ts`, one file of words and the exchange's three additions. *Tradeoff:* a large landing; if it has to be cut, it is behind E2.
2. **A copy too many counts as a sentence without a partner.** EW asks only about lines without `=`; else a sentence that became "Reserved." would be called gone with its place in sight. *Tradeoff:* which of equal copies is the one too many, the program picks by place.
3. **Of two sentences that changed places both are "moved".** Nobody can say which was. *Tradeoff:* a large block exchanged with another of the same length is moved twice over.
4. **Marks go by the place and not by the sentence.** So "$5 for dogs, $7 for cats" turned round is marked. *Tradeoff:* more marks in a sentence that was turned around.
5. **"Not" has its like** ("never", "unless"), as the program's list of the first round had (the design, §27). *Tradeoff:* some marks that matter to nobody.
6. **Where no answer came, a sentence is shown beside its likest, without a label.** Item 1359 (3) wants the program's marks then, and they need two sentences. *Tradeoff:* the likest may be the wrong one; the page says that it went by words.
7. **At most 20 pairs are asked about once more,** so that the cost is known before. *Tradeoff:* a text written anew has sentences named as not compared.
8. **A group by nearly different cells is carried out if the AI holds to it.** In a list of vendors each once, it may be right. *Tradeoff:* an asking more there.
9. **The other column is named in every place, also where nothing is wrong** (item 1367, 2), and also if the recipe uses it elsewhere: that was one of the four misses. *Tradeoff:* up to 18 more spans in a wide table of numbers; the page may fold them.
10. **The cells shown are in order, and not in a lot's order.** Point 8 wants a fixed rule. *Tradeoff:* not the order that was tried.
11. **What no column tells ends the matter.** The line is the AI's and goes through the check of its words. *Tradeoff:* nothing proves it; a member may see "can't" where one could.
## 12. Asked of Arch (can be sent as it stands)
> 1. **A sentence is missing** (TW point 4): what an AI is told that groups by a column of which nearly every cell differs. None of the exchange's fits. Until it is there, that one check isn't built; nothing else waits.
> 2. **A line for editions in parts.** The asking says that "every sentence that does not stand word for word in the other edition" is shown, which isn't so of a part. Until then parts have today's line, "Of both editions only some sentences are shown here, and more may differ than these. Answer for those that the form names, by what is shown.", which is on neither page and was never tried. A matter that fits one message, now most, doesn't have it.
> 3. **Before piece T2, please:** is what came out of a recipe still shown to the AI once? Item 1330 kept it (3 mended, 1 spoiled) for the form that marked rows, by a measure that Bob had approved. Your pages have no words for it, and today's say "Below stand the table", which isn't shown any more. Drawn here: it goes out, with `showsWhatCameOut` and `stands`. The second round was asked without it (Opus 24, Luna 21, Haiku 23 of 24), and all four misses were the wrong one of two columns, which the member is now told. If it stays, we need its words (about 70 lines, in T3).
> 4. **The signs of a line:** we take `E4 = The hall ...` and a line of three periods, `...`. Right? For one sentence the form then reads `- "E2": each an object`; we leave it.
> 5. **For you to know:** (a) a copy that one edition has too many of has no `=` (§11, 2). (b) For conditions that can't be met the exchange's general words go out; the exacter ones of R §5.5 are on neither page.
> 6. **Folds with the landing.** `b7szx9`, editions: same, moved, worded otherwise, gone or new; what a reader would now do or believe otherwise, as the AI's proposal beside both sentences; what the program marks; "the AI says which is which" goes. Tables: R §9 (3), without rows marked, with "no column tells", with the column, its span and the other one named, and by your answer to 3. `fahg3b`: "joining conditions by “or”, giving each name once or only the first few".
## 13. Sizes and pieces
| Piece | Code, new or rewritten | Tests | Stands on | Leaves |
|---|---|---|---|---|
| **X** the exchange: `contract.ts` 24, `reading.ts` 12, `rounds.ts` 22, `CLAUDE.md` | 60 | 130 | – | all compiles; nothing uses it |
| **E1** editions: `contract.ts` 45, `compare.ts` 50 (−150), `marks.ts` 60, `two-editions.ts` 310 (−683), `editions-apart.ts` 60 (−140), words 12 | 540 | 150: the messages, marks; takes the untrue cases out | X | all compiles; the editions' parts without a case |
| **E2** the rest of the editions' cases, `CLAUDE.md` | 0 | 480 | E1 | editions done |
| **T1** new files beside the old job: `src/columns.ts` 125, `src/sum-lines.ts` 90, `src/conditions.ts` 225 | 440 | 240 | X | all compiles; the old job untouched |
| **T2** `contract.ts` 160, `table-recipe.ts` 290 (−401), `carried-out.ts` 100, `table.ts` 10 (−95), `laid.ts` 4, codes' words 45 | 610 | 80: the message; takes the untrue cases out | T1, E1, ask 3 | all compiles; "read" comes out as `names_unread`, `goesBy` as `[]` |
| **T3** `src/names-to-read.ts` 95, `src/goes-by.ts` 55, `table-recipe.ts` 30, `CLAUDE.md` | 180 | 480 | T2 | tables done |
| **T4** `edge/words`: `contract.ts` 8, `recipe-words.ts` 150, sentences 70 | 230 | 130 | T2's contract | the unit done |

In all about 2,060 lines of code, some 1,450 taken out, and 1,690 of tests. E2 and T1 go side by side, then T3 and T4; `contract.ts` and `edge/words/src/words/codes/found-ai-jobs.ts` are changed by E1 and T2, one after the other. In the old files of cases what stays is left where it is, and the new stands in files of its own.
To run, once each, by the last reader: `found/ai-exchange`, `found/ai-jobs`, `edge/words`. `CLAUDE.md` of `found/ai-jobs`: the lines on copies, on bars and sums, on `unread`, `stands`, `showsWhatCameOut`, on what an AI isn't asked of a column, and one for each new file.
