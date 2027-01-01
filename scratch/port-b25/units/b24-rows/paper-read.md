# The code and paper.md, read. Follow this file alone; where paper.md differs, this holds
**The code (646a43db7e) is sound after two mends, pushed:** c0a4e28613 and e1b14ef6a8. Types of ai-jobs pass; `test/nothing-dropped.test.ts` ran once after them and passed.
- Mended: a stray field that is `null` ("unless": null) sent the recipe back for nothing. It is dropped again; a "not" that is `null` still goes back, as the notice asks.
- Mended: `most` beside one figure vanished. "sum" of C, no group, sort C, down, most 5 came out as the sum of **all** rows. It goes back now (`most` with `take`, in the words of every clash). `most` 1 stays idle beside no order or the order "result"; beside a column's order it goes back.
- "not": the told form of a condition has none ("is not" is a test). Sending `true` and "true" back is right: "between" and "read" have no opposite test, and "is not" with a "not" has two meanings. "false" is read as what it says.
- Left: what a remark says; and the same key twice to the letter, of which `JSON.parse` keeps the last.
- Costs an asking for nothing, left for Arch's count over the stored answers: a stray "heading", "name" or "type" in words; `most` 1 beside one figure with a column's order.

**The paper is READY with the changes below.** What was wrong in it:
1. `few_together` is proven of the whole table, and the sentence spoke of the rows kept: of 20 rows with 18 that differ, 3 kept rows may make 2 groups, and "so the 3 rows make 2 groups" isn't so. Each half now says only its own.
2. "Every … is different" reads wrongly with "column 5 (it has no heading)", and "have the same" with empty cells.
3. `is` says nothing that `groups` doesn't: one is one group. So the field is two numbers.

## Build
**Contract** (`found/ai-jobs/contract.ts`), last in `TableRecipe`, after `days`; no type of its own:
```ts
  /** What the cells show against its groups, where something came out of them all the same: how many rows the conditions keep, two
   *  or more, and how many groups these make, before any limit. Either that is one, or nearly every cell of the column differs in
   *  the whole table. The AI gave the grouping again when asked, or gave no better one, or wasn't asked, since names had to be read
   *  first. The question may ask for just that. `null` where nothing is to be said, without groups, and for a list, which they
   *  don't change. */
  readonly grouping: { readonly rows: number; readonly groups: number } | null;
```
**When.** In `resultOf`, from the recipe as carried out and the names kept, never from the exchange's findings: so it is true however the tries ended. `null` unless `came` isn't `null`, `group` is a column, and `take` is sum, count, first or last. Count the rows with `keeps === true` in `worked.keeps`, and their cells by `sameOf`. Fewer than two rows: `null`. One group, or a column that is `unlike`: the two numbers. Else `null`.
- Give `src/group-proof.ts` that as a second function beside the proof that `check` uses, with `unlike` made once. `check` and its words stay. With it the proof no longer needs names: take `names` out of `groupProofs` again if nothing else uses it, and move its case to the new function. That is part 3: made once the names are read. Until this is built the product doesn't make it.
- `VERSION` stays 4. `carriedOut` and `daysToGoBy` stay.

**Words** (`edge/words`), in a file of their own taken in as `recipe-screens.ts` is; in `recipeWords` right after the sentence on what was taken, `about: "group"`, numbers by `counted`:
- `groups` is 1, `screen.recipe.groups-one`: "In {column} all {rows} rows kept are the same, so there is only one group."
- `groups` equals `rows`, `screen.recipe.groups-each`: "In {column} no two of the {rows} rows kept are the same, so each is a group of its own."
- else, `screen.recipe.groups-nearly`: "Nearly every entry in {column} is different. The {rows} rows kept make {groups} groups."

**Cases**, in a new file of ai-jobs, and the three sentences in `edge/words/test/recipe-words.test.ts` (one with a column without a heading):
- every cell differs, 4 rows counted: 4 and 4. Two rows kept with one cell: 2 and 1. The same with both cells empty: 2 and 1.
- 20 rows, 18 that differ and one cell twice: 20 and 19; with a condition that keeps the two alike and one more: 3 and 2; only the two: 2 and 1.
- one row kept; a list; names; no group; a recipe at fault; a name unread; a grouping put right when asked: `null`.
- a "read" that leaves two rows of one cell: 2 and 1, and no message on the group went out.
- a limit that no group meets: the numbers stand, and no group comes out.

**Old cases:** `grouping: null` in the whole result of `test/recipe-asked.test.ts` (the message to the letter) and in `made` of `edge/words/test/recipe-words.test.ts`. Nothing else makes a `TableRecipe`.
**CLAUDE.md of ai-jobs:** after "Given again the last two stand": "and `grouping` tells it, also where names had to be read first".

**Decisions of the paper that stand:** a field and no fault; one field for asked and not asked; the rows that the conditions keep, also where an amount isn't read (`passed` tells of those); nothing for the first two proofs; no third list.
**Not told,** and that is right: rows kept that all differ in a column that isn't so in the whole table. That is no proof of item 1370, and each group's figure shows it.

## pr.md, to put right
- Table, `most`: "back beside one figure, but for 1 without a column's order". Line numbers of both files have moved.
- Ruling 1: strike "`null` too"; "Any other field that is `null` is dropped, but for a `not`."
- New ruling: "`most` beside one figure sends the recipe back; before, it was dropped and the figure was of all rows. It narrows ruling 24 of 1437: 1 is idle there only without a column's order. *Tradeoff:* a right total with an idle `most` costs an asking, and nothing comes out if the AI keeps it."
- New ruling on `grouping`, with its tradeoff: a reader can't tell whether the AI was asked.
- Ruling 6 and "Notices met": part 3 is met with part 2, not before. "No contract item changes" is no longer so.
- Canon, asked of Arch: the sentence that the paper has for `b7szx9`.
