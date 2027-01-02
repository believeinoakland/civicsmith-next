# `br-joint-39`: a policy or a law whose enacting vote was taken back (item 1289)

A rule's own page, and every answer that asks only whether it stood, said "in force" after a later vote had reversed or amended the one that enacted it. From the first day on which that vote may have been this is undetermined now, and names it. So it is where the vote that ended the rule, or that enacted the law which ended it, was taken back.

## Met

- `nyxh4t3g3`: `inForce` and `versionInForce` of `substrate/norms`, judged there alone; `substrate/norm-binding` judges it no more.

- `ntrxtgnhc`: what ended a rule, or an override of it, is no end for certain once it was itself taken back; `slice/norm-answers` asks that judgment, given what counts in a project (`endOn`), and works out no end itself.

## For the canon

- `2mgj7s`, a sentence more: ""Undetermined" is answered, too, from the first day on which a later event may have reversed or amended the event by which the norm was enacted or at which it starts, or by which it was ended, naming that event; not where that event enacted the norm's next version, which then tells what became of it, nor where it was canceled. Where the norm had ended, a later version of it that such an event enacted tells once it has started, or at once where the version that ended it was the one between; the former no longer once that event was itself reversed or amended. The next version of another law that ended the norm tells nothing of it."

## Must act

- `substrate/norms` `TakenBack`, `TakenBackReader`, `takenBackBy`, `NormsStart` -> none: they come from `substrate/norm-binding`, whose start takes the reader no more; `app/plane` and the tests' worlds give it to norms in this change.
- `substrate/norms` `InForceReason` -> none: `takenBackBy` is a new reason, which `ui/subjects`, `ui/matter`, `slice/following` and `slice/norm-answers` read in this change.
- `substrate/norms` `Undoing`, `takenBack`, `isTakenBack`, `InForceAsk`, `overridesAt`, `inForce`, `versionInForce` -> none: whoever keeps an answer, or judges by what counts in a project, is changed here: `substrate/norm-binding`, `substrate/obligations`, `substrate/analysis`, `slice/norm-answers`, `slice/success-records`, `slice/case-checks`.
- `substrate/norms` `endOn` -> none: new, read by `slice/norm-answers` alone.
- `substrate/norms` `NormHeld` -> none: `ended` goes by an end only where everybody who sees the norm sees one, and by a vote that took it back only where all see that; `slice/following` and `slice/counsel-packets` read it.
- `substrate/norms` * -> none: the other items' comments are shorter, and promise the same.
- `substrate/norm-binding` `TakenBack`, `TakenBackReader`, `takenBackBy`, `NormBindingStart` -> none: they moved to `substrate/norms`.
- `substrate/norm-binding` * -> none: what `binds` answers is as before.
