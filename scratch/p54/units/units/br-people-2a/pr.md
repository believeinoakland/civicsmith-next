Second part of notices unit 10 (Bob's items 984 and 1091; canon `6mfsp9`), beside part 1. The paper is `docs/engineering/slices/contracts/case-people-answers.md`, §4, "What the program finds and covers", which comes with part 1. Nothing uses either half yet; it closes no notice.

**`found/jurisdictions`.** Two lists of words in the shared English list, measured on nothing and marked so (`UNMEASURED`): `person_fact_heading_words` (race, ethnicity, origin, sex, age, religion, disability, health, marital and veteran status, and the like) and `person_heading_words` (a name, a date of birth, a case number, an e-mail address, an applicant, and so on). `personHeading(view)` gives what tells of a column's heading whether it says such a fact (`fact`), who the people are (`who`), the two in one column (`both`), or neither (`null`). It reads headings as they stand: shortened ("Vic Eth", "R/S/A"), run together ("SuspectAge", "LAST_NAME", "VRACE"), broken over lines, several in one cell. English is the one language with a shared list; a profile can add words. For a language without a list `personHeading` gives `null` in place of a reader, so that whoever calls it can't take "not read" for "nothing found".

**`found/redaction`.** `redactFile` takes `mayStand`: the places whose words may stand elsewhere where the document shows them. James Black can go from the names while "Black" stays in the race column. In a hidden part such words are still emptied, or the copy is refused. Out of sight, in an office file's comments, notes, tracked deletions and hidden sheets, and in what a PDF lays over its pages, they are held to the rule as any others: the copy is refused, or with `shownElsewhere: "allow"` says where they stand.

**Time.** A copy with many names covered cost the square of their number: 5,000 rows with two name columns took over 20 seconds, and 10,000 passed a minute. Past 64 removed passages all are now looked for in one pass, and 10,000 rows of a delimited file take one to one and a half seconds, also where thousands of numbers begin alike ("CASE-2024-00001").

**Read a second time,** by somebody who hadn't written it. The old search and the new were set against each other on 83,400 made-up texts in several scripts, split, coded and accented, and agree on every one. The reading found and mended:

- In a delimited file, a text or a web page, a name that may stand could hide another's: the proof held the number of all passages together against the number in the places told, so where the first stood less often, the other, written in codes, went through. Each is now held against itself.
- A comment, a tracked deletion or a hidden paragraph could keep a name in `mayStand`, and nobody was told.
- The same letters covered once as one word and once as two were looked for as one word only, by whichever came last.
- A comment in a part of a workbook that no sheet names was read run by run, so a name in two runs stayed there. This was so on `main` too.
- Some 200 of 700 other headings, of police, court, housing and personnel files, answered nothing: "Personnel No.", "Stop ID", "RD#", "Vict Descent", "VRACE", "Staff Name", "Name/Supervisor", "Renter", "DATEOFBIRTH". Any number is now taken for a person's or their paper's, but for what is known to number nobody ("Page No.", "Resolution No.").

## Decided here, by sessions

1. *A fourth answer, `both`,* which the paper hasn't. *Tradeoff:* part 2b must say what it does with such a column. With `who` alone a table of one column "Name/Race" would never be found as a list; with `fact` its names couldn't be covered.
2. *The name and number of whoever acts for an office aren't proposed* ("Officer name", "Badge no.", "Inspector"), as `6mfsp9` keeps officials visible. *Tradeoff:* in a list of police officers by race the member has to choose that column. An employee, one of the staff, an attorney and a witness are proposed.
3. *A firm's name isn't proposed* ("Business name", "Vendor"). *Tradeoff:* a list of small firms by their owner's race may tell who the owner is, and the member has to choose the column.
4. *Numbers by which another paper names somebody are proposed.* *Tradeoff:* a reader can't look the row up elsewhere unless the member lets the column stand; that is what covering asks for.
5. *A year of birth is a fact, a full date of birth tells who.* As the paper has it.
6. *A postal code, an employer, a job title, coordinates, a place where something happened and "No." alone say nothing.* *Tradeoff:* with an age and a sex any of them can point to one person in a small list; the member sees the column and can add it.
7. *One too many rather than one too few.* *Tradeoff:* "Ref.", "Picture" or "Contributor" over something else is proposed too, and the member lets it stand.
8. *Where only a member sees that a sheet hides a row or a column, its words count as in sight,* since the reader of formats marks hidden sheets and not those. *Tradeoff:* a name in `mayStand` in a hidden column stays, and isn't told of; part 2b sees the column among the others.

No text of the canon has to change.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
