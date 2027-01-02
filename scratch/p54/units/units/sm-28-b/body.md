**Lands after #1074**, on whose branch this began: until that merges, the diff shows its changes too. This unit's own is commit 5932c9419.

A search `about` an office now finds what was recorded for every office read as the same one, in every lane. Until now, once an administrator corrected one office to another, a search about either missed what stood under the other's id: norms, duties, money, events, notes, documents and passages. This settles the flaw notice `nx7zavxde` on `slice/find`, by `p8gvwb`.

- **One place.** `slice/find` widens the office once, in the query's tree, before any lane is asked (`src/offices.ts`). No lane and no dimension keeps a copy of the rule.
- **Fields of a dimension too.** An office asked for in a field that holds an id, such as `obligations.obligor`, is widened in the same way. For that, `FieldCondition` of `found/query` takes `or` with `=`: further ids that count as the value. Every dimension judges its fields by that package's one judge, so none changes.
- **New read.** `officesReadAlike` of `substrate/organisations` answers every office that `officeReadAs` answers the same for. `app/plane` gives it to `slice/find` as `readAlike` of `FindStart`.
- **What stays as recorded.** Each result names the office it was recorded for, the values counted of `about` are the recorded ids, and each lane keeps its own order.
- **Sight.** No office and no correction is hidden from anybody who may read the record. Each record is still judged by its owner under the call's sight, so one that the caller may not see moves no result, count, order or page.
- **Exclusions.** `-about:` an office leaves out what was recorded for any of them.

*What it costs:* one or more small reads of the acts on offices for each id asked for. A document that names the former office by its written name now counts as naming the one read in its place.

*Tests:* one case in `slice/find` over all the lanes, one addition each to a case of `substrate/organisations` and one of `found/query`.

*Size:* the contract of `substrate/organisations` was past 100,000 bytes before (100,127 on main, 101,207 with #1074) and is 101,238 here, some comments shortened to make room.

Nobody else must act: `docs/engineering/slices/port/owed/sm-28-b.md`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
