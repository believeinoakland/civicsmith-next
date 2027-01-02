On `slice/action-dates` `actionHistory`, kind flaw. Weight 2, since it tells of a day that the member may not see. Found by reading the code, not by a run.

The history of an action has a line "a date passed", with its instant, for every member who reads the action. Whoever is kept from that day, because the event or the passage that gives it is hidden from them, learns from the line when it fell. The item "a date passed" (`passedDates`) gives the same day away by its key and its instant.

Example: an action's date goes by an event whose day a paper limited to one project gives. A member outside that project reads that the date is withheld, and beneath it in the history that it passed, and when.

What it breaks: 8vc2p7, aqdamk.

To mend: a line stands only for a call that reads that very day as its own last day, or that reads the date as the whole record does (the same due day, and of its event the same attestations and the same removed papers), so that whoever saw a paper that is gone keeps the line and whoever never saw it gets none. It is filtered before the sort and the cut, so that the page's length and its next position count told lines alone. The item goes by the same test, else by the call's own last day. "Only where a due day is shown" is not enough: whoever sees the event but not the paper that dates it has an older day shown.
