# A result says that its grouping failed its proof (n7mc6ajsm, part 2, and how part 3 is told)
**Now.** `check` proves two things of a grouping and sends each back once (`src/table-recipe.ts:250`, `src/group-proof.ts`). Given again it stands, and `resultOf` takes the fault out (`:344`), so `parts.group.faults` is empty. Where names had to be read the proof can only be made after the second list, and there is no third (`Made.more`): such a grouping was never sent back at all. `groupProofs` makes that proof already, given the names; `resultOf` doesn't call it yet, having nowhere to put it.
**Contract before:** `TableRecipe` has nothing on it. **After,** a type and one field, beside `days`; nothing else changes:
```ts
/** What the cells show against the grouping of a recipe that was carried out all the same. `rows`: how many rows the conditions
 *  keep, two or more. `one_group`: all of these have the same cell in the column of the groups. `few_together`: nearly every cell
 *  of that column differs in the table, and these rows make so many `groups`, before any limit. */
export type GroupingDoubt =
  | { readonly is: "one_group"; readonly rows: number }
  | { readonly is: "few_together"; readonly rows: number; readonly groups: number };
  /** `null` where nothing is to be said, where nothing came out, and for a recipe that only lists rows, which groups don't change.
   *  It stands whether the AI gave the grouping again when asked, or was never asked, since names had to be read first. It doesn't
   *  say that the grouping is wrong: the question may ask for it. */
  readonly grouping: GroupingDoubt | null;
```
**Who reads the result.** `recipeWords` of `edge/words` alone (`src/recipe-words.ts:63`); no screen shows it yet, and no stored row has it. Later whoever asks the stronger AI (item 1378, 1: it asks where `grouping` isn't `null`), and the test gate's G3. `carriedOut` and `daysToGoBy` give no such result and stay.
**What a screen could say,** by `recipeWords`, `about: "group"`, right after the sentence on what was taken:
- `few_together`, `groups` = `rows`: "Every row is a group of its own, since no two have the same {column}."
- `few_together`, fewer groups: "Nearly every {column} is different, so the {rows} rows kept make {groups} groups."
- `one_group`: "All {rows} rows kept have the same {column}, so there is only one group."
**Decisions**
1. A field of its own, not a fault in `parts.group`: a fault says that an answer is flawed, and this one may be right.
2. One field for "failed twice" and "failed once the names were read". Cost: a reader can't tell whether the AI was asked; nobody needs it, since the stronger AI is asked in both cases.
3. `one_group` goes before `few_together` in a result: of a column of different cells, the rows kept may still share one. The order in `check` stays, since there the words to the AI hang on it.
4. Counted are the rows that the conditions keep, as the words to the AI count them, also where one has no amount that is read (`passed` tells of those). A limit or the first few don't change the count.
5. The first two proofs (a sum without numbers, a first or last without days) need no field: nothing comes out, and `notCarried` says why.
**Cases:** each of the three sentences; one row kept, and a list: `null`; a "read" that leaves one group: `one_group`; a name unread: `null`; a grouping put right when asked: `null`.
**Left out:** sending a grouping back once the names are read. It needs a third list, or the stronger AI of 1378. And telling the AI beforehand that whichever names are kept make one group: new words to an AI, untried.
**Canon asked of Arch:** b7szx9, after "and the last two stand": "and the member is told so beside what came out, also where names had to be read first".
