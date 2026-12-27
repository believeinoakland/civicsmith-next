# Third reading of claude/sm-b8-force (74c5a2dfb), 27 December 2026: the table, then the code held to it

Two things move an occurrence: **D**, the state its dates and matches give (pending, overdue, met, met late, undetermined, discharged by an exception or a cancellation), and **G**, whether its source is known not to have been in force on the day that set it off.
G has two answers: as all of the record says (**seers**: whoever sees what that answer turns on), and as everybody reads it without any project (**others**). So there are two lines of recorded changes. A row is on both, or on one alone. One row is written for both where both have to move to the same thing.

| Stands (for that reader) | What moves it | Recorded | Told | Deadline | "Overdue" noticed |
|---|---|---|---|---|---|
| nothing yet | first pass, G in force or not known | D, both | all | live if D is live | if D is overdue |
| nothing yet | first pass, G ended, for all | nothing | nobody | none | no |
| nothing yet | first pass, ended for seers alone | D, others | others | others only | others only |
| nothing yet | first pass, ended for others alone (something hidden keeps it) | D, seers | seers | seers only | seers only |
| D | D changes, both lines alike | new D, both | all | by new D | once if overdue |
| D | D changes, lines apart | new D, on each line that holds D | that line | that line | that line, once |
| D, not discharged | ended for all | taken back (`discharged`), both, with the answer everybody reads | all | ends | no |
| D, not discharged | ended for seers alone | taken back, seers | seers | ends for seers; others keep it | no |
| D, not discharged | ended for others alone | taken back, others | others | ends for others; seers keep it | no |
| D = discharged | ended | nothing (nothing was owed already) | nobody | none | no |
| taken back | D changes, still ended | nothing | nobody | none | no |
| taken back, seers alone | now ended for all | taken back, others | others; seers were told | ends for others | no |
| taken back, others alone | now ended for all | taken back, seers | seers | ends for seers | no |
| taken back, both | given back for all | D, both | all | by D | again if overdue: they saw it go |
| taken back, both | given back by something hidden | D, seers | seers | seers only | seers only |
| taken back, seers alone | given back | D, seers (to whoever saw it go); on both if D moved too | seers | seers again | seers, again |
| taken back, others alone | given back for others | D, others | others | others again | others |
| any | what it was read in is expunged | that row goes; the next pass writes what is then missing on each line | | by the last row left | |

Holds for each: a row on one line names what parts the two, and whoever sees all of that is a seer. A deadline is read from the last row on the reader's own line.

## Wrong in the code as it stood
1. H. Ended by something hidden first, and for all later: nothing more was recorded. Others kept "overdue" as the last word for good, or saw what they had been told vanish, with their place in "Noticed" refused.
2. H. Ended for all but not by all of the record (something hidden keeps it): others were never told it was taken back.
3. H. Ended for all, but by a hidden document too: the row went by that document, so others weren't told.
4. M. Whether a row is seen went by what the reader reads now of the source. A public document that comes later changed what had been told before, and showed others a taking back dated before that document came.
5. M. A row told seers a cause by what others alone had been told ("due passed", with nothing before it), and given back, a first row for seers wasn't called first.

One cause: one line of rows, with exceptions for who may see each, and the doubles taken out again at the read. Mended by the two lines above; the search for doubles at every read (`transitionSight`), `isHidden` in `liveDeadlinesRead` and the comparing of answers in `forceTold` are gone.
