# `fl22-l`: once a document is expunged, `substrate/norm-binding`, `substrate/money-sums` and `substrate/obligations` remove what they read out of it

The flaw notices `nm0cjpkhb` (`substrate/norm-binding`), `n8zddmx2v` (`substrate/money-sums`) and `npgyc4c6c` (`substrate/obligations`), each by `whenExpunged` of `kernel/passages`.

## Met

- `substrate/norm-binding`, `substrate/money-sums`, `substrate/obligations`, in [`fl22-f.md`](fl22-f.md), "Owed by others": what each kept of an expunged document.

## Decided

- `substrate/norm-binding`: an adoption or an imposition that cites the document stays under its id, for what names it, without its passage, the day an adoption states and its detail. Whether the norm binds is answered as it has been since the deletion, as if the fact weren't held, and `bindingsChangedAfter` tells each that stood once, as `withdrawn`. *Tradeoff:* a reader of that feed can't tell an expunging from a member's withdrawal; it asks `binds` either way.
- `substrate/norm-binding`: its start has no scheduler, so the consumer is registered by an item of its own, `bindingsFollowExpunged`, as `substrate/norms` does it.
- `substrate/money-sums`: a check's or a detector's parameter keeps its value and says `sourceGone` in place of the passage, from when the consumer marks the document, and only to who could see it (`limitedTo` and `seenOrGone` of `substrate/time`). *Tradeoff:* the document's id and the projects it was limited to stay in the row, told to nobody.
- `substrate/money-sums`: no read answers a check's parameter, so an amount check measured against such a share says `shareSourceGone`. It is left out otherwise, so that no user has to change.
- `substrate/money-sums`: a detector's results hold figures of money's facts. They go by the detectors' next run, which `moneyMoved` brings on once `substrate/money` marks the document (unit J, `claude/sm-22-j`).
- `substrate/obligations`: a version that cites the document, by a passage, its matter or its clause, keeps who made it, when and the member's reason; the obligation loses the clause named, its parties, its matter and the norm committed to; its recorded changes go whole; a match loses its occurrence's key where that is a digest of a day read there. *Tradeoff:* a recorded change, which only the machine makes and nothing names by an id, isn't kept as an empty row.
- `substrate/obligations`: a recorded change of another obligation, whose day came from the document, goes too, and the next pass derives the occurrence anew from what is left. *Tradeoff:* one that was overdue by that day, and is by another source's, is told by `overdueNoticed` again, as the new change it is. No package reads that feed today.
- `substrate/obligations`: whoever rested on an obligation of the document is told once, as of a withdrawal (`obligationsChangedAfter`), and so for one that rests on it by a money fact alone, whose words say nothing of the document and stay. An obligation that another document had hidden before is not told again.
- `substrate/obligations`: the documents behind a clause, money facts and the day of an event are kept as the row is written (`src/behind.ts`), since the rows beneath tell nothing once the document is deleted.
- `substrate/obligations`: an obligation under a norm whose text was in the document stays answered with its act, as the norm stays with its citation: it cites the norm and not the document.
- `substrate/obligations`: a passage whose place was untold (`ObligationVersion.passagesUndetermined`) is answered only where the call may see its document. That of the proposal an obligation was adopted from was answered to who may not.
- In each, rows of no document go by the hold's answer for the whole store (`5qbxm3`), so any hold in the team delays a confidential removal of them, and `despiteHold`'s feed tells those that went under one.

## Owed by others

- `app/plane` (unit M): `bindingsFollowExpunged(bindings, scheduler)` at startup. **Until then the consumer of `substrate/norm-binding` doesn't run in the program.** The other two run from their package's start.
- `app/plane`: `bindingsExpungedUnderHold`, `moneySumsExpungedUnderHold` and `obligationsExpungedUnderHold` to `registerRemovedUnderHold`, once `slice/litigation-holds` has its code on `main`.
- `substrate/datasets` (unit M): the document of a table's facts is known to it alone, so who rests on an obligation that names such a fact isn't told by `substrate/obligations` that nobody is answered it any more. Nothing of the document stands in the obligation.

## Must act

- `substrate/norm-binding` `bindingsFollowExpunged` -> `app/plane`: call it at startup, with the package's hold on the scheduler, after `startNormBinding`.
- `substrate/norm-binding` `BindingsUnderHold`, `bindingsExpungedUnderHold` -> none: they are new, and wait for `slice/litigation-holds`.
- `substrate/norm-binding` `BindingChanged`, `bindingsChangedAfter` -> none: the code `withdrawn` is told in one case more, and `slice/determinations` acts on it as on a withdrawal, which is right here.
- `substrate/money-sums` `AmountCheck`, `contractChecks`, `flowChecks` -> `ui/subjects`: where `shareSourceGone` is there, say beside the check that the source of the share it is measured against is no longer held, and that the share may be stated again.
- `substrate/money-sums` `CheckParameter`, `Detector`, `detectors`, `stateCheckParameter` -> none: `cites` has a further form, `{ sourceGone: true }`, and no package reads what a parameter cites; the act never answers it.
- `substrate/money-sums` `startMoneySums`, `MoneySumsUnderHold`, `moneySumsExpungedUnderHold` -> none: it registers one consumer more, and is given what it was given; the two others are new.
- `substrate/obligations` `ObligationChanged`, `obligationsChangedAfter` -> none: the same codes are told in one case more each, and `slice/reevaluation` reads the obligation's id alone.
- `substrate/obligations` `ObligationVersion`, `Obligation`, `readObligation`, `obligationsOf`, `obligationOf` -> none: a passage whose document the call may not see is left out of `passagesUndetermined`.
- `substrate/obligations` `startObligations`, `ObligationsUnderHold`, `obligationsExpungedUnderHold` -> none: it registers one consumer more, and is given what it was given; the two others are new.
