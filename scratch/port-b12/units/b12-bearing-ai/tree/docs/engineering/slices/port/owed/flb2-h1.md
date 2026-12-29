# `flb2-h1`: an answer that counts again says so, in five packages

Stands on [`flb2-join.md`](flb2-join.md) and the pages it names, and lands with them.

## Met

- `substrate/norm-binding`: `binds` tells, beside what went of adoptions and impositions, what went of whether the norm, each norm that leads to it and each law that imposes one were in force (`BindingRead`).
- `substrate/judgments`: whether a decision still stands tells what went of the decision, a later judgment's treatment of it among this (`StandingAnswer.removed`).
- `substrate/money-sums`: `summable`, the amount checks and `reconcile` tell what went of the standings and the states of the figures asked; so do a contract's value and a debt's schedule, which are the same sums. No detector's result has it, since that is kept.
- `substrate/contracts`: "no party recorded" says that something which told of one went. `partyReader` of `substrate/organisations` answers it, brought into step here.
- `substrate/obligations`: a duty that is refused, or taken, says what went of the sectors, the lines and the binding that who may owe it was judged by; and an occurrence says what went of the event that its day is counted from. Nothing recorded keeps either.
- `substrate/time`, `substrate/judgments`, `substrate/calendar`, `substrate/contracts`: what is read in the copy in the very millisecond in which it took the file's place counts as of the copy (`readAt` of each `src/state.ts`, as `substrate/norms` has it).
- `intake/text`: tried. Another document of the bytes that a letter's old file had stays kept inside the team where it was held as the file gave way, since the tie is written down then as for a document that is expunged. It didn't where that document, or an archive with the file, came in only later and no text was declared from the letter as its file gave way: the tie was dropped at once, as if the letter were gone. It stays now while the letter is held.

## Must act

- `substrate/norm-binding` `BindingRead`, `binds`, `bindsAt`, `bindsWithout` -> `slice/determinations`: `removed` tells now also what went of whether the laws behind the answer were in force, so more notes stand in it than did. Leave it out of what `markOf` of `src/reading.ts` seals, or a case's check falls by the note alone.
- `substrate/norm-binding` * -> none: comments.
- `substrate/judgments` `StandingAnswer`, `standing`, `stillStanding` -> `ui/subjects`: show `removed` beside whether a decision still stands, by `removedSaid`.
- `substrate/judgments` * -> none: comments.
- `substrate/money-sums` `Summable`, `summable` -> `slice/projects`: an amount that fits its condition, or doesn't, hands `removed` on to whoever is shown it, and never keeps it.
- `substrate/money-sums` `Reconciled`, `reconcile` -> `slice/contradiction`, `slice/contradiction-acts`: put `removed` beside the pair as it is shown, in the reader's own sight; a candidate that is kept holds none of it.
- `substrate/money-sums` `AmountCheck`, `contractChecks`, `flowChecks`, `Summable`, `Reconciled` -> `ui/subjects`: show `removed` beside the check, the sum and the comparison.
- `substrate/money-sums` * -> none: comments.
- `substrate/contracts` `ContractRead`, `PartiesRecorded`, `readContract`, `ContractMoney`, `contractValue`, `DebtService`, `debtService` -> `ui/subjects`: show `removed` where no party is recorded, and beside a contract's value and a debt's schedule.
- `substrate/contracts` * -> none: `PartyReader` and `ContractMoneyReader` answer more, and `substrate/organisations` and `substrate/money-sums`, which fill them, do so here.
- `substrate/obligations` `declareObligation`, `reviseObligation`, `acceptObligationsProposal`, `Occurrences`, `occurrencesOf`, `Arising`, `arisingIn` -> `ui/subjects`: show `removed` of a duty just declared or refused, and `triggerRemoved` beside an occurrence's day.
- `substrate/obligations` `OccurrenceRead`, `occurrenceAt` -> `slice/case-checks`, `slice/question-reading`: who prepares a case or reads a leg that rests on an occurrence is told by `occurrence.triggerRemoved` that its day may be an older one; ask in that reader's own sight, and publish and seal none of it.
- `substrate/obligations` `OverdueNow`, `OverdueOccurrence`, `overdueNow` -> `slice/understanding`: a "Noticed" of an overdue occurrence hands `occurrence.triggerRemoved` on to whoever it is shown to, and keeps none of it.
- `substrate/obligations` * -> none: comments.
- `substrate/obligation-forms` * -> none: `Occurrence` has `triggerRemoved`, which `substrate/obligations` alone fills.
- `intake/text` `forgetText` -> none: `goes` is optional, and `startText` hands it on here.
