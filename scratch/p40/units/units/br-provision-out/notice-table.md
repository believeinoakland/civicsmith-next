**A duty's acts can never be put in a table again once a limited paper of a withdrawn provision is expunged, and the refusal says to try again in a few minutes.**

A duty rests on provision 5 of a rule. Provision 5 was entered wrongly and withdrawn, so it isn't known whether the duty's source was in force. That is told only to those who may see the provision's own papers (`standsOn` of `substrate/obligations` names them, by `portionsIn` in its src/behind.ts). A paper that was open to all is named no more once it is gone. One that was limited to a project is named still: otherwise whoever may not see it would learn by the table that something about the provision isn't known.

But this package asks of each paper named whether the caller sees it now (`restsSeen` and `restSeen`, src/stated.ts), and nobody sees one that is gone. So for that duty:
- `freezeOccurrences` works the table out three times and refuses with `occurrences_unread`, for everybody, for good. The words of that code say that not everything could be read, and to try again in a few minutes.
- `freezeUses`, of the uses of a power, makes the table, and then nobody sees it.
- A calculation by `ruleStands` that rests on such a provision of another rule is likewise seen by nobody once it is made.

Nothing false is told, and nothing is told to anybody who may not know it. It needs all of these at once: a provision withdrawn, a paper of it limited to a project, and that paper expunged. The way round it is the one that such a duty needs anyway: withdraw the duty and adopt it by the right provision.

**To mend (recommended):** something that was gone already when the table was made was named only to keep the table from those it was limited from. So it counts as seen by whoever could see it as it went (`saw` of src/state.ts, over `expungedSeen` of `kernel/record`), where the expunging came before the table (`expungedAt`). Every place that goes by `restSeen` or `restStands` has to go by the same: `lostOf` and what the page tells of removals, the consumer of expungings (`readOf`, so that the table doesn't go with a paper that had gone before it), `datasetsResting`, and `countedThrough` with those who read it. `substrate/analysis` needs the same for what a limit rests on. Cost: one more rule in each of these places, and a case for each.

**Or:** leave it so, and give the refusal words of its own, which say that this duty rests on a provision that was withdrawn and has to be adopted anew. Cheaper; the uses of a power stay as above.

Found by reading the code, not by a run.
