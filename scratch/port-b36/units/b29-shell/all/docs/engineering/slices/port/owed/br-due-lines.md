# `br-due-lines`: a due date by a line between offices that isn't known to hold

Item 1295, the second part of `nsb2171rz`. An office with no calendar of its own is counted on that of the nearest office it is part of. Where a line on the way has no end stated, the date is counted with it and without it, and overdue only after the later day. It governs over what earlier pages here say of one calendar found by such a line.

## Met

- [`br-own-words`](br-own-words.md), "Owes": a line not known to hold that counted as holding, and a walk that was cut short.

## Must act

- `found/civil-time` `NoteCode`, `ReasonCode`, `due`, `DueAnswer`, `Undetermined` -> none: two notes and two reasons are new, and this package gives none of them itself; `edge/words` has their words here.
- `substrate/calendar` `dueDate`, `proposeDeadline`, `workOutDeadline`, `governingLines`, `registerGoverningLines` -> none: the answer keeps its form, and a date of two candidates is read already by every package that asks for one at an office; `slice/watches` asks at none.
- `substrate/obligation-forms` `TransitionCause`, `TRANSITION_CAUSES`, `Transition` -> none: one cause is new, which `substrate/obligations` alone gives and `edge/words` has a word for here.
- `substrate/obligations` `transitionsOf`, `transitionsFor`, `overdueNoticed`, `occurrencesOf` -> none: what they answer keeps its form.
