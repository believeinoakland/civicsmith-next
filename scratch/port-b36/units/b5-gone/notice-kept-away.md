What goes wrong: `seenWhenHeld` (`src/sight.ts`) judges whether a call could see a document that is gone by the projects it was limited to and by `ctx.sight.projects` alone. It doesn't ask `ctx.sight.keptAway`, by which a project's material is kept from a caller whatever else they see. So a call from which a project's material is kept is told that a line or a fact seen by a document of that project was removed.

What it breaks: `8vc2p7`, "Hidden and absent answer identically".

Where it shows: wherever `sawAll` decides who is told of a line or a fact that was removed (`linesRemovedOf`, `personFactsRemoved` and their like). `slice/understanding` asks `keptAway` in the same question (`src/named.ts`, `#passes`).

What to do: answer false where any project the document was limited to is among those kept away; or ask the record, once it answers who could see a document as it went (the unit of `nedtcxjvg`, which mends this one with it).

How sure: seen in the code, 27 December 2026; not run.
