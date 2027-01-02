# Reading of claude/br-b2-acts: 21a53a3bf5, c995cbe801, 7e4910cef8; mended in 7ac7df97d2
No test was run. Types clean (edge/words, ui/subjects with tests), biome clean, Node's reader takes the src. Pushed. 7ac7df97d2 is read by nobody but me.

## Wrong, and mended in 7ac7df97d2
1. **Another office's duty (weighs most).** The head named the duty and the office by `names_of_obligations`, which answers the version of today; `revise_obligation` may change who owes it (acts.ts `obligor: true`). So "Overdue" of one office's acts would have stood under another's name. The page now asks `read_obligation` and takes what the duty was, and its obligor, from `versions` at `frozen.version`; where it was changed since, `acts-duty-changed` says so. Whoever sees the duty at all sees every version (`seenHeld`). A prohibition then or now: the head alone.
2. **`not-in-force`, `ended`, `not-told` were flat facts.** Each is by its maker's sight: whoever holds a paper that the maker couldn't see may know that the law was in force. All three begin "By what the table's maker could see".
3. **"that day".** The source is asked of the earlier of the act's day and the due day (`setOffOn`), so for a notice due before a meeting it isn't the meeting's day. Now "on the day that counts", as the duty's page says elsewhere.
4. **`held-only`** left out what the duty rests on and the acts' amounts, and had "holds" of what is kept as it was. Now: what your team held and its maker could see when it was made, of the acts and their amounts, of what met the duty, and of what it rests on.
5. **`behind`** said that what met the duty "each time" stands on its page. That page goes back a year before the duty was entered (`windowStart`), and the table any days. Now "Of the times that the duty's own page shows".
6. `acts-table-says`: "how the duty stood ... now" is "stands".

## Held, and true
- `stoodSaid`: "no" has no state and no reason (`coveredOf(null)`); "ended" is always `discharged`; "not_told" has a state of its own; order of the three as in dataset-forms.
- `acts-overdue`: true by `datesBy`; "when the table was made" is the table's minute, for both pages send `thisMinute`. Only one made by the op itself with another `asOf` would have it otherwise, and no page does that.
- `who-sees`: `tableSeen` is the project's fence and every rest, so both sentences hold; the counts beside the rows are in the rests (`beside`).
- `none-left-out`: an act dropped without a word is only one from after a withdrawal, and then the sentence isn't drawn.
- The form: fields against `parseFreezeOccurrences` (classBy and focus null are taken); `stands`/`changed`; one form open at a time.
- kindKept, kindSaid, chooseKind against proceedings.ts:202: the code passes with no places and none listed; it is never taken by itself; the box isn't drawn while the list is unread.
- Traps: no ids are gathered from an answer with what was removed; `typeof how?.as === "object"` is never of null; guards beneath as above; dates all come with the table.

## Cases
duty-acts.test.ts: its duty is now a `read_obligation` answer with versions; one case more (owed by another office since), and a prohibition then, a duty now. They call no op. Counts traced again: `duty-changed` is drawn in one place.
The older case "a table of acts says what it is of" gives no `duty`, so the body waits; its assertions hold.

## Left
1. A fresh reader for 7ac7df97d2 (about 80 lines).
2. Joining and the tests at the joint, as left-acts.md says.
3. Seen, not changed: while the member's projects are still being read, both forms for tables (power-freeze.ts, due-acts.ts) show no choice of project, and the table could be sent for none. The page of uses tells a power's name by today's version; its office is the one asked for.
