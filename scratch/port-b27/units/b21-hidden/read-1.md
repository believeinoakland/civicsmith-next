# First reading of claude/sm-b21-hidden

1. `creator`, `title`, `created` of a PDF without a second record were refused (`place_absent`): a dead end, since the page of a document offers a member passages and pages alone, and a flag of a machine is the only way to a hidden field. MENDED: the reading's name counts.
2. `Creator` with only `CreatorTool` in the second record was refused. MENDED: accepted.
3. `creator` of an OpenDocument file (and `Author` beside a member's own `Author`) took more than one property and told nobody. MENDED: `hidden_words`.
4. What only the second record said (another writing of the author) was not looked for in the rest, nor told in `unsought`. MENDED. It is now read through its filters, in UTF-16 too.
5. An OpenDocument member's own property `Author` stayed where `creator` was covered. MENDED.
6. `subject` and `date` of a second record stay refused where they may mean two things; "A place marked is not in the file", with the place's number. ACCEPTED: the machine's tool names the list's own names, and taking both would often be refused for the keywords.
7. `dc:creator` refused: no reading or list gives a prefix. ACCEPTED.
8. HIDDEN_FIELDS of intake/withholding: each name works on some file. No change there.
9. Earlier revisions, both records, attached files, thumbnails: never carried over (written anew; kept.ts), or searched. Office: authors of tracked changes and comments are among the attributes searched. PDF: a comment's author with the same name stays as words a reader sees, as a name on a page does; as before, not of this unit.
10. Contract comments changed: docs/engineering/slices/port/owed/b21-hidden.md says nobody must act.

Runs: test/called.test.ts once (5 of 5), the suite once (14 files, passed). None needless.
