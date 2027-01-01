What goes wrong: whether a duty's source is in force is asked once, for the day of the reading (`deriveAll` in `src/occurrences.ts`: `inForceOn(state, ctx, fields, dayOf(state, asOf), period)`), and never for the day of the act that sets an occurrence off. So an act done after the source had ended still gives an occurrence, which comes to read "overdue". The other way round, an act done while the source was in force is told by a source that has ended since.

What it breaks: `0f52ww`, occurrences are derived from the obligation's trigger, its source in force and the events that meet it. "Overdue" is then said of an office that owed nothing on that day, and it raises a question.

What to do: judge an occurrence by whether the source was in force on the day that sets it off, as item 995 has it for an outcome: known not to be in force, no occurrence; not known, undetermined with why. What a member recorded on an occurrence that goes so is kept, and is said.

How sure: read in the code by two, not run, 27 December 2026.
