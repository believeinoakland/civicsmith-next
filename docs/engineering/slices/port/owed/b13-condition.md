# `b13-condition`: a duty that covers only acts whose amount lies within limits

Unit 2 of [`like-cases.md`](like-cases.md) (item 1213).

## Met

- `substrate/obligation-forms`: a trigger by an event may hold limits for an amount (`TriggerCondition`), each a money fact; `conditionStands` alone judges how an event lies to them. The forms of a list of occurrences stand here now.
- `substrate/obligations`: an event outside the limits sets nothing running and is listed apart (`Occurrences.outside`); one whose amount can't be told is `undetermined`, with why. What is recorded, and who is told, goes by the amounts that each reader sees. `heldUses` can be asked by power.
- `slice/plans`: a phase that waits for a duty's first occurrence isn't started by one of which it isn't known whether its amount sets it running.

## Must act

- `substrate/obligations` `Occurrences`, `occurrenceAt`, `declareObligation`, `reviseObligation` -> `ui/subjects`: a duty's page says its limits, the amount that each occurrence rests on (`derivation.heldAgainst`, `outside` in a recorded change) and the events outside, and shows those apart whose amount isn't known, since nothing warns of these; and a form states the limits. Until then a condition is reached by the op alone.
- `substrate/obligations` `Occurrences`, `occurrenceAt`, `heldUses` -> `substrate/datasets`: unit 3 takes the events outside and the uses of a power from here. Nothing breaks meanwhile.
- `substrate/obligations` `acceptObligationsProposal`, `everyDutyMet`, `obligationRests`, `startObligations`, `transitionsOf` -> none: a refusal more, which reads by its words, and comments.
- `substrate/obligations` `NotOwed`, `SourceUnread` -> none: they moved to `substrate/obligation-forms` and are passed on.
- `substrate/obligation-forms` `Derivation`, `Named`, `Occurrence`, `OccurrenceState`, `TransitionCause`, `Trigger`, `UndeterminedReason` -> none: `substrate/obligations` alone takes them from there, and follows here.
