# w5-publication: capture's family merged in, the five steps done; ready for the checker of the merge, then to land

Commit f699cf1cd on claude/w5-publication (main up to #667 merged in). Not pushed, no pull request open: pr.md is complete for the lander. What the checker reads: `git show --remerge-diff f699cf1cd`.

**Done**
1. slice/publication: `publishedPlaces` answers `PublishedReader` of intake/withholding (dependency and tsconfig reference added). Its case (a document at two paths, in an archive, as an entry's copy) was there and passes.
2. app/plane: registers `publishedPlaces(publication)`. Capture's landing had put a stand-in of its own there (`placeNamed` in src/published.ts, with test/published.test.ts); both are gone, as w4-capture-family.md asks.
3. app/plane `archivesHolding`: takes the sources of `arrivalsUntold` too. One step more than left.md had: that read also names a register's file, which is no archive, and by the contracts' page an owner names the parts of a register themselves; so only what `filesInArchive` of intake/gathering knows as an archive counts.
4. The unit's page says both under "Met".
5. Conflicts: compose.ts, published.ts, slice/docket's world (its `whole` is declared once, before the published family), publication's contract (the comment of `casesResting`: our words, with the owners' names as they are now).

**Checked.** `pnpm check` on slice/publication, app/plane, slice/docket, slice/restore and edge/words: passed (163 tasks). `pnpm typecheck` of the whole passed; biome clean; `canon package-keys --check` clean on the 9 packages changed. Not run here, left to ci: the tests of slice/public-docket, public-read, ui/published and ui/subjects after the merge (they passed before it; the merge changed no file of the first three, and in ui/subjects brought only main's own lines in src/ops.ts and its test), and of the other users.
**Without a test:** `archivesHolding` of app/plane, step 3 included. Nothing in the program publishes yet and the program's tests give out no handle to capture, so a case would need a world of its own; none was built.

**Sizes:** slice/public-docket 87,449 bytes; slice/publication 82,616.

**Contract changes with users.** `canon merged --dry-run` raises two notices, as the page's "Must act" says: `EditionRefusal` to slice/case-signing, `PublishedEntry` to slice/public-read. This merge adds none: `publishedPlaces` is new and app/plane is its one user.

**Notices** to close with the pull request's number: nsge677kq, n66wnxbqy, n8a83rg7f, nmywcqzx0, n8gypw6h2, n6xpdrayy, n924j4j3c, n99131cye, nbthb9zfe, ne2ryfg5h, ne6jft954, nfrw68r1t, nq36z96t9, nysb1r2bp. The others that `--below` names (144 in all), with why each is passed by, are in pr.md; the six new since the merge don't bear on this.

**Technical decision of this part.** What brought bytes in untold counts only if it is an archive that intake/gathering can open. Tradeoff: one lookup more for each such source, and only there. Those of the earlier parts are in left.md and pr.md.

**Questions for Bob:** none new. `qpbfggyy6` and `q9v5vr4zg` are still open; both are built as the papers have them. **For the canon:** the fourth unsigned fact in `x6f6q1` and `jc4gqp` (words in the unit's page); `wp95fe`'s first two of "four things not built" are built here.

Main has moved since by #669 and #670, not merged in: outside docs/ they change packages/slice/filings/CLAUDE.md alone.
