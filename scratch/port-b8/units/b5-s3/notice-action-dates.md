What goes wrong: `slice/action-dates` counts days from events by `dueDate` of `substrate/calendar`, and drops the note `Event.removed` of `substrate/time`. Where a later day of an event was read in a letter's old file and went with it, an older day of the event counts again, and a member is given a date to act by without a word that something bearing on it was removed.

What it breaks: `tnxf4b`, "The removal of cited material is never silent."

What to do: hand the event's note on in the reading of the date, to whom `removedNotes` of `kernel/passages` gives it, and never keep, seal, digest or compare it. As the other slices do that hand it on (docs/engineering/slices/port/owed/flb2-h2.md, "Must act").

When: it shows only once `app/plane` calls `registerSentLetters`, so that call (notice n3127b7gv on `app/plane`) waits for this one too.

How sure: read in the code, 27 December 2026, by the unit on claude/sm-b4-h2; not run.
