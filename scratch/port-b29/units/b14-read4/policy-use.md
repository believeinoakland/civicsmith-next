# Unit 9b, `slice/policy-use` (9fvt29), read blind, 29 December 2026
On claude/sm-b13-papers. No test was run; type-checked with the diff applied to a throwaway worktree of claude/sm-b13-tables: the compiler names only the three reads not yet written (`actsHere`, `documentsCount`, `determinationsOfActs`). **READY TO BUILD** once 3 and 8b are on main and Port has agreed to these reads.

## Findings, all mended in held-to/policy-use.diff and owed/held-to.md
1. **A dead end.** An act on whose day the portion hadn't stood was counted (`NotOwed`), but `normNamed` refuses to name it, so no determination, `not_told` for ever, and no case could state the count. Such a period is now refused (`period_not_in_force`, with the day), but for an act that a determination names already (`k1g17w`: known only later).
2. **Leak: the act's day and amount came from the whole record.** `eventsCount` asked only for the event. A day, or a sum under the limit, known only by another project's paper would have moved the count. `actsHere` gives counts, days and `off` by what counts here (`actHeld` in norm-answers' src/act.ts has all three); `documentsCount` is `allCount`.
3. **Columns were often impossible.** The table had to hold "the very acts" of the project; a member's table has also what they see and the project doesn't count (an event by testimony alone never counts). It must now hold every act counted; other rows are passed over and go into no case.
4. **`part: null` would have been untrue.** `NormHeld.part` is `null` for "all of it" and for "nothing stated" alike. The part is taken from acts with an outcome (`reads` not null); none such: `no_list`, no count.
5. **Kept words to the assistant:** a table with `membersOnly` is withheld from it, and the count with it.
6. **The person came from the event today, the value from the frozen row.** Another subject since, and somebody's group is told of somebody else. Now the subject of the row, as `actsBehind` of like-cases.
7. **Left-out acts weren't under "withheld".** `otherDays`, `undated`, `outside` tell of an act the caller may not see too. Now they are.
8. Small: `acts_unread` also past `EVENTS_CONCERNING_MAX` (5,000), since `otherDays` had no bound; the 200 counts of a project include those taken back (the list has no pages; cost: a project that used up 200 sets out no more); a policy whose words don't count here answers as `obligation_unknown`; `useStands` goes by what counts and by the persons too.

## For the builder
- Order: candidates by `eventsConcerning` under `whole` (the kind; the version's days, and undated); `actsHere` in the team's zone; an act of the period is one whose days lie whole in it. A canceled one: `off` and `event.status` canceled; put off, or days that cross an edge: `undated`.
- `outside`: `EventOutside.heldAgainst` of `occurrencesFor`; read each fact's documents (and the limit's), and unless `documentsCount` says yes the event is an act like any other. For an act that `occurrencesFor` doesn't tell, its governing day being another, ask `occurrenceAt` by key: its refusal carries `outside`.
- An act that can't be named: `normNamed` under `whole` answers `norm_not_in_force`; ask only of acts without a standing determination.
- `withheld` first of all: `thingsSeen` over events, all told beside them, `NormHeld.rests`, the documents of days and amounts, the duty, the table (`tableWhole` with the call's context, `membersOnly`).
- A column's place is that in `Table.columns`, not in `actsOfTable.columns`. `namesPersons` turns on the call: ask it under `whole`.
- `other_body` for some acts and a list for others: those without one are `not_told`.
- One member's table that others may not see turns the count into `withheld` for them; `countBy` with no columns mends it. Say so on the page.
- g8fs3a says "by the office itself": an event that names the office only as the one it was done to sets the duty running too, and is counted; `useSays` says "names this office". Left so.
- Of the reads as built (claude/sm-b14-reads): an act that only a member's testimony says is canceled gives `off: false` in `actsHere`, since a member's own account is no paper; so read `event.status` too. But where the status is attested by a paper, go by `off` alone: `event.status` comes from the whole record, and a paper limited to another project would move the count. `documentsCount` says yes of a list of no documents: a fact that rests on none has to be asked of otherwise.
- `determinationsOfActs` answers `standing: null` for one that rests on a finding not yet known to be published.
## For 10b
`row` is the place in the frozen table; the case writes its own table with these rows alone. A table's kept words (`membersOnly`) and what its cells rest on are for 10b to ask.
**Port #33 to agree:** `determinationsOfActs` (slice/determinations), `actsHere` and `documentsCount` (slice/norm-answers), which take the place of `eventsCount`: some 40 lines, no caller changes. **For Arch:** `9fvt29` stands; to `g8fs3a` might be added that a period holds no act of a day on which the portion didn't stand, unless determined.
