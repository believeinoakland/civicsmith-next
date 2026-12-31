Mends the flaw `nj52xy9r5` (`compareRows` of `found/row-changes`), left open by #622.

**What it does.** Of a web page with several tables, the longest is read. When another table became the longest, its rows were compared with those of the table read before, so every old row was told as gone and every new one as added. Now the first reading keeps a digest of each table's column names, of the words before it or in its caption (its title), and of all its cells. Where these can't show that the table read of one page is the one read of the other, no key matches and every row is `undetermined` (canon 8ghvb1). A table whose headings changed is still compared where its title or its place shows that it is the same one.

**How it was checked.**
- Five cases in `test/compare.test.ts`: two of the builder's, and one for each of the three faults a second reader found, all three mended here. The reader's probe showed those faults in the code as it was and was run again after the mend; the three new cases themselves weren't run against the old code.
- `pnpm check packages/found/row-changes` passed. After it, one contract comment was wrapped to its width, and `main` was merged in without conflicts and without a change to this package, so it wasn't run again; `ci` runs it.
- After the merge: Biome is clean on the package, and `canon package-keys --check --since origin/main` finds the key list current.

**Contract changes** (comments alone; no signature or code changes)
- `compareRows`: says what shows that the tables of two pages are one, and what doesn't.
- `RowChanged`: `key_missing` also covers versions that can't be shown to have a key in common.
- Must act: none, since no package uses this one yet. `canon merged --dry-run` raises no contract notice.

**Technical decisions** (text for a harvest map §6 item)

> **A web page's table is compared with the one read before only where the page shows that they are one** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). In `found/row-changes`; it mends the flaw `nj52xy9r5`. (1) Two tables are one where all their words are the same; where the headings are the same and no other table has them; where the title (the words right before the table, or its caption) is the same and no other table has it; or by place, among neighbours that stand as they did. Headings or a title that now stand with another table deny it. Otherwise every row is `undetermined`. *Tradeoff:* several tables with the same headings, whose titles change with a date or of which more than one changed, are often `undetermined` though a person could tell them apart. (2) *Reading* of `8ghvb1`: a page's only table that keeps its headings under a new title is compared, and so is one whose headings changed while all else stands as it did. (3) The reason stays `key_missing`. *Tradeoff:* a member isn't told that the page's tables were the cause; a reason of its own would need a new code and words for it. (4) Column names are compared in any order, so a moved column makes no other table. (5) The first reading digests the cells of every table, one row at a time. *Tradeoff:* it takes longer than before, by how much wasn't measured.

**Left open.** Digests are made with a fixed seed, since two readings must give the same. Whoever writes a page could make two tables with one digest, but could as well write the same words in both.

**Known faults:** none.

**Notices.** Met: `nj52xy9r5`. `canon notices --below found/row-changes` names no other.

**Questions for Bob:** none.

**Owed:** `docs/engineering/slices/port/owed/p16-row-tables.md` (nothing to act on).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
