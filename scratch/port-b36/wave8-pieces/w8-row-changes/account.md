# Account: w8-row-changes (`found/row-changes`)

**State.** Branch claude/w8-row-changes, worktree /home/user/w8-row-changes, commit 893ea5fe4 on main b3c9136ff. Not pushed, no pull request. `pnpm check packages/found/row-changes`: 2 ran, 0 failed (type check, tests). Biome passes on the folder. The key list is current, no open notice stands in the way, and `canon merged --dry-run` raises none. No earlier code was opened, of slice/following or any other. No question went to the viewer.

**Done.** The paper moved from docs/engineering/slices/splits/contracts/found-row-changes.ts to packages/found/row-changes/contract.ts, its comments word for word; three items are bound and three imports added. Also CLAUDE.md with the table of which place answers each fact, 13 files in src/, 3 files of tests, the root's tsconfig.json and the lockfile. Nothing goes through states here, so there is no state table; what a differing row is told as stands as data in `CASES` (src/compare.ts).

**Must still happen in the landing, or `ci` fails.** `edge/words` was not touched, since the task names one package. Its test/bound.test.ts asks:
- `@civicsmith/found-row-changes` in its package.json and tsconfig.json, then `pnpm install`;
- in test/unmet-types.ts, "found/row-changes": `between_packages`: NoRows, RowOver, RowPlaceMalformed; `shape`: RowForm; and RowChanged (added, removed, changed, undetermined, key_missing, key_repeated), which gets words with slice/follow-readings, until then under `between_packages`.
This was read from that test and not run. The page of the contracts says this package needs no words; it still needs these lines.

**Other pages.** docs/engineering/slices/port/owed/w8-following-contracts.md links twice to the paper's old place. Left, as that page is another unit's.

**Contract changes:** none. **Users:** none. **Must act:** none. **Notices taken:** none were open.

**Points of the contract to look at (left as written, reported by v4vvtc)**
1. `compareRows`: "no row of one has the key that the other's have". Read as: no key stands in both versions. Then all rows that would be gone or new are `undetermined`, why `key_missing`. The narrower reading (one version has no keys at all) would tell an outage page of plain lines as every row gone, since each line has its words as its key. Cost: a list whose rows were all replaced is `undetermined` too. Recommendation: say "or no key stands in both versions". Technical.
2. `compareRows`: "Each is read in one pass". True of the comparison. A page that has rows to tell reads both versions again, up to its last row, because the shelf holds numbers and not words. Recommendation: add "and once more, as far as the page's rows, where one is asked for". Technical.
3. A page may hold fewer rows than its limit, with `next` set: it stops once its rows pass 8,000,000 characters together (always at least one row). The contract doesn't say so. Recommendation: add it. slice/follow-readings must go on by `next` and never by the page's length.
4. An undetermined row has all its fields, with `was` or `now` null by the version it stands in; the contract says this only of added and removed rows.

**Technical decisions, each with its tradeoff**
- A text is read whole once to settle form, encoding and list, then once for each call of `rows`. A text that only began as JSON or XML, or isn't UTF-8, takes a further reading. Against that, nothing is held whole and no form is guessed from a sample, but for which character parts fields: that is told from the first 262,144 characters.
- A web page with no table is `no_rows`, not lines, as RowsUnread of slice/follow-readings has it. Two such pages are then never compared by line.
- JSON or XML that is broken or cut is read as lines, as the contract's "any other text"; against a whole version nothing is then told as gone, unless a line equals a key.
- The list: the one with most records that have the key; one within the records of another is part of them; one that names another's columns (as Socrata and CKAN write them) is no list of rows. If the key is found nowhere, the longest list is given with no keys. A map of over 100,000 places or 2,000 lists is `no_rows`.
- A number is a number where JavaScript writes the same digits, else their text (1.10, long ids). So a number and the text of its digits read alike, and a change of type alone isn't told.
- null, an empty cell and a missing field read alike, so a new empty column changes nothing. The order of fields is no difference.
- The first record is taken as the header where none has the key. A file with no header has its first row as names.
- Fields with no name are called "", told apart by order. A link's address in a table isn't read, only its words: a link that moves under the same words is not told.
- Columns of a fixed width need two spaces at the same places in every line, or a ruled line; a report with a title above them is read as lines.
- 64-bit numbers by a plain mix, not a digest: cheap, but somebody who controls a source could build two rows that share one.
- The shelf: 64 bins by key, a part of 240,000 bytes for each 10,000 rows of a bin; no bin fills, so nothing is written, below roughly 600,000 rows of both versions together. One bin must fit in memory, so many millions of rows of a single key would not.
- A place carries a proof made from both versions' numbers, so one from another pair is refused.

**Tests** (19 and 19, plain Node): the forms, the right list, long numbers, encodings, the bound, and pairs of versions by form (outage, empty, key lost, repeated, renamed, moved, long numbers, more names than cells), paging, the shelf. Not covered by a test: spanned cells, nested tables, the limits on places and lists.

**Questions for Bob:** none. All of the above is technical.
