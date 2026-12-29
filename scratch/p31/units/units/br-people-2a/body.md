# People in a published case, part 2a: what a list of private persons by race or the like is found by

Second part of notices unit 10 (Bob's items 984 and 1091; canon `6mfsp9`), beside part 1. The paper is `docs/engineering/slices/contracts/case-people-answers.md`, §4, "What the program finds and covers", which comes with part 1. Nothing uses either half yet; it closes no notice.

**`found/jurisdictions`.** Two lists of words in the shared English list, measured on nothing and marked so (`UNMEASURED`): `person_fact_heading_words` (race, ethnicity, origin, sex, age, religion, disability, marital and veteran status, and the like) and `person_heading_words` (a name, a date of birth, a case number, an e-mail address, an applicant, and so on). `personHeading(view)` answers of a column's heading whether it tells such a fact (`fact`), who the people are (`who`), the two in one column (`both`), or neither (`null`). It reads headings as they stand: shortened ("Vic Eth", "R/S/A"), run together ("SuspectAge", "LAST_NAME", "VICTIMRACE"), broken over lines, several in one cell. The words of a telephone and an address are those that already stood for registers. English is the one language with a shared list; a profile can add words, and a language without a list gets `null`.

**`found/redaction`.** `redactFile` takes `mayStand`: the places whose words may stand elsewhere where a reader sees them. James Black can go from the names while "Black" stays in the race column. In a hidden part such words are still looked for, and emptied or the copy refused. Other places are held to the rule as before.

**Mended on the way.** A copy with many names covered cost the square of their number: 5,000 rows of a delimited file with two name columns took over 20 seconds, and 10,000 passed a minute. Past 64 removed passages all are now looked for in one pass: 10,000 rows take one to one and a half seconds, and as a workbook 3.5. What is found is meant to be the same; the count of memory each passage takes went from 150 to 250 bytes.

## Decided here, a session's, for Bob to overturn

1. *A fourth answer, `both`,* which the paper hasn't. *Tradeoff:* part 2b must say what it does with such a column. With `who` alone a table of one column "Name/Race" would never be found as a list; with `fact` its names couldn't be covered.
2. *The name and number of whoever acts for an office aren't proposed* ("Officer name", "Badge no.", "Inspector"), as `6mfsp9` keeps officials visible. *Tradeoff:* in a list of police officers by race, under "Officer name", the member has to choose the column. An employee, an attorney and a witness are proposed.
3. *A firm's name isn't proposed* ("Business name", "Vendor"). *Tradeoff:* a list of small firms by their owner's race may tell who the owner is; the public also has a claim to see which firms were paid.
4. *The numbers by which another paper names somebody are proposed wherever they stand* ("Case no.", "Report number", "Parcel no."). *Tradeoff:* a reader can't look the row up elsewhere unless the member lets the column stand; that is what covering asks for.
5. *A year of birth is a fact, a full date of birth tells who.* As the paper has it.
6. *A postal code, a place where something happened and "No." alone say nothing.* *Tradeoff:* a postal code with an age and a sex can point to one person in a small list; the member sees the column and can add it.

No text of the canon has to change.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2SoZ11CrgAyFpLQynM
