# `fl22-l`: once a document is expunged, `substrate/norm-binding`, `substrate/money-sums` and `substrate/obligations` remove what they read out of it

The flaw notices `nm0cjpkhb` (`substrate/norm-binding`), `n8zddmx2v` (`substrate/money-sums`) and `npgyc4c6c` (`substrate/obligations`), each by `whenExpunged` of `kernel/passages`.

## Met

- `substrate/norm-binding`, `substrate/money-sums`, `substrate/obligations`, in [`fl22-f.md`](fl22-f.md), "Owed by others": what each kept of an expunged document.

## Decided

- `substrate/norm-binding`: an adoption or an imposition that cites the document stays under its id, for what names it, without its passage, the day an adoption states and its detail. Whether the norm binds is answered as it has been since the deletion, as if the fact weren't held, and `bindingsChangedAfter` tells each that stood once, as `withdrawn`. *Tradeoff:* a reader of that feed can't tell an expunging from a member's withdrawal; it asks `binds` either way.
- `substrate/norm-binding`: its start has no scheduler, so the consumer is registered by an item of its own, `bindingsFollowExpunged`, as `substrate/norms` does it.
- `substrate/money-sums`: a check's or a detector's parameter loses its value with the passage, since both were read there, and says `sourceGone`, only to who could see the document (`limitedTo` and `seenOrGone` of `substrate/time`). It states nothing from when the consumer marks the document, and no earlier statement comes back in its place: a check is undetermined with `no_threshold_stated`, as `g5cxf1` has one with no cited threshold, and the detectors run again. *Tradeoff:* a member states the share again, from another source or as their own word, before the check answers. The document's id and the projects it was limited to stay in the row, told to nobody.
- `substrate/money-sums`: no read answers a check's parameter, so an amount check measured against such a share says `shareSourceGone` beside `no_threshold_stated`. It is left out otherwise, so that no user has to change.
- `substrate/money-sums`: a detector's results hold figures of money's facts. They go by the detectors' next run, which `moneyMoved` brings on once `substrate/money` marks the document (unit J, `claude/sm-22-j`, whose contract says so). A run goes through every detector's current version, one switched off too, and at its end removes what an earlier version found.
- `substrate/obligations`: a version that cites the document, by a passage, its matter or its source, keeps who made it, when and the member's reason; the obligation loses the clause named, its parties, its matter and the norm committed to; its recorded changes go whole; a match loses its occurrence's key where that is a digest of a day read there. *Tradeoff:* a recorded change, which only the machine makes and nothing names by an id, isn't kept as an empty row.
- `substrate/obligations`: a recorded change of another obligation, whose day came from the document, goes too, and the next pass derives the occurrence anew from what is left. *Tradeoff:* one that was overdue by that day, and is by another source's, is told by `overdueNoticed` again, as the new change it is. No package reads that feed today.
- `substrate/obligations`: whoever rested on an obligation of the document is told once, as of a withdrawal (`obligationsChangedAfter`), and so for one that rests on it by a money fact alone, whose words say nothing of the document and stay. That it was told is kept in the obligation's row (`gone`), so nothing that goes after tells it again.
- `substrate/obligations`: each pass of `obligation-transitions` tells the same of an obligation that a sight of the whole record is answered no more, whatever went: so one that rests on a table's money fact is told, though only `substrate/datasets` knows the table's document. *Tradeoff:* it is told at the next pass, within an hour, and not in the firing that marks the document.
- `substrate/obligations`: the documents behind a clause, a norm's text, money facts and the day of an event are kept as the row is written (`src/behind.ts`), since the rows beneath tell nothing once the document is deleted. Rows from before the two columns have none: nothing is installed (harvest map §6 item 311).
- `substrate/obligations`: an obligation adopted from a norm's text goes as one adopted from a clause does, once the document that the text stood in goes: the norm stays by its citation, but the act owed, its dates and the clause named say what the text said. It is answered to nobody from when that document is deleted. One under a norm whose text was never held, or was gone before, is the member's own and stays. *Tradeoff:* to keep a duty under a law whose copy was expunged, a member captures the law again and declares the duty anew; its matches and recorded changes are gone. Asked of Bob as `qk8kzhwp1`, decided meanwhile.
- `substrate/obligations`: a trigger source names the documents that an item's day or label was read from (`TriggerItem.documents`), since no one else knows them; a change recorded with them goes with these. None is registered in the program yet.
- `substrate/obligations`: declaring, revising, proposing and taking up a proposal ask again of all they rest on as they write, after the last wait.
- `substrate/obligations`: a passage whose place was untold (`ObligationVersion.passagesUndetermined`) is answered only where the call may see its document. That of the proposal an obligation was adopted from was answered to who may not.
- In each, rows of no document go by the hold's answer for the whole store (`5qbxm3`), so any hold in the team delays a confidential removal of them, and `despiteHold`'s feed tells those that went under one.

## Owed by others

- `app/plane` (unit M): `bindingsFollowExpunged(bindings, scheduler)` at startup. **Until then the consumer of `substrate/norm-binding` doesn't run in the program.** The other two run from their package's start.
- `app/plane`: `bindingsExpungedUnderHold`, `moneySumsExpungedUnderHold` and `obligationsExpungedUnderHold` to `registerRemovedUnderHold`, once `slice/litigation-holds` has its code on `main`.

## Must act

- `substrate/norm-binding` `bindingsFollowExpunged` -> `app/plane`: call it at startup, with the package's hold on the scheduler, after `startNormBinding`.
- `substrate/norm-binding` `BindingsUnderHold`, `bindingsExpungedUnderHold` -> none: they are new, and wait for `slice/litigation-holds`.
- `substrate/norm-binding` `BindingChanged`, `bindingsChangedAfter` -> none: the code `withdrawn` is told in one case more, and `slice/determinations` acts on it as on a withdrawal, which is right here.
- `substrate/money-sums` `AmountCheck`, `contractChecks`, `flowChecks` -> `ui/subjects`: where `shareSourceGone` is there, say that the source of the share is no longer held and that the share may be stated again, in place of the words of `no_threshold_stated`. Until it does, the check reads undetermined for want of a stated share, so nothing goes on in silence.
- `substrate/money-sums` `CheckParameter`, `Detector`, `detectors`, `stateCheckParameter` -> none: `value` may be `null` and `cites` has a further form, `{ sourceGone: true }`; no package reads either, and the act never answers them.
- `substrate/money-sums` `startMoneySums`, `MoneySumsUnderHold`, `moneySumsExpungedUnderHold` -> none: it registers one consumer more, and is given what it was given; the two others are new.
- `substrate/obligations` `ObligationChanged`, `obligationsChangedAfter` -> none: the same codes are told in more cases, and `slice/reevaluation` reads the obligation's id alone.
- `substrate/obligations` `TriggerItem`, `TriggerSource`, `registerTriggerSource` -> `slice/action`: name in `documents` what an item's day or label was read from. The field may be left out where there is none.
- `substrate/obligations` `ObligationUnknown` -> none: it is answered in one case more, as for any obligation not seen.
- `substrate/obligations` `ObligationVersion`, `Obligation`, `readObligation`, `obligationsOf`, `obligationOf` -> none: a passage whose document the call may not see is left out of `passagesUndetermined`.
- `substrate/obligations` `startObligations`, `ObligationsUnderHold`, `obligationsExpungedUnderHold` -> none: it registers one consumer more, and is given what it was given; the two others are new.
