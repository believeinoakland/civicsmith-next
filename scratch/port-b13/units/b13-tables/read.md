# Read of claude/sm-b13-tables (unit 3, item 1221), 29 December 2026
SOUND after the mends below. All in one commit, 7093e4e4db, for the coordinator to read. origin/main with 1253 is merged in.

## Mended
1. **`covered` of every use read `not_told`, though its power was in force.** `daysOf` (src/acts-table.ts) gave the instants that a day begins and ends with (`bounds`), not days; `obligationOf` refused them as dates. For the same reason an act of a month's or a year's last day had no `month` or `year`, and an act the duty asked nothing of rested on a source asked of no real day (sight). Now days, in the date's own zone, as obligations takes them. No test had looked at `covered` of a use: now one does, and at a month's last day.
2. **A subject's sector was the oldest set, not the one that governs** (`sectorsFor(...).at(-1)`; it answers the latest first). Mended, with a case; it follows the sight of the latest one's document.
3. **Not to be frozen within a call: thousands of uses.** For each day an act was of, the power was read anew, and reading a power counts all its uses. `standsOn` (substrate/obligations) worked the source's answer out already and now gives it (`sourceInForce`); a power is read once.
4. **The same for a duty:** each act of a day on which its source wasn't in force was asked for by `occurrenceAt`, which goes through all events of the entity and a digest of each. A policy younger than the days asked for has thousands. Now told by `standsOn`; `occurrenceAt` is left for an act at the edge of the days, which its own zone puts outside them. The case on what goes while it waits uses such an act.
5. Where a sector was read, and a locality that can't be told for the day, weren't among the places by which a table is kept inside the team.
6. `FrozenOf.canceled` didn't say that a canceled act is counted whatever its day. The owed page lacked who must act for `substrate/dataset-forms`: `canon merged --dry-run` would have raised two notices; now none.

## Looked at, and sound
- Sight of each cell and number: event, kind, day, participants, the duty's naming, reasons (own, reported, none stated), decisions (each statement), lines, localities, class table and crosswalk, powers asked for, acts beside (outside, canceled, undated, unlinked). "Not looked for", "none held" and "not stated" rest on nothing, by ruling 12. An identifier and an entity's kind are open to the whole team in `substrate/entities`, so they need nothing.
- Expunging, a file that gave way, a calculation or a table's money fact gone: the table goes, its places with it, its key by the stand-in. A copy put back keeps its stand-ins. A withdrawn reason or line: the table stays, `frozenStands` says `differ` (ruling 15).
- Two freezing at once: rows held once, a declaration each where grades, statements or project differ. The table is worked out and written with no wait between but for the promise's own turn.
- An act of two offices, merged events, reported apart from own, `ended`, no machine (`isMember`), nobody picks.

## Told, not mended
- An act from after a duty was withdrawn is in no row and no number (ruling 33): the contract says so, the table itself doesn't.
- Each read of a table asks anew for the sight of each of its acts, as before this unit; for 5,000 acts that is slow, but grows only with their number. Nothing was timed.
- Not run here: the cases of `substrate/obligations` (one answer more) and `edge/words`; ci runs them.
