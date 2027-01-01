# Unit "jobs": what is built (blind reading of paper.md, 1 January 2027)
Read against /home/user/sm-b22-replies 7e6e6a6bcc, Arch's two pages as they stand on claude/arch40-order (592f5bd286), item 1370 and `arch-answers.md` (both headings). No code written, no test run, no AI asked, no set opened.

**Order of what governs:** Arch's answers and pages, then this page, then `paper.md`. What this page doesn't name in the paper stands as it is there. TW, EW, R as in the paper. Where the paper says "ask 1" to "ask 4", §2 here is the answer.
`JOBS_OFFERED` stays `[]`, the 24 rules as they are. Nothing that an AI's answer is checked for is loosened but by Arch's word (§7).

## 1. Verdict: READY, with these changes
| | Where in the paper | Weighs | What is wrong | Change |
|---|---|---|---|---|
| 1 | §5.3 (4) | **yes** | "new" is said where an unanswered sentence of the first edition was shown beside it. That was right while the second edition's sentences had answers of their own. Now nobody is asked about them: "new" is only that nobody named it, and the one without an answer may be the one | §4.4 |
| 2 | §2.1, §4 | **yes** | "Sent back once; given again it stands" isn't what the exchange does. Without a sentence named under "kept" the same answer isn't held: it is asked afresh, without being told why, and a change there takes the right answer's place | §3.1 `isOnce` |
| 3 | §2.1 | **yes** | `leftOut` would fill a field from a reply that said nothing at all, and call that better | §3.1 |
| 4 | §2.2, §4 | **yes** | The value of a condition is kept in the program's names (`less`, `at_most`). The exchange shows an AI its own answer by that value ("Your answer: ..."), so it would read words that F1 doesn't have | §3.2 |
| 5 | §5.2, §4 | **yes** | `ways` of an `unclear` may hold a whole line of the AI, and `faultsOf` hands `ways` on bare. The paper tests for it and doesn't say what to do | §4.3, §3.4 |
| 6 | §4, R §5.6 | **yes** | F1 tells the AI that an empty cell meets "is empty" and no other test. So such a row is surely left, and the outcome isn't less whole for it. With R's rule nearly every right answer over a column with one blank would be called not whole | §3.5 |
| 7 | §5.1 | **yes** | Of copies in one stretch the first are paired with the first. If "Reserved." of Section 3 was replaced and that of Section 5 stands, Section 5's is called gone while it is in sight | §4.1 |
| 8 | §5.3 (1) | **yes** | The first 20 pairs by place. Later ones, which an AI called gone with both in front of it, lose their label by our limit | §4.4: the likest 20 |
| 9 | §2.2 `GoesBy` | **yes** | By item 1370 only columns of days are told, and another only where it gives another result | §3.6 |
| 10 | §4 | no | `most` left out without an order, and `result` left out without a group, can only be null by the paper's own faults, and would go back | §3.3 |
| 11 | §5.2 | no | The line's own "P1" and "P2" have figures that no sentence has | §4.3 |
| 12 | §6 | no | The words of `not_compared` don't fit its new cases | §4.5 |
| 13 | §7 | no | A figure with rows counted twice has no sentence | §5 |
| 14 | §10, §13 | no | 1,690 lines of cases; some prove what others do, one is a run for speed | §6 |

**Held letter by letter against Arch's pages, and right:** the whole message, blocks `ask`, F1, `columns-head`, `column`, `cells-*`, `sums-*`, the form (`formOf` gives "group" and "of" on one line if the elements go: can't, always, any, group, of, take, result, sort, order, most), the names' message, both askings on editions. Builders copy from Arch's pages, never from the paper.

## 2. Arch's answers, drawn in
1. **Group by nearly different cells:** his sentence, §3.4 row 1.
2. **Editions in parts:** `ONLY_SOME` goes. In a part, and in the units of the second list (not the pairs), the second sentence reads `Only a part of each is shown: some of the sentences that do not stand word for word in the other edition, each with the sentence before it and the one after it. Other sentences may differ too; they are asked about apart.` and `If none does, "none".` reads `If none of those shown does, "none".` Nothing else differs. Untried.
3. **What came out isn't shown to an AI:** `later: null`; `Handed.showsWhatCameOut`, `TableRecipe.stands`, "2-unshown" go. `later` stays in the exchange for the other jobs.
4. **Signs:** `E4 The hall ...`, `E4 = The hall ...`, a line `...`. That line stands wherever two shown lines aren't neighbors in the edition, and before the first or after the last shown if sentences are left out there.
5. **Item 1370:** four proofs (§3.4), columns of days (§3.6). Of numbers nothing is said. **For two AIs compared nothing is built;** the program's comparing of two results (§3.6) is one function that a later unit can call.

Sentences not sent to any AI yet, marked so in a comment beside each: those of 1, 2, EW point 1, and the three of §8.

## 3. Tables
### 3.1 The exchange (piece X): four things, not three
`own`, `hasForm` as in paper §2.1. `markOf` stays as it is (it may digest the form too).
- **`leftOut`** is called only where the reply gave a usable answer to at least one element that was asked. So an empty reply fills nothing. `value === null`, `!isSaid`, nothing under "kept", no `open`.
- **New on `Finding`:**
```ts
/** It is told once. The same answer given again, with or without a sentence for it, isn't sent back for it any more: it stands, or with
 *  `isFirm` it stays a flaw. */
readonly isOnce?: true;
```
In `rounds.ts` `takeAnswers`, where `held` is filled: for each fault of an unchanged answer that had a `former`, also without `kept` if the fault `isOnce`; `isRefuted` is then `isFirm === true`, and not what `isRefuted()` says. All else follows: `heldOf` finds it, `toTell` passes over it.
- A fault that an `own` shape finds has no `parts` (a `result` is an object, and would be taken for one with parts that stand).
- **Other jobs:** no reply of theirs is read otherwise. `partOf` gets one case; `isMeantFor`, `nothingOf` and `isHalf` answer rightly for `own` already; `leftOut`, `hasForm`, `isOnce` are absent there. `EXCHANGE_VERSION` stays "1", the state has no new field.

### 3.2 What a value is
Inside an exchange every value is **in the AI's own words, put right:** columns by letter, tests as F1 writes them ("less than", "is one of"), days as YYYY-MM-DD, "can't", "result" and "most" without anything as "none". Only the result turns them into the contract's `RowCondition` and places. `src/conditions.ts` has its own type for that and imports no new type of `contract.ts`, so that T1 compiles before T2.

### 3.3 Read as plain, and left out
Paper §4, with these:
- "is" or "is not" with a list of several values: `not_offered`; with a list of one: `list_as_one`. "between" with other than two: `not_offered`. "is one of" with one value: `one_as_list`.
- `leftOut`, in this order: "can't" is none beside any "take" but "none"; with a line under "can't" all others are empty; "group" with names; "of" with count and list; "result" without a group, or with a take that is no sum and no count; "sort" with a sum or count without group; "order" without a sort; "most" without a sort, or with one figure, or first or last without group. Left out "always" and "any" go back.
- "take": "none" without a line under "can't" is `left_out` of "take", and no pair of faults.

### 3.4 What goes back
Paper §4's table, but the row on groups and today's fault on the form of the cells that are taken give way to these four. Each has code `contradicts_itself`, `says`, `isOnce`, and `at: [‹C›]`, whose line is the column's facts. Counted are the rows that count (no lines of sums).

| Proof | Elements | Where | Given again |
|---|---|---|---|
| 1. A group column of which nearly every cell differs | "group" alone, no `other` | 4 filled cells or more and all differ, or 20 or more of which nine in ten have words that no other has | stands, and is carried out |
| 2. The kept rows all fall into one group | "group" alone, no `other` | 2 kept rows or more with equal cells there; not looked at where a "read" stands among the conditions, nor where proof 1 holds | stands, and is carried out |
| 3. A sum of a column that isn't numbers | "take" with "of", `isFirm` | no cell of the column is read as a number | `amount_unread`, nothing proposed |
| 4. A first or last by a column that isn't days | "take" with "of", `isFirm` | no cell of the column is read as a day | `day_unread`, nothing proposed |

- Words: 1 by TW point 4, 2 to 4 by §8. Of 3 and 4 both elements carry the same `says`.
- "No cell", and not "fewer than half": a column of fees may be "none" nearly throughout, and its sum is right. What is then unread is told (`passed`).
- "names" with its own column as group is no group, so 1 and 2 don't look at it.
- **Carried out** where no flaw stands but 1, 2 and the absent word. The result doesn't tell a member the findings of 1 and 2, nor the `held` that comes of them (on "group" no other fault can be held): without the sentence they say nothing. An AI's word never goes out by `ways`: those of "any" are `null` in the result.

### 3.5 A cell against a condition
R §5.6, but: **an empty cell doesn't meet any test but "is empty".** The row is left (`keeps: false`), and is still told in `passed` with `why: "empty"` where nothing but empty cells kept it out. "Can't be told" is only a filled cell that isn't read (`unread`): `keeps: null`.
**`isWhole` is `false`** where a row was passed over as `unread`, where a kept row has no usable cell in `of` (not for names), or where `alike` has something. Not for an empty cell in a condition.
So the kept rows come out the same as by R; only what is said of them differs.

### 3.6 Carrying out, and the other column of days
`src/carried-out.ts` has **one pure function,** `outOf(table, recipe, names)`, in which `names` are the cells that an AI kept, by column and what was looked for. It gives `came`, `notCarried`, `passed`, `cut` and the kept rows. It knows no job, no reply and no finding. `check` (for proof 2) and `resultOf` go by it. It is called again with another recipe as often as wanted.
In place of `GoesBy` and `goesBy`:
```ts
/** A column of days that the recipe goes by, in its conditions, its groups, its first or last or its order. `span`: its earliest and latest cell, as written. */
export type DaysGoneBy = {
  readonly column: number;
  readonly span: readonly [string, string];
  /** Every other column of days by which the same recipe gives another result, if it goes by that one wherever it went by this: a caller
   *  offers it, and `recipe` with the one column for the other is its recipe. One by which nothing comes out isn't here, nor one for
   *  which names would have to be read that weren't. Of columns of numbers nothing is said. */
  readonly others: readonly { readonly column: number; readonly span: readonly [string, string]; readonly came: CameOut }[];
};
// in TableRecipe:
readonly days: readonly DaysGoneBy[];
```
- A column of days: more than half of its filled cells are read as days. It may be another that the recipe uses elsewhere: that was one of the misses.
- `sameOutcome(one: CameOut, other: CameOut): boolean`, exported from `src/carried-out.ts`: the same figure, groups, names or rows, in the same order; `isWhole` isn't compared. In this unit only `days` uses it.
- New `src/days-gone-by.ts`, about 40 lines. Only where `came` is there. Nothing is asked of a member beforehand.

### 3.7 The rest of the contract of §2.2
`RecipePlace`, `GoesBy`, `goesBy`, `unread`, `stands` don't come. `sums` is a list of rows without `why`; its words `adds_up`, `by_its_form` don't come. `alike`, `cut`, `read`, `absent`, `passed`, `twice`, `units_mixed` and the three new `apart` stay: each says why a figure may be less than it looks.
**`twice`:** "All" over its districts is counted beside them, which is a doubled figure. An AI can't be told (no words), so the member is (§5). In `contract.ts` its comment is brought up to date: only the three runs of R §5.2 are seen, and "as much as all others".
Lines of sums by R §5.2 also in small tables: agreed. A year, a day or a name of its own keeps a row in. Every one that is left out stands in `sums`.
Cells of any length are shown; over 120,000 characters shown is refused as `text`, as in the paper.

### 3.8 None, one, all
| | `came` | Said |
|---|---|---|
| No row kept | `[]`, "0" or "$0" | "None of 2,000 rows is kept. ..." |
| All | as any | "All 2,000 rows are kept." with no condition; else "All 2,000 rows meet this: ..." |
| A condition that hangs on unread cells alone | as worked out without them, `isWhole` false | with the sentence on rows left aside |
| One name unanswered, or one batch | `null`, `names_unread` | R §7; `read` shows which |
| No column tells | `null`, `no_column_tells`, `cant` | paper §7.1 |

## 4. Two editions
### 4.1 Copies, one to one: agreed, but for which is too many
A sentence that stands once in each is paired; those in every longest row are the fixed points. Between two fixed points equal ones are paired in order. **Where one side has more of them there, each of the fewer takes, in order, the nearest by its share of the stretch** (the `spot` of `editions-apart.ts`, which moves to `compare.ts`), leaving enough for those after it. What is then left over on both sides, in different stretches, is paired in order. What is still left has no partner and no `=`.
EW calls a line without `=` one that doesn't stand in the other edition. Of a copy too many that is true only by count. Agreed all the same: shown with `=` it could stand for nothing. An answer that names the `=` copy goes back (`not_offered`).
In the contract at `same`: "Of equal sentences the program chooses by their place which is which."

### 4.2 "Moved" for both of two that changed places: agreed
"Same" only in every longest row, else "moved" (`risingOf`: its `null` becomes "moved"). It is true of both, word for word at another place, and no one can say which. Nobody is asked. Of two blocks of unequal length only the shorter was moved.

### 4.3 Messages, and what goes back
Paper §5.2, with §2 here, and:
- EW point 1's sentence stands in all askings, pairs and parts too.
- Before figures are looked for in the line, this message's marks and "P1", "P2" are taken out. Nothing is sent back for a mark in the line.
- **What a fault hands on:** `ways` only if both are "none", "gone", "nothing" or a mark (a mark then becomes its sentence, as today); else `null`.
- **What the label is:** `stands` names a line: "worded", whatever is wrong with the other part, which is then `null`. "None", with no `unclear`: gone, or not compared (§4.4). `unclear`, or no usable `stands`: `null`. Two of the first with one of the second, held or not: both "worded", with the fault; `of` is the earlier. Two sentences may have become one.
- In a part, a line of the first without `=` that another part asks about is left out as `...`, also where it is a neighbor: agreed.

### 4.4 The second list
- **Pairs:** paper §5.3 (1). Of more than 20 those go that share the greatest part of their words, at the same share the earlier; the list itself is in the first edition's order.
- **Parts:** the units of b22-parts §1.4, with what is left of them: claims of two parts on one sentence, and "none" with up to four of the second that nobody named and its part didn't show. What came of answers to sentences of the second (`isUnanswered`, `isDenied`, units begun from the second) goes.
- `mostMore`: as in the paper, counted from the texts alone.
- **"Gone"** as in the paper: every part came back, and what was due once more was answered "none". The contract says of a matter in parts that it was set beside the sentences of its part and the four likest, and not beside all.
- **"New" only where every part came back, every sentence of the first without `=` has a usable `stands`, what was due once more was answered, and no answer that stands names it.** Else `null` and `not_compared`. One sentence without an answer so takes "new" from all that nobody named: rare after six tries, and honest.

### 4.5 What a member is told
- `near` and its `differ` with marks stand wherever the label is `null` and there is such a sentence, whatever the reason.
- `not_compared` (`edge/words`): "Not every sentence of the other edition that could stand for this one is settled. So it isn't said whether this one is gone or new."
- An edition without words; nothing that differs; all gone: as today, by the program, nobody asked.

### 4.6 Marks: agreed, by place
Number words: one to twenty and the tens, also joined by a hyphen, and no more. `%`, "percent", "million", "billion", "thousand" and a sign of money count to the number before or after them, so that "$1 million" and "$1" are marked, and "5%" and "5 percent" aren't. The list for "not" is that of the paper.

## 5. Words for a member (`edge/words`)
Paper §6 and §7, but:
- §7.3 goes. In its place, under what came out, for each of `days`: "This goes by 'publicdate', from 3/14/2013 to 11/2/2020." and for each other: "By 'Posted', from 1/5/2019 to 11/30/2020, something else comes out." The page that shows it puts the offer beside that.
- "None of ...", "All ... meet this" (§3.8); one row: "1 of 2,000 rows is kept".
- Two that were to tell the kinds of lines of sums go.
- New, for `twice`: "1 row that is counted is as much as other rows that are counted too, so this may be counted twice. It stands below." and "2 rows that are counted are each as much as ...; they stand below."
- Places "kept (group, of, sort)" need no codes now.

## 6. Pieces
What goes out of the paper's 3,750 lines: the other columns of numbers and of every place; `why` of lines of sums; `ONLY_SOME`; the question on what came out; and some 550 lines of cases.

| Piece | Code | Cases, at most | Stands on | Alone it compiles because |
|---|---|---|---|---|
| **X** the exchange | 70 | 100 | – | all is optional, or one more member of `Shape`, which only `reading.ts` goes through |
| **E1** editions | 520 (−970) | 130: the three messages with pins, marks, each row of §4.3; the untrue old cases out | X | `compare.ts`, `editions-apart.ts`, `two-editions.ts`, `contract.ts` (editions) and the words of `WhatWasDone` change in one piece |
| **T1** `columns.ts`, `sum-lines.ts`, `conditions.ts` | 430 | 180 | X | new files with types of their own; the old job untouched |
| **E2** the other cases of the editions, `CLAUDE.md` on them | 0 | 270 | E1 | no code |
| **T2** `contract.ts` (tables), `table-recipe.ts`, `carried-out.ts` with `outOf`, `table.ts`, `laid.ts`, codes' words | 580 (−500) | 120: the message with its pin, each row of what goes back; the untrue old cases out | T1, E1 | "read" comes out as `names_unread`, `read` and `days` as `[]`, `mostMore` 0 |
| **T3** `names-to-read.ts`, `days-gone-by.ts`, what joins them, `CLAUDE.md` on tables | 170 | 260 | T2 | – |
| **T4** `edge/words`: `recipe-words.ts` | 200 | 80 | T2 | the contract is whole since T2 |

About 1,970 lines of code and 1,140 of cases, some 1,470 taken out.
**Side by side:** E1 with T1, each in a worktree of its own; then E2 with T2; then T3 with T4. One after the other: E1 before T2 (`contract.ts`, `found-ai-jobs.ts`, `unmet-types.ts`), E2 before T3 (`CLAUDE.md`). All land together; if it has to be cut, behind E2, as the paper says.

**Cases:** paper §10, a table of inputs in one test where the paper lists one thing many ways. Out: 5,000 rows grouped (a run for speed); every number of pairs but 21; the exchange's hostile values beyond one nested too deep and one of another kind; the two shares "half and one fewer" in more than one place; groups of cases on `goesBy`; what a case of `carried-out` on the old branch already proves.
In besides, one each:
- X: the same answer again under `isOnce` ends it; the same with `isFirm` stays a flaw and isn't told again; a reply of `{}` fills nothing.
- T2: each of the four proofs with its words, given again; a column of fees that is "none" but for two numbers; the sent-back answer shows "less than", and not the program's name.
- T3: two columns of days of which one gives another result; the same result: not named; a recipe by two columns of days; no day used: `[]`; two columns of numbers: nothing said.
- E1, E2: a copy too many nearer to the later place; one sentence without an answer: none is new; 21 pairs of which the earliest is the least like; a line of the AI isn't in `ways`.

**Before the first run** of each new file, the walk by hand of `worker.md`. To run once each, by the last reader: `found/ai-exchange`, `found/ai-jobs`, `edge/words`. New pins: first messages of both jobs, an edition in a part, the pair, the names. `VERSION` "3" in both.

## 7. What was caught before and now isn't, and why that stands
| Before | Now |
|---|---|
| A sum's row kept with its parts went back | Lines of sums are left out by the program; one with words of its own is counted and told (`twice`) |
| The AI saw what came out and could say no | Arch's answer 3: a second look spoiled 27 and mended 7 |
| A row with nothing in the column that is taken went back | The AI marks no rows. The row is passed over and told, `isWhole` false |
| `was` and `now` were held against both sentences | The AI gives a line. Figures and days in it that neither sentence has go back, and the line isn't shown. That a line turns two figures round can't be proved; both sentences and the program's own marks stand beside it |
| The second edition's sentences had answers too | EW asks only from the first. So §4.4 on "new" |
Now caught that wasn't: the four proofs, a line under "can't" beside a recipe, another day that gives another result.

The paper's decisions (§11): 1 to 6, 8, 10, 11 agreed; 7 agreed with the likest 20; 9 overruled by item 1370.

## 8. For Arch: three texts to be settled (no piece waits; a changed word is one line in `table-recipe.ts`)
After the pattern of his first. ‹C› is the column's letter, ‹N› a number in figures without a comma. None was sent to an AI.

**Kept rows that all fall into one group**
```text
You gave "group": "‹C›". All ‹N› rows that the recipe keeps have the same cell in column ‹C›, so grouping by it makes only one group. Give another column, or the same answer again if the question asks for that.
```
**A sum of a column that isn't numbers**
```text
You gave "take": "sum" and "of": "‹C›". The program reads no cell of column ‹C› as a number, so nothing in it can be added up. Give another column, or the same answer again if the question asks for that.
```
**A first or last by a column that isn't days** (‹TAKE› is `first` or `last`)
```text
You gave "take": "‹TAKE›" and "of": "‹C›". The program reads no cell of column ‹C› as a day, so no row is the first or the last by it. Give another column, or the same answer again if the question asks for that.
```
For him to know, no answer needed:
1. Behind each text stand, as behind every fault, the column's line, and the exchange's own "Change only that, and leave the rest as it is.", "If your answer is right as it stands, give it again and say which sentence shows it." and "Answer this item again, ...". The same answer without a sentence is enough here (`isOnce`).
2. "Nearly every" is: 4 cells or more that all differ, or 20 or more of which nine in ten stand once. "Isn't numbers" and "isn't days" are: no cell is read as one.
3. By F1's sentence an empty cell in a condition leaves a row out for sure. It is told, and doesn't make the outcome less whole.
4. A copy that one edition has too many of has no `=` (paper §11, 2).
5. Folds: paper §12 (6), and for `b7szx9` also item 1370: the four proofs, and the other column of days that gives another result, named and offered.
