What goes wrong: a document that the team adds to the public docket (a filing of kind `statement`, `outcome` or `disclosure`) goes out whole, and nothing asks whether it is, or holds, the text of a standard whose text is not free to publish. `documentBars` and `COPY_BARS` (`packages/slice/docket/src/bars.ts`) take `carry` of `slice/renditions`, whose `whole` bars nothing: that is so of the standard's own file, of another file with the same text, and of an archive that has either in it. A `response` goes as it was sent, and isn't asked of either. `slice/docket-signing` and `slice/publication` don't ask later: `filesOwed` leaves out a standard's file for an edition, where the signed text says that the document is one, and an entry has no such statement.

What it breaks: `z2ae71`, "a publication quotes no more of a copyrighted standard than the passages a finding relies on".

What to do: the same judgment that `slice/case-checks` makes of a case's documents (on claude/sm-23-e it asks of every file in an archive, however deep, and one that can't be told stays behind), as a bar of its own in `PlacingBar`, asked when a filing is shown, prepared and signed. The judgment has one holder, that both packages ask. What to do with an outsider's response that has such a text in it is to be settled by the canon.

How sure: read in the code on main, 26 December 2026; no run was made.
