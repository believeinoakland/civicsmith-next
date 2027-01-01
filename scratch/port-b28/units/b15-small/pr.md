# An amount from a table is as limited as the table's document, in a duty's recorded changes

**What a member gets.** Where "over $50,000" sets a duty running, a member of a project who may see the table that an amount was read from is told in the duty's recorded changes what its own page says, and is noticed when it comes overdue. Until now those changes read as if nobody held the amount.

**What changed**
- `substrate/money`: `documentUnder` answers the document that a fact rests on in the end, a table's too, to whoever sees the fact. The contract was at 99,971 of 100,000 bytes; it says the same in fewer words (99,875 with the new function).
- `substrate/obligations`: the readings of a duty with limits go by that document (`documentsOfFacts`). No contract changes.

**Decided, as rulings**
1. Only the amounts and limits of a trigger's condition go by a table's document. In what a duty names, in `standsOn` and in `changeLimits`, a fact of a table still names none. *Why:* a table's reading may be hidden from who sees its document, by its project or by a list its names are read through; there the document alone would let in who may not see. A reading of the changes is worked out by its own sight, so it can't be wrong. *Cost:* a change of a duty that itself names a figure from a table is still told of by `changeLimits` to nobody.

**Closes** `nxx50srhd`. `ny1hrh6fv` is Port #34's (claude/small-p34-1).

**Must act:** nobody.
