# roster-names: account

Committed on `claude/roster-names` (e4c41c8bd, 91b884aab), in /home/user/roster-names; not pushed, no pull request opened. Page: docs/engineering/slices/port/owed/roster-names.md. Only `found/readers-civic` changed. It waits on no other branch.

**Seen first:** on `main`, a roster of "Birch, Bo", "BIRCH, Bo A.", "Birch, Bo, Harbour Master" and "Birch, Bo J., Jr." gave no row for any of them, `whole` 0, and `below_floor` at detection. "BO BIRCH" and "Cher" were dropped too.

**Done**
- A line that opens with words, a comma and words is kept whole as `may_be_surname_first` and counted in `whole`. So is one with a staff title that doesn't divide: "Birch, Bo Harbour Master", "Harbour Master: Birch, Bo".
- "Birch, Bo, Harbour Master" is divided, the name as printed ("Birch, Bo"), never turned.
- `unread`, new on a roster's and a chart's reading: every line whose words the reading doesn't otherwise give, with its place (headings, capitals, a single name, a chart's name alone on its line). Contact points are taken out as in rows; a line of contact points alone is left out, and the contract says so.
- Detection: a whole roster printed surname first is now seen as a roster.
- Directory: "Brooks, Cat" after a post gave "Mayor Brooks" as the name, and other lines gave the words after the comma. Now `may_be_surname_first`, or the name as printed where a comma sets a title off.
- Comparison: a name gone is `possibly_delisted` where the later roster still prints all its words on a line kept whole or unread.
- Like flaws mended: a middle initial "A." or "I." cut a name short ("Bo A. Birch, Harbour Master" was dropped); a first line printed surname first was taken for the organization's name.
- A table's cells needed nothing: a name column's cell is given as written.

**Which documents are rosters:** the pinned verdicts of every fixture document, for roster and chart, are unchanged. Chart detection is unchanged by design. The look-alike test (places, units, names listed by comma, a few beside a title) stays `below_floor`.

**Contract changes**
- `StaffRosterReading`, `OrgChartReading`: `unread` (new type `UnreadLine`). User: `intake/acquisition`, named under "Must act"; wave 6 takes it (claude/w6-pieces).
- `LineUndividedCode`, `DirectoryNameCode`: `may_be_surname_first`. No other package uses them.
- Comments alone: `RosterRow`, `DirectoryReference`, `detectStaffRoster`, `compareStaffRosters` (the last two used by `intake/acquisition`; nothing to do).
- `canon merged --dry-run` raises that one notice. The paper of `intake/interpretation` holds with it; what its builder does is on the unit's page.

**Notices:** `n5n2924qc` (`readStaffRoster`) is met, to be closed with the pull request's number: `canon notices-done n5n2924qc --by <number>`. `nkbysawzf` is left open, wave 6's.

**Checks:** `pnpm check packages/found/readers-civic` passed, Biome clean, key list current. `intake/acquisition` and `edge/words` type-check; their tests were not run (`ci` does). After that type-check only comments of the contract and code behind it changed. Three tests added (throughout, mixed, look-alike); the test from pull request 570 now expects "Birch, Bo" kept whole.

**Technical decisions**
1. Divided only where a comma or semicolon sets the title off. "Planning, Finance Deputy Clerk" may be one unit and another's clerk. Tradeoff: "Birch, Bo   Harbour Master", from a roster in columns, is told whole.
2. `unread` as a list of its own, not more rows with a code. Headings as rows would swell `whole` and show in every comparison as rows gone or added. Tradeoff: one more field, and most of its lines are headings.
3. For detection such a line counts by itself only where a comma sets a title off. The others count where the document names itself a roster, or prints five such lines with a title. Tradeoff: a surname-first roster with no title the profile knows and no name for itself is still not detected; the contract says so. Five or more lines like "Planning, Finance Clerk", filling a third of a document, would count, as "Human Resources Director" does today.
4. A surname of two words in ordinary case has the shape of "Randy Mach, PE". A roster tells "Van Dyke, Dick" whole, as before (`name_not_divided`; `titles_not_divided` beside a title). A directory gave "Van Dyke" as the name; it now says `may_be_surname_first` where one word with a small letter follows the comma, and still reads "Bo Birch, PE". Tradeoff: "Ann Alder, Lamplighter", a title the profile doesn't know, no longer gives a name in a directory, and says why. No entry of the four held directories is touched.
5. A heading such as "Last name, First name" isn't used: the language's lists have no words for it. So no name is ever turned.

**Questions for Bob:** none; all of these are technical.
