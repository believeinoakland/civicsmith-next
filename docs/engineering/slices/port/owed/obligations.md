# `obligations`: what one item of a trigger source started, and what a short name is made of

## Met

- `substrate/obligations`: "A short name for a fact, a rule and an obligation, by their ids", this package's part alone: `namesOfObligations`. The parts of `substrate/money` and `substrate/norms` are not this unit's.
- `substrate/obligations`: action-build.md, section 5, C8, its third point: `startedBy`.

## Owed by others

- `ui/find`: a chain that says "something owed" can say more, by `namesOfObligations` of `substrate/obligations`: the modality, the obligor's id (its name by `labelsOf` of `substrate/entities`), what is owed in its own words, the kind of its source and whether it was withdrawn. The words of the name are the screen's. `main` has the read once this merges, and no screen that uses it.

## Must act

- `substrate/obligations` `TriggerAsk` -> none: its comment now says that the one item is also asked for by `startedBy`; `requestsSent` of `slice/action`, the one source there is, already promises to answer one item whatever its day.
