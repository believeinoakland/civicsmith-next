On `slice/project-stances` `flagLookSeen`, kind flaw. Weight 3: it may tell of a question that the member can't see, but only on a rare path. Found by reading the code; a case in `slice/projects` (test/flag-look.test.ts) walks it.

A member is told of another member's look at the flag on a project's work (the words, whose, when), though what moved was a question that they may not see, and the flag itself told them only that something is withheld. They can name the look by its act too, and have it expunged.

Cause: `flagLookSeen` (src/flag-events.ts) asks who may be told of a move only for an act on a question, a moved date and a corrected participant. Any other event counts as told to everybody who reads the project. `slice/projects` (`lookSeen` in src/texts.ts) goes by that alone. `slice/project-journal` asks besides whether the source is seen. A stance's words are left out with its question, so nothing is told there.

How it comes about: the work's flag is on questions alone, and nearly every event over one is an act on it, which is judged rightly. What is left is a question that goes whole: one that an AI raised in a hidden project, that the condition named once and names no longer, that nobody drew on or worked on, and whose words go as something the AI had read is expunged.

What it breaks: aqdamk, m3nb22.

To mend: `flagLookSeen` tells a look only where the call is told of what the event was of too, by the rule for a stance's question; of something purged, it is told to nobody, and goes by its id.
