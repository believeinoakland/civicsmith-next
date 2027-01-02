What goes wrong: a member named an accepted calculation as measured evidence of an occurrence of a duty, and the calculation went with a letter's old file (a figure or a table that it was made from was read there). The source that `substrate/analysis` registers (`occurrenceEvidence`, `src/calculations.ts`) leaves it out, so the occurrence, which was "met", is "overdue" again, and neither `Occurrence.matchRemoved` nor `Occurrences.removed` says that anything went: the documents behind a calculation aren't among those of a recorded change (`daysFrom`). `staleSince` tells it on the calculation's own line alone.

What a member would wrongly read: that a public body didn't meet its duty, with no word that something by which it was met was removed.

What it breaks: `tnxf4b`, "The removal of cited material is never silent." It is the mistake of nb5m4bbkk, by another way of meeting an occurrence.

What the mend needs: the slot's answer carries beside the calculations what the call is told went of those named for the occurrence (`wentRemoved` of `packages/substrate/analysis/src/removed.ts`, where `couldSee` lets the call hear of it), and `deriveOccurrence` and `occurrencesRemoved` of `substrate/obligations` hand it on beside what went of a match. Nothing of it is kept with a recorded change.

When it shows: only once something calls `registerSentLetters`.

How sure: read in the code, 27 December 2026, by the blind reading of claude/sm-b5-lastnotes; not run.
