# Unit 4, `substrate/like-cases` (s94rp3), read blind, 29 December 2026
On claude/sm-b13-papers. No test was run; the contract was type-checked with the diff applied to a throwaway worktree of claude/sm-b13-tables (7093e4e4d). **READY TO BUILD** once unit 3 is on main.

## Findings, all mended in like-cases-unit-4.diff and .md
1. **`reasons_repeated` counted acts whose reason can't be told as not repeated.** Two offices each `stated`, other words: `reason_said` is `stated`, `reason` is empty (`ofAll`, acts-table.ts). `counted` had it, `wordings` (a group) sets it aside. So the denominator is now the sum of `count` over `wordings`, and the act is apart as `reason_not_told`, of `reasons_repeated` alone: for `reasons_missing` a reason is stated and it counts.
2. **Leak: numbers apart, within one value of a column of people.** `groupsOutside` judges part and rest of the counted acts. `ActsCounted` of a measure `within` race = X has other numbers of X (one act `decision_reported`), and the calculation's trace names rows set aside. Neither goes outside.
3. **Leak: `consistency` `within` a value of people** was allowed as a share. It is the same leak as with that column among `alike`: not given; `actsBehind` refuses every `consistency` (its acts have no part of their own).
4. **Leak: `reasons_repeated`.** "Tells nobody's value" was untrue of a few acts (2 of 2 tells that one's reason is the other's). Outside only of ten people or more; and the words of a joined wording are never told, since they may say whose it is.
5. **Not met: `substrate/office-acts` asks whoever counts decisions to ask what reverses each.** Nobody did, nor does the table. `ActsCounted.beside.takenBack`, and `dimensions: DimensionsReader` at the start. `substrate/time`'s contract stands at 99,993 bytes and takes no read.
6. `whatItTells` missed a workbook whose cells are tied to such a table; and called itself "the one test" though a declared table marks no column of people. Both said now.
7. Untrue words: `discharged` "or whose event was canceled" (a canceled event is no row); `untold` and `more` of `before_after` were open; `other` stands in the share within a group but not in the group; a right recipe over a table that isn't one of acts is `not_a_measure`.

## The two points "Before the code": both hold
- `reason_said` empty: `readCell` answers `cell_empty`, `select` sets the row aside if no other condition is false, `group` too. It shows as `reason_not_told`. A row with one condition false is dropped, not set aside.
- 5,000 rows: `RECIPE_CELLS` is 2^28; a read of some 25 recipes over 5,000 rows of 15 columns is a few million. `readMeasure` may give `evaluate` the same bound.

## For the builder
- The recipes' other parts hold by the evaluator: 0:0 is `division_by_zero`; an empty sum is zero; `sizes`/`commonest` lose nothing; `share.part` selects from `whole`; `date lt/ge` reads a month or year by civil time, so "2024-06" is told where it lies wholly on one side.
- `recipeOf` takes only the eight columns of `actsOfTable` and `reason` (else `within` `state` or `decision` would pass as a measure). Compare recipes by canonical JSON.
- A line "can't be told" is the `setAside` of a select; do the lines one after the other over what is left. `value_not_told` stands twice in the table and is one number.
- `takenBack`: `neighbours(dimensions, ctx, "substrate/time", { node: event, kinds: [eventKinds(time).relations.reverses], at: null, after: null, limit })`, and count only where the act is the `to` end. Ask it once per event id of today.
- `whatItTells`: recipe and inputs by `calculationForCase`; its `calculation_stale` (made before settings were kept) reads as `calculation_unknown`. A field may come back as `<right>.<field>` after a join. Keep a set of calculations already read.
- `waiver_share` made by hand over a duty's acts has the right recipe: `not_a_measure`.
- `actsBehind`: subjects from the row's own cell, each by `entityOf` today; two that are one by now are one person.
## For unit 6
- The share of `reasons_repeated`: count the people of `actsBehind(…, "reason")`. Each number by a column of people goes through `besideEarlier` with what the same edition tells before it; `sameColumn` is false for another measure.
- The trace and undetermined rows of a calculation within a value of people aren't printed.
- A member's own recipe that joins a declared list with a column of race passes `whatItTells` unmarked; so it does on main today.
**For Arch:** `s94rp3` stands as it is. To `rh116q`, last paragraph, add: "nor of one group alone", and that repeated reasons are told of ten different people or more.
