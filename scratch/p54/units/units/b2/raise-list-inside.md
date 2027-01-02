On slice/filing-facts `listsPeople`, kind flaw.

**Weight 3. By reading on claude/br-p2-joint (43eefc049d, landing P2), not run; not on main yet.** `listsPeople` asks only for tables declared from the exhibit itself (src/small-counts.ts, `tableColumns(ctx, document)`), and for a member's mark on a photo. So two lists by race and the like that aren't known to have been public go out with a letter, and nobody is told:

1. **In a file that came out of the exhibit.** The exhibit is an archive, or any document that another was unpacked from. The list in it is a document of its own, and its table is declared from that one. The exhibit's file goes whole, the list in it.
2. **Rows of a register's file** that somebody gave, with no address where it was published. Such rows are no declared table, so no heading is asked, though `wasPublic` answers `false`. In a case `6mfsp9` counts such a file as a list of private persons.

By `wg6dga` (item 973) neither leaves the team but anonymized or as figures. Items 1402, 1405 and 1411 are about addresses, phone numbers and e-mail addresses, and allow nothing here.

Should:
1. The tables are asked also of each document that came out of the exhibit, at any depth, as far as the call sees it (`tiesOf` of intake/capture, where the exhibit is the `source` and the way is `unpacked`, or `part` of an archive); never of a redacted copy, nor of a page's parts that aren't in its own file. Of one that the call doesn't see nothing is said (`8vc2p7`). Who is stopped cites the file itself in place of the archive.
2. A register's file that wasn't public is judged by the headings of the rows cited (`RowPlaces.cells` of slice/content gives the headings' row), and counts as such a list where these can't be read.
Both need the way on that the notice on slice/filings `approveText` asks for (a list that anybody can get), since a records office often answers with an archive.
The contract's "Not found" names neither today.
