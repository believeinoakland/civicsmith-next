# p16-row-tables: account

Branch claude/p16-row-tables, worktree /home/user/p16-row-tables, one commit on top of claude/w8-row-changes. Not pushed, no pull request.

**Notice taken:** nj52xy9r5 (flaw, found/row-changes `compareRows`). It is true, but only where the two tables share a key: with ids 1, 2 against 1, 2, 3 the comparison told 2 changed and 1 added, though the list had not changed. With no key shared, all was undetermined already. Whoever lands this closes it: `canon notices-done nj52xy9r5 --by <pull request number>`.

**Done** (packages/found/row-changes; nothing else but the unit's page)
- The first reading of a page keeps, for each table, a digest of its column names and of the words before it or in its caption (src/table.ts, src/walk.ts).
- `areApart` and `isOneTable` (src/open.ts) say whether the two tables read are one. If that can't be shown, no key matches and every row is `undetermined`, through the path that lists of JSON and XML already use.
- The order of evidence: (1) headings that no other table of either page has; (2) where several have them, the words right before the table or its caption, then its place among as many; (3) where the headings changed, its place among as many tables of the page, while neither page has a table with the headings of the one read of the other.
- So a column renamed on a table that stays where it is, is still told as `changed`.
- Its like in the package: JSON and XML have this already (`passesBy`); the plain forms read one list alone. Nothing to mend there.

**Tests:** one case for each side, in test/compare.test.ts: a table that another outgrew (fails without the mend: seen), and changed headings beside another table. The evidence of words, captions and place (1, 2) has no case kept, since the task asked for one a side; seven pages were tried by hand once and came out right (/tmp/claude-0/s/952222146101/scratchpad/below-capture/p16-row-tables/try.test.ts). `pnpm check packages/found/row-changes` passed; after it only one contract comment was wrapped to its width, so `ci` runs the package again. Biome is clean, the key list current.

**Contract changes** (comments alone; users: none; Must act: none)
- `compareRows`: when the tables of two pages are taken for one, and that otherwise no key stands in both.
- `RowChanged`: `key_missing` also covers versions that can't be shown to have a key in common. It was used so already, and its comment didn't say it.

**Technical decisions**
- No new code: the reason stays `key_missing`, as for a list that another outgrew, so edge/words is untouched. Tradeoff: a member isn't told that the page's tables were the cause.
- Column names are compared in any order, so a column that moved doesn't make another table.
- Headings changed and a table added or removed in the same interval: `undetermined` for that one comparison. Tradeoff: a real change isn't told row by row then, but nothing false is.
- Tables with the same headings and no telling words are taken by their place among as many, so three district tables without titles stay comparable. Tradeoff: if such a page puts a new table first and drops its last at once, and keys repeat between tables, the two are taken for one. Nothing on the page then names the tables; the contract says that place is the evidence. The checker may want to judge this one.
- Digests are made with a fixed seed, since two readings must give the same. Tradeoff: somebody who writes a page could construct two headings that collide; he could as well write the same headings.

**Questions for Bob:** none.
**Files:** /home/user/p16-row-tables/docs/engineering/slices/port/owed/p16-row-tables.md (Met, Must act: none).
