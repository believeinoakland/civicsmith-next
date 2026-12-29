What goes wrong: a PDF of 5 KB ends the process that looks for places in it, or makes a copy of it, for want of memory. `Graph.open` (`src/pdf/graph.ts`) holds every object of the file as a parsed value from the start, by `objects()` of `found/formats-pdf`. Each may weigh up to 16 MB once parsed (`limit.pdf.object_weight`), and nothing counts them together. An ordinary file of some 56,000 objects also comes to over 100 MB so, as the head of `found/formats-pdf`'s `src/object-table.ts` says.

What it breaks: a Worker has 128 MB in all (`pwc60v`), and one that runs out of memory gives no answer: no copy, and no word that none could be made.

Where: `Graph` in `src/pdf/graph.ts`, `objects()` in `packages/found/formats-pdf/src/document.ts`. `redactFile` as `findPlaces`.

What to do: parse the objects as they are asked for, as the reader itself does, and keep only those that the copy changes; `objects()` would then give their numbers and not their values. A ceiling on what they weigh together is quicker to write, and would refuse ordinary large files, so it isn't the mend by itself.

How likely: for a file made for it, always; an ordinary large one, by its size. How sure: run by hand, 27 December 2026, with a heap of 110 MB, on main and on the branch of 1002: twelve object streams, each with one list of 75,000 empty strings, named by the catalog.
