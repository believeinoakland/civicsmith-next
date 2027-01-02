Mends one flaw of `found/readers-civic` (`n5n2924qc`): a staff roster's line that prints a name surname first, "Birch, Bo", gave no row and was counted nowhere, so a reading looked whole when it had dropped people. Bob's plan, harvest map §6 items 531 and 533.

On `main`, a roster of "Birch, Bo", "BIRCH, Bo A." and "Birch, Bo, Harbour Master" gave no rows, `whole` 0, and wasn't detected (`below_floor`).

## What it does

- **Such a line is kept.** Words, a comma and words that open a line, stand beside its title or are all that follows its colon are kept whole as `may_be_surname_first`. The line is divided into a name and a title only where a comma or semicolon sets a staff title off, and the name is given as printed, never turned round.
- **`unread`, on a roster's and a chart's reading.** It holds every line whose words the reading doesn't otherwise give, with its place. A line that may be an address ("1234 Broadway") is `null` there: its place alone is told. Numbers of seven digits or more are left out of what is kept.
- **Detection** counts these lines as names where a title or the document bears it out. Where only the document's own name for itself makes them count, the match is `likely`, not `certain`.
- **Directories** no longer give the words after the comma as the name; an entry says `may_be_surname_first`.
- **Comparisons** say `possibly_delisted`, not `delisted`, of a name, a unit or a post that a line of the later document still prints. Where an unread line of a chart holds both a post and a name, the line stands among the post's holders.
- **The organization's name** is never taken from a line that a name printed so may open; "Planning, Building and Code Enforcement Department" still is one.

## How it was checked

`pnpm check packages/found/readers-civic` passed; only comments of the contract changed after it. The verdict for roster and for chart is the same as on `main` for every fixture document, and the held rosters give the same rows. Cases were added for each promise that was broken, and the look-alikes gained a list of cities. Biome is clean, the key list is current after the merge of `main`, and `intake/acquisition` type-checks. Merging `main` in had no conflict and changed nothing in the package, so nothing was run again; `ci` runs the rest.

## Contract changes, and who must act

- `StaffRosterReading`, `OrgChartReading`: `unread`, a list of `UnreadLine`. **Must act: `intake/acquisition`** tells among a roster's or a chart's facts how many lines are in `unread`, a `null` one among them. Wave 6 does it where it writes that package anew (`claude/w6-pieces`). `canon merged --dry-run` raises that one notice.
- `LineUndividedCode`, `DirectoryNameCode`: `may_be_surname_first`. Must act: none; no other package uses them.
- Comments alone: `RosterDetection`, `detectStaffRoster`, `RosterRow`, `DirectoryReference`, `compareStaffRosters`, `compareOrgCharts`. Must act: none.

What is owed stands in `docs/engineering/slices/port/owed/roster-names.md`.

## Decisions, as the text of a §6 item

**A roster's line that prints a name surname first** (technical, decided by the unit `roster-names` under Bob's delegation; 25 December 2026). "Birch, Bo" has the shape of two units, a place, or two people by one name each, so a line is divided only where a comma or semicolon sets a staff title of the jurisdiction off after it. Any other is kept whole with why, and the name is given as printed. What the reader can't read as a row goes to `unread`, a list of its own rather than more rows, so that no heading or note passes for a person. A roster printed surname first with no known title and no name for itself isn't detected, since a list of places looks the same; the contract says so. By shape "Dredging, Moorings, Harbour Master" reads as "Birch, Bo, Harbour Master" does, and `RosterRow` says that a name given has a name's shape and isn't vouched for as a person's. After a colon, full names parted by commas are a name each, as the held committee rosters print them. An unread line that may be a street is told by its place alone (`vkn739`; that the rule reaches such a line is a reading). The main tradeoff: "2024 Annual Report" and "1001 BO BIRCH" lose their words there, though not their place, since nothing tells them from "1234 Broadway".

## Left open

Nothing in the package. No question for Bob, and no known fault.

## Notices

Met: `n5n2924qc`.

Not touched, both the changed requirement `vkn739` (streets stay in the lists of what agendas, minutes and staff reports name), which bears on those lists and not on rosters or charts; this branch tells no address and no telephone number that wasn't told before:

- `nkbysawzf`, on `found/readers-civic`: for wave 6
- `nkm9b30wj`, on `found/jurisdictions`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
