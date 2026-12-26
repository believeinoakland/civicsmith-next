# `dt-1`: what a determination says, and that it changed

A fault found before the landing of `slice/determinations` and `slice/success-records`, mended in both.

## Met

- `slice/determinations`: `nscep1k0p`. `determinationsOnFindings` gives a mark with each determination, and `outcomeStands` one of those an outcome is of, since a cure brings a determination into a case that is on none of its findings. The mark is made from the very answer of `determinationOf`, so what is told and what is marked can't part, with the day and kind of the act and the words of the open questions.
- `slice/success-records`: takes both marks into its own (`src/moved.ts`). Of a determination that isn't live its mark doesn't count, since a case is given its id alone.
- *Where nothing said it:*
  - *What was put back counts too* (`4v8k5m`). A date, a norm's force, and whom a norm binds of a breach have the determination read undetermined (`e2accy`); a participant corrected twice is another; a question reworded and a binding withdrawn are told by their feeds. *Tradeoff:* a binding of the norm that was withdrawn counts whichever office it bound, since its feed doesn't name the office, so a held case may have to be checked again for nothing.
  - *Its cures are not in the mark:* they are records of their own, and whether one stands may ask how a prepared case does.
  - *A calculation behind a row is in it,* as a reader is told its value and whether it is stale. *Tradeoff:* a case that doesn't carry the calculation is checked again too when that goes stale.
  - *A determination that the preparer reads otherwise than the whole record does* is left out of the case, and `unseen` says so, as where a document kept from them says which day governs. Before, the case stated their day, and a move of it would have been told by nothing.

## Owed by others

- `substrate/organisations`: nothing tells that an office was corrected to another and then confirmed again (`n6bmcr5dn`, on `officeReadAs`). A case checked in between and one checked before read the same, so a check that ought to be void holds; what the case states is right. Nothing changes in `slice/success-records` once a feed tells it.

## Must act

- `slice/determinations` `determinationsOnFindings`, `outcomeStands`, `DeterminationMark` -> none: `slice/success-records` alone uses them, and takes the marks in this pull request.
- `slice/determinations` `NormShown`, `determinationsChangedAfter` -> none: their comments are shorter, and promise the same.
- `slice/success-records` `determinationsForCases` -> none: its comment says that how a determination reads is told too, as the slot asked already.
