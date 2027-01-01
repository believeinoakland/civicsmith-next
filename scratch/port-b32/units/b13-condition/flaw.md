Found while building the limits of an amount (`gswtca`) in substrate/obligations; by reading, no run was made.

What goes wrong: a money fact read from a table's row tells no package from which document its table was read (`FactSource`, `tableRow`), though money holds it (`table_document`, or the binding's passage). `substrate/obligations` records a change for each reading that limited documents make, and finds these by the documents behind the amounts. Of an amount from a table whose document is limited to a project it can't tell that project, so the amount reads as not held for everybody in the recorded changes: whoever is in the project reads "overdue" on the duty's page, and "undetermined" in its recorded changes, and is not noticed.

What it breaks: `6t0dsw`, for that member. Nothing hidden is told to anybody.

What to do: a function beside `factOf`, called with a sight of the whole record, that answers the document a fact rests on in the end, a table's too, or `null` where its binding names none. `factIn` of `substrate/obligations` (`src/behind.ts`) then asks it.
