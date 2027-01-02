A duty reads "met" by something that hasn't happened yet. Read in the code on 30 December 2026; nothing was run. It is so on `main`, with and without harvest map item 1265.

What goes wrong: `metState` of src/occurrences.ts holds the day of what met a duty against its due date alone, never against the instant that the state is asked of. An event with a day still to come, matched by a direct call of `matchOccurrence`, or an accepted calculation whose terms say that it measures such a day (`measuresOn`), makes the duty "met" at once, on its page and in its recorded changes. The page that matches events offers none after today, and no page names a calculation as evidence yet, so only a direct call brings it about.

Example: a report is due on 1 March. On 10 February a meeting set for the 20th is matched to it: "met", ten days before anything was done.

What it breaks: `nee22w`, `kqg8pf`; and a member is told that a duty was kept which nobody has kept yet.

What to do: where the first day of what met it lies after the instant, the duty stands as without it until that day has come, with the match kept and shown beside it.
