# `b13-condition`: a duty that covers only acts whose amount lies within limits

Unit 2 of [`like-cases.md`](like-cases.md) (item 1213).

## Met

- `substrate/obligation-forms`: a trigger by an event may hold limits for an amount (`TriggerCondition`), each a money fact; `conditionStands` alone judges how an event lies to them. The forms of a list of occurrences stand here now.
- `substrate/obligations`: an event outside the limits sets nothing running and is listed apart (`Occurrences.outside`); one whose amount can't be told is `undetermined`, with why. What is recorded, and who is told, goes by the amounts that each reader sees. `heldUses` can be asked by power.
- `slice/plans`: a phase that waits for a duty's first occurrence isn't started by one of which it isn't known whether its amount sets it running.

## Must act

- `substrate/obligations` `Occurrences`, `occurrenceAt`, `declareObligation`, `reviseObligation` -> `ui/subjects`: a duty's page says its limits, the amount that each occurrence rests on (`derivation.heldAgainst`, `outside` in a recorded change) and the events outside, and shows those apart whose amount isn't known, since nothing warns of these; and a form states the limits. Until then a condition is reached by the op alone.
- `substrate/obligations` `Occurrences`, `occurrenceAt`, `heldUses`, `standsOn` -> `substrate/datasets`: unit 3 takes the events outside, the uses of a power and what each row stands by from here. Nothing breaks meanwhile.
- `substrate/obligations` `occurrenceAt`, `standsOn` -> `slice/question-reading`, `slice/case-evidence`: the state of an occurrence of a duty with limits rests on an amount too, which `OccurrenceRead` doesn't grade or cite. A leg on such an occurrence, and the documents behind it, take the amount in, by `standsOn`.
- `substrate/obligations` `occurrenceAt` -> `slice/filings`: where the call itself is told `outside`, nothing is withheld from it, though a call that sees everything is answered the occurrence (`given` in `src/worked-out.ts`): else a filing hints at an amount kept from its reader. `slice/plans` does so already.
- `substrate/obligations` `acceptObligationsProposal`, `everyDutyMet`, `obligationRests`, `startObligations`, `transitionsOf` -> none: a refusal more, which reads by its words, and comments.
- `substrate/obligations` `NotOwed`, `SourceUnread` -> none: they moved to `substrate/obligation-forms` and are passed on.
- `substrate/obligation-forms` `Derivation`, `Named`, `Occurrence`, `OccurrenceState`, `TransitionCause`, `Trigger`, `UndeterminedReason` -> none: `substrate/obligations` alone takes them from there, and follows here.
