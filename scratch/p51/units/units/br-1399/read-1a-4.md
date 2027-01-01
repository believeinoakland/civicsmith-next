# 1dccd5bff4 and ee86f89589 read by somebody new (own table first, then read-1a-3.md)

## The table: an owner of the case, of an act whose papers go (X: a paper hidden from them that attests it still)
| Owner | Before | After, without X | After, with X | Can conclude |
|---|---|---|---|---|
| knew the act, sees the whole rule | nothing | undetermined | must be the same, at the same time | what they saw go |
| knew it, part of the rule withheld | can't be told | undetermined | the same | the same |
| knew it, and sees another paper of it | as the rule reads | as the rule reads | the same | nothing |
| its paper limited away first, then removed | can't be told | can't be told | the same | nothing |
| never knew it | can't be told | can't be told | the same | nothing |
| joined since; the paper was open to them as it went | - | undetermined | the same | nothing hidden |
| X was joined with the act into one event since | nothing | undetermined | must be the same | |
| the file that the act was read in gave way, the paper stays | nothing | undetermined | the same | |

X never counts in a project of theirs (an owner sees all that is limited to their project), so the rule is never borne out there by X: "undetermined" is true.

## Found in ee86f89589 and mended
| W | What | Mend |
|---|---|---|
| 1 | With X, "undetermined" waited until the removal's effect was noted (up to a day); without X it came at once. The delay told of X | `ruleEnded` asks `isEventGoneFor` alone |
| 1 | With the act joined into X's event since, the owner who knew it read `null` for good: `knownBy` was asked by the id that stands now, not by the one the determination named. It told of X, and an owner who knew wasn't told | `determinationSight` of slice/determinations says `knewAct`, by the id named then (as `isActKept` does); `isEventGoneFor` asks it |
| 2 | The act's file gave way while its document stays: nobody was told any more (told before ee86f89589), since `isHeld` of the document was asked | gone with the same mend |
| 2 | The same delay for a cure's later act | `laterOpen` asks `isEventGoneFor` too |
| 3 | The contract: who counts as having known (an owner since, too), "no later", the file | success-records `contract.ts` |

Only the first two have a case. The third and fourth are by reading.

## Seen, not mended
- A single document PURGED (not expunged) after it was limited: time keeps whom it was limited to only as its event last had a paper added (`keepLimits`), so an owner it was limited away from would count as having known. time's contract says so of `knownBy`; slice/determinations goes by the same. I found no caller of such a purge in the packages' src (one grep). No notice raised.

## Cases against their ops
`attest`, `askForDate`, `holdEventFound`, `holdEvent`, `mergeEvents` (a member who sees both, two different events, a reason), `limit`, `lay`: arguments fit the parsers, or stand so in cases that pass. Expected answers follow from the functions.

## Runs
`outcome-removed.test.ts` by `once`, once: passed, 7 cases (run-read-1a-4.txt). Types of determinations and success-records clean, biome clean. Due by the lander: determinations' own suite too (contract.ts, beneath.ts and standing.ts changed; the branch changes that package anyway).
