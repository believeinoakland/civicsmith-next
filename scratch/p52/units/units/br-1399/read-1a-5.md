# c9ac695bbb read by somebody new (own list first, then read-1a-3.md and read-1a-4.md)

**Weight 1 was among it: two, both now with a case, and both only where a hidden paper's hold on the act was changed.** Mended by one place, as asked (net some 45 lines of code).

## What an owner's reading turns on
| What is asked | By whose sight before | Could something hidden change it? |
|---|---|---|
| is the act withdrawn (`actIs`, `mayTellWithdrawn`, `actsOver`) | project's, then the WHOLE record's | **yes, found 1** |
| which withdrawal, and its day (`withdrawnSince`) | by the event's id as it stands NOW | **yes, found 2** |
| are the act's papers gone (`isEventGoneFor`) | the call's, then the WHOLE record's withdrawals | **yes, found 1** |
| does the call see the event (`seesEvent`) | the call's, but a withdrawn paper of another event joined to it counted | **yes, found 2** |
| how the rule reads, its history, `since` (`told` against `now`, `outcomeFell`) | whole, only once nothing is withheld from the call | no: anything hidden makes it "can't be told" first |
| a finding that fell, and its day | whole, only if every kind of cause is told to the call | the day can be that of a hidden finding that fell first; the determination's page gives that day to everybody already. Left |
| cure, act undone, harm | `cureOf`, `consequenceOf` of the call; the whole only for why and since, which become "undetermined" or "not told" where anything is withheld | no, once `seesEvent` is right; the breach's act gone makes each "can't be told" both ways |
| a later act of a cure that is gone | never reached | found 3 |
| a harm said otherwise, a cure ended, after a withdrawal | anybody who sees the record may do it | no |
| whose the office's document is | that document alone | no |
| a success | its evidence; withheld makes it "undetermined" | no more than Arch's 15:30 word allows |
| a paper limited, or limited then removed | the limit as it stands | no: "can't be told" before and after |
| an owner who joined later | the papers as they went | no |
| file gave way | as a paper removed | no |
| a paper added only after a hidden event was joined into the act | substrate/time's rule (`idsSeenBy`) | "can't be told" before and after; that package's settled rule, left |

## Found and mended
| W | What | Mend |
|---|---|---|
| 1 | The act's open paper is removed for good; a hidden paper holds the act and is then withdrawn. The owner went from "undetermined" to "can't be told"; without the hidden paper they stay at "undetermined". An owner who never knew the act got one "can't be told" for each rule before, and one for the act after | `actFor` (withdrawn.ts) is asked by `actsOver` and `rulesOver`; it reads nothing by the whole record. Who can't see what was withdrawn is told of the rules as if nothing had been |
| 1 | Somebody who sees a hidden paper joins the act with an event whose open paper this owner had withdrawn. Once the act's own paper is gone the owner read "the act was withdrawn", which tells of the joining | `ActToCall` of `determinationSight` (in place of `knewAct`) tells by the id that the determination named; `seesEvent` of slice/determinations counts nothing withdrawn of another event (`isOfCall`), so the determination's page is right there too |
| 2 | A cure whose later act lost its only paper: nobody was told. `cureOf` hides the cure before `laterOpen` is asked, so the mend of read-1a-4 (its 4th row) never ran | `isLaterGone`, asked in `over.ts`; the dead branch and `isEventGone` are out. It has a case. Its To-do names no determination |

## Against the two accounts
Their own findings hold, but for read-1a-4's row 4 (above). Neither asked what a withdrawal of the hidden paper does; both took "nothing of it was withdrawn" by the whole record as harmless.

## `knewAct`
Gone; `act` stands in its place. Only success-records' `actFor` reads it. The other callers of `determinationSight` (breach-effects, escalation, plans, app/plane) take single fields, none hands the whole on. No case compares its whole answer.

## Not mended
- (Raised as a flaw notice on `determinationOf`.) - The determination's own page, weight 1 on main today: `isActKept` (`causesSaid`) and a later determination tell a member whose papers are gone that a hidden one holds the act. Notice text: notice-1a-5.md. Near n2r9zd00w, which is of withdrawals alone.
- Link ended, told, and then the later act's paper removed: the owner is told "undetermined" anew. True, weight 3.

## Runs, by `once`
- `outcome-removed`: three times. **One avoidable:** the first failed on my new case, which brought two papers of the same words (`held_openly`), which I should have seen. The second failed on the same case rightly (the first mend didn't reach `seesEvent`). The third passed, 10 cases.
- `edition-says`: once, passed, before `isOfCall` was added; not run again.
- Types of determinations, success-records and the packages that depend on them directly clean; biome clean.

Due by the lander: the suites of determinations and success-records (edition-says among them). Nobody else has read this commit.
