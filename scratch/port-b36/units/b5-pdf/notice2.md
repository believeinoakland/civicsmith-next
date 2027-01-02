(On readPdf and openPdf too. The same words were first added to n22n6v7d2, since a second notice on one item joins the first; they stand here so that n22n6v7d2 can close with the pull request that mends its first part, 982.)

What goes wrong: a small PDF keeps the reader at work for as long as whoever made it likes. One page whose list of annotations names two large objects in turn makes the reader parse both again at each turn: a parsed object is kept only while the objects kept come from about 400 KB together (`OBJ_CACHE_COST` in `src/object-table.ts`), and only the walks for files and for what acts have a bound on their work. A file of 8 KB, with 20 such turns between two objects of 4 MB, took 19 s of processor time; the time grows with the number of turns, which costs the file 14 bytes each.

What it breaks: the same as `n22n6v7d2`, whose mend covers the walks and not this. A call that runs past the time it has says nothing of the file.

Where: every place that follows a reference outside `boundedSteps`: `linkAnnotations` in `src/links.ts` (measured), and, by reading, the pages' annotations in `activeSteps`, `/Kids` in the page tree, and a page's resources and fonts.

What to do: count what is parsed again over the whole reading, not only in the walks, and end in what the contract has for it: the page's own marker, `links-unread`, and an active part `unread` with `over-bound`. Mind ordinary files first: a PDF whose pages all share one very large dictionary of resources is parsed again for every page today, so either such an object is kept, or the bound is far above that. `resolve` never throws to the packages that call it, and must not begin to.

How likely: only a file made for it. How sure: run by hand, 27 December 2026.
