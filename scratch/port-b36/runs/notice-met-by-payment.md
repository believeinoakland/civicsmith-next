What goes wrong: a member matched an occurrence of a duty to pay to a money fact that was read in a letter (`matchOccurrence`, `payment`). A passage of the letter is removed and its file gives way, so the fact goes with it. The occurrence, which was "met", is "overdue" again, and `occurrencesOf` answers `removed: []` to whoever sees the letter, for good. A recorded change keeps no document of what was matched, so its own note can't say it either. The same of an event matched to an occurrence is mended on claude/sm-23-g.

What a member would wrongly read: that a public body hasn't paid what it owes, though the team once held the payment, with no word that something it rested on was removed.

What it breaks: `tnxf4b`, "The removal of cited material is never silent."

What the mend needs from `substrate/money`: an item that takes the handle, the call's context and the ids of money facts, and answers what the call is told went of them, as `eventsRemoved` of `substrate/time` does of events. `askedRemoved` (`packages/substrate/money/src/removed.ts`) gives it already for rows of facts that no longer stand; it isn't offered by fact id. Money's contract has some 12 bytes left under its limit, so it has to be shortened first. `substrate/obligations` then asks it in `occurrencesRemoved` (`src/removed.ts`), of the `payment` of each row of `MATCH` of the obligation, beside what it asks of the matched events; and the comment on `Occurrences.removed` says so.

When it shows: only once something calls `registerSentLetters`. That call (n3127b7gv) waits for this mend.

How sure: run in a throwaway case, 27 December 2026, on 6f3ccb3da.
