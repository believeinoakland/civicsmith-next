# `b12-plans-ends`: what a plan says of a law that ended

## Met

- `substrate/obligations`: `dutyEnded` tells whether what one duty rests on was over by a day, the portion alone where the duty names one.
- `slice/plans`: a phase that waits for the first occurrence of a duty under a portion says when that portion ended; the item names the portion; and the copy kept at closing gives who may not see an end the checkpoints as they read them.
- `edge/words`: words for a portion that ended.

## Must act

- `substrate/obligations` `dutyEnded` -> none: new, and `slice/plans` uses it here.
- `slice/plans` `PlanSourceEndedCode` -> none: `edge/words` has the two new codes in the same change, and no other package reads them.
- `slice/plans` `PLAN_ITEMS` -> none: a comment, with the item's codes in `edge/words`.
- `slice/plans` `WhereItStands` -> none: the same form. Which day a reader is told of, their own reading decides.
